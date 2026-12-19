/* Title screen with play button, starter picker, and menu links */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    BASE_LEVELS,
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
    const starterId = prof.starterPerk || 'random';
    const starter = getStarterDisplayName(starterId);
    const starterRec = starterId !== 'random' && starterId !== 'random_any'
      ? prof.starterRecords?.[starterId]
      : null;
    const starterRecTxt = starterRec?.highScore
      ? ` · $${formatScore(starterRec.highScore, shortNum)} / Lv ${starterRec.maxLevel || 1}`
      : '';
    const hasActiveRun = Boolean(state.run && state.run.status === 'playing' && state.run.mode === 'normal');
    const autosave = !hasActiveRun ? loadAutosave() : null;
    const enabledUpg = ALL_UPGRADES.length - (prof.excludedUpgrades?.length || 0);
    const allLvls = getAllLevels(state.customLevels);
    const enabledLvls = allLvls.length - (prof.excludedLevels?.length || 0);
    const customCount = state.customLevels?.length || 0;
    const msSum = BZ.buildMilestoneSummaryData ? BZ.buildMilestoneSummaryData(prof) : { goalsDone: (prof.unlockedMilestones || []).length, goalsTotal: (BZ.PROFILE_MILESTONES || []).length, pct: 0 };

    let ctaHtml = '';
    if (hasActiveRun) {
      ctaHtml = `
        <div class="menuctarow split">
          <button type="button" class="menucta primary" id="mnuresume">
            <span class="menuctalabel">
              <span class="menuctatitle">Resume Run</span>
              <span class="menuctameta">Lv ${state.run.levelIndex + 1} · $${formatScore(state.run.score, shortNum)}</span>
            </span>
            ${iconMarkup('play')}
          </button>
          <button type="button" class="menucta" id="mnunew">
            <span class="menuctalabel">
              <span class="menuctatitle">New Run</span>
              <span class="menuctameta">Start over</span>
            </span>
            ${iconMarkup('restart', 'sm')}
          </button>
        </div>
      `;
    } else if (autosave) {
      ctaHtml = `
        <div class="menuctarow split">
          <button type="button" class="menucta primary" id="mnuautosave">
            <span class="menuctalabel">
              <span class="menuctatitle">Continue Lv ${autosave.levelIndex + 1}</span>
              <span class="menuctameta">$${formatScore(autosave.score || 0, shortNum)} saved</span>
            </span>
            ${iconMarkup('play')}
          </button>
          <button type="button" class="menucta" id="mnunew">
            <span class="menuctalabel">
              <span class="menuctatitle">New Run</span>
              <span class="menuctameta">${BASE_LEVELS} stages</span>
            </span>
            ${iconMarkup('restart', 'sm')}
          </button>
        </div>
      `;
    } else {
      ctaHtml = `
        <div class="menuctarow">
          <button type="button" class="menucta primary" id="mnunew">
            <span class="menuctalabel">
              <span class="menuctatitle">Play</span>
              <span class="menuctameta">${BASE_LEVELS}-stage run</span>
            </span>
            ${iconMarkup('play')}
          </button>
        </div>
      `;
    }

    const recordVal = prof.highScore ? `$${formatScore(prof.highScore, shortNum)}` : '—';
    const recordLbl = prof.highScore ? 'Best Run' : 'No Record';
    const updateHtml = BZ.isPwaUpdateReady?.()
      ? `
      <button type="button" class="starterstrip" id="mnuupdate" style="border-color:var(--md-primary)">
        <span class="starterleft">
          ${iconMarkup('restart', 'sm')}
          <span class="starterkey">Update</span>
          <span class="starterval">New version ready</span>
        </span>
        <span class="starteraction">Reload</span>
      </button>
    `
      : '';

    const bodyHtml = `
      <div class="menutop">
        <div class="menubrand">
          <div class="brickmark" aria-hidden="true">
            <span style="background:#ef3340"></span>
            <span style="background:#ff922b"></span>
            <span style="background:#ffd43b"></span>
            <span style="background:#40c057"></span>
            <span style="background:#4dabf7"></span>
            <i></i>
          </div>
          <div class="menutitle">Breakout Zero</div>
        </div>
        <div class="menurecord">
          <span class="menurecordlbl">${recordLbl}</span>
          <span class="menurecordval">${recordVal}</span>
        </div>
      </div>

      ${ctaHtml}
      ${updateHtml}

      <button type="button" class="starterstrip" id="mnustarter">
        <span class="starterleft">
          ${iconMarkup('flame', 'sm')}
          <span class="starterkey">Starter</span>
          <span class="starterval">${escapeHtml(starter)}${escapeHtml(starterRecTxt)}</span>
        </span>
        <span class="starteraction">Change</span>
      </button>

      <div class="menunavgrid">
        <button type="button" class="menutile" id="mnucodex">
          <span class="menutiletop">
            ${iconMarkup('upgrades', 'sm')}
            <span class="menutilecount">${enabledUpg}/${ALL_UPGRADES.length}</span>
          </span>
          <span class="menutiletitle">Upgrades</span>
        </button>

        <button type="button" class="menutile" id="mnulevels">
          <span class="menutiletop">
            ${iconMarkup('levels', 'sm')}
            <span class="menutilecount">${enabledLvls}/${allLvls.length}</span>
          </span>
          <span class="menutiletitle">Levels</span>
        </button>

        <button type="button" class="menutile" id="mnueditor">
          <span class="menutiletop">
            ${iconMarkup('editor', 'sm')}
            <span class="menutilecount">${customCount ? `${customCount} saved` : 'Make levels'}</span>
          </span>
          <span class="menutiletitle">Level Editor</span>
        </button>

        <button type="button" class="menutile" id="mnusandbox">
          <span class="menutiletop">
            ${iconMarkup('sandbox', 'sm')}
            <span class="menutilecount">Test builds</span>
          </span>
          <span class="menutiletitle">Creative Mode</span>
        </button>

        <button type="button" class="menutile" id="mnuhistory">
          <span class="menutiletop">
            ${iconMarkup('history', 'sm')}
            <span class="menutilecount">${prof.totalRuns ? `${prof.totalRuns} run${prof.totalRuns === 1 ? '' : 's'}` : '0 runs'}</span>
          </span>
          <span class="menutiletitle">History & Stats</span>
        </button>

        <button type="button" class="menutile" id="mnusettings">
          <span class="menutiletop">
            ${iconMarkup('settings', 'sm')}
            <span class="menutilecount">Sound & display</span>
          </span>
          <span class="menutiletitle">Settings</span>
        </button>

        <button type="button" class="menutile wide" id="mnumilestones">
          <span class="menutiletop">
            ${iconMarkup('trophy', 'sm')}
            <span class="menutilecount">${msSum.goalsDone}/${msSum.goalsTotal} · ${msSum.pct}%</span>
          </span>
          <span class="menutiletitle">Milestones</span>
          <span class="menutilebar"><i style="inline-size:${msSum.pct}%"></i></span>
        </button>
      </div>
    `;

    const { body } = dialogs.open({
      id: 'mainmenu',
      title: 'Breakout Zero',
      size: 'normal',
      allowClose: hasActiveRun,
      hideHeader: true,
      bodyHtml
    });

    const bind = (id, fn) => {
      const el = body.querySelector(`#${id}`);
      if (el) el.addEventListener('click', () => { sound.uiClick(); fn(); });
    };

    bind('mnuresume', () => dialogs.close());
    bind('mnuupdate', () => actions.applyUpdate?.(true));
    bind('mnuautosave', () => actions.resumeAutosave());
    bind('mnunew', () => actions.startNewRun());
    bind('mnustarter', () => openStarterPicker(ctx));
    bind('mnucodex', () => actions.openCodex());
    bind('mnulevels', () => actions.openLevelLib());
    bind('mnueditor', () => actions.openEditor());
    bind('mnusandbox', () => actions.openSandbox());
    bind('mnuhistory', () => actions.openHistory());
    bind('mnumilestones', () => actions.openMilestones());
    bind('mnusettings', () => actions.openSettings());
  }

  Object.assign(BZ, { openMainMenu });
})();
