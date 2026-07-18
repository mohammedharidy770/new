import { loadState, saveState } from './storage.js';
import { bootstrapApp } from './app.js';
import { showToast } from './utils.js';

bootstrapApp();

const state = loadState();
const timerDisplay = document.getElementById('timer-display');
const startButton = document.getElementById('start-timer');
const resetButton = document.getElementById('reset-timer');
const skipButton = document.getElementById('skip-timer');
const modeButtons = Array.from(document.querySelectorAll('.mode-chip'));
const soundButtons = Array.from(document.querySelectorAll('.ambient-chip'));
const sessionHistory = document.getElementById('session-history');
const focusStats = document.getElementById('focus-stats');

let mode = 'pomodoro';
let sound = 'none';
let timerSeconds = 25 * 60;
let intervalId = null;
let running = false;

function getModeDuration(modeName) {
  if (modeName === 'short') return 5 * 60;
  if (modeName === 'long') return 15 * 60;
  return 25 * 60;
}

function renderTimer() {
  const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const seconds = String(timerSeconds % 60).padStart(2, '0');
  if (timerDisplay) timerDisplay.textContent = `${minutes}:${seconds}`;
}

function resetTimer() {
  running = false;
  if (intervalId) clearInterval(intervalId);
  timerSeconds = getModeDuration(mode);
  renderTimer();
}

function renderHistory() {
  const sessions = (state.focusSessions || []).slice(0, 5);
  if (!sessionHistory) return;
  if (!sessions.length) {
    sessionHistory.innerHTML = '<div class="empty-state"><p class="muted">No focus sessions yet.</p></div>';
    return;
  }
  sessionHistory.innerHTML = sessions.map((session) => `<div class="stat-item"><div>${session.mode} session</div><span class="muted">${session.minutes}m</span></div>`).join('');
}

function renderStats() {
  const totalMinutes = (state.focusSessions || []).reduce((sum, session) => sum + (session.minutes || 0), 0);
  const completedSessions = (state.focusSessions || []).length;
  if (!focusStats) return;
  focusStats.innerHTML = `
    <div class="stat-item"><div>Focus minutes</div><span>${totalMinutes}m</span></div>
    <div class="stat-item"><div>Completed sessions</div><span>${completedSessions}</span></div>
    <div class="stat-item"><div>Current mode</div><span>${mode}</span></div>
  `;
}

function startTimer() {
  if (running) return;
  running = true;
  intervalId = setInterval(() => {
    timerSeconds -= 1;
    renderTimer();
    if (timerSeconds <= 0) {
      clearInterval(intervalId);
      const session = {
        id: `${Date.now()}`,
        mode,
        minutes: getModeDuration(mode),
        date: new Date().toISOString().slice(0, 10)
      };
      state.focusSessions.unshift(session);
      state.analytics.focusMinutes += getModeDuration(mode);
      state.notifications = [{ message: `Focus session completed: ${mode}`, createdAt: new Date().toISOString() }, ...(state.notifications || [])].slice(0, 8);
      saveState(state);
      renderHistory();
      renderStats();
      showToast('Focus session complete', 'success');
      resetTimer();
    }
  }, 1000);
}

modeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    modeButtons.forEach((item) => item.classList.toggle('active', item === button));
    resetTimer();
  });
});

soundButtons.forEach((button) => {
  button.addEventListener('click', () => {
    sound = button.dataset.sound;
    soundButtons.forEach((item) => item.classList.toggle('active', item === button));
    showToast(`Ambient sound set to ${sound}`);
  });
});

startButton?.addEventListener('click', () => {
  startTimer();
  showToast('Focus timer running', 'info');
});
resetButton?.addEventListener('click', () => {
  resetTimer();
  showToast('Focus timer reset', 'info');
});
skipButton?.addEventListener('click', () => {
  resetTimer();
  showToast('Session skipped', 'info');
});

renderTimer();
renderHistory();
renderStats();
window.addEventListener('storage', () => {
  renderHistory();
  renderStats();
});
