const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrowScreen = window.matchMedia('(max-width: 680px)');
const reel = document.querySelector('#reel-video');
const reelFrame = document.querySelector('#reel-frame');
const reelPlay = document.querySelector('#reel-play');
const reelSeek = document.querySelector('#reel-seek');
const reelClock = document.querySelector('#reel-clock');
const clipDialog = document.querySelector('#clip-dialog');
const filmDialog = document.querySelector('#film-dialog');
const film = document.querySelector('#film-video');
const stacked = document.createElement('canvas');
stacked.width = 640;
stacked.height = 720;
stacked.setAttribute('aria-hidden', 'true');
reelFrame.insertBefore(stacked, reel.nextSibling);
const stackedContext = stacked.getContext('2d', {alpha:false});
const scenes = {
  outdoor: 'The captions and show logo disappear. The lettering on the wooden sign stays in the scene.',
  courtyard: 'Large animated lettering and a name banner clear from the cooking sequence, revealing the food underneath.',
  pool: 'Animated captions disappear above the swimmers while water, reflections and faces remain in view.'
};
let scenePoster;
let reelTick;
let wantsReel = !reducedMotion.matches;
let reelVisible = false;
let sceneId = 'outdoor';

function drawStacked() {
  if (!narrowScreen.matches || !stackedContext) return;
  const source = reel.readyState >= 2 ? reel : scenePoster;
  if (!source || (!source.videoWidth && !source.naturalWidth)) return;
  const w = (source.videoWidth || source.naturalWidth) / 2;
  const h = source.videoHeight || source.naturalHeight;
  stackedContext.drawImage(source, 0, 0, w, h, 0, 0, 640, 360);
  stackedContext.drawImage(source, w, 0, w, h, 0, 360, 640, 360);
  reelFrame.classList.add('stacked');
}
function updateLayout() {
  reelFrame.classList.toggle('stacked', narrowScreen.matches && Boolean(stackedContext));
  drawStacked();
}
function loadScenePoster() {
  scenePoster = new Image();
  scenePoster.onload = drawStacked;
  scenePoster.src = reel.poster;
}
function repaintStack() {
  cancelAnimationFrame(reelTick);
  drawStacked();
  if (!reel.paused && narrowScreen.matches) reelTick = requestAnimationFrame(repaintStack);
}
function reelState() {
  const playing = !reel.paused;
  reelPlay.dataset.playing = String(playing);
  reelPlay.setAttribute('aria-label', playing ? 'Pause featured clip' : 'Play featured clip');
  repaintStack();
}
function reconcileReel() {
  if (wantsReel && reelVisible && !document.hidden && !document.querySelector('dialog[open]')) {
    if (reel.paused) reel.play().catch(() => {});
  } else {
    reel.pause();
  }
}
function reelTime() {
  const current = reel.currentTime || 0;
  reelClock.textContent = '0:' + String(Math.floor(current)).padStart(2, '0');
  reelSeek.value = reel.duration > 0 ? current / reel.duration * 100 : 0;
  reelSeek.setAttribute('aria-valuetext', current.toFixed(1) + ' seconds');
}
const sceneButtons = [...document.querySelectorAll('[data-scene]')];
function chooseScene(button) {
  if (sceneId === button.dataset.scene) return;
  sceneId = button.dataset.scene;
  const base = './assets/premiere/' + sceneId;
  reel.poster = base + '.webp';
  reel.src = base + '.mp4';
  reel.setAttribute('aria-label', button.textContent + '. Matched original and model output.');
  loadScenePoster();
  reelTime();
  for (const choice of sceneButtons) choice.setAttribute('aria-pressed', choice === button);
  document.querySelector('#scene-note').textContent = scenes[sceneId];
  reconcileReel();
}
for (const button of sceneButtons) button.addEventListener('click', () => chooseScene(button));
reel.addEventListener('ended', () => {
  const current = sceneButtons.findIndex(button => button.dataset.scene === sceneId);
  chooseScene(sceneButtons[(current + 1) % sceneButtons.length]);
});
reelPlay.addEventListener('click', () => {
  wantsReel = reel.paused;
  reconcileReel();
});
reelSeek.addEventListener('input', () => { if (Number.isFinite(reel.duration)) reel.currentTime = reelSeek.value / 100 * reel.duration; });
reel.addEventListener('timeupdate', reelTime);
reel.addEventListener('loadeddata', drawStacked);
reel.addEventListener('seeked', drawStacked);
reel.addEventListener('play', reelState);
reel.addEventListener('pause', reelState);
narrowScreen.addEventListener('change', () => { updateLayout(); repaintStack(); });
reducedMotion.addEventListener('change', () => { wantsReel = !reducedMotion.matches; reconcileReel(); });
document.addEventListener('visibilitychange', reconcileReel);
new IntersectionObserver(entries => {
  reelVisible = entries[0].isIntersecting;
  reconcileReel();
}, {threshold:.15}).observe(reelFrame);
loadScenePoster();
updateLayout();

