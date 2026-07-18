import { initTheme } from './theme.js';
import { initLanguage } from './language.js';
import { initCommandPalette } from './command-palette.js';
import { initRouter } from './router.js';
import { initShortcuts } from './shortcuts.js';
import { loadState, saveState } from './storage.js';
import { showToast } from './utils.js';

export function bootstrapApp() {
  initTheme();
  initLanguage();
  initCommandPalette();
  initRouter();
  initShortcuts();
  const state = loadState();
  if (!state.dashboard?.welcomeSeen) {
    showToast('Welcome to Nuvio — your empty workspace is ready.', 'info');
    state.dashboard.welcomeSeen = true;
    saveState(state);
  }
}

bootstrapApp();
