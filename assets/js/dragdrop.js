export function enableDragAndDrop(container) {
  if (!container) return;
  container.addEventListener('dragstart', (event) => {
    const item = event.target.closest('.task-item');
    if (item) event.dataTransfer?.setData('text/plain', item.dataset.taskId || '');
  });

  container.addEventListener('dragover', (event) => event.preventDefault());
  container.addEventListener('drop', (event) => {
    event.preventDefault();
    const taskId = event.dataTransfer?.getData('text/plain');
    if (!taskId) return;
    const target = event.target.closest('.task-item');
    if (target) {
      const state = JSON.parse(localStorage.getItem('nuvio-data') || '{}');
      const task = (state.tasks || []).find((entry) => entry.id === taskId);
      if (task) {
        task.completed = !task.completed;
        localStorage.setItem('nuvio-data', JSON.stringify(state));
        window.dispatchEvent(new Event('nuvio:state-changed'));
      }
    }
  });
}
