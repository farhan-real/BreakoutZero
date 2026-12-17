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
      ? owned.map(([id, lvl]) => {
        const u = UPGRADE_BY_ID[id];
        return `
          <div class="menuitem">
            <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(u.name)}</span>
              <span class="menuitemdesc">${escapeHtml(u.summary)}</span>
            </span>
            <span class="badge primary">Lv ${lvl}</span>
          </div>
        `;
      }).join('')
      : '<div class="emptystate">No upgrades active yet.</div>';

    const bodyHtml = `
      <div class="statstrip">
        <span class="statpill">Score <strong>$${formatScore(run.score, shortNum)}</strong></span>
        <span class="statpill">Combo <strong>x${run.combo}</strong></span>
        <span class="statpill">Coins <strong>${rate}% (${run.levelCaughtCoins}/${run.levelSpawnedCoins})</strong></span>
        <span class="statpill">Time <strong>${formatSeconds(run.levelTimeMs)}</strong></span>
        <span class="statpill">Misses <strong>${effMiss}</strong></span>
      </div>

      <div class="menulist">
        <button type="button" class="menuitem primary" id="inspback">
          <span class="cardicon">${iconMarkup('play')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Resume</span>
            <span class="menuitemdesc">Back to the playfield</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="inspbot">
          <span class="cardicon physics">${iconMarkup('bot')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Auto-Play</span>
            <span class="menuitemdesc">${state.settings.autoPlay ? 'Currently on' : 'Currently off'}</span>
          </span>
          <span class="badge ${state.settings.autoPlay ? 'primary' : ''}">${state.settings.autoPlay ? 'On' : 'Off'}</span>
        </button>
        <button type="button" class="menuitem" id="inspfull">
          <span class="cardicon">${iconMarkup('fullscreen')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Fullscreen</span>
            <span class="menuitemdesc">Toggle fullscreen display</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="inspmenu">
          <span class="cardicon">${iconMarkup('menu')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Main Menu</span>
            <span class="menuitemdesc">Levels, upgrades, editor, settings</span>
          </span>
        </button>
      </div>

      <div class="sectionhead">Active Upgrades (${owned.length})</div>
      <div class="menulist">${rowsHtml}</div>
    `;

    const { body } = dialogs.open({
      title: `Level ${run.levelIndex + 1} / ${totalTxt}`,
      subtitle: run.currentLevel?.name || '',
      icon: 'trophy',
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
