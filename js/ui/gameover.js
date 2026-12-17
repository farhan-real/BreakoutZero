/* Simple Game Over and Victory Summary Modal */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { UPGRADE_BY_ID, formatScore, formatSeconds, iconMarkup, escapeHtml } = BZ;

  function openGameOverDialog(ctx, run, won, isNewBest) {
    const { dialogs, state, sound, actions } = ctx;
    const shortNum = state.settings.shortNumbers;
    const rate = run.levelSpawnedCoins > 0 ? Math.floor((run.levelCaughtCoins / run.levelSpawnedCoins) * 100) : 100;

    const ownedRows = Object.entries(run.perks)
      .filter(([, v]) => v > 0)
      .map(([id, v]) => {
        const u = UPGRADE_BY_ID[id];
        return `
          <div class="menuitem">
            <span class="cardicon ${u?.category || ''}">${iconMarkup(u?.icon || 'star', 'sm')}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(u?.name || id)}</span>
              <span class="menuitemdesc">${escapeHtml(u?.summary || '')}</span>
            </span>
            <span class="badge primary">Lv ${v}</span>
          </div>
        `;
      }).join('');

    const bodyHtml = `
      <div class="card">
        <div class="herobrand">$${formatScore(run.score, shortNum)}</div>
        <div class="cardsub">${escapeHtml(won ? 'You cleared all levels.' : (run.gameOverReason || 'Run ended.'))}</div>
        ${isNewBest ? `<div><span class="badge gold">${iconMarkup('trophy', 'sm')} New High Score</span></div>` : ''}
      </div>

      <div class="statstrip">
        <span class="statpill">Level <strong>${won ? run.levelIndex + 1 : run.levelIndex + 1}</strong></span>
        <span class="statpill">Coins <strong>${rate}% (${run.levelCaughtCoins}/${run.levelSpawnedCoins})</strong></span>
        <span class="statpill">Misses <strong>${run.levelMisses}</strong></span>
        <span class="statpill">Best Combo <strong>x${run.stats.maxCombo}</strong></span>
        <span class="statpill">Time <strong>${formatSeconds(run.totalTimeMs)}</strong></span>
        <span class="statpill">Bricks <strong>${run.stats.bricksBroken}</strong></span>
      </div>

      <div class="menulist">
        <button type="button" class="menuitem primary" id="goretry">
          <span class="cardicon">${iconMarkup('restart')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Play Again</span>
            <span class="menuitemdesc">Start a new run</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="gomenu">
          <span class="cardicon">${iconMarkup('menu')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Main Menu</span>
            <span class="menuitemdesc">Upgrades, levels, editor, settings</span>
          </span>
        </button>
      </div>

      ${ownedRows ? `<div class="sectionhead">Upgrades Used</div><div class="menulist">${ownedRows}</div>` : ''}
    `;

    const { body } = dialogs.open({
      title: won ? 'You Won' : 'Game Over',
      subtitle: run.mode === 'normal' ? `Level ${run.levelIndex + 1}` : 'Unranked session',
      icon: won ? 'trophy' : 'flame',
      size: 'normal',
      allowClose: false,
      bodyHtml
    });

    body.querySelector('#gomenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    body.querySelector('#goretry')?.addEventListener('click', () => { sound.uiClick(); actions.startNewRun(); });
  }

  Object.assign(BZ, { openGameOverDialog });
})();
