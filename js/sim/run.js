/* Run lifecycle manager in isotropic square-grid space (1.0 x ARENA_H) */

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
    instantiateBricks,
    createEffectPools,
    clearEffectPools,
    getMinCombo,
    getSoftFactor,
    computeTargetBallSpeed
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
        levelHistory: []
      }
    };

    setupLevel(run, 0, options.delayedStart);
    BZ.initRunTracker?.(run);
    return run;
  }

  function setupLevel(run, index, delayedStart = false) {
    run.levelIndex = index;
    const level = run.queue[index % run.queue.length];
    const p = run.perks;
    const field = instantiateBricks(level, p);

    run.currentLevel = level;
    run.bricks = field.bricks;
    run.grid = field.grid;
    run.gridSize = field.size;
    run.cellW = field.cellW;
    run.cellH = field.cellH;
    run.aliveCount = field.aliveCount;
    run.initialAliveCount = Math.max(1, field.aliveCount);
    run.firstBreakDone = false;
    run.splitsUsed = 0;
    run.mortarBounces = 0;
    run.chainBlastCount = 0;
    run.coinSpawnSeq = 0;
    run.aftershocks = [];
    run.brokenBricks = [];
    run.safeFloorsLeft = p.safetybounce || 0;
    run.totalDirectBreaks = 0;
    run.lastZigSide = '';
    run.zigSameCount = 0;
    run.lastChainColor = '';
    run.colorChainLen = 0;
    run.crossCounter = 0;
    run.echoWalls = 0;
    run.coinPulseTimer = 0;
    run.colliderTimes = Object.create(null);
    run.nextBallUid = 0;

    run.coins.length = 0;
    run.pendingBlasts.length = 0;
    run.respawnQueue.length = 0;
    clearEffectPools(run.pools);

    run.status = 'playing';
    run.launched = false;
    if (run.pauseTimeoutId) {
      clearTimeout(run.pauseTimeoutId);
      run.pauseTimeoutId = null;
    }
    run.countdownSec = delayedStart ? 3 : 0;
    run.winCountdownSec = 0;
    run.levelTimeMs = 0;
    run.lastPaddleMoveMs = -9999;
    run.levelStartScore = run.score;
    run.levelSpawnedCoins = 0;
    run.levelCaughtCoins = 0;
    run.levelMisses = 0;
    run.hotDecayAccum = 0;
    run.zenTimer = 0;
    run.addictionTimer = 0;
    run.laserCooldownSec = 0;
    run.lives = p.extralife || 0;

    const minC = getMinCombo(p);
    const carry = index > 0 && p.carryover
      ? Math.round(Math.max(0, (run.combo - minC) * getSoftFactor(p.carryover)))
      : 0;
    const hot = (p.headstart || 0) * 30;
    run.combo = minC + carry + hot;
    run.levelMaxCombo = run.combo;
    if (run.combo > run.stats.maxCombo) run.stats.maxCombo = run.combo;

    /* Proportional paddle width (3/12 base, +/- 1/12 per perk) */
    const ballR = Math.min(0.044, 0.019 * (1 + (p.biggerball || 0) * 0.25));
    const slots = Math.min(12, Math.max(1.2, 3 - (p.smallerpaddle || 0) + (p.biggerpaddle || 0)));
    run.paddle.w = Math.max(ballR * 2.5, slots / 12);
    run.paddle.h = 0.032;
    run.paddle.y = ARENA_H - 0.032;
    run.paddle.x = 0.5;
    run.paddle.vx = 0;
    run.paddle.catchFlash = 0;
    run.paddle.hitBounce = 0;

    const ballCount = 1 + (p.multiball || 0);
    const baseSpeed = computeTargetBallSpeed(run);
    run.maxBallSpeed = Math.min(1.42, baseSpeed + 0.35);

    /* Start ball with a color present in the level for color perks */
    let startColor = '#ffffff';
    if (p.colormatch || p.colorpierce || p.colorswap) {
      for (let i = run.bricks.length - 1; i >= 0; i--) {
        if (!run.bricks[i].isBomb && !run.bricks[i].isSteel) {
          startColor = run.bricks[i].color;
          break;
        }
      }
    }

    run.balls.length = 0;
    for (let i = 0; i < ballCount; i++) {
      run.balls.push({
        x: 0.5,
        y: run.paddle.y - run.paddle.h * 0.5 - ballR - 0.004,
        vx: 0,
        vy: 0,
        r: ballR,
        speed: baseSpeed,
        color: startColor,
        discoIdx: i % 8,
        hitBrickThisVolley: false,
        hitTopThisVolley: false,
        bouncedToEmptyLevel: run.aliveCount <= 0,
        bricksSinceBounce: 0,
        wallBouncesSinceHit: 0,
        pierceLeft: (p.piercing || 0) * 2 + (p.wallreload || 0),
        colorPierceLeft: (p.colorpierce || 0) * 3,
        oppPierceLeft: (p.sweetspot || 0) * 2,
        homingLeft: (p.bricksattractballs || 0) * 3,
        softBrushLeft: p.colorcoat || 0,
        sapperLeft: p.bombplanter || 0,
        trail: [],
        trailDist: 0
      });
    }
    BZ.resetStageTracker?.(run);
  }

  function serializeAutosave(run) {
    if (!run || run.mode !== 'normal') return null;
    return {
      levelIndex: run.levelIndex,
      score: run.score,
      beatHighScore: Boolean(run.beatHighScore),
      combo: run.combo,
      rerolls: run.rerolls,
      starterPerkId: run.starterPerkId,
      perks: { ...run.perks },
      offersCount: { ...(run.offersCount || {}) },
      queueIds: run.queue.map((l) => l.id),
      stats: { ...run.stats },
      track: BZ.serializeTracker ? BZ.serializeTracker(run) : null,
      startedAt: run.startedAt
    };
  }

  Object.assign(BZ, { getTotalLevels, createRun, setupLevel, serializeAutosave });
})();
