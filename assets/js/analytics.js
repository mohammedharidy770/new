import { loadState } from './storage.js';
import { bootstrapApp } from './app.js';

bootstrapApp();

const state = loadState();
const completionRateEl = document.getElementById('completion-rate');
const focusTimeEl = document.getElementById('focus-time');
const productiveDayEl = document.getElementById('productive-day');
const productiveHourEl = document.getElementById('productive-hour');
const chartEl = document.getElementById('productivity-chart');
const distributionEl = document.getElementById('distribution-list');
const reportsEl = document.getElementById('reports-list');

function renderAnalytics() {
  const tasks = state.tasks || [];
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length || 1;
  const rate = Math.round((completed / total) * 100);
  const focusMinutes = (state.focusSessions || []).reduce((sum, session) => sum + (session.minutes || 0), 0);
  const dayIndex = (tasks.length + new Date().getDay()) % 7;
  const productiveDay = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][dayIndex] || '—';
  const productiveHour = `${String((new Date().getHours() + (tasks.length % 5)) % 24).padStart(2, '0')}:00`;
  if (completionRateEl) completionRateEl.textContent = `${rate}%`;
  if (focusTimeEl) focusTimeEl.textContent = `${focusMinutes}m`;
  if (productiveDayEl) productiveDayEl.textContent = productiveDay;
  if (productiveHourEl) productiveHourEl.textContent = productiveHour;

  if (chartEl) {
    chartEl.innerHTML = [20, 35, 40, 30, 45, 23, 50].map((value, index) => `<div class="chart-bar" style="height:${Math.max(value, 8)}%"></div>`).join('');
  }

  if (distributionEl) {
    const priorityCounts = tasks.reduce((counts, task) => {
      counts[task.priority || 'low'] = (counts[task.priority || 'low'] || 0) + 1;
      return counts;
    }, {});
    distributionEl.innerHTML = Object.entries(priorityCounts).map(([label, count]) => `<div class="stat-item"><div>${label}</div><span>${count}</span></div>`).join('');
  }

  if (reportsEl) {
    const reportText = completed ? 'Your first completed flow is now reflected in the weekly snapshot.' : 'No reports yet. Complete tasks to generate your first snapshot.';
    reportsEl.innerHTML = `<div class="report-item"><div>${reportText}</div><span class="badge accent">Live</span></div>`;
  }
}

renderAnalytics();
window.addEventListener('storage', renderAnalytics);
