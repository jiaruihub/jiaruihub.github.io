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
