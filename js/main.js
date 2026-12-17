/* Application bootstrap */

import { registerPwa } from './engine/pwa.js';
import { BreakoutZeroApp } from './app.js';

registerPwa();

window.addEventListener('DOMContentLoaded', () => {
  window.breakoutZero = new BreakoutZeroApp();
}, { once: true });
