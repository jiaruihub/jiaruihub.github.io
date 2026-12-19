const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateRegret } = require('../bandits');

test('the first round where B is better gives zero regret', () => {
  assert.equal(calculateRegret(21), 0);
  for (let round = 1; round <= 40; round++) {
    if (round !== 21) assert.ok(calculateRegret(round) > 0);
  }
});

test('equally early and late switches cost the same', () => {
  for (let delta = 1; delta < 20; delta++) {
    const difference = calculateRegret(21 - delta) - calculateRegret(21 + delta);
    assert.ok(Math.abs(difference) < 1e-12);
  }
  assert.equal(calculateRegret(1).toFixed(2), '6.15');
});
