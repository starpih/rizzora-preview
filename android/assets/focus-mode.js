/* Show focus rings for deliberate keyboard navigation, not page-entry autofocus. */
(() => {
  const root = document.documentElement;
  const navigationKeys = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']);
  document.addEventListener('pointerdown', () => {
    root.dataset.focusMode = 'pointer';
  }, { capture:true, passive:true });
  document.addEventListener('keydown', event => {
    if (navigationKeys.has(event.key) && !event.altKey && !event.ctrlKey && !event.metaKey) {
      root.dataset.focusMode = 'keyboard';
    }
  }, true);
})();
