/* Rich Game Over and Victory Debrief with Stats, Graphs, Histograms, and Unlocks */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_BY_ID,
    formatScore,
    formatSeconds,
    iconMarkup,
    escapeHtml,
    buildLevelProgressionHtml,
    buildRunHistogramsHtml
  } = BZ;

  function openGameOverDialog(ctx, run, won, isNewBest, newlyUnlocked = []) {
    const { dialogs, state, sound, actions } = ctx;
    const shortNum = state.settings.shortNumbers;
    const prof = state.profile;

    const totalCaught = run.stats.totalCoinsCaught || run.levelCaughtCoins || 0;
    const totalSpawned = run.stats.totalCoinsSpawned || run.levelSpawnedCoins || 0;
    const runCatchRate = totalSpawned > 0 ? Math.floor((totalCaught / totalSpawned) * 100) : 100;
    const totalMisses = run.stats.totalMisses ?? run.levelMisses ?? 0;
    const bounces = run.stats.paddleBounces || 0;
    const hitRate = bounces > 0 ? Math.max(0, Math.round((1 - totalMisses / bounces) * 100)) : 100;
    const totalTimeMs = run.totalTimeMs || run.levelTimeMs || 0;
    const bpm = totalTimeMs > 1000 ? Math.round((run.stats.bricksBroken || 0) / (totalTimeMs / 60000)) : 0;
    const avgCombo = run.stats.comboSamples > 0 ? (run.stats.comboSum / run.stats.comboSamples).toFixed(1) : '1.0';
    const levelsPlayed = Math.max(1, run.levelIndex + 1);
    const avgLvlSec = Math.round(totalTimeMs / 1000 / levelsPlayed);

    const unlocksHtml = newlyUnlocked.length
      ? `
        <div class="sectionhead">Unlocked Milestones (${newlyUnlocked.length})</div>
        <div class="menulist">
          ${newlyUnlocked.map((m) => `
            <div class="menuitem highlight">
              <span class="cardicon boost">${iconMarkup('trophy', 'sm')}</span>
              <span class="menuitembody">
                <span class="menuitemtitle">${escapeHtml(m.name)}</span>
                <span class="menuitemdesc">${escapeHtml(m.desc)}</span>
              </span>
              <span class="badge gold">Unlocked</span>
            </div>
          `).join('')}
        </div>
      `
      : '';

    const progressionHtml = buildLevelProgressionHtml(run.stats.levelHistory || [], shortNum);

    const currentEntry = prof.history?.[0] || {
      score: run.score,
      maxCombo: run.stats.maxCombo,
      bricksBroken: run.stats.bricksBroken,
      coinsCaught: totalCaught,
      coinsSpawned: totalSpawned,
      misses: totalMisses,
      paddleBounces: bounces,
      runTimeMs: totalTimeMs
    };
    const histogramsHtml = run.mode === 'normal'
      ? buildRunHistogramsHtml(prof.history || [currentEntry], currentEntry, shortNum)
      : '';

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
        <div class="cardsub">${escapeHtml(won ? 'You cleared all levels!' : (run.gameOverReason || 'Run ended.'))}</div>
        <div class="btngroup" style="margin-top:6px">
          ${isNewBest ? `<span class="badge gold">${iconMarkup('trophy', 'sm')} New High Score</span>` : ''}
          ${run.mode === 'normal' ? `<span class="badge">Lifetime $${formatScore(prof.totalScore, shortNum)}</span>` : ''}
          ${run.stats.goldMedals ? `<span class="badge gold">${run.stats.goldMedals} Gold</span>` : ''}
          ${run.stats.silverMedals ? `<span class="badge silver">${run.stats.silverMedals} Silver</span>` : ''}
          ${!run.stats.goldMedals && !run.stats.silverMedals ? '<span class="badge none">0 Medals</span>' : ''}
        </div>
      </div>

      <div class="menulist">
        <button type="button" class="menuitem primary" id="goretry">
          <span class="cardicon">${iconMarkup('restart')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Play Again</span>
            <span class="menuitemdesc">Start a new run with your saved starter</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="gomenu">
          <span class="cardicon">${iconMarkup('menu')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Main Menu</span>
            <span class="menuitemdesc">Starting upgrade, codex, levels, history, settings</span>
          </span>
        </button>
      </div>

      ${unlocksHtml}

      <div class="sectionhead">Run Statistics</div>
      <div class="statgrid">
        <div class="statbox"><span class="statboxlbl">Level Reached</span><strong class="statboxval tabular">${levelsPlayed}</strong></div>
        <div class="statbox"><span class="statboxlbl">Coin Catch Rate</span><strong class="statboxval tabular">${runCatchRate}%</strong><span class="statboxsub">${formatScore(totalCaught, shortNum)} / ${formatScore(totalSpawned, shortNum)}</span></div>
        <div class="statbox"><span class="statboxlbl">Best / Avg Combo</span><strong class="statboxval tabular">x${formatScore(run.stats.maxCombo, shortNum)}</strong><span class="statboxsub">Avg x${avgCombo}</span></div>
        <div class="statbox"><span class="statboxlbl">Shot Accuracy</span><strong class="statboxval tabular">${hitRate}%</strong><span class="statboxsub">${totalMisses} miss${totalMisses === 1 ? '' : 'es'} / ${bounces} hits</span></div>
        <div class="statbox"><span class="statboxlbl">Bricks Broken</span><strong class="statboxval tabular">${formatScore(run.stats.bricksBroken, shortNum)}</strong><span class="statboxsub">${bpm} / min</span></div>
        <div class="statbox"><span class="statboxlbl">Run Duration</span><strong class="statboxval tabular">${formatSeconds(totalTimeMs)}</strong><span class="statboxsub">~${avgLvlSec}s / level</span></div>
        <div class="statbox"><span class="statboxlbl">Wall Bounces</span><strong class="statboxval tabular">${formatScore(run.stats.wallBounces || 0, shortNum)}</strong><span class="statboxsub">${run.stats.ballsLost || 0} ball${run.stats.ballsLost === 1 ? '' : 's'} lost</span></div>
        <div class="statbox"><span class="statboxlbl">Upgrades Picked</span><strong class="statboxval tabular">${run.stats.upgradesPicked || 0}</strong><span class="statboxsub">${Object.values(run.perks).filter((v) => v > 0).length} distinct</span></div>
      </div>

      ${progressionHtml ? `<div class="sectionhead">Stage Breakdown</div>${progressionHtml}` : ''}
      ${histogramsHtml ? `<div class="sectionhead">Compared to Past Runs (${(prof.history || []).length})</div>${histogramsHtml}` : ''}
      ${ownedRows ? `<div class="sectionhead">Upgrades Used</div><div class="menulist">${ownedRows}</div>` : ''}
    `;

    const { body } = dialogs.open({
      title: won ? 'You Won' : 'Game Over',
      subtitle: run.mode === 'normal' ? `Level ${levelsPlayed} · $${formatScore(run.score, shortNum)}` : 'Unranked session',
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
