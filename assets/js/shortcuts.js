export function initShortcuts() {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.querySelectorAll('dialog').forEach((dialog) => {
        if (dialog.open) dialog.close();
      });
    }
  });
}
