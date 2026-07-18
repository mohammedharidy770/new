import { loadState } from './storage.js';
import { formatDate } from './utils.js';
import { bootstrapApp } from './app.js';

bootstrapApp();

const state = loadState();
const welcomeName = document.getElementById('welcome-name');
const welcomeCopy = document.getElementById('welcome-copy');
const completedEl = document.getElementById('metric-completed');
const focusEl = document.getElementById('metric-focus');
const productivityEl = document.getElementById('metric-productivity');
const streakEl = document.getElementById('metric-streak');
const streakCountEl = document.getElementById('streak-count');
const ringEl = document.getElementById('productivity-ring');
const ringValueEl = ringEl?.querySelector('.ring-value');
const ringTitle = document.getElementById('ring-title');
const ringMessage = document.getElementById('ring-message');
const taskListEl = document.getElementById('dashboard-tasks');
const weeklyProgressEl = document.getElementById('weekly-progress');
const weeklyCopy = document.getElementById('weekly-copy');
const activityEl = document.getElementById('recent-activity');
const deadlinesEl = document.getElementById('upcoming-deadlines');

function calculateStreak() {
  const sessions = state.focusSessions || [];
  if (!sessions.length) return 0;
  const dates = new Set(sessions.map((session) => session.date));
  let streak = 0;
  const today = new Date();
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  for (let offset = 0; offset < 365; offset += 1) {
    const check = new Date(current);
    check.setDate(current.getDate() - offset);
    const key = check.toISOString().slice(0, 10);
    if (dates.has(key)) streak += 1; else if (streak > 0) break;
  }
  return streak;
}

function renderMetrics(tasks, completedTasks, focusMinutes, productivity, streak) {
  if (welcomeName) welcomeName.textContent = `Hello ${state.user?.name || 'there'}`;
  if (welcomeCopy) welcomeCopy.textContent = tasks.length ? 'Your system is evolving with each completed task.' : 'Your productivity system is ready to grow from zero.';
  if (completedEl) completedEl.textContent = String(completedTasks);
  if (focusEl) focusEl.textContent = `${focusMinutes}m`;
  if (productivityEl) productivityEl.textContent = `${productivity}%`;
  if (streakEl) streakEl.textContent = `${streak} days`;
  if (streakCountEl) streakCountEl.textContent = `${streak} days`;
}

function renderRing(productivity) {
  if (ringEl) {
    ringEl.style.background = `conic-gradient(var(--primary) ${Math.min(360, productivity * 3.6)}deg, var(--primary-soft) 0deg)`;
  }
  if (ringValueEl) ringValueEl.textContent = `${productivity}%`;
  if (ringTitle) ringTitle.textContent = productivity ? 'Momentum is building' : 'Your system is waiting';
  if (ringMessage) ringMessage.textContent = productivity ? 'Your habits are compounding into real progress.' : 'Build your first streak by completing tasks and starting focus sessions.';
}

function renderTasks(tasks) {
  if (!taskListEl) return;
  const topTasks = tasks.slice(0, 4);
  if (!topTasks.length) {
    taskListEl.innerHTML = '<div class="empty-state"><p class="muted">No tasks yet. Capture your first meaningful step.</p></div>';
    return;
  }
  taskListEl.innerHTML = topTasks.map((task) => `
    <div class="task-item ${task.completed ? 'is-complete' : ''}">
      <div>
        <strong class="task-title">${task.title}</strong>
        <div class="task-meta"><span class="priority-dot ${task.priority || 'low'}"></span><span>${task.priority || 'low'} priority</span></div>
      </div>
      <span class="badge ${task.completed ? 'success' : 'accent'}">${task.completed ? 'Done' : 'Active'}</span>
    </div>
  `).join('');
}

function renderWeekly(tasks) {
  if (!weeklyProgressEl) return;
  const target = Math.max(1, tasks.length || 1);
  const done = tasks.filter((task) => task.completed).length;
  const percent = Math.min(100, Math.round((done / target) * 100));
  weeklyProgressEl.style.width = `${percent}%`;
  if (weeklyCopy) weeklyCopy.textContent = `${done} of ${tasks.length || 0} completed this week.`;
}

function renderActivity() {
  if (!activityEl) return;
  const activities = (state.notifications || []).slice(0, 4);
  if (!activities.length) {
    activityEl.innerHTML = '<div class="empty-state"><p class="muted">No activity yet. Your momentum will appear here.</p></div>';
    return;
  }
  activityEl.innerHTML = activities.map((item) => `<div class="activity-item"><div>${item.message}</div><span class="muted">${formatDate(item.createdAt)}</span></div>`).join('');
}

function renderDeadlines(tasks) {
  if (!deadlinesEl) return;
  const coming = tasks.filter((task) => task.dueDate).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 3);
  if (!coming.length) {
    deadlinesEl.innerHTML = '<div class="empty-state"><p class="muted">No upcoming deadlines yet.</p></div>';
    return;
  }
  deadlinesEl.innerHTML = coming.map((task) => `<div class="activity-item"><div>${task.title}</div><span class="muted">${formatDate(task.dueDate)}</span></div>`).join('');
}

function renderDashboard() {
  const tasks = state.tasks || [];
  const activeTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed).length;
  const focusMinutes = (state.focusSessions || []).reduce((sum, session) => sum + (session.minutes || 0), 0);
  const productivity = activeTasks.length ? Math.round((completedTasks / Math.max(1, completedTasks + activeTasks.length)) * 100) : 0;
  const streak = calculateStreak();

  renderMetrics(tasks, completedTasks, focusMinutes, productivity, streak);
  renderRing(productivity);
  renderTasks(tasks);
  renderWeekly(tasks);
  renderActivity();
  renderDeadlines(tasks);
}

renderDashboard();
window.addEventListener('storage', renderDashboard);
