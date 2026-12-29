/* Run state creation and total stage count calculation */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    BASE_LEVELS,
    calcMoreLevelsBonus,
    ALL_UPGRADES,
    UPGRADE_REQUIRES,
    createEmptyPerks,
    STARTER_UPGRADES,
    ARENA_H,
    buildRunQueue,
    createEffectPools,
    getMinCombo
  } = BZ;

  function getTotalLevels(run) {
    if (run.mode !== 'normal') return 1;
    if (run.perks.endlesszen) return Infinity;
    return BASE_LEVELS + calcMoreLevelsBonus(run.perks.overtime || 0);
  }

  function createRun(options) {
    const {
      mode = 'normal',
      customLevels = [],
      excludedLevels = [],
      excludedUpgrades = [],
      starterPerk = 'random',
      presetPerks = null,
      singleLevel = null,
      avoidLevelId = ''
    } = options;

    const perks = createEmptyPerks();
    let chosenStarter = null;

    if (presetPerks) {
      Object.assign(perks, presetPerks);
    } else if (mode === 'normal') {
      const excludedSet = new Set(excludedUpgrades);
      if (starterPerk && starterPerk !== 'random' && starterPerk !== 'random_any' && perks[starterPerk] !== undefined) {
        perks[starterPerk] = 1;
        chosenStarter = starterPerk;
      } else if (starterPerk === 'random_any') {
        const eligible = ALL_UPGRADES.filter((u) => !excludedSet.has(u.id));
        const pool = eligible.length ? eligible : ALL_UPGRADES;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        perks[pick.id] = 1;
        chosenStarter = pick.id;
      } else {
        const eligible = STARTER_UPGRADES.filter((u) => !excludedSet.has(u.id));
        const pool = eligible.length ? eligible : STARTER_UPGRADES;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        perks[pick.id] = 1;
        chosenStarter = pick.id;
      }
      if (chosenStarter && UPGRADE_REQUIRES && UPGRADE_REQUIRES[chosenStarter]?.length) {
        const reqs = UPGRADE_REQUIRES[chosenStarter];
        const reqId = reqs[Math.floor(Math.random() * reqs.length)];
        if (perks[reqId] !== undefined && !perks[reqId]) perks[reqId] = 1;
      }
    }

    const queue = singleLevel
      ? [singleLevel]
      : buildRunQueue(customLevels, excludedLevels, 32, avoidLevelId);

    const run = {
      mode,
      arenaH: ARENA_H,
      bottomLimitY: ARENA_H + 0.28,
      startedAt: Date.now(),
      starterPerkId: chosenStarter,
      perks,
      offersCount: {},
      queue,
      levelIndex: 0,
      score: 0,
      persistedScore: 0,
      beatHighScore: false,
      lastScoreFlushMs: 0,
      scoreDirty: false,
      levelStartScore: 0,
      combo: getMinCombo(perks),
      levelMaxCombo: getMinCombo(perks),
      rerolls: 1,
      lives: perks.extralife || 0,
      status: 'playing',
      gameOverReason: '',
      launched: false,
      countdownSec: 0,
      winCountdownSec: 0,
      pauseUsesDuringRun: 0,
      pauseTimeoutId: null,
      levelTimeMs: 0,
      totalTimeMs: 0,
      lastScoreMs: -999,
      lastPaddleMoveMs: -9999,
      levelSpawnedCoins: 0,
      levelCaughtCoins: 0,
      levelSpawnedCoinCount: 0,
      levelCaughtCoinCount: 0,
      levelMisses: 0,
      shake: 0,
      novaCounter: 0,
      lightningCounter: 0,
      laserCharge: 0,
      laserCooldownSec: 0,
      orbitAngle: 0,
      hotDecayAccum: 0,
      zenTimer: 0,
      addictionTimer: 0,
      paddle: { x: 0.5, y: ARENA_H - 0.032, w: 0.25, h: 0.032, vx: 0, catchFlash: 0, hitBounce: 0 },
      balls: [],
      bricks: [],
      grid: [],
      gridSize: 8,
      cellW: 0.125,
      cellH: 0.125,
      aliveCount: 0,
      coins: [],
      pendingBlasts: [],
      respawnQueue: [],
      pools: createEffectPools(),
      maxBallSpeed: 1.32,
      stats: {
        bricksBroken: 0,
        ballsLost: 0,
        maxCombo: 1,
        comboSum: 0,
        comboSamples: 0,
        upgradesPicked: 0,
        goldMedals: 0,
        silverMedals: 0,
        paddleBounces: 0,
        wallBounces: 0,
        totalMisses: 0,
        totalCoinsSpawned: 0,
        totalCoinsCaught: 0,
        totalCoinCountSpawned: 0,
        totalCoinCountCaught: 0,
        levelHistory: []
      }
    };

    BZ.setupLevel(run, 0, options.delayedStart);
    BZ.initRunTracker?.(run);
    return run;
  }

  Object.assign(BZ, { getTotalLevels, createRun });
})();
