/* Single-column Run History, Lifetime Stats, and Persistent Unlocks */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_BY_ID,
    PROFILE_MILESTONES,
    loadUiPrefs,
    saveUiPrefs,
    formatScore,
    formatSeconds,
    formatDateShort,
    iconMarkup,
    escapeHtml
  } = BZ;

  function openHistoryDialog(ctx) {
    const { dialogs, state, sound, actions } = ctx;
    let sortKey = loadUiPrefs().historySort || 'score';

    function render(preserveScroll = false) {
      const prof = state.profile;
      const shortNum = state.settings.shortNumbers;
      const rows = [...prof.history].sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0));
      const unlockedSet = new Set(prof.unlockedMilestones || []);

      const listHtml = rows.map((r) => {
        const catchPct = r.coinsSpawned > 0 ? Math.round((r.coinsCaught / r.coinsSpawned) * 100) : null;
        const extra = [
          formatDateShort(r.date),
          `Lv ${r.levelReached}`,
          `max x${r.maxCombo}`,
          `${r.goldMedals || 0}G`,
          catchPct !== null ? `${catchPct}% coins` : ''
        ].filter(Boolean).join(' · ');
        return `
          <div class="menuitem">
            <span class="cardicon ${r.won ? 'alchemy' : 'combo'}">${iconMarkup(r.won ? 'trophy' : 'flame', 'sm')}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">$${formatScore(r.score, shortNum)} <span class="cardsub">(${escapeHtml(UPGRADE_BY_ID[r.starter]?.name || 'Random')})</span></span>
              <span class="menuitemdesc">${escapeHtml(extra)}</span>
            </span>
            <span class="badge ${r.won ? 'success' : 'error'}">${r.won ? 'Won' : 'Ended'}</span>
          </div>
        `;
      }).join('');

      const milestoneHtml = (PROFILE_MILESTONES || []).map((m) => {
        const done = unlockedSet.has(m.id);
        return `
          <div class="menuitem ${done ? '' : 'excluded'}">
            <span class="cardicon ${done ? 'boost' : ''}">${iconMarkup(done ? 'trophy' : 'lock', 'sm')}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(m.name)}</span>
              <span class="menuitemdesc">${escapeHtml(m.desc)}</span>
            </span>
            <span class="badge ${done ? 'gold' : ''}">${done ? 'Unlocked' : 'Locked'}</span>
          </div>
        `;
      }).join('');

      const catchAvg = prof.totalCoinsSpawned > 0
        ? `${Math.round((prof.totalCoinsCaught / prof.totalCoinsSpawned) * 100)}%`
        : '—';

      const bodyHtml = `
        <div class="statstrip">
          <span class="statpill">Best <strong>$${formatScore(prof.highScore, shortNum)}</strong></span>
          <span class="statpill">Total <strong>$${formatScore(prof.totalScore, shortNum)}</strong></span>
          <span class="statpill">Runs <strong>${prof.totalRuns} (${prof.totalWins || 0} wins)</strong></span>
          <span class="statpill">Best Combo <strong>x${formatScore(prof.bestCombo || 1, shortNum)}</strong></span>
          <span class="statpill">Bricks <strong>${formatScore(prof.totalBricks, shortNum)}</strong></span>
          <span class="statpill">Medals <strong>${prof.totalGoldMedals || 0}G / ${prof.totalSilverMedals || 0}S</strong></span>
          <span class="statpill">Catch Rate <strong>${catchAvg}</strong></span>
          <span class="statpill">Play Time <strong>${formatSeconds(prof.totalPlayTimeMs || 0)}</strong></span>
        </div>

        ${rows.length ? `
          <div class="sectionhead">Past Runs (${rows.length})</div>
          <div class="chiprow">
            <button type="button" class="chip ${sortKey === 'score' ? 'active' : ''}" data-sort="score">Top Score</button>
            <button type="button" class="chip ${sortKey === 'date' ? 'active' : ''}" data-sort="date">Most Recent</button>
            <button type="button" class="chip ${sortKey === 'maxCombo' ? 'active' : ''}" data-sort="maxCombo">Best Combo</button>
          </div>
          <div class="menulist">${listHtml}</div>
        ` : '<div class="emptystate">Finish a run to see your history here.</div>'}

        <div class="sectionhead">Milestones & Unlocks (${unlockedSet.size} / ${(PROFILE_MILESTONES || []).length})</div>
        <div class="menulist">${milestoneHtml}</div>
      `;

      const footHtml = `<button type="button" class="btn tonal" id="histback">${iconMarkup('arrowleft', 'sm')} Menu</button>`;

      const { body, foot } = dialogs.open({
        title: 'History & Stats',
        subtitle: `${unlockedSet.size} of ${(PROFILE_MILESTONES || []).length} milestones unlocked`,
        icon: 'history',
        size: 'normal',
        allowClose: true,
        preserveScroll,
        bodyHtml,
        footHtml
      });

      body.querySelectorAll('[data-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sound.uiClick();
          sortKey = btn.dataset.sort;
          saveUiPrefs({ historySort: sortKey });
          render(true);
        });
      });

      foot.querySelector('#histback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    }

    render(false);
  }

  Object.assign(BZ, { openHistoryDialog });
})();
