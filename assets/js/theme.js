import { loadState, saveState } from './storage.js';

export function applyTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('#theme-toggle').forEach((button) => {
    button.textContent = theme === 'dark' ? '☾' : '☀';
  });
}

export function initTheme() {
  const state = loadState();
  const theme = state.settings?.theme || 'light';
  applyTheme(theme);
  document.querySelectorAll('#theme-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      const next = document.body.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
      const updated = loadState();
      updated.settings.theme = next;
      updated.user.theme = next;
      saveState(updated);
    });
  });
}
