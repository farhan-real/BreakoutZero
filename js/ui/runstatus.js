/* Active Run Status and Quick Controls Modal */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_BY_ID,
    getUpgradeCap,
    getUpgradeLevelDesc,
    renderLevelThumb,
    formatScore,
    formatSeconds,
    iconMarkup,
    escapeHtml,
    getTotalLevels
  } = BZ;

  function openBuildInspector(ctx) {
    const { dialogs, state, actions, sound } = ctx;
    const run = state.run;
    if (!run) return;
    const shortNum = state.settings.shortNumbers;
    const owned = Object.entries(run.perks).filter(([, lvl]) => lvl > 0);
    const total = getTotalLevels(run);
    const totalTxt = total === Infinity ? 'Endless' : String(total);
    const rate = run.levelSpawnedCoins > 0 ? Math.floor((run.levelCaughtCoins / run.levelSpawnedCoins) * 100) : 100;
    const effMiss = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));

    const rowsHtml = owned.length
      ? `<div class="buildgrid">${owned.map(([id, lvl]) => {
        const u = UPGRADE_BY_ID[id];
        const cap = u ? getUpgradeCap(u, run.perks) : lvl;
        const desc = u ? getUpgradeLevelDesc(u, lvl) : '';
        return `
          <div class="buildcard ${u?.category || ''}" data-tooltip="${escapeHtml(desc)}" data-help-tip="${escapeHtml(desc)}">
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(u?.name || id)}</span>
              <span class="menuitemdesc">${escapeHtml(desc)}</span>
            </span>
            <span class="badge primary">Lv ${lvl}/${cap}</span>
          </div>
        `;
      }).join('')}</div>`
      : '<div class="emptystate">No upgrades active yet.</div>';

    const upcomingHtml = run.perks.clairvoyant && run.mode === 'normal'
      ? '<div class="sectionhead">Upcoming Stages</div><div class="upcomingstrip" id="inspupcoming"></div>'
      : '';

    const bodyHtml = `
      <div class="statstrip">
        <span class="statpill">Score <strong>$${formatScore(run.score, shortNum)}</strong></span>
        <span class="statpill">Combo <strong>x${run.combo}</strong></span>
        <span class="statpill">Coins <strong>${rate}% (${run.levelCaughtCoins}/${run.levelSpawnedCoins})</strong></span>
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
      title: `Stage ${run.levelIndex + 1} / ${totalTxt}`,
      subtitle: run.currentLevel?.name || '',
      size: 'normal',
      allowClose: true,
      bodyHtml
    });

    if (run.perks.clairvoyant && run.mode === 'normal' && renderLevelThumb) {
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

    body.querySelector('#inspback')?.addEventListener('click', () => { sound.uiClick(); dialogs.close(); });
    body.querySelector('#inspbot')?.addEventListener('click', () => { sound.uiClick(); actions.toggleBot(); openBuildInspector(ctx); });
    body.querySelector('#inspfull')?.addEventListener('click', () => { sound.uiClick(); actions.toggleFullscreen(); });
    body.querySelector('#inspmenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
  }

  Object.assign(BZ, { openBuildInspector });
})();
