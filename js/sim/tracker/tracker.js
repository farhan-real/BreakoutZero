/* Per-run and per-stage stat tracker state, finalization, and autosave */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function createRunTotals() {
    return {
      bombsDetonated: 0,
      bombsDisarmed: 0,
      bombsPlanted: 0,
      steelBroken: 0,
      steelTransmuted: 0,
      laserShots: 0,
      laserBreaks: 0,
      arcBreaks: 0,
      novaBreaks: 0,
      mortarShots: 0,
      echoShots: 0,
      phoenixSweeps: 0,
      revivedBricks: 0,
      midasBonuses: 0,
      doubleMintCoins: 0,
      rainbowBatches: 0,
      voidLosses: 0,
      wrapsTotal: 0,
      shockBlasts: 0,
      savesUsed: 0,
      allOrNothingSaves: 0,
      paintsTotal: 0,
      slingshotHits: 0,
      rerollsUsed: 0,
      shopSkips: 0,
      shopPicks: 0,
      quickFirstBreaks: 0,
      bounceBacks: 0,
      timerExpiredWithCoins: 0,
      bankClears: 0,
      steelFinals: 0,
      indirectFinals: 0,
      bombsAvoidedStages: 0,
      colorPickyClears: 0,
      tinyPaddleClears: 0,
      dryCleanStages: 0,
      zeroMissStages: 0,
      fullCatchStages: 0,
      tripleCrownStages: 0,
      holeInPocketStages: 0,
      maxBallsAlive: 1,
      maxBlastChain: 0,
      maxBricksInVolley: 0,
      maxWallBricksInVolley: 0,
      maxSideHitStreak: 0,
      maxSteelInStage: 0,
      maxEdgeHitsStage: 0,
      maxCenterHitsStage: 0,
      maxSavesStage: 0,
      maxCoinCatchStreak: 0,
      maxShopChoices: 0,
      maxShopPicks: 0,
      bestStageScore: 0,
      fastestStageClearMs: 0,
      slowestStageClearMs: 0
    };
  }

  function createStageState(run) {
    let bombs = 0;
    let steel = 0;
    const colors = new Set();
    for (let i = 0; i < (run.bricks || []).length; i++) {
      const br = run.bricks[i];
      if (!br.alive) continue;
      if (br.isBomb) bombs++;
      else if (br.isSteel) steel++;
      else colors.add(br.color);
    }
    return {
      bombsAtStart: bombs,
      steelAtStart: steel,
      colorsAtStart: colors.size,
      bricksAtStart: run.aliveCount || 0,
      bombsDetonated: 0,
      steelBroken: 0,
      bricksThisVolley: 0,
      wallBricksThisVolley: 0,
      lastHitSide: '',
      sideHitStreak: 0,
      edgeHits: 0,
      centerHits: 0,
      savesUsed: 0,
      coinCatchStreak: 0,
      firstBreakRecorded: false,
      comboDroppedHigh: false,
      bounceBackDone: false,
      lastBreakWasBank: false,
      lastBreakWasSteel: false,
      lastBreakWasIndirect: false,
      timerExpiredWithCoins: false,
      blastSeq: 0,
      blastCounts: {}
    };
  }

  function initRunTracker(run) {
    run.track = {
      wasBotUsed: false,
      run: createRunTotals(),
      stage: createStageState(run)
    };
  }

  function resetStageTracker(run) {
    if (!run.track) initRunTracker(run);
    else run.track.stage = createStageState(run);
  }

  function activeTrack(run) {
    if (!run || run.mode !== 'normal' || !run.track || run.track.wasBotUsed) return null;
    return run.track;
  }

  function markBotUsed(run) {
    if (run?.track && run.mode === 'normal') run.track.wasBotUsed = true;
  }

  function finalizeStageTracker(run, cleared, ev) {
    const tr = activeTrack(run);
    if (!tr || !cleared) return;
    const r = tr.run;
    const s = tr.stage;
    const gain = Math.max(0, run.score - (run.levelStartScore || 0));
    if (gain > r.bestStageScore) r.bestStageScore = gain;
    const ms = Math.round(run.levelTimeMs || 0);
    if (ms > 0 && (!r.fastestStageClearMs || ms < r.fastestStageClearMs)) r.fastestStageClearMs = ms;
    if (ms > r.slowestStageClearMs) r.slowestStageClearMs = ms;
    if (ev.effectiveMisses === 0) r.zeroMissStages++;
    const fullCatch = run.levelSpawnedCoinCount > 0 && run.levelCaughtCoinCount >= run.levelSpawnedCoinCount;
    if (fullCatch) r.fullCatchStages++;
    if (ev.effectiveMisses === 0 && fullCatch) r.dryCleanStages++;
    if (ev.goldCount >= 3) r.tripleCrownStages++;
    if (run.levelSpawnedCoins >= 30 && ev.catchRate < 0.15) r.holeInPocketStages++;
    if (s.bombsAtStart > 0 && s.bombsDetonated === 0) r.bombsAvoidedStages++;
    if (s.lastBreakWasBank) r.bankClears++;
    if (s.lastBreakWasSteel) r.steelFinals++;
    if (s.lastBreakWasIndirect) r.indirectFinals++;
    if (s.colorsAtStart >= 5 && (run.perks.colormatch || run.perks.colorswap)) r.colorPickyClears++;
    if (run.paddle.w < 2 / 12) r.tinyPaddleClears++;
  }

  function serializeTracker(run) {
    if (!run?.track) return null;
    return { wasBotUsed: Boolean(run.track.wasBotUsed), run: { ...run.track.run } };
  }

  function hydrateTracker(run, saved) {
    initRunTracker(run);
    if (!saved) return;
    run.track.wasBotUsed = Boolean(saved.wasBotUsed);
    if (saved.run && typeof saved.run === 'object') Object.assign(run.track.run, saved.run);
  }

  Object.assign(BZ, {
    createRunTotals,
    initRunTracker,
    resetStageTracker,
    activeTrack,
    markBotUsed,
    finalizeStageTracker,
    serializeTracker,
    hydrateTracker
  });
})();
