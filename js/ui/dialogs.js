/* Fullscreen native dialog controller that keeps scroll position */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { iconMarkup, escapeHtml } = BZ;

  class DialogController {
    constructor(dialogEl, onOpenChange, onUserClose = null) {
      this.el = dialogEl;
      this.onOpenChange = onOpenChange;
      this.onUserClose = onUserClose;
      this.allowClose = true;
      this.onClose = null;
      this.currentId = '';
      this.lastHeadHtml = null;
      this.scrollMemo = new Map();
      this.subScrollMemo = new Map();
      this.lastFocusIdx = null;
      this.setupEvents();
    }

    setupEvents() {
      this.el.addEventListener('cancel', (e) => {
        if (!this.allowClose) {
          e.preventDefault();
        } else if (this.onClose) {
          e.preventDefault();
          this.onClose();
        } else if (this.onUserClose?.()) {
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

    ensureShell() {
      let head = this.el.querySelector(':scope > .dlghead');
      let scroller = this.el.querySelector(':scope > .dlgbody');
      let body = scroller?.querySelector(':scope > .dlgbodyinner');
      let foot = this.el.querySelector(':scope > .dlgfoot');
      let footInner = foot?.querySelector(':scope > .dlgfootinner');

      if (!head || !scroller || !body || !foot || !footInner) {
        this.detachToastRegion();
        head = document.createElement('header');
        head.className = 'dlghead';
        scroller = document.createElement('div');
        scroller.className = 'dlgbody';
        body = document.createElement('div');
        body.className = 'dlgbodyinner';
        body.id = 'dlgbody';
        scroller.appendChild(body);
        foot = document.createElement('footer');
        foot.className = 'dlgfoot';
        footInner = document.createElement('div');
        footInner.className = 'dlgfootinner';
        footInner.id = 'dlgfoot';
        foot.appendChild(footInner);
        this.el.replaceChildren(head, scroller, foot);
        this.lastHeadHtml = null;
      }
      return { head, scroller, body, foot, footInner };
    }

    rememberScroll() {
      if (this.currentId && this.el.open) {
        this.scrollMemo.set(this.currentId, this.getScrollTop());
        this.subScrollMemo.set(this.currentId, this.getSubScrolls());
      }
    }

    getScrollTop() {
      return this.el.querySelector('.dlgbody')?.scrollTop || 0;
    }

    getSubScrolls() {
      return {
        tabs: this.el.querySelector('.tabs')?.scrollLeft || 0,
        upcoming: this.el.querySelector('.upcomingstrip')?.scrollLeft || 0,
        customlist: this.el.querySelector('.customlist')?.scrollTop || 0,
        tablewrap: this.el.querySelector('.tablewrap')?.scrollLeft || 0
      };
    }

    applySubScrolls(subs) {
      if (!subs) return;
      const setProp = (sel, prop, val) => {
        if (val === undefined) return;
        const el = this.el.querySelector(sel);
        if (el && el[prop] !== val) el[prop] = val;
      };
      setProp('.tabs', 'scrollLeft', subs.tabs);
      setProp('.upcomingstrip', 'scrollLeft', subs.upcoming);
      setProp('.customlist', 'scrollTop', subs.customlist);
      setProp('.tablewrap', 'scrollLeft', subs.tablewrap);
    }

    open(options) {
      const {
        id = '',
        title = '',
        subtitle = '',
        size = 'normal',
        allowClose = true,
        closeLabel = 'Back to menu',
        onClose = null,
        hideHeader = false,
        bodyHtml = '',
        footHtml = '',
        headLeftHtml = '',
        headRightHtml = '',
        stackTitle = false,
        preserveScroll = false,
        restoreScroll = false
      } = options;

      const prevId = this.currentId;
      const wasOpen = this.el.open;
      const sameId = Boolean(id && id === prevId && wasOpen);
      const liveSubs = sameId ? this.getSubScrolls() : null;
      this.rememberScroll();
      const prevScroll = preserveScroll && wasOpen
        ? this.getScrollTop()
        : (restoreScroll && id ? (this.scrollMemo.get(id) || 0) : 0);
      const memoSubs = id ? this.subScrollMemo.get(id) : null;
      const targetSubs = preserveScroll && wasOpen
        ? liveSubs
        : (restoreScroll ? memoSubs : (sameId && liveSubs ? { tabs: liveSubs.tabs } : null));
      const restoreFocusIdx = preserveScroll && sameId
        ? this.lastFocusIdx
        : null;
      this.currentId = id;
      this.allowClose = allowClose;
      this.onClose = onClose;

      const sizeCls = size === 'wide' ? ' wide' : size === 'full' ? ' full' : '';
      const nextCls = `m3dialog${sizeCls}${hideHeader ? ' nohead' : ''}`;
      if (this.el.className !== nextCls) {
        this.el.className = nextCls;
      }

      if ('closedBy' in HTMLDialogElement.prototype) {
        const closedBy = allowClose ? 'closerequest' : 'none';
        if (this.el.getAttribute('closedby') !== closedBy) {
          this.el.setAttribute('closedby', closedBy);
        }
      }

      const closeBtn = allowClose
        ? `<button type="button" class="btn ghost sm icononly" id="dlgclosebtn" aria-label="${escapeHtml(closeLabel)}" title="${escapeHtml(closeLabel)}">${iconMarkup('close', 'sm')}</button>`
        : '';

      const headRight = (headRightHtml || closeBtn)
        ? `<div class="dlgheadright">${headRightHtml}${closeBtn}</div>`
        : '';

      const headHtml = hideHeader
        ? `<h1 class="visuallyhidden" id="dlgheading">${escapeHtml(title)}</h1>`
        : stackTitle
          ? `
            <div class="dlgheadstack">
              <div class="dlgheadtop">
                <div class="dlgheadleft">${headLeftHtml}</div>
                ${headRight}
              </div>
              <div class="dlgtitlewrap">
                <h1 class="dlgtitle" id="dlgheading">${escapeHtml(title)}</h1>
                ${subtitle ? `<p class="dlgsub">${escapeHtml(subtitle)}</p>` : ''}
              </div>
            </div>
          `
          : `
            <div class="dlgheadinner">
              <div class="dlgtitlewrap">
                <h1 class="dlgtitle" id="dlgheading">${escapeHtml(title)}</h1>
                ${subtitle ? `<p class="dlgsub">${escapeHtml(subtitle)}</p>` : ''}
              </div>
              ${headRight}
            </div>
          `;

      const { head, scroller, body, foot, footInner } = this.ensureShell();
      head.classList.toggle('visuallyhidden', hideHeader);
      if (headHtml !== this.lastHeadHtml) {
        head.innerHTML = headHtml;
        this.lastHeadHtml = headHtml;
        const cbtn = head.querySelector('#dlgclosebtn');
        if (cbtn) {
          cbtn.addEventListener('click', () => {
            if (this.onClose) {
              this.onClose();
              return;
            }
            if (this.onUserClose?.()) return;
            this.close();
          });
        }
      }

      body.innerHTML = bodyHtml;
      foot.hidden = !footHtml;
      footInner.innerHTML = footHtml;

      if (!this.el.open) {
        this.el.showModal();
      }
      this.attachToastRegion();

      const targetScroll = (preserveScroll || restoreScroll) ? prevScroll : 0;
      if (scroller.scrollTop !== targetScroll) {
        scroller.scrollTop = targetScroll;
      }
      this.applySubScrolls(targetSubs);

      if (restoreFocusIdx !== null) {
        const buttons = this.el.querySelectorAll('button:not(:disabled)');
        const target = buttons[restoreFocusIdx];
        if (target) target.focus({ preventScroll: true });
      } else if (!sameId) {
        this.el.tabIndex = -1;
        this.el.focus({ preventScroll: true });
      }

      if (this.onOpenChange) this.onOpenChange(true);
      return { head, body, foot: footInner };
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
        id: 'confirm',
        title,
        subtitle,
        size: 'normal',
        allowClose: true,
        closeLabel: 'Cancel',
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

  function renderDialogMoney(amount, shortNum = true, label = '') {
    const val = `$${BZ.formatScore(amount, shortNum)}`;
    const tip = label ? `${label} money` : 'Total money';
    const lblHtml = label ? `<span class="dlgmoneylbl">${escapeHtml(label)}</span>` : '';
    return `<span class="dlgmoney" data-tooltip="${escapeHtml(tip)}" data-help-tip="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)} ${escapeHtml(val)}">${lblHtml}${escapeHtml(val)}</span>`;
  }

  Object.assign(BZ, { DialogController, openConfirmDialog, renderDialogMoney });
})();