const canvas = document.querySelector('#compare-canvas');
const canvasContext = canvas.getContext('2d', {alpha:false});
const frame = document.querySelector('#comparison-frame');
const slider = document.querySelector('#comparison-slider');
const video = document.querySelector('#comparison-video');
const playButton = document.querySelector('#play-comparison');
const status = document.querySelector('#demo-status');
const grid = document.querySelector('#gallery-grid');
const expand = document.querySelector('#expand-gallery');
let activeExample;
let split = 50;
let poster;
let revealFrame;
let videoFrame;
let galleryFilter = 'all';
let expanded = false;

function drawComparison() {
  const source = video.readyState >= 2 ? video : poster;
  if (!source || (!source.videoWidth && !source.naturalWidth)) return;
  const w = (source.videoWidth || source.naturalWidth) / 2;
  const h = source.videoHeight || source.naturalHeight;
  canvasContext.drawImage(source, w, 0, w, h, 0, 0, canvas.width, canvas.height);
  if (split) canvasContext.drawImage(source, 0, 0, w * split/100, h, 0, 0, canvas.width * split/100, canvas.height);
}
function moveDivider(value) {
  split = Math.round(value);
  slider.value = split;
  frame.style.setProperty('--split', split + '%');
  slider.setAttribute('aria-valuetext', split + '% original, ' + (100 - split) + '% result');
  drawComparison();
}
function runReveal() {
  cancelAnimationFrame(revealFrame);
  if (reducedMotion.matches) { moveDivider(split === 0 ? 100 : 0); return; }
  const start = performance.now();
  function sweep(now) {
    const t = Math.min(1, (now - start) / 1900);
    const position = t < .66 ? 100 * (1 + Math.cos(t / .66 * Math.PI)) / 2 : activeExample.split * (1 - Math.cos((t - .66) / .34 * Math.PI)) / 2;
    moveDivider(position);
    if (t < 1) revealFrame = requestAnimationFrame(sweep);
  }
  revealFrame = requestAnimationFrame(sweep);
}
function playComparison() {
  video.play().catch(error => {
    if (error.name !== 'AbortError' && clipDialog.open) status.textContent = 'Press play to start the clip, or drag the divider to compare the still frame.';
  });
}
function openClip(example) {
  activeExample = example;
  video.src = example.path + '.mp4';
  poster = new Image();
  poster.onload = drawComparison;
  poster.src = example.path + '.webp';
  canvasContext.clearRect(0, 0, canvas.width, canvas.height);
  canvas.setAttribute('aria-label', example.title + '. Original on the left and result on the right.');
  document.querySelector('#case-title').textContent = example.title;
  document.querySelector('#case-input').textContent = example.category;
  document.querySelector('#case-description').textContent = example.description;
  status.textContent = '';
  moveDivider(example.split);
  clipDialog.showModal();
  reconcileReel();
  if (!reducedMotion.matches) playComparison();
}
function paintMovingClip() {
  cancelAnimationFrame(videoFrame);
  drawComparison();
  if (!video.paused) videoFrame = requestAnimationFrame(paintMovingClip);
}
function comparisonPlayback() {
  playButton.dataset.playing = String(!video.paused);
  playButton.lastElementChild.textContent = video.paused ? 'Play clip' : 'Pause clip';
  paintMovingClip();
}
video.addEventListener('playing', comparisonPlayback);
video.addEventListener('pause', comparisonPlayback);
video.addEventListener('loadeddata', drawComparison);
slider.addEventListener('pointerdown', () => cancelAnimationFrame(revealFrame));
slider.addEventListener('input', () => { cancelAnimationFrame(revealFrame); moveDivider(Number(slider.value)); });
document.querySelector('#reveal-comparison').addEventListener('click', runReveal);
playButton.addEventListener('click', () => { if (video.paused) playComparison(); else video.pause(); });
clipDialog.addEventListener('close', () => { cancelAnimationFrame(revealFrame); video.pause(); reconcileReel(); });

