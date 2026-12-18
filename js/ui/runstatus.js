/* Active Run Status and Quick Controls Modal */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { UPGRADE_BY_ID, formatScore, formatSeconds, iconMarkup, escapeHtml, getTotalLevels } = BZ;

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
        return `
          <div class="buildcard ${u.category}">
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(u.name)}</span>
              <span class="menuitemdesc">${escapeHtml(u.summary)}</span>
            </span>
            <span class="badge primary">Lv ${lvl}</span>
          </div>
        `;
      }).join('')}</div>`
      : '<div class="emptystate">No upgrades active yet.</div>';

    const bodyHtml = `
      <div class="statstrip">
        <span class="statpill">Score <strong>$${formatScore(run.score, shortNum)}</strong></span>
        <span class="statpill">Combo <strong>x${run.combo}</strong></span>
        <span class="statpill">Coins <strong>${rate}% (${run.levelCaughtCoins}/${run.levelSpawnedCoins})</strong></span>
        <span class="statpill">Time <strong>${formatSeconds(run.levelTimeMs)}</strong></span>
        <span class="statpill">Misses <strong>${effMiss}</strong></span>
      </div>

      <div class="actionbar">
        <button type="button" class="btn primary" id="inspback">${iconMarkup('play', 'sm')} Resume</button>
        <button type="button" class="btn ${state.settings.autoPlay ? 'active' : ''}" id="inspbot">
          ${iconMarkup('bot', 'sm')} Auto-Play ${state.settings.autoPlay ? 'On' : 'Off'}
        </button>
        <button type="button" class="btn" id="inspfull">${iconMarkup('fullscreen', 'sm')} Fullscreen</button>
        <button type="button" class="btn" id="inspmenu">${iconMarkup('menu', 'sm')} Menu</button>
      </div>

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

    body.querySelector('#inspback')?.addEventListener('click', () => { sound.uiClick(); dialogs.close(); });
    body.querySelector('#inspbot')?.addEventListener('click', () => { sound.uiClick(); actions.toggleBot(); openBuildInspector(ctx); });
    body.querySelector('#inspfull')?.addEventListener('click', () => { sound.uiClick(); actions.toggleFullscreen(); });
    body.querySelector('#inspmenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
  }

  Object.assign(BZ, { openBuildInspector });
})();
