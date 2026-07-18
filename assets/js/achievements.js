import { loadState, saveState } from './storage.js';

export function unlockAchievements() {
  const state = loadState();
  const tasks = state.tasks || [];
  const completed = tasks.filter((task) => task.completed).length;
  const achievements = [];
  if (completed >= 1) achievements.push({ id: 'first-step', name: 'First Step', unlocked: true });
  if (completed >= 5) achievements.push({ id: 'flow-state', name: 'Flow State', unlocked: true });
  state.achievements = achievements;
  saveState(state);
}
