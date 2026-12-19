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
}

// Wait for the full set before fading. A failed image never gets an empty turn.
function setUpLandscapes(footer) {
  const prints = [];
  for (const image of footer.querySelectorAll('img')) {
    if (image.naturalWidth) prints.push(image);
    else image.hidden = true;
  }
  if (!prints.length) {
    footer.hidden = true;
    return;
  }
  prints[0].removeAttribute('aria-hidden');
  if (prints.length === 1) return;

  const button = footer.querySelector('.rotation');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let inView = false;
  let current = 0;
  let timer;

  function advance() {
    prints[current].setAttribute('aria-hidden', 'true');
    current = (current + 1) % prints.length;
    prints[current].removeAttribute('aria-hidden');
  }

  function syncRotation() {
    clearInterval(timer);
    if (inView && !document.hidden && !paused) timer = setInterval(advance, 7500);
    button.classList.toggle('paused', paused);
    button.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  }

  button.addEventListener('click', () => {
    paused = !paused;
    syncRotation();
  });
  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches;
    syncRotation();
  });
  document.addEventListener('visibilitychange', syncRotation);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .4;
    syncRotation();
  }, {threshold: .4});
  observer.observe(footer);
  syncRotation();
  button.hidden = false;
}

const foothills = document.querySelector('.foothills');
if (foothills) window.addEventListener('load', () => setUpLandscapes(foothills));
