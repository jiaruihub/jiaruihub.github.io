const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const script = readFileSync(require.resolve('../site.js'), 'utf8');
const recipient = ['hubery.hu', 'colorado.edu'].join('@');

// Exercise the actual shared script without invoking an installed mail client.
function visit(kind, onHomepage = true) {
  const drafts = [];
  const hint = { textContent: 'Instructions', classList: { add() {} } };
  const theme = { addEventListener() {}, setAttribute() {} };
  const link = {
    dataset: { contact: kind },
    addEventListener(type, handle) { this[type] = handle; }
  };
  const document = {
    body: { id: onHomepage ? 'about' : 'project' },
    documentElement: { dataset: {} },
    getElementById: id => id === 'contact' && onHomepage ? hint : null,
    querySelector: selector => selector === '.theme' ? theme : null,
    querySelectorAll: selector => selector === 'a[data-contact]' ? [link] : []
  };
  const location = { protocol: 'https:', assign: url => drafts.push(url) };
  runInNewContext(script, { document, location, window: { location, addEventListener() {} } });
  return { link, drafts, hint };
}

test('contact details stay hidden until a visitor activates a link', () => {
  const { link, drafts, hint } = visit('email');
  link.click({ isTrusted: false });
  link.click({ isTrusted: true, metaKey: true });
  assert.equal(hint.textContent, 'Instructions');
  assert.deepEqual(drafts, []);
});

test('Email and CV open the right drafts and leave a copyable address on About', () => {
  for (const kind of ['email', 'cv']) {
    const { link, drafts, hint } = visit(kind);
    let prevented = false;
    link.click({ isTrusted: true, preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(hint.textContent, recipient);
    const subject = kind === 'cv' ? '?subject=CV%20request' : '';
    assert.deepEqual(drafts, ['mailto:' + recipient + subject]);
  }
});

test('footer links also work without the homepage hint', () => {
  const { link, drafts } = visit('email', false);
  link.click({ isTrusted: true, preventDefault() {} });
  assert.equal(link.textContent, recipient);
  assert.deepEqual(drafts, ['mailto:' + recipient]);
});
