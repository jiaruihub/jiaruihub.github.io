'use strict';

// A deliberately small classical example, independent of the papers' empirical results.
// Rows 1–20 favor A and rows 21–40 favor B, with the crossing between rounds.
function calculateRegret(firstB) {
  let regret = 0;
  for (let round = 1; round <= 40; round++) {
    const a = 0.8 - 0.6 * (round - 1) / 39;
    const b = 1 - a;
    regret += Math.max(a, b) - (round < firstB ? a : b);
  }
  return regret;
}

function setUpExample() {
  const dialog = document.getElementById('experiment');
  if (!dialog?.showModal) return;
  const slider = dialog.querySelector('input');
  const result = dialog.querySelector('#result');
  const shade = dialog.querySelector('.loss');
  const line = dialog.querySelector('.switch-line');

  function render() {
    const firstB = slider.valueAsNumber;
    const regret = calculateRegret(firstB);
    dialog.querySelector('output').value = firstB;
    // Draw the decision boundary halfway between the last A and the first B.
    const t = Math.max(0, (firstB - 1.5) / 39);
    const x = 40 + 380 * t;
    const y = 34 + 66 * t;
    shade.setAttribute('d', `M230 67 L${x} ${y} V${134 - y} Z`);
    line.setAttribute('d', `M${x} 12V122`);
    result.textContent = firstB === 21 ? 'Zero regret. You switch just as B takes the lead.' :
      `Regret is ${regret.toFixed(2)} points. You switch too ${firstB < 21 ? 'early' : 'late'}.`;
  }
  slider.addEventListener('input', render);
  render();
  document.querySelector('[data-dialog="experiment"]').hidden = false;
}

if (typeof document !== 'undefined') {
  setUpExample();
  enableResearchPage();
}
if (typeof module !== 'undefined') module.exports = { calculateRegret };

function enableResearchPage() {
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

  function revealPaper(hash) {
    const paper = document.getElementById(hash.slice(1));
    if (paper?.matches('details.paper')) paper.open = true;
  }
  // Reopen a manually closed summary even when the link matches the current URL.
  for (const link of document.querySelectorAll('.bibliography a[href^="#"]')) {
    link.addEventListener('click', () => revealPaper(link.hash));
  }
  window.addEventListener('hashchange', () => revealPaper(location.hash));
  revealPaper(location.hash);
}
