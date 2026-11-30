(() => {
  'use strict';

  const storageKey = 'koalaclock-theme';
  const root = document.documentElement;
  let theme = 'dark';

  try {
    if (localStorage.getItem(storageKey) === 'light') theme = 'light';
  } catch { /* Theme selection remains available when storage is blocked. */ }

  root.dataset.theme = theme;

  function updateButton() {
    const label = theme === 'dark' ? 'Claro' : 'Escuro';
    document.getElementById('theme-label').textContent = label;
    document.getElementById('theme-toggle').setAttribute('aria-label', 'Ativar tema ' + label.toLowerCase());
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0c0c0e' : '#f7f7f9';
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateButton();
    document.getElementById('theme-toggle').addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      try { localStorage.setItem(storageKey, theme); } catch { /* Keep the selected theme for this visit. */ }
      updateButton();
    });
  });
})();
