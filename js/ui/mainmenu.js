/* Single-column Material 3 Expressive Main Menu */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    getAllLevels,
    formatScore,
    iconMarkup,
    escapeHtml,
    loadAutosave,
    getStarterDisplayName,
    openStarterPicker
  } = BZ;

  function openMainMenu(ctx) {
    const { dialogs, state, actions, sound } = ctx;
    const prof = state.profile;
    const shortNum = state.settings.shortNumbers;
    const starter = getStarterDisplayName(prof.starterPerk);
    const hasActiveRun = Boolean(state.run && state.run.status === 'playing' && state.run.mode === 'normal');
    const autosave = !hasActiveRun ? loadAutosave() : null;
    const enabledUpg = ALL_UPGRADES.length - (prof.excludedUpgrades?.length || 0);
    const allLvls = getAllLevels(state.customLevels);
    const enabledLvls = allLvls.length - (prof.excludedLevels?.length || 0);

    const items = [];
    if (hasActiveRun) {
      items.push(`
        <button type="button" class="menuitem primary" id="mnuresume">
          <span class="cardicon">${iconMarkup('play')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Resume</span>
            <span class="menuitemdesc">Level ${state.run.levelIndex + 1}, $${formatScore(state.run.score, shortNum)}</span>
          </span>
        </button>
      `);
    }
    if (autosave) {
      items.push(`
        <button type="button" class="menuitem primary" id="mnuautosave">
          <span class="cardicon">${iconMarkup('play')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Continue Level ${autosave.levelIndex + 1}</span>
            <span class="menuitemdesc">Saved run ($${formatScore(autosave.score || 0, shortNum)})</span>
          </span>
        </button>
      `);
    }

    items.push(`
      <button type="button" class="menuitem ${!hasActiveRun && !autosave ? 'primary' : ''}" id="mnunew">
        <span class="cardicon">${iconMarkup('restart')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">New Game</span>
          <span class="menuitemdesc">${prof.highScore ? `High score $${formatScore(prof.highScore, shortNum)}` : 'Start a fresh 7-level run'}</span>
        </span>
      </button>
      <button type="button" class="menuitem" id="mnustarter">
        <span class="cardicon combo">${iconMarkup('flame')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">Starting Upgrade</span>
          <span class="menuitemdesc">${escapeHtml(starter)}</span>
        </span>
      </button>
      <button type="button" class="menuitem" id="mnucodex">
        <span class="cardicon">${iconMarkup('upgrades')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">Upgrades</span>
          <span class="menuitemdesc">${enabledUpg} of ${ALL_UPGRADES.length} included</span>
        </span>
      </button>
      <button type="button" class="menuitem" id="mnulevels">
        <span class="cardicon alchemy">${iconMarkup('levels')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">Levels</span>
          <span class="menuitemdesc">${enabledLvls} of ${allLvls.length} included</span>
        </span>
      </button>
      <button type="button" class="menuitem" id="mnueditor">
        <span class="cardicon boost">${iconMarkup('editor')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">Level Editor</span>
          <span class="menuitemdesc">Build custom levels and share readable JSON</span>
        </span>
      </button>
      <button type="button" class="menuitem" id="mnusandbox">
        <span class="cardicon physics">${iconMarkup('sandbox')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">Creative Mode</span>
          <span class="menuitemdesc">Pick any upgrades and test any level</span>
        </span>
      </button>
      <button type="button" class="menuitem" id="mnuhistory">
        <span class="cardicon combo">${iconMarkup('history')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">History & Stats</span>
          <span class="menuitemdesc">${prof.totalRuns ? `${prof.totalRuns} runs, total $${formatScore(prof.totalScore, shortNum)}` : 'Past runs, records, and unlocks'}</span>
        </span>
      </button>
      <button type="button" class="menuitem" id="mnusettings">
        <span class="cardicon">${iconMarkup('settings')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">Settings</span>
          <span class="menuitemdesc">Theme, visuals, controls, audio, saves</span>
        </span>
      </button>
    `);

    const { body } = dialogs.open({
      title: 'Breakout Zero',
      subtitle: prof.highScore ? `High score $${formatScore(prof.highScore, shortNum)}` : 'Brick breaker roguelite',
      icon: 'menu',
      size: 'normal',
      allowClose: hasActiveRun,
      bodyHtml: `<div class="menulist">${items.join('')}</div>`
    });

    const bind = (id, fn) => {
      const el = body.querySelector(`#${id}`);
      if (el) el.addEventListener('click', () => { sound.uiClick(); fn(); });
    };

    bind('mnuresume', () => dialogs.close());
    bind('mnuautosave', () => actions.resumeAutosave());
    bind('mnunew', () => actions.startNewRun());
    bind('mnustarter', () => openStarterPicker(ctx));
    bind('mnucodex', () => actions.openCodex());
    bind('mnulevels', () => actions.openLevelLib());
    bind('mnueditor', () => actions.openEditor());
    bind('mnusandbox', () => actions.openSandbox());
    bind('mnuhistory', () => actions.openHistory());
    bind('mnusettings', () => actions.openSettings());
  }

  Object.assign(BZ, { openMainMenu });
})();
