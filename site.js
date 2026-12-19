'use strict';

const theme = document.querySelector('.theme');
function syncThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  theme.setAttribute('aria-pressed', String(dark));
  theme.title = dark ? 'Use light mode' : 'Use dark mode';
}
theme.addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('hubery.theme', root.dataset.theme); } catch {}
  syncThemeButton();
});
syncThemeButton();
theme.hidden = false;

// Directory URLs are served by GitHub Pages. A local file needs an explicit filename.
function pageURL(path) {
  const url = new URL(path, location.href);
  if (url.protocol === 'file:' && url.pathname.endsWith('/')) url.pathname += 'index.html';
  return url.href;
}
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.protocol === 'file:') link.href = pageURL(link.href);
  }
}

// Readers choose the illustration. The first image also works without JavaScript.
function enableGallery(gallery) {
  const frame = gallery.querySelector('.pictures');
  const images = [...frame.querySelectorAll('img')];
  if (images.length < 2) return;
  const controls = gallery.querySelector('.gallery-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const options = controls.querySelector('[role="radiogroup"]');
  let current = 0;
  function show(index) {
    current = (index + images.length) % images.length;
    images.forEach((image, i) => { image.hidden = i !== current; });
    dots[current].checked = true;
  }
  const dots = images.map((image, index) => {
    const dot = document.createElement('input');
    dot.type = 'radio';
    dot.name = 'illustration';
    dot.title = image.dataset.title;
    dot.setAttribute('aria-label', image.dataset.title);
    dot.addEventListener('change', () => show(index));
    options.append(dot);
    return dot;
  });
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  show(0);
  controls.hidden = false;

  // Allow horizontal swipes without interfering with scrolling or pinch zoom.
  let start;
  frame.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  frame.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive: true});
}

if (document.body.id === 'about') {
  // Preserve bookmarks from the original one-page design without adding a history step.
  const redirects = new Map([
    ['#research', 'research/'],
    ['#personal', 'personal/'],
    ['#writing', 'personal/#writing'],
    ['#variation-budget', 'research/#variation-budget'],
    ['#sparse-linear-bandits', 'research/#sparse-linear-bandits']
  ]);
  function followBookmark() {
    const target = redirects.get(location.hash);
    if (target) location.replace(pageURL(target));
  }
  window.addEventListener('hashchange', followBookmark);
  followBookmark();
  const gallery = document.querySelector('.gallery');
  if (gallery) enableGallery(gallery);
}
