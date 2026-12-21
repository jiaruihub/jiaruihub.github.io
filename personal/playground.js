'use strict';

const prints = document.querySelector('.prints');
const statusLine = document.querySelector('[role="status"]');
const shuffle = document.querySelector('#shuffle');

function arrange(order) {
  const old = order.map(item => item.getBoundingClientRect());
  prints.replaceChildren(...order);
  statusLine.textContent = 'Print order: ' + order.map(item => item.innerText.trim()).join(', ');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  order.forEach((item, i) => {
    const rect = item.getBoundingClientRect();
    const x = old[i].left - rect.left;
    const y = old[i].top - rect.top;
    item.animate?.([{transform: `translate(${x}px, ${y}px)`}, {transform: 'none'}],
      {duration: 330, easing: 'ease-out'});
  });
}

shuffle.hidden = false;
shuffle.addEventListener('click', () => {
  const order = [...prints.children];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((item, i) => item === prints.children[i])) order.push(order.shift());
  arrange(order);
});

// Leave touch scrolling intact. Shuffle is available on every device.
let moving = false;
prints.addEventListener('pointerdown', event => {
  moving = false;
  const item = event.target.closest('li');
  if (!item || event.pointerType !== 'mouse' || event.button !== 0) return;
  const link = item.querySelector('a');
  const startX = event.clientX, startY = event.clientY;
  const listeners = new AbortController();
  const options = {signal: listeners.signal};
  let target;
  window.addEventListener('pointermove', e => {
    const x = e.clientX - startX, y = e.clientY - startY;
    if (!moving && Math.hypot(x, y) < 7) return;
    if (!moving) {
      link.setPointerCapture(event.pointerId);
      moving = true;
      item.classList.add('dragging');
    }
    item.style.transform = `translate(${x}px, ${y}px)`;
    target?.classList.remove('target');
    target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.prints li');
    target?.classList.add('target');
  }, options);
  function finish(e) {
    listeners.abort();
    item.classList.remove('dragging');
    item.style.removeProperty('transform');
    target?.classList.remove('target');
    if (!target || e.type !== 'pointerup') return;
    const order = [...prints.children];
    const a = order.indexOf(item), b = order.indexOf(target);
    [order[a], order[b]] = [target, item];
    arrange(order);
  }
  for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, finish, options);
});
prints.addEventListener('click', event => {
  if (moving && event.detail) event.preventDefault();
  moving = false;
});

const viewer = document.querySelector('dialog');
if (viewer.showModal) setupPrints();

function setupPrints() {
  const surface = viewer.querySelector('.surface');
  const blank = surface.querySelector('canvas');
  const clear = viewer.querySelector('.clear');
  const story = viewer.querySelector('.story');
  const notes = document.querySelector('.notes');
  const entries = new Map();
  const formerLinks = new Map([
    ['#poetry', '#writing'], ['#printmaking', '#art'],
    ['#skiing', '#outdoors'], ['#climbing', '#outdoors']
  ]);
  let current, openedHere;
  notes.hidden = true;
  blank.remove();
  document.querySelector('.hint').hidden = false;

  for (const link of prints.querySelectorAll('a')) {
    link.setAttribute('aria-haspopup', 'dialog');
    const art = link.querySelector('.art');
    const note = notes.querySelector(link.hash);
    const canvas = blank.cloneNode();
    canvas.setAttribute('aria-hidden', 'true');
    art.append(canvas);
    entries.set(link.hash, {link, art, note, canvas});
    setupDrawing(canvas, clear);
  }

  function returnPrint() {
    if (!current) return;
    current.canvas.setAttribute('aria-hidden', 'true');
    current.art.append(current.canvas);
    current = null;
  }
  function showPrint(event) {
    const replacement = formerLinks.get(location.hash);
    if (replacement) history.replaceState(null, '', replacement);
    const entry = entries.get(location.hash);
    if (!entry) {
      viewer.close();
      return;
    }
    returnPrint();
    openedHere = event?.oldURL === location.href.split('#')[0];
    current = entry;
    const {art, canvas, note} = entry;
    surface.className = 'surface ' + art.className;
    surface.append(canvas);
    canvas.removeAttribute('aria-hidden');
    clear.disabled = !canvas.dataset.marked;
    const content = note.cloneNode(true);
    content.removeAttribute('id');
    content.querySelector('h2').id = 'print-title';
    story.replaceChildren(content);
    viewer.showModal();
    viewer.scrollTop = 0;
  }
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => {
    if (e.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (e.clientX < bounds.left || e.clientX > bounds.right ||
        e.clientY < bounds.top || e.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    const link = current?.link;
    returnPrint();
    // Back closes a print too. Avoid leaving a duplicate page in history on Escape.
    if (entries.has(location.hash)) {
      if (openedHere) history.back();
      else history.replaceState(null, '', location.href.split('#')[0]);
    }
    link?.focus({preventScroll: true});
  });
  viewer.querySelectorAll('.ink').forEach(button => {
    button.addEventListener('click', () => {
      viewer.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
    });
  });
  clear.addEventListener('click', () => {
    const {canvas} = current;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    delete canvas.dataset.marked;
    clear.disabled = true;
  });
  window.addEventListener('hashchange', showPrint);
  showPrint();
}

// Each removable canvas follows its print. No drawing data leaves this page.
function setupDrawing(canvas, clear) {
  let pointer = null;
  const ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineWidth = 12;
  function point(event) {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.left) * canvas.width / box.width,
      (event.clientY - box.top) * canvas.height / box.height];
  }
  canvas.addEventListener('pointerdown', event => {
    if (pointer !== null || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    pointer = event.pointerId;
    const [x, y] = point(event);
    ctx.strokeStyle = getComputedStyle(viewer.querySelector('.ink[aria-pressed="true"]')).getPropertyValue('--ink').trim();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + .01, y);
    ctx.stroke();
    canvas.dataset.marked = 'yes';
    clear.disabled = false;
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const [x, y] = point(event);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  });
  canvas.addEventListener('lostpointercapture', () => { pointer = null; });
}
