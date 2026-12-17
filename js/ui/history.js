/* Single-column Run History and Lifetime Stats */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { UPGRADE_BY_ID, formatScore, formatDateShort, iconMarkup, escapeHtml } = BZ;

  function openHistoryDialog(ctx) {
    const { dialogs, state, sound, actions } = ctx;
    let sortKey = 'score';

    function render() {
      const prof = state.profile;
      const shortNum = state.settings.shortNumbers;
      const rows = [...prof.history].sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0));

      const listHtml = rows.map((r) => `
        <div class="menuitem">
          <span class="cardicon ${r.won ? 'alchemy' : 'combo'}">${iconMarkup(r.won ? 'trophy' : 'flame', 'sm')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">$${formatScore(r.score, shortNum)} <span class="cardsub">(${escapeHtml(UPGRADE_BY_ID[r.starter]?.name || 'Random')})</span></span>
            <span class="menuitemdesc">${escapeHtml(formatDateShort(r.date))}, Lv ${r.levelReached}, max x${r.maxCombo}, ${r.goldMedals || 0} gold</span>
          </span>
          <span class="badge ${r.won ? 'success' : 'error'}">${r.won ? 'Won' : 'Ended'}</span>
        </div>
      `).join('');

      const bodyHtml = `
        <div class="statstrip">
          <span class="statpill">Best <strong>$${formatScore(prof.highScore, shortNum)}</strong></span>
          <span class="statpill">Total <strong>$${formatScore(prof.totalScore, shortNum)}</strong></span>
          <span class="statpill">Runs <strong>${prof.totalRuns}</strong></span>
          <span class="statpill">Bricks <strong>${formatScore(prof.totalBricks, shortNum)}</strong></span>
        </div>

        ${rows.length ? `
          <div class="chiprow">
            <button type="button" class="chip ${sortKey === 'score' ? 'active' : ''}" data-sort="score">Top Score</button>
            <button type="button" class="chip ${sortKey === 'date' ? 'active' : ''}" data-sort="date">Most Recent</button>
            <button type="button" class="chip ${sortKey === 'maxCombo' ? 'active' : ''}" data-sort="maxCombo">Best Combo</button>
          </div>
          <div class="menulist">${listHtml}</div>
        ` : '<div class="emptystate">Finish a run to see your history here.</div>'}
      `;

      const footHtml = `<button type="button" class="btn tonal" id="histback">${iconMarkup('arrowleft', 'sm')} Menu</button>`;

      const { body, foot } = dialogs.open({
        title: 'History',
        icon: 'history',
        size: 'normal',
        allowClose: true,
        bodyHtml,
        footHtml
      });

      body.querySelectorAll('[data-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sound.uiClick();
          sortKey = btn.dataset.sort;
          render();
        });
      });

      foot.querySelector('#histback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    }

    render();
  }

  Object.assign(BZ, { openHistoryDialog });
})();
