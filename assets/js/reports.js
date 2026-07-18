import { loadState, saveState } from './storage.js';

export function generateReport() {
  const state = loadState();
  const tasks = state.tasks || [];
  const completed = tasks.filter((task) => task.completed).length;
  const report = {
    id: `${Date.now()}`,
    message: completed ? `Completed ${completed} tasks in the current cycle.` : 'No tasks completed yet.',
    createdAt: new Date().toISOString()
  };
  state.reports = [report, ...(state.reports || [])].slice(0, 5);
  saveState(state);
  return report;
}
