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

// Highlight the selected anchor even when the whole page fits in the viewport.
function currentSection() {
  const section = document.getElementById(location.hash.slice(1))?.closest('main > section');
  const active = section?.id || 'about';
  for (const link of document.querySelectorAll('nav a[href^="#"]')) {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', currentSection);
currentSection();

// Only show enhanced controls when the browser supports native dialogs.
for (const trigger of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(trigger.dataset.dialog);
  if (!dialog?.showModal) continue;
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', dialog.id);
  trigger.addEventListener('click', event => {
    event.preventDefault();
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

function showDeepLink() {
  const paper = document.getElementById(location.hash.slice(1));
  if (paper?.matches('details.paper')) paper.open = true;
}
window.addEventListener('hashchange', showDeepLink);
showDeepLink();
