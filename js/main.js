/* Application bootstrap */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { registerPwa, BreakoutZeroApp } = BZ;

  registerPwa();

  window.addEventListener('DOMContentLoaded', () => {
    window.breakoutZero = new BreakoutZeroApp();
  }, { once: true });
})();
