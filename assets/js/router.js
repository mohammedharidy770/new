export function initRouter() {
  const page = document.body?.dataset?.page || 'dashboard';
  document.documentElement.dataset.page = page;
}
