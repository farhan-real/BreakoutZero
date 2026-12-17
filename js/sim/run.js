/* Run lifecycle manager in isotropic square-grid space (1.0 x ARENA_H) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    BASE_LEVELS,
    createEmptyPerks,
    STARTER_UPGRADES,
    ARENA_H,
    buildRunQueue,
    instantiateBricks,
    createEffectPools,
    clearEffectPools,
    getMinCombo
  } = BZ;

  function getTotalLevels(run) {
    if (run.mode !== 'normal') return 1;
    if (run.perks.chill) return Infinity;
    return BASE_LEVELS + (run.perks.morelevels || 0);
  }

  function createRun(options) {
    const {
      mode = 'normal',
      customLevels = [],
      excludedLevels = [],
      excludedUpgrades = [],
      starterPerk = 'random',
      presetPerks = null,
      singleLevel = null
    } = options;

    const perks = createEmptyPerks();
    let chosenStarter = null;

    if (presetPerks) {
      Object.assign(perks, presetPerks);
    } else if (mode === 'normal') {
      const excludedSet = new Set(excludedUpgrades);
      if (starterPerk && starterPerk !== 'random' && perks[starterPerk] !== undefined) {
        perks[starterPerk] = 1;
        chosenStarter = starterPerk;
      } else {
        const eligible = STARTER_UPGRADES.filter((u) => !excludedSet.has(u.id));
        const pool = eligible.length ? eligible : STARTER_UPGRADES;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        perks[pick.id] = 1;
        chosenStarter = pick.id;
      }
    }

    const queue = singleLevel
      ? [singleLevel]
      : buildRunQueue(customLevels, excludedLevels, 32);

    const run = {
      mode,
      arenaH: ARENA_H,
      startedAt: Date.now(),
      starterPerkId: chosenStarter,
      perks,
      offersCount: {},
      queue,
      levelIndex: 0,
      score: 0,
      combo: getMinCombo(perks),
      rerolls: 1,
      lives: perks.extralife || 0,
      status: 'playing',
      gameOverReason: '',
      launched: false,
      countdownSec: 0,
      clearGraceSec: 0,
      levelTimeMs: 0,
      totalTimeMs: 0,
      lastScoreMs: -999,
      levelSpawnedCoins: 0,
      levelCaughtCoins: 0,
      levelMisses: 0,
      shake: 0,
      novaCounter: 0,
      laserCharge: 0,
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
        silverMedals: 0
      }
    };

    setupLevel(run, 0, options.delayedStart);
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

    run.coins.length = 0;
    run.pendingBlasts.length = 0;
    run.respawnQueue.length = 0;
    clearEffectPools(run.pools);

    run.status = 'playing';
    run.launched = false;
    run.countdownSec = delayedStart ? 3 : 0;
    run.clearGraceSec = 0;
    run.levelTimeMs = 0;
    run.levelSpawnedCoins = 0;
    run.levelCaughtCoins = 0;
    run.levelMisses = 0;
    run.hotDecayAccum = 0;
    run.zenTimer = 0;
    run.addictionTimer = 0;
    run.lives = p.extralife || 0;

    const minC = getMinCombo(p);
    const carry = index > 0 && p.shunt ? Math.floor(run.combo * Math.min(0.9, p.shunt * 0.3)) : 0;
    const hot = (p.hotstart || 0) * 25;
    run.combo = Math.max(minC, carry) + hot;
    if (run.combo > run.stats.maxCombo) run.stats.maxCombo = run.combo;

    /* Proportional paddle matching Breakout 71 feel (3/12 of zone width base) */
    const grow = 1 + (p.biggerpaddle || 0) * 0.24;
    const shrink = Math.pow(0.8, p.smallpaddle || 0);
    run.paddle.w = Math.max(0.09, Math.min(0.55, 0.25 * grow * shrink));
    run.paddle.h = 0.032;
    run.paddle.y = ARENA_H - 0.032;
    run.paddle.x = 0.5;
    run.paddle.vx = 0;
    run.paddle.catchFlash = 0;
    run.paddle.hitBounce = 0;

    const ballCount = 1 + (p.multiball || 0);
    const ballR = Math.min(0.044, 0.02 * (1 + (p.biggerball || 0) * 0.22));
    const slowFactor = Math.pow(0.88, p.slowball || 0);
    const baseSpeed = (1.14 + index * 0.05) * slowFactor;
    run.maxBallSpeed = (1.65 + index * 0.05) * slowFactor;

    /* Start ball with a color present in the level for color perks */
    let startColor = '#ffffff';
    if (p.pickyeater || p.piercecolor || p.varieddiet) {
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
        hitBrickThisVolley: true,
        hitTopThisVolley: false,
        bricksSinceBounce: 0,
        wallBouncesSinceHit: 0,
        pierceLeft: (p.pierce || 0) * 2 + (p.refill || 0),
        colorPierceLeft: (p.piercecolor || 0) * 3,
        homingLeft: (p.brickmagnet || 0) * 3,
        softBrushLeft: p.softbrush || 0,
        sapperLeft: p.sapper || 0,
        trail: []
      });
    }
  }

  function serializeAutosave(run) {
    if (!run || run.mode !== 'normal') return null;
    return {
      levelIndex: run.levelIndex,
      score: run.score,
      combo: run.combo,
      rerolls: run.rerolls,
      starterPerkId: run.starterPerkId,
      perks: { ...run.perks },
      offersCount: { ...(run.offersCount || {}) },
      queueIds: run.queue.map((l) => l.id),
      stats: { ...run.stats },
      startedAt: run.startedAt
    };
  }

  Object.assign(BZ, { getTotalLevels, createRun, setupLevel, serializeAutosave });
})();
