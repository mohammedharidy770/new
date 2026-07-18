import { loadState, saveState } from './storage.js';
import { createId, showToast } from './utils.js';
import { bootstrapApp } from './app.js';
import { unlockAchievements } from './achievements.js';
import { generateReport } from './reports.js';

bootstrapApp();

const state = loadState();
const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descriptionInput = document.getElementById('task-description');
const priorityInput = document.getElementById('task-priority');
const dueDateInput = document.getElementById('task-due-date');
const searchInput = document.getElementById('task-search');
const filterSelect = document.getElementById('task-filter');
const tasksList = document.getElementById('tasks-list');

function persistAndRender() {
  saveState(state);
  renderTasks();
}

function renderTasks() {
  const query = (searchInput?.value || '').toLowerCase();
  const filter = filterSelect?.value || 'all';
  let tasks = state.tasks || [];
  if (filter === 'active') tasks = tasks.filter((task) => !task.completed);
  if (filter === 'completed') tasks = tasks.filter((task) => task.completed);
  if (query) tasks = tasks.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(query));

  if (!tasks.length) {
    tasksList.innerHTML = '<div class="empty-state"><p class="muted">No tasks yet. Capture your first meaningful step.</p></div>';
    return;
  }

  tasksList.innerHTML = tasks.map((task) => `
    <div class="task-item ${task.completed ? 'is-complete' : ''}" data-task-id="${task.id}">
      <div>
        <strong class="task-title">${task.title}</strong>
        <div class="task-meta"><span class="priority-dot ${task.priority || 'low'}"></span><span>${task.priority || 'low'} priority</span>${task.dueDate ? `<span>• ${task.dueDate}</span>` : ''}</div>
        ${task.description ? `<p class="muted">${task.description}</p>` : ''}
      </div>
      <div class="task-actions">
        <button data-action="complete">${task.completed ? 'Undo' : 'Complete'}</button>
        <button data-action="delete">Delete</button>
      </div>
    </div>
  `).join('');
}

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  const task = {
    id: createId('task'),
    title,
    description: descriptionInput.value.trim(),
    priority: priorityInput.value,
    dueDate: dueDateInput.value,
    completed: false,
    createdAt: new Date().toISOString()
  };
  state.tasks.unshift(task);
  state.notifications = [{ message: `Task created: ${task.title}`, createdAt: new Date().toISOString() }, ...(state.notifications || [])].slice(0, 8);
  unlockAchievements();
  generateReport();
  titleInput.value = '';
  descriptionInput.value = '';
  dueDateInput.value = '';
  persistAndRender();
  showToast('Task added', 'success');
});

searchInput?.addEventListener('input', renderTasks);
filterSelect?.addEventListener('change', renderTasks);

tasksList?.addEventListener('click', (event) => {
  const target = event.target instanceof HTMLElement ? event.target : null;
  const action = target?.dataset.action;
  const item = target?.closest('.task-item');
  const taskId = item?.dataset.taskId;
  if (!taskId || !action) return;
  const task = state.tasks.find((entry) => entry.id === taskId);
  if (!task) return;
  let toastMessage = 'Task updated';
  if (action === 'complete') {
    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : '';
    state.notifications = [{ message: task.completed ? `Completed: ${task.title}` : `Reopened: ${task.title}`, createdAt: new Date().toISOString() }, ...(state.notifications || [])].slice(0, 8);
    toastMessage = task.completed ? 'Task completed' : 'Task reopened';
  }
  if (action === 'delete') {
    state.tasks = state.tasks.filter((entry) => entry.id !== taskId);
    state.notifications = [{ message: `Deleted: ${task.title}`, createdAt: new Date().toISOString() }, ...(state.notifications || [])].slice(0, 8);
    toastMessage = 'Task deleted';
  }
  unlockAchievements();
  generateReport();
  persistAndRender();
  showToast(toastMessage, 'success');
});

renderTasks();
window.addEventListener('storage', renderTasks);
window.addEventListener('nuvio:state-changed', renderTasks);
