/* Native top-layer modal dialog controller with light-dismiss progressive fallback */

import { iconMarkup, escapeHtml } from '../engine/format.js';

export class DialogController {
  constructor(dialogEl, onOpenChange) {
    this.el = dialogEl;
    this.onOpenChange = onOpenChange;
    this.allowClose = true;
    this.setupFallback();
  }

  setupFallback() {
    this.el.addEventListener('cancel', (e) => {
      if (!this.allowClose) {
        e.preventDefault();
      }
    });

    this.el.addEventListener('close', () => {
      this.el.returnValue = '';
      if (this.onOpenChange) this.onOpenChange(false);
    });

    /* Light-dismiss fallback when closedBy is not supported natively */
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = this.el.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      this.el.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      this.el.addEventListener('pointerup', (e) => {
        if (this.allowClose && pressedOutside && isOutside(e)) {
          this.close();
        }
      });
    }
  }

  open(options) {
    const {
      title = '',
      subtitle = '',
      icon = 'menu',
      size = 'normal',
      allowClose = true,
      bodyHtml = '',
      footHtml = ''
    } = options;

    this.allowClose = allowClose;
    this.el.className = size === 'wide'
      ? 'm3dialog wide'
      : size === 'full'
        ? 'm3dialog full'
        : 'm3dialog';

    if ('closedBy' in HTMLDialogElement.prototype) {
      this.el.setAttribute('closedby', allowClose ? 'any' : 'none');
    }

    const closeBtn = allowClose
      ? `<button type="button" class="btn ghost icononly" id="dlgclosebtn" aria-label="Close dialog">${iconMarkup('close')}</button>`
      : '';

    this.el.innerHTML = `
      <header class="dlghead">
        <div class="dlgtitlewrap">
          <span class="cardicon">${iconMarkup(icon)}</span>
          <div>
            <h1 class="dlgtitle" id="dlgheading">${escapeHtml(title)}</h1>
            ${subtitle ? `<p class="dlgsub">${escapeHtml(subtitle)}</p>` : ''}
          </div>
        </div>
        ${closeBtn}
      </header>
      <div class="dlgbody" id="dlgbody">${bodyHtml}</div>
      ${footHtml ? `<footer class="dlgfoot" id="dlgfoot">${footHtml}</footer>` : ''}
    `;

    const cbtn = this.el.querySelector('#dlgclosebtn');
    if (cbtn) cbtn.addEventListener('click', () => this.close());

    if (!this.el.open) {
      this.el.showModal();
    }
    if (this.onOpenChange) this.onOpenChange(true);
    return {
      body: this.el.querySelector('#dlgbody'),
      foot: this.el.querySelector('#dlgfoot')
    };
  }

  close() {
    if (this.el.open) {
      this.el.close();
    }
  }

  isOpen() {
    return this.el.open;
  }
}
