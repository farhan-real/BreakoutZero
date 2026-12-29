/* Coin spawner, forces, adaptive collision stepping, and paddle catch effects */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ARENA_H,
    getBrickAtCell,
    getArenaBoundsX,
    isPaddleImmaterial,
    addCombo,
    resetCombo,
    spawnBurst,
    spawnCoinSplash,
    findNearestBall,
    resolveCoinWalls,
    resolveCoinBricks,
    removeCoinSwap,
    collectCoin,
    stepPlusCoinBrake
  } = BZ;

  function stepCoins(run, dt, settings, sound) {
    const coins = run.coins;
    if (coins.length === 0) return;

    const p = run.perks;
    const pad = run.paddle;
    const grid = run.grid;
    const n = run.gridSize;
    const cell = run.cellW;
    const passiveBlocked = p.stillhands > 0 && isPaddleImmaterial(run);
    const spaceCoins = p.zerogravity || 0;
    const baseGrav = spaceCoins ? 0 : 1.18;
    const bounceDamp = spaceCoins ? 0.96 : 0.56;
    const airDrag = spaceCoins ? 1 : Math.exp(-(0.14 + (p.heavyair || 0) * 1.9) * dt);
    const bottomDrag = airDrag * Math.exp(-(4.2 * dt) / (1 + spaceCoins));
    const windDt = p.wind ? (pad.x - 0.5) * 1.25 * p.wind * dt : 0;
    const bottomLimit = run.bottomLimitY || (ARENA_H + 0.28);
    if (BZ.stepPlusCoinPulse) BZ.stepPlusCoinPulse(run, dt);

    const bounds = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    const leftBound = bounds.left;
    const rightBound = bounds.right;
    const wrapWalls = (p.wrapsides || 0) >= 2;
    const wrapTop = (p.wrapup || 0) >= 2;
    const leftOpen = (p.noleftwall || 0) < 2;
    const rightOpen = (p.norightwall || 0) < 2;
    const topOpen = (p.lowceiling || 0) < 2;
    const wallClamp = !wrapWalls && leftOpen && rightOpen;
    const allowTopExit = Boolean(p.coinrain) || !topOpen || wrapTop;

    const roundMode = Boolean(p.roundbricks);
    const ghostRate = p.ghostcoins ? 2.4 / p.ghostcoins : 0;
    const stickyLvl = p.stickycoins || 0;
    const hasCoinHitBrick = Boolean(p.steeltogold);
    const hasCoinBrake = Boolean(stepPlusCoinBrake && (p.coinbrake || p.ballsslowcoins));

    const helium = p.helium || 0;
    const heliumLift = helium === 1 ? 0.65 : helium === 2 ? 1.24 : helium > 2 ? 1.55 + (helium - 3) * 0.3 : 0;
    const magnet = p.coinmagnet || 0;
    const magnetRange = 0.28 + magnet * 0.14;
    const magnetRange2 = magnetRange * magnetRange;
    const magnetStrength = 2.3 + magnet * 1.3;
    const ballCoins = p.ballsattractcoins || 0;
    const hasBalls = run.balls.length > 0;
    const brickCoins = p.bricksattractcoins || 0;
    const buoy = p.floaters || 0;
    const buoyMaxTime = buoy * 0.65;
    const goldenGoose = p.coinwarp || 0;
    const compound = Boolean(p.zerowaste);
    const spores = p.latebonus || 0;
    const fountain = p.wishingwell || 0;

    const padX = pad.x;
    const padY = pad.y;
    const padHalfW = pad.w * 0.5;
    const padApexY = BZ.getPaddleSurfaceY ? BZ.getPaddleSurfaceY(pad, p, padX) : (padY - pad.h * 0.5);
    const catchTop = Math.min(padY - pad.h * 0.7, padApexY - pad.h * 0.2);
    const catchBot = padY + pad.h * 0.9;
    const baseCatchHalf = padHalfW + 0.02 + (p.widecatch || 0) * 0.028;

    sound?.beginCoinBatch?.();
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      if (c.stuckBrickId >= 0) {
        const host = grid[c.stuckBrickId];
        if (host && host.alive) continue;
        c.stuckBrickId = -1;
      }

      const prevX = c.x;
      const prevY = c.y;
      const cr = c.r;
      if (baseGrav !== 0) {
        let grav = baseGrav * c.weight;
        const dxPad = padX - prevX;
        const distOut = Math.abs(dxPad) - (padHalfW + cr);
        if (helium && prevY < ARENA_H - 0.04 && distOut >= 0) {
          grav -= grav * heliumLift;
          const dir = dxPad >= 0 ? 1 : -1;
          const pull = (0.35 + helium * 0.2) * Math.min(1, 0.25 + distOut * 3) * dt;
          c.vx += dir * pull;
          if (Math.abs(dxPad) < 0.35) c.vx *= Math.exp(-0.5 * dt);
        }
        c.vy += grav * dt;
      }
      if (windDt !== 0) c.vx += windDt;

      if (magnet && !passiveBlocked) {
        const dx = padX - prevX;
        const dy = padY - prevY;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.0001 && d2 < magnetRange2) {
          const d = Math.sqrt(d2);
          const pull = (1 - d / magnetRange) * magnetStrength * dt;
          const invD = 1 / d;
          c.vx += dx * invD * pull;
          c.vy += dy * invD * pull;
          c.sa -= dx * invD * 4 * dt;
        }
      }

      if (ballCoins && hasBalls) {
        const nb = findNearestBall(run, prevX, prevY);
        if (nb) {
          const dx = nb.x - prevX;
          const dy = nb.y - prevY;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0.000625 && d2 < 0.1764) {
            const k = (1.5 * ballCoins * dt) / Math.sqrt(d2);
            c.vx += dx * k;
            c.vy += dy * k;
          }
        }
      }

      if (brickCoins && prevY < 1.05) {
        const gx = (prevX * n) | 0;
        const gy = (prevY * n) | 0;
        let ax = 0;
        let ay = 0;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const br = getBrickAtCell(run, gx + ox, gy + oy);
            if (!br) continue;
            const dx = br.x + br.w * 0.5 - prevX;
            const dy = br.y + br.h * 0.5 - prevY;
            const d2 = Math.max(0.002, dx * dx + dy * dy);
            ax += (dx / d2) * 0.015;
            ay += (dy / d2) * 0.015;
          }
        }
        c.vx += ax * brickCoins * dt;
        c.vy += ay * brickCoins * dt;
      }

      const impactSpeed = Math.abs(c.vx) + Math.abs(c.vy);
      const drag = prevY > ARENA_H ? bottomDrag : airDrag;
      let vx = c.vx * drag;
      let vy = c.vy * drag;
      if (vx > 2.4) vx = 2.4; else if (vx < -2.4) vx = -2.4;
      if (vy > 2.4) vy = 2.4; else if (vy < -2.4) vy = -2.4;
      if (prevY > ARENA_H && buoy && c.floatTime < buoyMaxTime) {
        c.floatTime += dt;
        vy -= 3.6 * dt;
      }
      c.vx = vx;
      c.vy = vy;
      c.a += c.sa * dt;
      if (hasCoinBrake) stepPlusCoinBrake(run, c, dt);

      /* Substep fast coins so low FPS never lets them tunnel into bricks */
      const absX = c.vx < 0 ? -c.vx : c.vx;
      const absY = c.vy < 0 ? -c.vy : c.vy;
      const maxMove = (absX > absY ? absX : absY) * dt;
      const maxStep = cr * 0.9;
      const steps = maxMove > maxStep ? (maxMove > maxStep * 4 ? 5 : Math.ceil(maxMove / maxStep)) : 1;
      const subDt = dt / steps;
      const ghostDrag = ghostRate > 0 ? Math.exp(-ghostRate * subDt) : 1;

      let hitWall = false;
      let hitBrick = null;
      for (let s = 0; s < steps; s++) {
        c.x += c.vx * subDt;
        c.y += c.vy * subDt;
        if (resolveCoinWalls(run, c, bounceDamp, leftBound, rightBound, wrapWalls, wrapTop, leftOpen, rightOpen, topOpen)) {
          hitWall = true;
        }
        const br = resolveCoinBricks(
          run, c, subDt, bounceDamp, spaceCoins, grid, n, cell, roundMode,
          ghostDrag, stickyLvl, hasCoinHitBrick, leftBound, rightBound, wallClamp, allowTopExit
        );
        if (br) hitBrick = br;
        if (c.stuckBrickId >= 0) break;
      }

      if ((hitBrick || hitWall) && !c.collidedLast && impactSpeed > 0.28) {
        sound?.coinBounce(c.x);
      }

      if (goldenGoose && (hitBrick || (goldenGoose >= 2 && hitWall))) {
        const nb = findNearestBall(run, c.x, c.y);
        if (nb) {
          spawnBurst(run, settings, c.x, c.y, '#6262ea', 3, 0.28);
          c.x = nb.x;
          c.y = nb.y;
        }
      }

      c.collidedLast = Boolean(hitBrick || hitWall);

      if (!passiveBlocked && c.y + cr >= catchTop && c.y - cr <= catchBot && Math.abs(c.x - padX) <= baseCatchHalf + cr) {
        collectCoin(run, c, settings, sound);
        removeCoinSwap(coins, i);
        continue;
      }

      if (prevY < ARENA_H && c.y >= ARENA_H && c.vy > 0 && !c.enteredBottom) {
        c.enteredBottom = true;
        BZ.trackEvent?.(run, 'coinDrop');
        if (spores && c.value >= 10) c.value = Math.round(c.value * (1 + 0.15 * spores));
        if (impactSpeed > 0.14) {
          spawnCoinSplash(run, settings, c.x, ARENA_H, c.vx, c.vy, c.color);
          sound?.coinDrop(c.x);
        }
        if (compound && !buoy && run.aliveCount > 0) {
          resetCombo(run, c.x, ARENA_H - 0.04, 'missed coin', settings, sound);
        }
      }

      if (c.y > bottomLimit || c.x < -0.14 || c.x > 1.14 || c.y < -0.14) {
        removeCoinSwap(coins, i);
        if (compound && (buoy || c.y <= ARENA_H) && run.aliveCount > 0) {
          resetCombo(run, Math.max(0.05, Math.min(0.95, c.x)), Math.min(ARENA_H - 0.04, Math.max(0.1, c.y)), 'lost coin', settings, sound);
        }
        if (fountain && run.combo < fountain * 30 && Math.random() < (fountain * c.value) / Math.max(1, run.combo)) {
          addCombo(run, 1, Math.max(0.08, Math.min(0.92, c.x)), ARENA_H - 0.06, settings, sound);
        }
      }
    }
    sound?.endCoinBatch?.();
  }

  Object.assign(BZ, { stepCoins });
})();
