/* Persistent milestone progress schema, unlock checks, meta events, and toasts */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { PROFILE_MILESTONES, UPGRADE_BY_ID } = BZ;

  const TOTAL_KEYS = [
    'stagesCleared', 'newBestCount', 'bombsDetonated', 'bombsDisarmed', 'bombsPlanted',
    'steelBroken', 'steelTransmuted', 'laserShots', 'laserBreaks', 'arcBreaks', 'novaBreaks',
    'mortarShots', 'echoShots', 'phoenixSweeps', 'revivedBricks', 'midasBonuses',
    'doubleMintCoins', 'rainbowBatches', 'voidLosses', 'wrapsTotal', 'shockBlasts',
    'savesUsed', 'allOrNothingSaves', 'paintsTotal', 'slingshotHits', 'rerollsUsed',
    'shopSkips', 'shopPicks', 'quickFirstBreaks', 'bounceBacks', 'timerExpiredWithCoins',
    'bankClears', 'steelFinals', 'indirectFinals', 'bombsAvoidedStages', 'colorPickyClears',
    'tinyPaddleClears', 'dryCleanStages', 'zeroMissStages', 'fullCatchStages',
    'tripleCrownStages', 'holeInPocketStages', 'glassJawCount', 'zeroMissWins',
    'synergyRuns', 'allInWins', 'riskyStarterWins', 'overtimeWins', 'monoClears',
    'spectrumClears', 'bombStagesCleared', 'steelStagesCleared', 'smallGridClears',
    'bigGridClears', 'heavyBoardClears', 'customLevelsSaved', 'customHazardSaved', 'sandboxRuns'
  ];

  const MAX_KEYS = [
    'bestStageScore', 'bestRunBricks', 'bestRunGold', 'bestWinStreak', 'currentWinStreak',
    'maxBlastChain', 'maxSteelInStage', 'maxBallsAlive', 'maxBricksInVolley',
    'maxWallBricksInVolley', 'maxSideHitStreak', 'maxEdgeHitsStage', 'maxCenterHitsStage',
    'maxSavesStage', 'maxCoinCatchStreak', 'maxDistinctUpgradesRun', 'maxRerollsRun',
    'maxShopChoices', 'maxShopPicks', 'maxEndlessStage', 'slowestStageClearMs'
  ];

  function createDefaultProgress() {
    const totals = {};
    for (const k of TOTAL_KEYS) totals[k] = 0;
    const best = {};
    for (const k of MAX_KEYS) best[k] = 0;
    best.fastestStageClearMs = 0;
    best.fastestWinMs = 0;
    return {
      totals,
      best,
      catClears: {},
      sets: {
        maxedUpgrades: [],
        upgradeCategories: [],
        levelCategories: [],
        themesTried: []
      }
    };
  }

  function normalizeProgress(saved) {
    const base = createDefaultProgress();
    if (!saved || typeof saved !== 'object') return base;
    if (saved.totals && typeof saved.totals === 'object') Object.assign(base.totals, saved.totals);
    if (saved.best && typeof saved.best === 'object') Object.assign(base.best, saved.best);
    if (saved.catClears && typeof saved.catClears === 'object') base.catClears = { ...saved.catClears };
    if (saved.sets && typeof saved.sets === 'object') {
      for (const k of Object.keys(base.sets)) {
        base.sets[k] = Array.isArray(saved.sets[k]) ? [...new Set(saved.sets[k])] : [];
      }
    }
    return base;
  }

  function addUnique(arr, val) {
    if (val && !arr.includes(val)) arr.push(val);
  }

  function ensureProgress(profile) {
    if (!profile.progress) profile.progress = createDefaultProgress();
    return profile.progress;
  }

  function evaluateProfileUnlocks(profile, evalView = null) {
    const target = evalView || profile;
    const unlocked = new Set(profile.unlockedMilestones || []);
    const newlyUnlocked = [];
    for (const m of PROFILE_MILESTONES) {
      if (!unlocked.has(m.id) && m.test(target)) {
        unlocked.add(m.id);
        newlyUnlocked.push(m);
      }
    }
    profile.unlockedMilestones = [...unlocked];
    return newlyUnlocked;
  }

  function recordMetaEvent(state, kind, payload = null) {
    const p = state?.profile;
    if (!p) return [];
    const pg = ensureProgress(p);
    const t = pg.totals;
    const b = pg.best;
    if (kind === 'editorSave') {
      t.customLevelsSaved++;
      if ((payload?.stats?.bombs || 0) > 0 && (payload?.stats?.steel || 0) > 0) t.customHazardSaved++;
    } else if (kind === 'sandboxOpen') {
      t.sandboxRuns++;
    } else if (kind === 'themeTried') {
      addUnique(pg.sets.themesTried, payload);
    } else if (kind === 'shopOpen') {
      if ((payload?.choices || 0) > b.maxShopChoices) b.maxShopChoices = payload.choices;
      if ((payload?.picks || 0) > b.maxShopPicks) b.maxShopPicks = payload.picks;
    } else if (kind === 'shopReroll') {
      t.rerollsUsed++;
      if (payload?.run?.track && !payload.run.track.wasBotUsed) {
        payload.run.track.run.rerollsUsed = (payload.run.track.run.rerollsUsed || 0) + 1;
        if (payload.run.track.run.rerollsUsed > b.maxRerollsRun) b.maxRerollsRun = payload.run.track.run.rerollsUsed;
      }
    } else if (kind === 'shopSkip') {
      t.shopSkips++;
    } else if (kind === 'upgradePick') {
      t.shopPicks++;
      const u = UPGRADE_BY_ID[payload?.id];
      if (u) addUnique(pg.sets.upgradeCategories, u.category);
      if (payload?.maxed && payload?.id) addUnique(pg.sets.maxedUpgrades, payload.id);
    }
    const newly = evaluateProfileUnlocks(p);
    BZ.saveProfile?.(p);
    return newly;
  }

  function queueUnlockToasts(ctx, list) {
    if (!list?.length || !ctx?.toast) return;
    if (list.length <= 3) {
      for (const m of list) {
        ctx.toast(`Milestone: ${m.name}`, 'success', 'trophy');
      }
    } else {
      ctx.toast(`Milestone: ${list[0].name}`, 'success', 'trophy');
      ctx.toast(`+${list.length - 1} more milestones unlocked`, 'success', 'trophy');
    }
    ctx.sound?.colorChange?.();
  }

  Object.assign(BZ, {
    createDefaultProgress,
    normalizeProgress,
    addUnique,
    ensureProgress,
    evaluateProfileUnlocks,
    recordMetaEvent,
    queueUnlockToasts
  });
})();
