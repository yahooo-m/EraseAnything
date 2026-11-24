const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.querySelector('#compare-canvas');
const canvasContext = canvas.getContext('2d', { alpha: false });
const frame = document.querySelector('#comparison-frame');
const slider = document.querySelector('#comparison-slider');
const video = document.querySelector('#comparison-video');
const playButton = document.querySelector('#play-comparison');
const demoPanel = document.querySelector('#demo-panel');
const tabs = document.querySelector('#case-tabs');
const status = document.querySelector('#demo-status');
let activeExample;
let poster;
let split = Number(slider.value);
let revealFrame;
let videoFrame;
let hasPlayed = false;

function drawComparison() {
  const source = hasPlayed && video.readyState >= 2 ? video : poster;
  if (!source) return;
  const width = source.videoWidth || source.naturalWidth;
  const height = source.videoHeight || source.naturalHeight;
  const targetSplit = Math.round(canvas.width * split / 100);
  const sourceSplit = width / 2 * targetSplit / canvas.width;

  canvasContext.drawImage(source, width / 2, 0, width / 2, height, 0, 0, canvas.width, canvas.height);
  if (targetSplit > 0) {
    canvasContext.drawImage(source, 0, 0, sourceSplit, height, 0, 0, targetSplit, canvas.height);
  }
}

function moveDivider(value) {
  split = Math.round(value);
  slider.value = split;
  frame.style.setProperty('--split', split + '%');
  slider.setAttribute('aria-valuetext', split + '% input and ' + (100 - split) + '% result');
  drawComparison();
}

function reveal(short = false) {
  cancelAnimationFrame(revealFrame);
  if (reducedMotion.matches) {
    moveDivider(split === 0 ? 100 : 0);
    return;
  }
  const started = performance.now();
  const resting = activeExample.split;
  const duration = short ? 1270 : 1650;
  moveDivider(100);
  function sweep(now) {
    const elapsed = now - started;
    const progress = Math.max(0, Math.min(elapsed / duration, 1));
    let position;
    if (progress < .65) position = 100 * (1 - Math.sin(progress / .65 * Math.PI / 2));
    else position = resting * (1 - (1 - (progress - .65) / .35) ** 2);
    moveDivider(position);
    if (progress < 1) revealFrame = requestAnimationFrame(sweep);
  }
  revealFrame = requestAnimationFrame(sweep);
}

function loadExample(example, revealOnLoad = false) {
  if (activeExample === example) return;
  cancelAnimationFrame(revealFrame);
  video.pause();
  hasPlayed = false;
  setPlaybackLabel(false);
  video.src = './assets/showcase/' + example.id + '.mp4';
  activeExample = example;
  canvas.setAttribute('aria-label', example.title + ' video. Input on the left and EraseAnything output on the right.');
  document.querySelector('#case-title').textContent = example.title;
  document.querySelector('#case-description').textContent = example.description;
  document.querySelector('#case-input').textContent = example.cue;
  status.textContent = '';
  demoPanel.setAttribute('aria-labelledby', 'case-' + example.id);

  for (const button of tabs.querySelectorAll('button')) {
    const selected = button.id === 'case-' + example.id;
    button.setAttribute('aria-selected', selected);
    button.tabIndex = selected ? 0 : -1;
  }
  const nextPoster = new Image();
  nextPoster.onload = () => {
    if (activeExample !== example) return;
    poster = nextPoster;
    if (revealOnLoad && !reducedMotion.matches) reveal(true);
    else moveDivider(example.split);
  };
  nextPoster.src = './assets/showcase/' + example.id + '.webp';
}

for (const [index, example] of showcaseExamples.entries()) {
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.id = 'case-' + example.id;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', 'demo-panel');
  const thumbnail = document.createElement('span');
  thumbnail.className = 'case-thumb';
  thumbnail.style.backgroundImage = 'url("./assets/showcase/' + example.id + '.webp")';
  thumbnail.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = example.label;
  const category = document.createElement('small');
  category.textContent = example.category;
  label.append(title, category);
  tab.append(thumbnail, label);

  tab.addEventListener('click', () => loadExample(example, true));
  tab.addEventListener('keydown', event => {
    let next;
    const count = showcaseExamples.length;
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowLeft': next = (index + count - 1) % count; break;
      case 'ArrowDown':
      case 'ArrowRight': next = (index + 1) % count; break;
      case 'Home': next = 0; break;
      case 'End': next = count - 1; break;
      default: return;
    }
    event.preventDefault();
    tabs.children[next].focus();
    loadExample(showcaseExamples[next]);
  });
  tabs.append(tab);
}

slider.addEventListener('pointerdown', () => cancelAnimationFrame(revealFrame));
slider.addEventListener('input', () => {
  cancelAnimationFrame(revealFrame);
  moveDivider(Number(slider.value));
});
document.querySelector('#reveal-comparison').addEventListener('click', () => reveal());
document.querySelector('#hero-reveal').addEventListener('click', () => reveal());

function renderVideo() {
  if (video.paused) return;
  drawComparison();
  videoFrame = requestAnimationFrame(renderVideo);
}

function setPlaybackLabel(playing) {
  playButton.dataset.playing = String(playing);
  playButton.lastElementChild.textContent = playing ? 'Pause clip' : 'Play clip';
}

playButton.addEventListener('click', async () => {
  if (!video.paused) {
    video.pause();
    setPlaybackLabel(false);
    return;
  }
  const startedFor = activeExample;
  try {
    await video.play();
  } catch {
    if (startedFor !== activeExample) return;
    status.textContent = 'The clip could not start. Drag the divider to compare still frames.';
  }
});
video.addEventListener('playing', () => {
  if (video.paused) return;
  hasPlayed = true;
  setPlaybackLabel(true);
  cancelAnimationFrame(videoFrame);
  renderVideo();
});
video.addEventListener('pause', () => {
  if (!video.paused) return;
  setPlaybackLabel(false);
  cancelAnimationFrame(videoFrame);
});
loadExample(showcaseExamples[0], true);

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