let previewCard;
function stopPreview() {
  if (!previewCard) return;
  previewCard.classList.remove('is-playing');
  const preview = previewCard.querySelector('video');
  preview.pause();
  preview.removeAttribute('src');
  preview.load();
  preview.remove();
  previewCard = null;
}
function previewResult(picture, example) {
  if (!matchMedia('(hover: hover)').matches || reducedMotion.matches || document.querySelector('dialog[open]')) return;
  stopPreview();
  const preview = document.createElement('video');
  preview.muted = true;
  preview.playsInline = true;
  preview.loop = true;
  preview.setAttribute('aria-hidden','true');
  preview.src = example.path + '.mp4';
  previewCard = picture;
  picture.insertBefore(preview, picture.lastElementChild);
  preview.play().then(() => { if (previewCard === picture) picture.classList.add('is-playing'); }).catch(() => {});
}
function makeCard(example) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'gallery-card';
  card.dataset.case = example.id;
  card.setAttribute('aria-haspopup','dialog');
  const picture = document.createElement('span');
  picture.className = 'gallery-picture';
  const img = new Image();
  img.loading = 'lazy';
  img.alt = '';
  img.src = example.path + '.webp';
  const play = document.createElement('span');
  play.className = 'gallery-action';
  play.setAttribute('aria-hidden','true');
  const icon = document.createElement('i');
  icon.className = 'play-icon';
  play.append(icon);
  picture.append(img,play);
  const label = document.createElement('span');
  label.className = 'card-meta';
  label.textContent = example.category;
  const title = document.createElement('strong');
  title.textContent = example.title;
  card.append(picture,label,title);
  card.addEventListener('pointerenter', () => previewResult(picture,example));
  card.addEventListener('pointerleave', () => { if (previewCard === picture) stopPreview(); });
  card.addEventListener('click', () => { stopPreview(); openClip(example); });
  return card;
}
const cards = showcaseExamples.map(makeCard);
grid.append(...cards);
function filterGallery() {
  stopPreview();
  const matched = showcaseExamples.filter(item => galleryFilter === 'all' || item.group === galleryFilter);
  const visible = !expanded && galleryFilter === 'all' ? matched.slice(0,6) : matched;
  cards.forEach((card,i) => { card.hidden = !visible.includes(showcaseExamples[i]); });
  document.querySelector('#gallery-count').textContent = visible.length + ' of ' + matched.length + ' clips';
  expand.hidden = galleryFilter !== 'all' || matched.length <= 6;
  expand.setAttribute('aria-expanded', expanded);
  expand.textContent = expanded ? 'Show fewer clips' : 'Show all ' + matched.length + ' clips';
}
for (const button of document.querySelectorAll('[data-filter]')) {
  button.addEventListener('click', () => {
    galleryFilter = button.dataset.filter;
    expanded = false;
    for (const choice of document.querySelectorAll('[data-filter]')) choice.setAttribute('aria-pressed', choice === button);
    filterGallery();
  });
}
expand.addEventListener('click', () => {
  const incoming = cards.find(card => card.hidden);
  expanded = !expanded;
  filterGallery();
  if (expanded && incoming) incoming.focus();
});
filterGallery();

