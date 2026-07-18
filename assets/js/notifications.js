import { loadState, saveState } from './storage.js';
import { showToast } from './utils.js';

export function notify(message, type = 'info') {
  const state = loadState();
  state.notifications = [{ message, createdAt: new Date().toISOString() }, ...(state.notifications || [])].slice(0, 8);
  saveState(state);
  showToast(message, type);
}
