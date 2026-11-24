const demos = {
  "football": {
    "title": "Football at sunset",
    "caption": "The foreground player and ball are erased while the sunset and field stay visible.",
    "cue": "Mask guided"
  },
  "workbench": {
    "title": "Mixed overlays at a workbench",
    "caption": "English subtitles, a banner, a logo and a watermark are removed around a hand holding a device.",
    "cue": "Instruction only"
  },
  "japanese": {
    "title": "Japanese subtitles and graphics",
    "caption": "Japanese subtitles and overlaid graphics are cleared from the shot around the seated speaker.",
    "cue": "Instruction only"
  },
  "logo": {
    "title": "Logos over a mountain landscape",
    "caption": "Broadcast logos in both right-hand corners are removed from the moving mountain shot.",
    "cue": "Instruction only"
  },
  "wall": {
    "title": "Pedestrian in a city plaza",
    "caption": "A pedestrian is removed from the moving shot, revealing the paving and facades behind them.",
    "cue": "Mask guided"
  }
};

const tabs = [...document.querySelectorAll('[data-demo]')];
const video = document.querySelector('#comparison-video');
const panel = document.querySelector('#demo-panel');
const title = document.querySelector('#case-title');
const description = document.querySelector('#case-description');
const cue = document.querySelector('#case-input');

function activateDemo(tab) {
  if (tab.getAttribute('aria-selected') === 'true') return;
  const id = tab.dataset.demo;
  const sample = demos[id];

  video.pause();
  video.poster = `./assets/demos/${id}.webp`;
  video.src = `./assets/demos/${id}.mp4`;
  video.load();
  video.setAttribute('aria-label', `${sample.title}. Input on the left and EraseAnything on the right.`);
  title.textContent = sample.title;
  description.textContent = sample.caption;
  cue.textContent = sample.cue;

  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', selected);
    item.tabIndex = selected ? 0 : -1;
  }
  panel.setAttribute('aria-labelledby', tab.id);
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => activateDemo(tab));
  tab.addEventListener('keydown', event => {
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    tabs[next].focus();
    activateDemo(tabs[next]);
  });
}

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
