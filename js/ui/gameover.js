/* Game over and win screen with stats, charts, and unlocks */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_BY_ID,
    renderBuildCardHtml,
    openUpgradeDetail,
    formatScore,
    formatSeconds,
    iconMarkup,
    escapeHtml,
    buildLevelProgressionHtml,
    buildRunHistogramsHtml
  } = BZ;

  function openGameOverDialog(ctx, run, won, isNewBest, newlyUnlocked = [], restoreScroll = false) {
    const { dialogs, state, actions } = ctx;
    const shortNum = state.settings.shortNumbers;
    const prof = state.profile;

    const totalCaught = run.stats.totalCoinsCaught || run.levelCaughtCoins || 0;
    const totalSpawned = run.stats.totalCoinsSpawned || run.levelSpawnedCoins || 0;
    const totalCountCaught = run.stats.totalCoinCountCaught ?? run.levelCaughtCoinCount ?? 0;
    const totalCountSpawned = run.stats.totalCoinCountSpawned ?? run.levelSpawnedCoinCount ?? 0;
    const runCatchRate = totalCountSpawned > 0 ? Math.floor((totalCountCaught / totalCountSpawned) * 100) : 100;
    const totalMisses = run.stats.totalMisses ?? run.levelMisses ?? 0;
    const bounces = run.stats.paddleBounces || 0;
    const hitRate = bounces > 0 ? Math.max(0, Math.round((1 - totalMisses / bounces) * 100)) : 100;
    const totalTimeMs = run.totalTimeMs || run.levelTimeMs || 0;
    const bpm = totalTimeMs > 1000 ? Math.round((run.stats.bricksBroken || 0) / (totalTimeMs / 60000)) : 0;
    const avgCombo = run.stats.comboSamples > 0 ? (run.stats.comboSum / run.stats.comboSamples).toFixed(1) : '1.0';
    const levelsPlayed = Math.max(1, run.levelIndex + 1);
    const avgLvlSec = Math.round(totalTimeMs / 1000 / levelsPlayed);

    const shownUnlocks = newlyUnlocked.slice(0, 12);
    const extraUnlocks = Math.max(0, newlyUnlocked.length - shownUnlocks.length);
    const unlocksHtml = newlyUnlocked.length
      ? `
        <div class="sectionhead">Unlocked Milestones (${newlyUnlocked.length})</div>
        <div class="menulist">
          ${shownUnlocks.map((m) => `
            <div class="menuitem highlight">
              <span class="cardicon boost">${iconMarkup('trophy', 'sm')}</span>
              <span class="menuitembody">
                <span class="menuitemtitle">${escapeHtml(m.name)} ${BZ.renderTierBadge ? BZ.renderTierBadge(m.tier) : ''}</span>
                <span class="menuitemdesc">${escapeHtml(m.desc)}</span>
              </span>
              <span class="badge gold">Unlocked</span>
            </div>
          `).join('')}
        </div>
        ${extraUnlocks > 0 ? `<button type="button" class="btn tonal sm" id="gomilestones">${iconMarkup('trophy', 'sm')} +${extraUnlocks} more in Milestones</button>` : ''}
      `
      : '';

    const progressionHtml = buildLevelProgressionHtml(run.stats.levelHistory || [], shortNum);

    const currentEntry = (run.savedHistoryDate && prof.history?.[0]?.date === run.savedHistoryDate)
      ? prof.history[0]
      : {
        score: run.score,
        maxCombo: run.stats.maxCombo,
        bricksBroken: run.stats.bricksBroken,
        coinsCaught: totalCaught,
        coinsSpawned: totalSpawned,
        coinCountCaught: totalCountCaught,
        coinCountSpawned: totalCountSpawned,
        misses: totalMisses,
        paddleBounces: bounces,
        runTimeMs: totalTimeMs
      };
    const historyForCharts = Array.isArray(prof.history) ? prof.history : [];
    const hasCurrentSaved = Boolean(run.savedHistoryDate && historyForCharts[0]?.date === run.savedHistoryDate);
    const compareRuns = hasCurrentSaved ? historyForCharts : [currentEntry, ...historyForCharts];
    const histogramsHtml = run.mode === 'normal' && historyForCharts.length > 0
      ? buildRunHistogramsHtml(compareRuns, currentEntry, shortNum)
      : '';

    const ownedList = Object.entries(run.perks).filter(([, v]) => v > 0);
    const ownedRows = ownedList
      .map(([id, v]) => renderBuildCardHtml(UPGRADE_BY_ID[id], id, v, run.perks))
      .join('');

    const showPerfBanner = Boolean(ctx.perf?.shouldSuggest?.(state.settings));
    const perfBannerHtml = showPerfBanner ? `
      <div class="shophead" id="goperfbanner">
        <div>
          <div class="shoppicks">Low FPS detected</div>
          <div class="cardsub">Switch to Clean visuals and 50% particles for smoother play?</div>
        </div>
        <div class="btngroup">
          <button type="button" class="btn primary sm" id="goperfapply">Optimize</button>
          <button type="button" class="btn ghost sm" id="goperfdismiss">Dismiss</button>
        </div>
      </div>
    ` : '';

    const bodyHtml = `
      ${perfBannerHtml}
      <div class="gohero">
        <div class="goheromain">
          <div class="herobrand">$${formatScore(run.score, shortNum)}</div>
          <div class="cardsub">${escapeHtml(won ? 'All stages cleared.' : (run.gameOverReason || 'Run ended.'))}</div>
          <div class="btngroup">
            ${isNewBest ? '<span class="badge gold">New Best</span>' : ''}
            ${run.stats.goldMedals ? `<span class="badge gold">${run.stats.goldMedals} Gold</span>` : ''}
            ${run.stats.silverMedals ? `<span class="badge silver">${run.stats.silverMedals} Silver</span>` : ''}
            ${!run.stats.goldMedals && !run.stats.silverMedals ? '<span class="badge none">0 Medals</span>' : ''}
            ${run.mode === 'normal' ? `<span class="badge">Total $${formatScore(prof.totalScore, shortNum)}</span>` : ''}
          </div>
        </div>
        <div class="goheroactions">
          <button type="button" class="btn primary" id="goretry">${iconMarkup('restart', 'sm')} Play Again</button>
          <button type="button" class="btn" id="gomenu">${iconMarkup('menu', 'sm')} Menu</button>
        </div>
      </div>

      ${unlocksHtml}

      <div class="sectionhead">Run Summary</div>
      <div class="statgrid">
        <div class="statbox"><span class="statboxlbl">Stage</span><strong class="statboxval tabular">${levelsPlayed}</strong></div>
        <div class="statbox"><span class="statboxlbl">Coins Caught</span><strong class="statboxval tabular">${runCatchRate}%</strong><span class="statboxsub">${formatScore(totalCountCaught, shortNum)} / ${formatScore(totalCountSpawned, shortNum)}</span></div>
        <div class="statbox"><span class="statboxlbl">Peak Combo</span><strong class="statboxval tabular">x${formatScore(run.stats.maxCombo, shortNum)}</strong><span class="statboxsub">Avg x${avgCombo}</span></div>
        <div class="statbox"><span class="statboxlbl">Accuracy</span><strong class="statboxval tabular">${hitRate}%</strong><span class="statboxsub">${totalMisses} miss${totalMisses === 1 ? '' : 'es'} / ${bounces} hits</span></div>
        <div class="statbox"><span class="statboxlbl">Bricks</span><strong class="statboxval tabular">${formatScore(run.stats.bricksBroken, shortNum)}</strong><span class="statboxsub">${bpm} / min</span></div>
        <div class="statbox"><span class="statboxlbl">Duration</span><strong class="statboxval tabular">${formatSeconds(totalTimeMs)}</strong><span class="statboxsub">~${avgLvlSec}s / stage</span></div>
        <div class="statbox"><span class="statboxlbl">Wall Hits</span><strong class="statboxval tabular">${formatScore(run.stats.wallBounces || 0, shortNum)}</strong><span class="statboxsub">${run.stats.ballsLost || 0} ball${(run.stats.ballsLost || 0) === 1 ? '' : 's'} lost</span></div>
        <div class="statbox"><span class="statboxlbl">Upgrades</span><strong class="statboxval tabular">${run.stats.upgradesPicked || 0}</strong><span class="statboxsub">${Object.values(run.perks).filter((v) => v > 0).length} distinct</span></div>
      </div>

      ${progressionHtml ? `<div class="sectionhead">Stage Breakdown</div>${progressionHtml}` : ''}
      ${histogramsHtml ? `<div class="sectionhead">Compared to Past Runs (${compareRuns.length})</div>${histogramsHtml}` : ''}
      ${ownedRows ? `<div class="sectionhead">Final Build</div><div class="buildgrid">${ownedRows}</div>` : ''}
    `;

    const { body } = dialogs.open({
      id: 'gameover',
      title: won ? 'Run Complete' : 'Game Over',
      subtitle: run.mode === 'normal' ? `Stage ${levelsPlayed} · $${formatScore(run.score, shortNum)}` : 'Unranked session',
      size: 'wide',
      allowClose: false,
      restoreScroll,
      bodyHtml
    });

    body.querySelector('#goperfapply')?.addEventListener('click', () => {
      BZ.updateSettings?.(state, { cleanVisuals: true, particleDensity: 50 });
      ctx.perf?.resetSuggestion?.();
      ctx.toast?.('Performance settings applied', 'success', 'check');
      body.querySelector('#goperfbanner')?.remove();
    });
    body.querySelector('#goperfdismiss')?.addEventListener('click', () => {
      ctx.perf?.dismiss?.();
      body.querySelector('#goperfbanner')?.remove();
    });
    body.querySelectorAll('[data-inspect-uid]').forEach((card) => {
      card.addEventListener('click', () => {
        if (!openUpgradeDetail) return;
        const id = card.dataset.inspectUid;
        const list = ownedList.map(([uid]) => UPGRADE_BY_ID[uid]).filter(Boolean);
        openUpgradeDetail(ctx, id, list, () => openGameOverDialog(ctx, run, won, isNewBest, newlyUnlocked, true), {
          backLabel: 'Back to Summary',
          allowClose: false,
          currentLevel: run.perks[id] || 0,
          perks: run.perks,
          money: run.score,
          showProfileActions: false
        });
      });
    });

    body.querySelector('#gomilestones')?.addEventListener('click', () => { actions.openMilestones(); });
    body.querySelector('#gomenu')?.addEventListener('click', () => { actions.openMenu(); });
    body.querySelector('#goretry')?.addEventListener('click', () => { actions.startNewRun(); });
  }

  Object.assign(BZ, { openGameOverDialog });
})();
