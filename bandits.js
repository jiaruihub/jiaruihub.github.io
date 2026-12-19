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

if (typeof document !== 'undefined') setUpExample();
if (typeof module !== 'undefined') module.exports = { calculateRegret };
