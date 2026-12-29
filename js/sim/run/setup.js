/* Stage setup and autosave serialization */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ARENA_H,
    instantiateBricks,
    clearEffectPools,
    getMinCombo,
    getSoftFactor,
    computeTargetBallSpeed
  } = BZ;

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
    run.levelSpawnedCoinCount = 0;
    run.levelCaughtCoinCount = 0;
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

  Object.assign(BZ, { setupLevel, serializeAutosave });
})();
