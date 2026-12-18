/* Full-page Material 3 view controller backed by top-layer native dialog with scroll preservation */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { iconMarkup, escapeHtml } = BZ;

  class DialogController {
    constructor(dialogEl, onOpenChange) {
      this.el = dialogEl;
      this.onOpenChange = onOpenChange;
      this.allowClose = true;
      this.setupEvents();
    }

    setupEvents() {
      this.el.addEventListener('cancel', (e) => {
        if (!this.allowClose) {
          e.preventDefault();
        }
      });

      this.el.addEventListener('close', () => {
        this.el.returnValue = '';
        if (this.onOpenChange) this.onOpenChange(false);
      });
    }

    getScrollTop() {
      return this.el.querySelector('.dlgbody')?.scrollTop || 0;
    }

    open(options) {
      const {
        title = '',
        subtitle = '',
        size = 'normal',
        allowClose = true,
        hideHeader = false,
        bodyHtml = '',
        footHtml = '',
        preserveScroll = false
      } = options;

      const prevScroll = preserveScroll && this.el.open ? this.getScrollTop() : 0;

      this.allowClose = allowClose;
      const sizeCls = size === 'wide' ? ' wide' : size === 'full' ? ' full' : '';
      this.el.className = `m3dialog${sizeCls}${hideHeader ? ' nohead' : ''}`;

      if ('closedBy' in HTMLDialogElement.prototype) {
        this.el.setAttribute('closedby', allowClose ? 'closerequest' : 'none');
      }

      const closeBtn = allowClose
        ? `<button type="button" class="btn ghost sm icononly" id="dlgclosebtn" aria-label="Back to game">${iconMarkup('close', 'sm')}</button>`
        : '';

      const headHtml = hideHeader
        ? `<h1 class="visuallyhidden" id="dlgheading">${escapeHtml(title)}</h1>`
        : `
          <header class="dlghead">
            <div class="dlgheadinner">
              <div class="dlgtitlewrap">
                <h1 class="dlgtitle" id="dlgheading">${escapeHtml(title)}</h1>
                ${subtitle ? `<p class="dlgsub">${escapeHtml(subtitle)}</p>` : ''}
              </div>
              ${closeBtn}
            </div>
          </header>
        `;

      this.el.innerHTML = `
        ${headHtml}
        <div class="dlgbody">
          <div class="dlgbodyinner" id="dlgbody">${bodyHtml}</div>
        </div>
        ${footHtml ? `<footer class="dlgfoot"><div class="dlgfootinner" id="dlgfoot">${footHtml}</div></footer>` : ''}
      `;

      const cbtn = this.el.querySelector('#dlgclosebtn');
      if (cbtn) cbtn.addEventListener('click', () => this.close());

      if (!this.el.open) {
        this.el.showModal();
      }

      if (preserveScroll && prevScroll > 0) {
        const scroller = this.el.querySelector('.dlgbody');
        if (scroller) scroller.scrollTop = prevScroll;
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

  Object.assign(BZ, { DialogController });
})();
