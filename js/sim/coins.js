/* Rigid-body coin spawner, forces, paddle catch effects, and buoy handling */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    RAINBOW_HEXES,
    ARENA_H,
    getBrickAtCell,
    isPaddleImmaterial,
    addCombo,
    resetCombo,
    spawnBurst,
    spawnCoinCatchFx,
    spawnCoinSplash,
    findNearestBall,
    resolveCoinWalls,
    resolveCoinBricks,
    getPlusCoinValue,
    stepPlusCoinBrake
  } = BZ;

  const COIN_RADIUS = 0.0125;

  function spawnCoinsForBrick(run, brick, totalValue, settings, ball = null) {
    const p = run.perks;
    const maxVisible = settings?.maxVisibleCoins ?? 600;
    const cx = brick.x + brick.w * 0.5;
    const cy = p.trickledown ? 0.018 : brick.y + brick.h * 0.5;

    const rainbowChance = p.rainbow > 0 ? p.rainbow / (1 + p.rainbow) : 0;
    const isRainbow = rainbowChance > 0 && Math.random() < rainbowChance;
    const finalTotal = Math.max(1, Math.round(totalValue));
    run.levelSpawnedCoins += finalTotal;
    run.stats.totalCoinsSpawned += finalTotal;

    const available = Math.max(1, maxVisible - run.coins.length);
    const budget = Math.max(6, Math.min(48, Math.floor(available * 0.5)));
    const desired = Math.min(finalTotal, budget, available);
    const perCoin = Math.floor(finalTotal / desired);
    let remainder = finalTotal - perCoin * desired;

    for (let i = 0; i < desired; i++) {
      const rawVal = perCoin + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
      const twin = getPlusCoinValue ? getPlusCoinValue(run, rawVal) : { val: rawVal, isTwin: false };
      const val = twin.val;

      let vx;
      let vy;
      if (p.trickledown) {
        vx = (Math.random() - 0.5) * 0.24;
        vy = 0.08 + Math.random() * 0.14;
      } else if (ball) {
        vx = ball.vx * (0.35 + Math.random() * 0.55) + (Math.random() - 0.5) * 0.2;
        vy = ball.vy * (0.35 + Math.random() * 0.55) - 0.08 - Math.random() * 0.1;
      } else {
        const a = Math.random() * Math.PI * 2;
        const sp = 0.18 + Math.random() * 0.3;
        vx = Math.cos(a) * sp;
        vy = Math.sin(a) * sp - 0.1;
      }

      const weight = (0.8 + Math.random() * 0.25 + Math.min(0.6, val * 0.008)) * (5 / (5 + (p.spacecoins || 0)));
      const color = twin.isTwin
        ? '#ffe066'
        : isRainbow
          ? RAINBOW_HEXES[Math.floor((run.levelTimeMs * 0.004 + i) % RAINBOW_HEXES.length)]
          : (p.metamorphosis || p.stickycoins || settings.colorfulCoins ? brick.color : '#ffd43b');

      run.coins.push({
        x: cx + (Math.random() - 0.5) * Math.max(0.01, brick.w - COIN_RADIUS * 2) * 0.75,
        y: cy + (Math.random() - 0.5) * Math.max(0.01, brick.h - COIN_RADIUS * 2) * 0.75,
        vx,
        vy,
        r: COIN_RADIUS,
        a: Math.random() * Math.PI * 2,
        sa: (Math.random() - 0.5) * 9,
        weight,
        value: val,
        color,
        stainLeft: p.metamorphosis || 0,
        floatTime: 0,
        enteredBottom: false,
        stuckBrickId: -1,
        collidedLast: false
      });
    }
  }

  function collectCoin(run, coin, settings, sound) {
    const p = run.perks;
    let gain = coin.value;
    if (p.goldenpaddle && gain >= 10) gain += p.goldenpaddle;
    if (p.alchemycolor && run.balls.length > 0 && coin.color === run.balls[0].color) {
      gain = Math.round(gain * (1 + 0.25 * p.alchemycolor));
    }

    /* Coin Split: 10% chance per level for +15% bonus value */
    if (p.midas && Math.random() < Math.min(0.4, 0.1 * p.midas)) {
      const bonus = Math.max(1, Math.round(gain * 0.15));
      gain += bonus;
      run.levelSpawnedCoins += bonus;
      run.stats.totalCoinsSpawned += bonus;
      spawnBurst(run, settings, coin.x, coin.y, '#ffd43b', 4, 0.3);
    }

    run.score += gain;
    run.scoreDirty = true;
    run.levelCaughtCoins += gain;
    run.stats.totalCoinsCaught += gain;
    run.lastScoreMs = run.levelTimeMs;
    run.paddle.catchFlash = 1;
    spawnCoinCatchFx(run, settings, coin.x, coin.y, coin.color);
    sound?.coinCatch(run.combo, coin.x);

    if (p.asceticism) addCombo(run, -p.asceticism * coin.value, coin.x, coin.y, settings, sound);
  }

  function stepCoins(run, dt, settings, sound) {
    const p = run.perks;
    const pad = run.paddle;
    const passiveBlocked = p.passiveincome > 0 && isPaddleImmaterial(run);
    const baseGrav = p.spacecoins ? 0 : 1.18;
    const bounceDamp = p.spacecoins ? 0.96 : 0.72;
    const airDrag = p.spacecoins ? 1 : Math.exp(-(0.14 + (p.viscosity || 0) * 1.9) * dt);
    const bottomDrag = Math.exp(-(4.2 * dt) / (1 + (p.spacecoins || 0)));
    const windForce = p.wind ? (pad.x - 0.5) * 1.25 * p.wind : 0;
    const bottomLimit = run.bottomLimitY || (ARENA_H + 0.28);
    if (BZ.stepPlusCoinPulse) BZ.stepPlusCoinPulse(run, dt);

    for (let i = run.coins.length - 1; i >= 0; i--) {
      const c = run.coins[i];
      if (c.stuckBrickId >= 0) {
        const host = run.grid[c.stuckBrickId];
        if (host && host.alive) continue;
        c.stuckBrickId = -1;
      }

      const prevX = c.x;
      const prevY = c.y;
      let grav = baseGrav * c.weight;
      if (p.helium && c.y < ARENA_H - 0.04 && Math.abs(c.x - pad.x) >= pad.w * 0.5 + c.r) {
        const lift = p.helium === 1 ? 0.65 : p.helium === 2 ? 1.24 : 1.55 + (p.helium - 3) * 0.3;
        grav -= baseGrav * lift * c.weight;
      }
      c.vy += grav * dt;
      if (windForce !== 0) c.vx += windForce * dt;

      if (p.coinmagnet && !passiveBlocked) {
        const dx = pad.x - c.x;
        const dy = pad.y - c.y;
        const d2 = dx * dx + dy * dy;
        const range = 0.28 + p.coinmagnet * 0.14;
        if (d2 > 0.0001 && d2 < range * range) {
          const d = Math.sqrt(d2);
          const pull = (1 - d / range) * (2.3 + p.coinmagnet * 1.3);
          c.vx += (dx / d) * pull * dt;
          c.vy += (dy / d) * pull * dt;
          c.sa -= (dx / d) * 4 * dt;
        }
      }

      if (p.ballcoins && run.balls.length > 0) {
        const nb = findNearestBall(run, c.x, c.y);
        if (nb) {
          const dx = nb.x - c.x;
          const dy = nb.y - c.y;
          const d = Math.hypot(dx, dy);
          if (d > 0.025 && d < 0.42) {
            c.vx += (dx / d) * 1.5 * p.ballcoins * dt;
            c.vy += (dy / d) * 1.5 * p.ballcoins * dt;
          }
        }
      }

      if (p.brickcoins && c.y < 1.05) {
        const gx = Math.floor(c.x / run.cellW);
        const gy = Math.floor(c.y / run.cellH);
        let ax = 0;
        let ay = 0;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const br = getBrickAtCell(run, gx + ox, gy + oy);
            if (!br) continue;
            const dx = br.x + br.w * 0.5 - c.x;
            const dy = br.y + br.h * 0.5 - c.y;
            const d2 = Math.max(0.002, dx * dx + dy * dy);
            ax += (dx / d2) * 0.015;
            ay += (dy / d2) * 0.015;
          }
        }
        c.vx += ax * p.brickcoins * dt;
        c.vy += ay * p.brickcoins * dt;
      }

      const impactSpeed = Math.abs(c.vx) + Math.abs(c.vy);
      const drag = c.y > ARENA_H ? airDrag * bottomDrag : airDrag;
      c.vx = Math.max(-2.4, Math.min(2.4, c.vx * drag));
      c.vy = Math.max(-2.4, Math.min(2.4, c.vy * drag));
      if (c.y > ARENA_H && p.buoy > 0 && c.floatTime < p.buoy * 0.65) {
        c.floatTime += dt;
        c.vy -= 3.6 * dt;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.a += c.sa * dt;
      if (stepPlusCoinBrake) stepPlusCoinBrake(run, c, dt);

      const hitWall = resolveCoinWalls(run, c, bounceDamp);
      const hitBrick = resolveCoinBricks(run, c, prevX, prevY, bounceDamp);

      if ((hitBrick || hitWall) && !c.collidedLast && impactSpeed > 0.28) {
        sound?.coinBounce(c.x);
      }

      if ((p.goldengoose && hitBrick) || (p.goldengoose >= 2 && hitWall)) {
        const nb = findNearestBall(run, c.x, c.y);
        if (nb) {
          spawnBurst(run, settings, c.x, c.y, '#6262ea', 3, 0.28);
          c.x = nb.x;
          c.y = nb.y;
        }
      }

      c.collidedLast = Boolean(hitBrick || hitWall);

      const catchHalf = pad.w * 0.5 + c.r + 0.02 + (p.widecatch || 0) * 0.028;
      if (!passiveBlocked && Math.abs(c.x - pad.x) <= catchHalf && c.y + c.r >= pad.y - pad.h * 0.7 && c.y - c.r <= pad.y + pad.h * 0.9) {
        collectCoin(run, c, settings, sound);
        run.coins.splice(i, 1);
        continue;
      }

      /* Splash & slow-down when crossing the paddle waterline into the bottom drop space */
      if (prevY < ARENA_H && c.y >= ARENA_H && c.vy > 0 && !c.enteredBottom) {
        c.enteredBottom = true;
        if (p.spores && c.value >= 10) {
          c.value = Math.round(c.value * (1 + 0.15 * p.spores));
        }
        if (impactSpeed > 0.14) {
          spawnCoinSplash(run, settings, c.x, ARENA_H, c.vx, c.vy, c.color);
          sound?.coinDrop(c.x);
        }
        if (p.compound && !p.buoy && run.aliveCount > 0) {
          resetCombo(run, c.x, ARENA_H - 0.04, 'missed coin', settings, sound);
        }
      }

      /* Remove coin only after sinking out of the bottom space or flying off-screen */
      if (c.y > bottomLimit || c.x < -0.14 || c.x > 1.14 || c.y < -0.14) {
        run.coins.splice(i, 1);
        if (p.compound && (p.buoy || c.y <= ARENA_H) && run.aliveCount > 0) {
          resetCombo(run, Math.max(0.05, Math.min(0.95, c.x)), Math.min(ARENA_H - 0.04, Math.max(0.1, c.y)), 'lost coin', settings, sound);
        }
        if (p.fountaintoss && run.combo < p.fountaintoss * 30 && Math.random() < (p.fountaintoss * c.value) / Math.max(1, run.combo)) {
          addCombo(run, 1, Math.max(0.08, Math.min(0.92, c.x)), ARENA_H - 0.06, settings, sound);
        }
      }
    }
  }

  Object.assign(BZ, { spawnCoinsForBrick, collectCoin, stepCoins });
})();
