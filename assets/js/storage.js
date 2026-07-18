const STORAGE_KEY = 'nuvio-data';
const defaultState = {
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

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    const defaultUser = structuredClone(defaultState.user);
    const defaultSettings = structuredClone(defaultState.settings);
    const user = parsed.user ? { ...defaultUser, ...parsed.user } : defaultUser;
    const settings = parsed.settings ? { ...defaultSettings, ...parsed.settings } : defaultSettings;
    const analytics = parsed.analytics ? { ...structuredClone(defaultState.analytics), ...parsed.analytics } : structuredClone(defaultState.analytics);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      user,
      settings,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      analytics,
      focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : []
    };
  } catch {
    return structuredClone(defaultState);
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event('nuvio:state-changed'));
}

export function getState() {
  return loadState();
}

export function updateState(updater) {
  const next = loadState();
  const updated = updater(next);
  saveState(updated);
  return updated;
}

export function subscribe(callback) {
  callback(loadState());
  window.addEventListener('storage', () => callback(loadState()));
  return () => window.removeEventListener('storage', callback);
}