document.querySelector('#open-film').addEventListener('click', event => {
  event.preventDefault();
  if (!film.hasAttribute('src')) film.src = event.currentTarget.href;
  filmDialog.showModal();
  reconcileReel();
  film.play().catch(() => {});
});
filmDialog.addEventListener('close', () => { film.pause(); reconcileReel(); });
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
  });
}
const mobileSections = document.querySelector('.mobile-sections');
mobileSections.querySelector('nav').addEventListener('click', () => { mobileSections.open = false; });
const readProgress = document.querySelector('.read-progress');
function updateProgress() {
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  readProgress.style.transform = 'scaleX(' + (scrollRange ? Math.min(1,window.scrollY / scrollRange) : 0) + ')';
}
window.addEventListener('scroll', updateProgress, {passive:true});
window.addEventListener('resize', updateProgress);
updateProgress();

const trajectory = document.querySelector('#trajectory-frames');
const steps = [...document.querySelectorAll('[data-step]')];
const taskButtons = [...document.querySelectorAll('[data-trajectory-task]')];
const trajectoryNote = document.querySelector('#trajectory-note');
const trajectoryReplay = document.querySelector('#replay-trajectory');
const sigmas = ['1.000', '0.938', '0.834', '0.628', '0.000'];
const trajectoryNames = { object: 'Park pedestrian · Mask guided', overlay: 'Dog in the park · Text instruction' };
const stateImage = document.querySelector('#state-image');
const estimateImage = document.querySelector('#estimate-image');
let activeStep = 0;
let replayTimer;

function displayTile(element, index) {
  element.style.backgroundPosition = (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%';
}

function displayStep(step) {
  activeStep = step;
  displayTile(stateImage, step);
  displayTile(estimateImage, step === 0 ? 0 : step + 4);
  stateImage.setAttribute('aria-label', step === 0 ? 'Source frame' : 'Decoded sampler state after update ' + step);
  estimateImage.setAttribute('aria-label', step === 0 ? 'Source frame' : 'Predicted clean image at update ' + step);
  for (const item of steps) item.setAttribute('aria-pressed', Number(item.dataset.step) === step);
  trajectoryNote.textContent = trajectoryNames[trajectory.dataset.task] +
    (step === 0 ? ' · Source frame 109' : ' · Update ' + step + ' · Noise level ' + sigmas[step]) +
    (step === 4 ? ' · Both views match the final result.' : '');
}

function stopTrajectory() {
  clearInterval(replayTimer);
  replayTimer = undefined;
  trajectoryReplay.lastChild.textContent = ' Replay updates';
}

for (const step of steps) {
  step.addEventListener('click', () => {
    stopTrajectory();
    displayStep(Number(step.dataset.step));
  });
}
for (const taskButton of taskButtons) {
  taskButton.addEventListener('click', () => {
    stopTrajectory();
    trajectory.dataset.task = taskButton.dataset.trajectoryTask;
    for (const item of taskButtons) item.setAttribute('aria-pressed', item === taskButton);
    displayStep(activeStep);
  });
}
trajectoryReplay.addEventListener('click', () => {
  if (replayTimer !== undefined) {
    stopTrajectory();
    return;
  }
  displayStep(0);
  trajectoryReplay.lastChild.textContent = ' Pause replay';
  replayTimer = setInterval(() => {
    displayStep(activeStep + 1);
    if (activeStep === 4) stopTrajectory();
  }, 580);
});
displayStep(1);

const figureDialog = document.querySelector('#figure-dialog');
const enlargedFigure = document.querySelector('#enlarged-figure');

for (const button of document.querySelectorAll('[data-figure]')) {
  button.addEventListener('click', () => {
    document.querySelector('#figure-title').textContent = button.dataset.title;
    enlargedFigure.src = button.dataset.figure;
    enlargedFigure.alt = button.dataset.alt ?? button.querySelector('img').alt;
    figureDialog.showModal();
  });
}

const copy = document.querySelector('#copy-citation');
let resetCopyLabel;
copy.addEventListener('click', async () => {
  const code = document.querySelector('#bibtex');
  const status = document.querySelector('#copy-status');
  clearTimeout(resetCopyLabel);
  try {
    await navigator.clipboard.writeText(code.textContent);
    copy.textContent = 'Copied';
    status.textContent = 'BibTeX copied to clipboard.';
    resetCopyLabel = setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 1800);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'BibTeX selected. Use your browser’s copy shortcut.';
    copy.textContent = 'BibTeX selected';
    resetCopyLabel = setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 3200);
  }
});
