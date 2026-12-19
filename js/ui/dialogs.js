/* Fullscreen native dialog controller that keeps scroll position */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { iconMarkup, escapeHtml } = BZ;

  class DialogController {
    constructor(dialogEl, onOpenChange) {
      this.el = dialogEl;
      this.onOpenChange = onOpenChange;
      this.allowClose = true;
      this.currentId = '';
      this.scrollMemo = new Map();
      this.lastFocusIdx = null;
      this.setupEvents();
    }

    setupEvents() {
      this.el.addEventListener('cancel', (e) => {
        if (!this.allowClose) {
          e.preventDefault();
        }
      });

      this.el.addEventListener('click', (e) => {
        const btn = e.target?.closest?.('button');
        if (!btn) return;
        const buttons = [...this.el.querySelectorAll('button')];
        const idx = buttons.indexOf(btn);
        if (idx >= 0) this.lastFocusIdx = idx;
      }, true);

      this.el.addEventListener('close', () => {
        this.rememberScroll();
        this.detachToastRegion();
        this.el.returnValue = '';
        if (this.onOpenChange) this.onOpenChange(false);
      });
    }

    detachToastRegion() {
      const region = document.getElementById('toastregion');
      if (region && region.parentElement === this.el) {
        document.body.appendChild(region);
      }
    }

    attachToastRegion() {
      const region = document.getElementById('toastregion');
      if (region && this.el.open && region.parentElement !== this.el) {
        this.el.appendChild(region);
      }
    }

    rememberScroll() {
      if (this.currentId && this.el.open) {
        this.scrollMemo.set(this.currentId, this.getScrollTop());
      }
    }

    getScrollTop() {
      return this.el.querySelector('.dlgbody')?.scrollTop || 0;
    }

    open(options) {
      const {
        id = '',
        title = '',
        subtitle = '',
        size = 'normal',
        allowClose = true,
        hideHeader = false,
        bodyHtml = '',
        footHtml = '',
        headLeftHtml = '',
        stackTitle = false,
        preserveScroll = false,
        restoreScroll = false
      } = options;

      this.rememberScroll();
      const prevScroll = preserveScroll && this.el.open
        ? this.getScrollTop()
        : (restoreScroll && id ? (this.scrollMemo.get(id) || 0) : 0);
      const restoreFocusIdx = preserveScroll && this.el.open && id && id === this.currentId
        ? this.lastFocusIdx
        : null;
      this.currentId = id;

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
        : stackTitle
          ? `
            <header class="dlghead">
              <div class="dlgheadstack">
                <div class="dlgheadtop">
                  <div class="dlgheadleft">${headLeftHtml}</div>
                  ${closeBtn}
                </div>
                <div class="dlgtitlewrap">
                  <h1 class="dlgtitle" id="dlgheading">${escapeHtml(title)}</h1>
                  ${subtitle ? `<p class="dlgsub">${escapeHtml(subtitle)}</p>` : ''}
                </div>
              </div>
            </header>
          `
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

      this.detachToastRegion();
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
      this.attachToastRegion();

      if ((preserveScroll || restoreScroll) && prevScroll > 0) {
        const scroller = this.el.querySelector('.dlgbody');
        if (scroller) scroller.scrollTop = prevScroll;
      }

      if (restoreFocusIdx !== null) {
        const buttons = this.el.querySelectorAll('button:not(:disabled)');
        const target = buttons[restoreFocusIdx];
        if (target) target.focus({ preventScroll: true });
      }

      if (this.onOpenChange) this.onOpenChange(true);
      return {
        head: this.el.querySelector('.dlghead'),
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

  function openConfirmDialog(dialogs, opts = {}) {
    const {
      title = 'Are you sure?',
      subtitle = '',
      message = '',
      confirmLabel = 'Confirm',
      cancelLabel = 'Cancel',
      danger = false
    } = opts;
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      const { body, foot } = dialogs.open({
        title,
        subtitle,
        size: 'normal',
        allowClose: true,
        bodyHtml: `<p class="cardsub" style="font-size:0.9rem;line-height:1.5;color:var(--md-on-surface-var)">${escapeHtml(message)}</p>`,
        footHtml: `
          <button type="button" class="btn ghost" id="cfmcancel">${escapeHtml(cancelLabel)}</button>
          <button type="button" class="btn ${danger ? 'danger' : 'primary'}" id="cfmok">${escapeHtml(confirmLabel)}</button>
        `
      });
      const onCancel = () => {
        dialogs.el.removeEventListener('cancel', onCancel);
        done(false);
      };
      dialogs.el.addEventListener('cancel', onCancel, { once: true });
      foot.querySelector('#cfmcancel')?.addEventListener('click', () => {
        dialogs.el.removeEventListener('cancel', onCancel);
        dialogs.close();
        done(false);
      });
      foot.querySelector('#cfmok')?.addEventListener('click', () => {
        dialogs.el.removeEventListener('cancel', onCancel);
        dialogs.close();
        done(true);
      });
      body.ownerDocument.getElementById('dlgclosebtn')?.addEventListener('click', () => {
        dialogs.el.removeEventListener('cancel', onCancel);
        done(false);
      }, { once: true });
    });
  }

  Object.assign(BZ, { DialogController, openConfirmDialog });
})();
