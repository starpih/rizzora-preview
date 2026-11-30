/* Show focus rings for deliberate keyboard navigation, not page-entry autofocus. */
(() => {
  const root = document.documentElement;
  const navigationKeys = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']);
  let navigatingFocus = false, navigationTimer;
  document.addEventListener('pointerdown', () => {
    root.dataset.focusMode = 'pointer';
    navigatingFocus = false;
  }, { capture:true, passive:true });
  document.addEventListener('keydown', event => {
    navigatingFocus = false;
    clearTimeout(navigationTimer);
    if (navigationKeys.has(event.key) && !event.altKey && !event.ctrlKey && !event.metaKey) {
      root.dataset.focusMode = 'keyboard';
      navigatingFocus = true;
      document.activeElement?.removeAttribute('data-auto-focus');
      navigationTimer = setTimeout(() => { navigatingFocus = false; }, 0);
    }
  }, true);
  document.addEventListener('focusin', event => {
    if (navigatingFocus) event.target.removeAttribute('data-auto-focus');
    else event.target.setAttribute('data-auto-focus', 'true');
  }, true);
  document.addEventListener('focusout', event => event.target.removeAttribute('data-auto-focus'), true);
})();
