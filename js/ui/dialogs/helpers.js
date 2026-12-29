/* Confirm dialog and dialog header money helper */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { escapeHtml } = BZ;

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

  function buildDialogHeadHtml({ title, subtitle, headLeftHtml, headRightHtml, closeBtn, hideHeader, stackTitle }) {
    if (hideHeader) return `<h1 class="visuallyhidden" id="dlgheading">${escapeHtml(title)}</h1>`;
    const headRight = (headRightHtml || closeBtn)
      ? `<div class="dlgheadright">${headRightHtml}${closeBtn}</div>`
      : '';
    if (stackTitle) {
      return `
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
      `;
    }
    return `
      <div class="dlgheadinner">
        <div class="dlgtitlewrap">
          <h1 class="dlgtitle" id="dlgheading">${escapeHtml(title)}</h1>
          ${subtitle ? `<p class="dlgsub">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        ${headRight}
      </div>
    `;
  }

  Object.assign(BZ, { openConfirmDialog, renderDialogMoney, buildDialogHeadHtml });
})();
