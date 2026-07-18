import { loadState, saveState } from './storage.js';
import { bootstrapApp } from './app.js';
import { showToast } from './utils.js';

bootstrapApp();

const state = loadState();
const themeSelect = document.getElementById('theme-select');
const languageSelect = document.getElementById('language-select');
const exportButton = document.getElementById('export-data');
const resetButton = document.getElementById('reset-app');

function syncSelects() {
  if (themeSelect) themeSelect.value = state.settings?.theme || 'light';
  if (languageSelect) languageSelect.value = state.settings?.language || 'en';
}

themeSelect?.addEventListener('change', (event) => {
  state.settings.theme = event.target.value;
  state.user.theme = event.target.value;
  saveState(state);
  showToast('Theme updated', 'success');
});

languageSelect?.addEventListener('change', (event) => {
  state.settings.language = event.target.value;
  state.user.language = event.target.value;
  saveState(state);
  showToast('Language updated', 'success');
});

exportButton?.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nuvio-export.json';
  link.click();
  URL.revokeObjectURL(url);
  showToast('Data exported', 'success');
});

resetButton?.addEventListener('click', () => {
  if (!confirm('Reset Nuvio and clear all saved data?')) return;
  const resetState = {
    user: { name: 'Alex', theme: 'light', language: 'en' },
    settings: { theme: 'light', language: 'en' },
    tasks: [],
    dashboard: { welcomeSeen: false },
    analytics: { weeklyProductivity: [0, 0, 0, 0, 0, 0, 0], focusMinutes: 0 },
    focusSessions: [],
    achievements: [],
    reports: [],
    notifications: []
  };
  saveState(resetState);
  showToast('Application reset', 'success');
  window.location.reload();
});

syncSelects();
