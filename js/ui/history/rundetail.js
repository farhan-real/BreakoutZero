/* Saved past run summary screen (no cross-run comparison) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_BY_ID,
    renderBuildCardHtml,
    openUpgradeDetail,
    loadSandboxState,
    saveSandboxState,
    formatScore,
    formatSeconds,
    iconMarkup,
    escapeHtml,
    buildLevelProgressionHtml
  } = BZ;

  function formatDateTime(ts) {
    try {
      return new Date(ts).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch (_) {
      return 'Past run';
    }
  }

  function buildExtraStatBoxes(entry, shortNum) {
    const boxes = [];
    const add = (lbl, val, sub = '') => {
      boxes.push(
        `<div class="statbox"><span class="statboxlbl">${escapeHtml(lbl)}</span><strong class="statboxval tabular">${escapeHtml(String(val))}</strong>${sub ? `<span class="statboxsub">${escapeHtml(sub)}</span>` : ''}</div>`
      );
    };

    if (entry.bestStageScore !== undefined) {
      add('Best Stage', `$${formatScore(entry.bestStageScore, shortNum)}`);
    }
    if (entry.fastestStageMs > 0 || entry.slowestStageMs > 0) {
      add(
        'Fastest Stage',
        entry.fastestStageMs > 0 ? formatSeconds(entry.fastestStageMs) : '-',
        entry.slowestStageMs > 0 ? `Slowest ${formatSeconds(entry.slowestStageMs)}` : ''
      );
    }
    if (entry.rerollsUsed !== undefined || entry.rerollsLeft !== undefined) {
      add(
        'Rerolls',
        entry.rerollsUsed ?? 0,
        entry.rerollsLeft !== undefined ? `${entry.rerollsLeft} left` : ''
      );
    }
    if (entry.shopSkips !== undefined) {
      add('Shop Skips', entry.shopSkips);
    }
    if (entry.maxBallsAlive !== undefined) {
      add('Peak Balls', entry.maxBallsAlive);
    }
    if (entry.bombsDetonated !== undefined) {
      add('Bombs Blown', entry.bombsDetonated);
    }
    if (entry.steelBroken !== undefined) {
      add('Steel Broken', entry.steelBroken);
    }
    if (entry.savesUsed !== undefined) {
      add('Saves Used', entry.savesUsed);
    }
    if (entry.zeroMissStages !== undefined) {
      add('0-Miss Stages', entry.zeroMissStages);
    }
    if (entry.fullCatchStages !== undefined) {
      add('Full-Catch', entry.fullCatchStages);
    }
    if (entry.tripleCrownStages !== undefined) {
      add('Triple Gold', entry.tripleCrownStages);
    }
    if (entry.bombsAvoidedStages !== undefined) {
      add('Bombs Avoided', entry.bombsAvoidedStages);
    }
    return boxes.join('');
  }

  function openPastRunDialog(ctx, entry, onBack = null, restoreScroll = false) {
    if (!entry) return;
    const { dialogs, state, actions, toast } = ctx;
    const shortNum = state.settings.shortNumbers;

    const hasCoinCount = entry.coinCountSpawned > 0;
    const totalCaught = hasCoinCount ? (entry.coinCountCaught || 0) : (entry.coinsCaught || 0);
    const totalSpawned = hasCoinCount ? entry.coinCountSpawned : (entry.coinsSpawned || 0);
    const catchRate = totalSpawned > 0 ? Math.floor((totalCaught / totalSpawned) * 100) : 100;
    const totalMisses = entry.misses || 0;
    const bounces = entry.paddleBounces || 0;
    const hitRate = bounces > 0 ? Math.max(0, Math.round((1 - totalMisses / bounces) * 100)) : 100;
    const totalTimeMs = entry.runTimeMs || 0;
    const bpm = totalTimeMs > 1000 ? Math.round((entry.bricksBroken || 0) / (totalTimeMs / 60000)) : 0;
    const avgCombo = entry.comboSamples > 0
      ? (entry.comboSum / entry.comboSamples).toFixed(1)
      : '';
    const levelsPlayed = Math.max(1, entry.levelReached || 1);
    const stageText = entry.endless
      ? `${levelsPlayed} / Endless`
      : entry.totalLevels > 0
        ? `${levelsPlayed} / ${entry.totalLevels}`
        : String(levelsPlayed);
    const avgLvlSec = Math.round(totalTimeMs / 1000 / levelsPlayed);
    const starterName = UPGRADE_BY_ID[entry.starter]?.name || 'Random';
    const endReason = entry.endReason || (entry.won ? 'All stages cleared.' : 'Run ended.');

    const ownedList = Object.entries(entry.perks || {}).filter(([, v]) => v > 0);
    const ownedRows = ownedList
      .map(([id, v]) => renderBuildCardHtml(UPGRADE_BY_ID[id], id, v, entry.perks || {}))
      .join('');

    const extraBoxesHtml = buildExtraStatBoxes(entry, shortNum);
    const progressionHtml = buildLevelProgressionHtml(entry.levelHistory || [], shortNum);

    const bodyHtml = `
      <div class="gohero">
        <div class="goheromain">
          <div class="herobrand">$${formatScore(entry.score || 0, shortNum)}</div>
          <div class="cardsub">${escapeHtml(endReason)}</div>
          <div class="btngroup">
            <span class="badge ${entry.won ? 'success' : 'error'}">${entry.won ? 'Won' : 'Ended'}</span>
            <span class="badge">Starter: ${escapeHtml(starterName)}</span>
            ${entry.goldMedals ? `<span class="badge gold">${entry.goldMedals} Gold</span>` : ''}
            ${entry.silverMedals ? `<span class="badge silver">${entry.silverMedals} Silver</span>` : ''}
            ${!entry.goldMedals && !entry.silverMedals ? '<span class="badge none">0 Medals</span>' : ''}
            ${entry.endless ? '<span class="badge primary">Endless</span>' : ''}
            ${entry.botUsed ? '<span class="badge warning">Auto-Play</span>' : ''}
          </div>
        </div>
        <div class="goheroactions">
          ${ownedList.length ? `<button type="button" class="btn tonal" id="prsandbox">${iconMarkup('sandbox', 'sm')} Creative Mode</button>` : ''}
        </div>
      </div>

      <div class="sectionhead">Run Summary</div>
      <div class="statgrid">
        <div class="statbox"><span class="statboxlbl">Stage</span><strong class="statboxval tabular">${escapeHtml(stageText)}</strong></div>
        <div class="statbox"><span class="statboxlbl">Coins Caught</span><strong class="statboxval tabular">${catchRate}%</strong><span class="statboxsub">${formatScore(totalCaught, shortNum)} / ${formatScore(totalSpawned, shortNum)}</span></div>
        <div class="statbox"><span class="statboxlbl">Peak Combo</span><strong class="statboxval tabular">x${formatScore(entry.maxCombo || 1, shortNum)}</strong>${avgCombo ? `<span class="statboxsub">Avg x${avgCombo}</span>` : ''}</div>
        <div class="statbox"><span class="statboxlbl">Accuracy</span><strong class="statboxval tabular">${hitRate}%</strong><span class="statboxsub">${totalMisses} miss${totalMisses === 1 ? '' : 'es'} / ${bounces} hits</span></div>
        <div class="statbox"><span class="statboxlbl">Bricks</span><strong class="statboxval tabular">${formatScore(entry.bricksBroken || 0, shortNum)}</strong><span class="statboxsub">${bpm} / min</span></div>
        <div class="statbox"><span class="statboxlbl">Duration</span><strong class="statboxval tabular">${formatSeconds(totalTimeMs)}</strong><span class="statboxsub">~${avgLvlSec}s / stage</span></div>
        <div class="statbox"><span class="statboxlbl">Wall Hits</span><strong class="statboxval tabular">${formatScore(entry.wallBounces || 0, shortNum)}</strong><span class="statboxsub">${entry.ballsLost || 0} ball${(entry.ballsLost || 0) === 1 ? '' : 's'} lost</span></div>
        <div class="statbox"><span class="statboxlbl">Upgrades</span><strong class="statboxval tabular">${entry.upgradesPicked || ownedList.length}</strong><span class="statboxsub">${ownedList.length} distinct</span></div>
      </div>

      ${extraBoxesHtml ? `<div class="sectionhead">More Stats</div><div class="statgrid">${extraBoxesHtml}</div>` : '<p class="cardsub">Older run: extra stats and stage details were not saved for this run.</p>'}
      ${progressionHtml ? `<div class="sectionhead">Stage Breakdown</div>${progressionHtml}` : ''}
      ${ownedRows ? `<div class="sectionhead">Final Build (${ownedList.length})</div><div class="buildgrid">${ownedRows}</div>` : ''}
    `;

    const footHtml = `<button type="button" class="btn tonal" id="prback">${iconMarkup('arrowleft', 'sm')} Back to History</button>`;

    const { body, foot } = dialogs.open({
      id: 'pastrun',
      title: entry.won ? 'Run Complete' : 'Run Ended',
      subtitle: `${formatDateTime(entry.date)} · Stage ${stageText}`,
      size: 'wide',
      allowClose: true,
      closeLabel: 'Back to History',
      onClose: onBack ? () => onBack() : null,
      restoreScroll,
      bodyHtml,
      footHtml
    });

    body.querySelector('#prsandbox')?.addEventListener('click', () => {
      const prev = loadSandboxState?.() || {};
      saveSandboxState?.({ levelId: prev.levelId || '', perks: { ...(entry.perks || {}) } });
      toast?.('Loaded run build into Creative Mode', 'success', 'sandbox');
      actions.openSandbox();
    });

    body.querySelectorAll('[data-inspect-uid]').forEach((card) => {
      card.addEventListener('click', () => {
        if (!openUpgradeDetail) return;
        const id = card.dataset.inspectUid;
        const list = ownedList.map(([uid]) => UPGRADE_BY_ID[uid]).filter(Boolean);
        openUpgradeDetail(ctx, id, list, () => openPastRunDialog(ctx, entry, onBack, true), {
          backLabel: 'Back to Run',
          allowClose: true,
          currentLevel: entry.perks?.[id] || 0,
          perks: entry.perks || {},
          money: entry.score || 0,
          showProfileActions: false
        });
      });
    });

    foot.querySelector('#prback')?.addEventListener('click', () => {
      if (onBack) onBack();
      else actions.openHistory();
    });
  }

  Object.assign(BZ, { openPastRunDialog });
})();
