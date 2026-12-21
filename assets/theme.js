// Apply the saved theme before the first paint, even on the Playground.
try {
  if (localStorage.getItem('hubery.theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch {}
