import { showToast } from './utils.js';

export function initCommandPalette() {
  const palette = document.getElementById('command-palette');
  const input = document.getElementById('command-input');
  const results = document.getElementById('command-results');
  const openButton = document.getElementById('open-command');

  if (!palette || !input || !results || !openButton) return;

  const actions = [
    { label: 'Go to Dashboard', href: 'index.html' },
    { label: 'Go to Tasks', href: 'tasks.html' },
    { label: 'Go to Focus', href: 'focus.html' },
    { label: 'Go to Analytics', href: 'analytics.html' },
    { label: 'Go to Settings', href: 'settings.html' }
  ];

  const openPalette = () => {
    palette.classList.remove('hidden');
    palette.showModal();
    input.focus();
    renderActions('');
  };

  const closePalette = () => {
    palette.classList.add('hidden');
    if (palette.open) palette.close();
  };

  openButton.addEventListener('click', openPalette);
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette();
    }
    if (event.key === 'Escape') closePalette();
  });

  palette.addEventListener('click', (event) => {
    if (event.target === palette) closePalette();
  });

  input.addEventListener('input', (event) => renderActions(event.target.value));
  const renderActions = (query) => {
    const normalized = query.toLowerCase();
    results.innerHTML = '';
    const filtered = actions.filter((action) => action.label.toLowerCase().includes(normalized));
    filtered.forEach((action) => {
      const item = document.createElement('button');
      item.className = 'command-item';
      item.textContent = action.label;
      item.addEventListener('click', () => {
        window.location.href = action.href;
        showToast(`Opened ${action.label}`);
      });
      results.appendChild(item);
    });
  };
}
