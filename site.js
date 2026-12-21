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

// Leave the address out of static links and the initial DOM. Without JavaScript
// the link leads to the contact instructions on About.
for (const link of document.querySelectorAll('a[data-contact]')) {
  link.addEventListener('click', event => {
    if (!event.isTrusted || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const mailbox = ['hubery', 'hu'].join('.');
    const address = [mailbox, 'colorado.edu'].join('@');
    const subject = link.dataset.contact === 'cv' ? '?subject=CV%20request' : '';
    // Leave a copyable address for visitors without a default email app.
    const contact = document.getElementById('contact');
    if (contact) {
      contact.textContent = address;
      contact.classList.add('revealed');
    } else {
      link.textContent = address;
    }
    window.location.assign('mailto:' + address + subject);
  });
}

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
    ['#project', 'project/'],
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

// Keep the headings in place and size each scroll area to two complete rows.
function setUpHighlights(list) {
  const rows = [...list.children];
  if (rows.length <= 2) return;
  const heading = document.getElementById(list.getAttribute('aria-labelledby'));
  const controls = document.createElement('div');
  controls.className = 'list-controls';
  const [up, down] = ['up', 'down'].map(direction => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Scroll ' + heading.textContent.toLowerCase() + ' ' + direction);
    controls.append(button);
    return button;
  });
  heading.after(controls);
  list.tabIndex = 0;

  function updateButtons() {
    up.disabled = list.scrollTop <= 1;
    down.disabled = list.scrollHeight - list.clientHeight - list.scrollTop <= 1;
  }
  function fitRows() {
    const height = rows[0].getBoundingClientRect().height + rows[1].getBoundingClientRect().height;
    list.style.setProperty('--list-height', Math.ceil(height) + 'px');
    updateButtons();
  }
  function step(direction) {
    const y = list.getBoundingClientRect().top;
    const offsets = rows.map(row => row.getBoundingClientRect().top - y);
    const delta = direction > 0 ? offsets.find(offset => offset > 1)
      : offsets.reverse().find(offset => offset < -1);
    if (delta !== undefined) list.scrollBy({top: delta});
  }
  up.addEventListener('click', () => step(-1));
  down.addEventListener('click', () => step(1));
  list.addEventListener('scroll', updateButtons);
  const observer = new ResizeObserver(fitRows);
  rows.forEach(row => observer.observe(row));
  fitRows();
}

document.querySelectorAll('.highlights-list').forEach(setUpHighlights);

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

  const artwork = footer.querySelector('.landscapes');
  const controls = footer.querySelector('.art-controls');
  const options = controls.querySelector('[role="radiogroup"]');
  const button = footer.querySelector('.rotation');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let inView = false;
  let current = 0;
  let timer;

  const selectors = prints.map((print, index) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'flatirons';
    input.value = print.dataset.style;
    input.checked = index === 0;
    input.addEventListener('change', () => select(index));
    // An already selected radio doesn't fire a change event.
    input.addEventListener('click', () => {
      if (index === current && !paused) select(index);
    });
    label.append(input, print.dataset.style);
    options.append(label);
    return input;
  });

  function show(index) {
    current = (index + prints.length) % prints.length;
    prints.forEach((print, i) => {
      if (i === current) print.removeAttribute('aria-hidden');
      else print.setAttribute('aria-hidden', 'true');
    });
    selectors[current].checked = true;
  }

  // Manual choices hold until the visitor chooses Play.
  function select(index) {
    paused = true;
    syncRotation();
    show(index);
  }

  function syncRotation() {
    clearInterval(timer);
    if (inView && !document.hidden && !paused) timer = setInterval(() => show(current + 1), 7500);
    button.classList.toggle('paused', paused);
    button.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  }

  function toggleRotation() {
    paused = !paused;
    syncRotation();
  }
  button.addEventListener('click', toggleRotation);
  artwork.addEventListener('click', toggleRotation);
  let start;
  artwork.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  artwork.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(40, 1.5 * Math.abs(dy))) {
      if (event.cancelable) event.preventDefault();
      select(current + (dx < 0 ? 1 : -1));
    }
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
  controls.hidden = false;
}

const foothills = document.querySelector('.foothills');
if (foothills) window.addEventListener('load', () => setUpLandscapes(foothills));
