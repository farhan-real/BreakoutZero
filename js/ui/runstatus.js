/* Active Run Status and Quick Controls Modal */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_BY_ID,
    renderBuildCardHtml,
    openUpgradeDetail,
    renderLevelThumb,
    formatScore,
    formatSeconds,
    renderDialogMoney,
    iconMarkup,
    escapeHtml,
    getTotalLevels
  } = BZ;

  function openBuildInspector(ctx, restoreScroll = false, preserveScroll = false) {
    const { dialogs, state, actions } = ctx;
    const run = state.run;
    if (!run) return;
    const shortNum = state.settings.shortNumbers;
    const owned = Object.entries(run.perks).filter(([, lvl]) => lvl > 0);
    const total = getTotalLevels(run);
    const totalTxt = total === Infinity ? 'Endless' : String(total);
    const rate = run.levelSpawnedCoinCount > 0 ? Math.floor((run.levelCaughtCoinCount / run.levelSpawnedCoinCount) * 100) : 100;
    const effMiss = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));

    const rowsHtml = owned.length
      ? `<div class="buildgrid">${owned.map(([id, lvl]) => {
        const u = UPGRADE_BY_ID[id];
        return renderBuildCardHtml(u, id, lvl, run.perks);
      }).join('')}</div>`
      : '<div class="emptystate">No upgrades active yet.</div>';

    const upcomingHtml = run.perks.foresight && run.mode === 'normal'
      ? '<div class="sectionhead">Upcoming Stages</div><div class="upcomingstrip" id="inspupcoming"></div>'
      : '';

    const bodyHtml = `
      <div class="statstrip">
        <span class="statpill">Score <strong>$${formatScore(run.score, shortNum)}</strong></span>
        <span class="statpill">Combo <strong>x${run.combo}</strong></span>
        <span class="statpill">Coins <strong>${rate}% (${run.levelCaughtCoinCount}/${run.levelSpawnedCoinCount})</strong></span>
        <span class="statpill">Time <strong>${formatSeconds(run.levelTimeMs)}</strong></span>
        <span class="statpill">Misses <strong>${effMiss}</strong></span>
        <span class="statpill">Rerolls <strong>${run.rerolls ?? 0}</strong></span>
      </div>

      <div class="actionbar">
        <button type="button" class="btn primary" id="inspback">${iconMarkup('play', 'sm')} Resume</button>
        <button type="button" class="btn ${state.settings.autoPlay ? 'active' : ''}" id="inspbot">
          ${iconMarkup('bot', 'sm')} Auto-Play ${state.settings.autoPlay ? 'On' : 'Off'}
        </button>
        <button type="button" class="btn" id="inspfull">${iconMarkup('fullscreen', 'sm')} Fullscreen</button>
        <button type="button" class="btn" id="inspmenu">${iconMarkup('menu', 'sm')} Menu</button>
      </div>

      ${upcomingHtml}
      <div class="sectionhead">Active Build (${owned.length})</div>
      ${rowsHtml}
    `;

    const { body } = dialogs.open({
      id: 'runstatus',
      title: `Stage ${run.levelIndex + 1} / ${totalTxt}`,
      subtitle: run.currentLevel?.name || '',
      size: 'normal',
      allowClose: true,
      closeLabel: 'Back to game',
      headRightHtml: renderDialogMoney(run.score, shortNum),
      preserveScroll,
      restoreScroll,
      bodyHtml
    });

    if (run.perks.foresight && run.mode === 'normal' && renderLevelThumb) {
      const strip = body.querySelector('#inspupcoming');
      const previewCount = Math.min(5, total === Infinity ? 5 : total - (run.levelIndex + 1));
      for (let i = 1; i <= previewCount; i++) {
        const lvl = run.queue[(run.levelIndex + i) % run.queue.length];
        const wrap = document.createElement('div');
        wrap.className = 'upcomingitem';
        wrap.setAttribute('data-tooltip', lvl.name);
        wrap.setAttribute('data-help-tip', lvl.name);
        const cv = document.createElement('canvas');
        cv.width = 64;
        cv.height = 64;
        cv.style.width = '48px';
        cv.style.height = '48px';
        renderLevelThumb(cv, lvl);
        const lbl = document.createElement('span');
        lbl.className = 'cardsub';
        lbl.textContent = lvl.name;
        wrap.append(cv, lbl);
        strip?.appendChild(wrap);
      }
    }

    body.querySelectorAll('[data-inspect-uid]').forEach((card) => {
      card.addEventListener('click', () => {
        if (!openUpgradeDetail) return;
        const id = card.dataset.inspectUid;
        const list = owned.map(([uid]) => UPGRADE_BY_ID[uid]).filter(Boolean);
        openUpgradeDetail(ctx, id, list, () => openBuildInspector(ctx, true), {
          backLabel: 'Back to Build',
          allowClose: true,
          currentLevel: run.perks[id] || 0,
          perks: run.perks,
          showProfileActions: false
        });
      });
    });

    body.querySelector('#inspback')?.addEventListener('click', () => { dialogs.close(); });
    body.querySelector('#inspbot')?.addEventListener('click', () => { actions.toggleBot(); openBuildInspector(ctx, false, true); });
    body.querySelector('#inspfull')?.addEventListener('click', () => { actions.toggleFullscreen(); });
    body.querySelector('#inspmenu')?.addEventListener('click', () => { actions.openMenu(); });
  }

  Object.assign(BZ, { openBuildInspector });
})();
