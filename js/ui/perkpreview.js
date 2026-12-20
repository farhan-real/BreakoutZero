/* Live animated mini-simulation canvas preview for any upgrade */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    UPGRADE_REQUIRES,
    getAllLevels,
    createRun,
    launchBalls,
    stepSimulation,
    getCanvasPalette,
    ARENA_H,
    SpriteAtlas,
    drawArenaBackground,
    drawEntities,
    drawEffects,
    drawPopups
  } = BZ;

  const PREVIEW_COMPANIONS = {
    collider: { multiball: 3, collider: 1 },
    slowerball: { slowerball: 3 },
    heavyair: { heavyair: 3 },
    coinmagnet: { coinmagnet: 2, basefloor: 2 },
    blastradius: { blastradius: 1, bombplanter: 1, piercing: 2 },
    vacuumblast: { vacuumblast: 1, bombplanter: 1, piercing: 2 },
    safetynet: { safetynet: 2, notouch: 1, headstart: 3 },
    martyr: { martyr: 1, extralife: 4, basefloor: 3 },
    foundationsacrifice: { foundationsacrifice: 1, extralife: 3 },
    floaters: { floaters: 2, basefloor: 2 },
    paintcoins: { paintcoins: 1, piercing: 2 },
    ballflock: { ballflock: 1, multiball: 3, piercing: 1 },
    ballrepel: { ballrepel: 1, multiball: 3, piercing: 1 },
    ghostcoins: { ghostcoins: 1, piercing: 3, basefloor: 2 },
    rainbow: { rainbow: 1, piercing: 1, basefloor: 2 },
    wallreload: { wallreload: 1, piercing: 2 }
  };

  function buildPreviewPerks(upgradeId) {
    const perks = { [upgradeId]: 1 };
    const companions = PREVIEW_COMPANIONS[upgradeId];
    if (companions) Object.assign(perks, companions);
    const reqs = UPGRADE_REQUIRES?.[upgradeId];
    if (reqs?.length && !reqs.some((r) => perks[r])) {
      perks[reqs[0]] = 1;
    }
    const usedExtra = Object.keys(perks).some((k) => k !== upgradeId && perks[k] > 0);
    return { perks, usedExtra };
  }

  function startPerkPreview(canvas, upgradeId, state) {
    if (!canvas) return { stop: () => {}, usedExtra: false };
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return { stop: () => {}, usedExtra: false };

    const { perks, usedExtra } = buildPreviewPerks(upgradeId);
    const allLevels = getAllLevels(state.customLevels).filter((l) => l.stats.bricks >= 8 && l.size <= 10);
    const pickLevel = () => allLevels.length
      ? allLevels[Math.floor(Math.random() * allLevels.length)]
      : getAllLevels(state.customLevels)[0];

    const atlas = new SpriteAtlas();
    const previewSettings = {
      ...state.settings,
      autoPlay: true,
      cleanVisuals: true,
      particleDensity: Math.min(80, state.settings.particleDensity ?? 100),
      extraBottomSpace: false,
      comboPopups: true,
      missedTrail: true,
      paddleRails: true
    };
    const silentSound = {
      brickBreak() {}, brickChip() {}, colorChange() {}, coinCatch() {},
      coinBounce() {}, coinDrop() {}, paddleHit() {}, wallHit() {},
      explosion() {}, lightning() {}, laser() {}, comboReset() {},
      lifeSave() {}, lifeLost() {}, levelClear() {}, uiClick() {}
    };

    const cw = canvas.width;
    const ch = canvas.height;
    const brickPx = Math.max(8, Math.floor((cw - 12) / 9));
    let run = null;
    let rafId = 0;
    let stopped = false;
    let lastMs = performance.now();

    const makeRect = (gridSize) => {
      const cell = Math.max(6, Math.floor(Math.min((cw - 8) / gridSize, (ch - 12) / (gridSize * ARENA_H))));
      const zoneW = cell * gridSize;
      const zoneH = Math.round(zoneW * ARENA_H);
      return {
        x: Math.floor((cw - zoneW) * 0.5),
        y: Math.floor((ch - zoneH) * 0.5),
        w: zoneW,
        h: zoneH,
        s: zoneW
      };
    };

    const resetRun = () => {
      const lvl = pickLevel();
      run = createRun({ mode: 'preview', singleLevel: lvl, presetPerks: perks, delayedStart: false });
      run.bottomLimitY = ARENA_H + 0.16;
      launchBalls(run);
    };

    resetRun();

    const tick = (now) => {
      if (stopped || !canvas.isConnected) {
        stopped = true;
        return;
      }
      const dt = Math.min(0.033, Math.max(0.004, (now - lastMs) / 1000));
      lastMs = now;

      if (!run || run.status !== 'playing' || run.levelTimeMs > 24000) {
        resetRun();
      }
      stepSimulation(run, dt, 0.5, previewSettings, silentSound);

      const pal = getCanvasPalette(state.settings);
      const rect = makeRect(run.gridSize || brickPx);
      drawArenaBackground(ctx, rect, run, pal, previewSettings);
      drawEntities(ctx, rect, run, atlas, pal, previewSettings);
      drawEffects(ctx, rect, run);
      drawPopups(ctx, rect, run, pal, previewSettings);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return {
      usedExtra,
      stop() {
        stopped = true;
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  Object.assign(BZ, { buildPreviewPerks, startPerkPreview });
})();
