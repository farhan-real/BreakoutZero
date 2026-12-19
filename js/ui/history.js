/* Single-column Run History, expandable builds, Lifetime Stats, and Unlocks */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_BY_ID,
    MILESTONE_GROUPS,
    buildMilestoneSummaryData,
    getGroupState,
    renderTierBadge,
    loadUiPrefs,
    saveUiPrefs,
    loadSandboxState,
    saveSandboxState,
    formatScore,
    formatSeconds,
    formatDateShort,
    iconMarkup,
    escapeHtml
  } = BZ;

  function openHistoryDialog(ctx) {
    const { dialogs, state, sound, actions, toast } = ctx;
    let sortKey = loadUiPrefs().historySort || 'score';
    let sortDir = -1;
    let expandedDate = null;

    function render(preserveScroll = false) {
      const prof = state.profile;
      const shortNum = state.settings.shortNumbers;
      const rows = [...prof.history].sort((a, b) => sortDir * ((a[sortKey] || 0) - (b[sortKey] || 0)));

      const listHtml = rows.map((r) => {
        const catchPct = r.coinsSpawned > 0 ? Math.round((r.coinsCaught / r.coinsSpawned) * 100) : null;
        const extra = [
          formatDateShort(r.date),
          `Lv ${r.levelReached}`,
          `max x${r.maxCombo}`,
          `${r.goldMedals || 0}G`,
          catchPct !== null ? `${catchPct}% coins` : ''
        ].filter(Boolean).join(' · ');
        const isOpen = expandedDate === r.date;
        const hitPct = (r.paddleBounces || 0) > 0
          ? Math.max(0, Math.round((1 - (r.misses || 0) / r.paddleBounces) * 100))
          : 100;
        const perkEntries = Object.entries(r.perks || {}).filter(([, v]) => v > 0);
        const perkChips = perkEntries.map(([id, v]) => `<span class="badge">${escapeHtml(UPGRADE_BY_ID[id]?.name || id)} Lv ${v}</span>`).join('');
        const detailHtml = isOpen ? `
          <div class="histdetail">
            <div class="statstrip">
              <span class="statpill">Time <strong>${formatSeconds(r.runTimeMs || 0)}</strong></span>
              <span class="statpill">Bricks <strong>${formatScore(r.bricksBroken || 0, shortNum)}</strong></span>
              <span class="statpill">Accuracy <strong>${hitPct}%</strong></span>
              <span class="statpill">Wall Hits <strong>${r.wallBounces || 0}</strong></span>
              <span class="statpill">Balls Lost <strong>${r.ballsLost || 0}</strong></span>
              <span class="statpill">Upgrades <strong>${r.upgradesPicked || perkEntries.length}</strong></span>
            </div>
            ${perkChips ? `<div class="buildchips">${perkChips}</div>` : ''}
            ${perkEntries.length ? `<button type="button" class="btn tonal sm" data-loadbuild="${r.date}">${iconMarkup('sandbox', 'sm')} Open Build in Creative Mode</button>` : ''}
          </div>
        ` : '';
        return `
          <div class="histitem">
            <div class="menuitem" data-expand="${r.date}" style="cursor:pointer">
              <span class="cardicon ${r.won ? 'bricks' : 'combo'}">${iconMarkup(r.won ? 'trophy' : 'flame', 'sm')}</span>
              <span class="menuitembody">
                <span class="menuitemtitle">$${formatScore(r.score, shortNum)} <span class="cardsub">(${escapeHtml(UPGRADE_BY_ID[r.starter]?.name || 'Random')})</span></span>
                <span class="menuitemdesc">${escapeHtml(extra)}</span>
              </span>
              <span class="badge ${r.won ? 'success' : 'error'}">${r.won ? 'Won' : 'Ended'}</span>
            </div>
            ${detailHtml}
          </div>
        `;
      }).join('');

      const msSum = buildMilestoneSummaryData(prof);
      const unlockedSet = msSum.unlockedSet;
      const nearest = (MILESTONE_GROUPS || [])
        .map((g) => ({ g, st: getGroupState(g, prof, unlockedSet) }))
        .filter((x) => !x.st.allDone)
        .sort((a, b) => b.st.pct - a.st.pct)
        .slice(0, 3);
      const milestoneHtml = nearest.map(({ g, st }) => `
        <div class="menuitem">
          <span class="cardicon">${iconMarkup(g.icon, 'sm')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">${escapeHtml(g.multi ? g.name : st.active.name)} ${renderTierBadge(st.active.tier)}</span>
            <span class="menuitemdesc">${escapeHtml(st.active.desc)} (${escapeHtml(st.label)})</span>
          </span>
          <span class="badge">${st.pct}%</span>
        </div>
      `).join('');

      const catchAvg = prof.totalCoinsSpawned > 0
        ? `${Math.round((prof.totalCoinsCaught / prof.totalCoinsSpawned) * 100)}%`
        : '—';

      const arrow = (k) => (sortKey === k ? (sortDir < 0 ? ' ↓' : ' ↑') : '');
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
            <span class="sortlbl">Sort by:</span>
            <button type="button" class="chip ${sortKey === 'score' ? 'active' : ''}" data-sort="score">Top Score${arrow('score')}</button>
            <button type="button" class="chip ${sortKey === 'date' ? 'active' : ''}" data-sort="date">Most Recent${arrow('date')}</button>
            <button type="button" class="chip ${sortKey === 'maxCombo' ? 'active' : ''}" data-sort="maxCombo">Best Combo${arrow('maxCombo')}</button>
          </div>
          <div class="menulist">${listHtml}</div>
        ` : '<div class="emptystate">Finish a run to see your history here.</div>'}

        <div class="sectionhead">Milestones (${msSum.goalsDone} / ${msSum.goalsTotal})</div>
        <div class="mssummary">
          <div class="mssummarytop">
            <span class="mssummaryval">${msSum.goalsDone} / ${msSum.goalsTotal} goals</span>
            <span class="mssummarypct">${msSum.pct}%</span>
          </div>
          <div class="msbar gold"><i style="inline-size:${msSum.pct}%"></i></div>
          <button type="button" class="btn tonal sm" id="histmilestones">${iconMarkup('trophy', 'sm')} View All Milestones</button>
        </div>
        ${milestoneHtml ? `<div class="menulist">${milestoneHtml}</div>` : ''}
      `;

      const footHtml = `<button type="button" class="btn tonal" id="histback">${iconMarkup('arrowleft', 'sm')} Menu</button>`;

      const { body, foot } = dialogs.open({
        title: 'History & Stats',
        subtitle: `${msSum.goalsDone} of ${msSum.goalsTotal} milestone goals unlocked`,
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
          const k = btn.dataset.sort;
          if (k === sortKey) sortDir *= -1;
          else { sortKey = k; sortDir = -1; }
          saveUiPrefs({ historySort: sortKey });
          render(true);
        });
      });

      body.querySelectorAll('[data-expand]').forEach((row) => {
        row.addEventListener('click', () => {
          sound.uiClick();
          const d = Number(row.dataset.expand);
          expandedDate = expandedDate === d ? null : d;
          render(true);
        });
      });

      body.querySelectorAll('[data-loadbuild]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          sound.uiClick();
          const d = Number(btn.dataset.loadbuild);
          const found = prof.history.find((r) => r.date === d);
          if (!found?.perks) return;
          const prev = loadSandboxState?.() || {};
          saveSandboxState?.({ levelId: prev.levelId || '', perks: { ...found.perks } });
          toast?.('Loaded run build into Creative Mode', 'success', 'sandbox');
          actions.openSandbox();
        });
      });

      body.querySelector('#histmilestones')?.addEventListener('click', () => { sound.uiClick(); actions.openMilestones(); });
      foot.querySelector('#histback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    }

    render(false);
  }

  Object.assign(BZ, { openHistoryDialog });
})();
