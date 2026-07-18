export function createMiniChart(container, values = [0, 0, 0, 0, 0, 0, 0]) {
  if (!container) return;
  container.innerHTML = values.map((value) => `<div class="chart-bar" style="height:${Math.max(8, value)}%"></div>`).join('');
}
