/* Single-column Material 3 Expressive Main Menu, Starter Picker, and Run Status */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    STARTER_UPGRADES,
    UPGRADE_BY_ID,
    getAllLevels,
    updateProfile,
    formatScore,
    iconMarkup,
    escapeHtml,
    loadAutosave
  } = BZ;

  function openStarterPicker(ctx) {
    const { dialogs, state, sound, toast, actions } = ctx;
    const current = state.profile.starterPerk || 'random';

    const rows = [
      `<button type="button" class="menuitem ${current === 'random' ? 'primary' : ''}" data-pick="random">
        <span class="cardicon">${iconMarkup('reroll')}</span>
        <span class="menuitembody">
          <span class="menuitemtitle">Random combo upgrade</span>
          <span class="menuitemdesc">Start each run with a random combo rule.</span>
        </span>
      </button>`,
      ...STARTER_UPGRADES.map((u) => `
        <button type="button" class="menuitem ${current === u.id ? 'primary' : ''}" data-pick="${u.id}">
          <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">${escapeHtml(u.name)}</span>
            <span class="menuitemdesc">${escapeHtml(u.summary)}</span>
          </span>
        </button>
      `)
    ].join('');

    const { body, foot } = dialogs.open({
      title: 'Starting Upgrade',
      subtitle: 'Pick what you begin a new run with',
      icon: 'star',
      size: 'normal',
      allowClose: true,
      bodyHtml: `<div class="menulist">${rows}</div>`,
      footHtml: `<button type="button" class="btn tonal" id="spback">${iconMarkup('arrowleft', 'sm')} Back</button>`
    });

    body.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.uiClick();
        const id = btn.dataset.pick;
        updateProfile(state, { starterPerk: id });
        toast(id === 'random' ? 'Starter: Random' : `Starter: ${UPGRADE_BY_ID[id]?.name}`, 'success', 'star');
        actions.startNewRun();
      });
    });

    foot.querySelector('#spback')?.addEventListener('click', () => {
      sound.uiClick();
      actions.openMenu();
    });
  }

  function openMainMenu(ctx) {
    const { dialogs, state, actions, sound } = ctx;
    const prof = state.profile;
    const shortNum = state.settings.shortNumbers;
    const starter = prof.starterPerk === 'random'
      ? 'Random combo upgrade'
      : (UPGRADE_BY_ID[prof.starterPerk]?.name || 'Random combo upgrade');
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
          <span class="menuitemtitle">History</span>
          <span class="menuitemdesc">${prof.totalRuns ? `${prof.totalRuns} runs, total $${formatScore(prof.totalScore, shortNum)}` : 'Past runs and stats'}</span>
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
