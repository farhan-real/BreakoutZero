/* Timers and active gadgets: Side Lasers, Paddle Helpers, Respawn, Zen, Hot Start */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { addCombo, resetCombo, damageBrick, collectCoin, spawnBurst, pushParticle, stepPlusSpecials, stepAmbientFx } = BZ;

  function stepSpecials(run, dt, settings, sound) {
    const p = run.perks;

    /* Pending staggered explosion damage (both bricks and chain bombs) */
    for (let i = run.pendingBlasts.length - 1; i >= 0; i--) {
      const item = run.pendingBlasts[i];
      item.delay -= dt;
      if (item.delay <= 0) {
        run.pendingBlasts.splice(i, 1);
        if (item.brick.alive) {
          const prevBlast = run.activeBlastId;
          run.activeBlastId = item.blastId || 0;
          damageBrick(run, item.brick, item.dmg || 1, item.ball || null, 'blast', true, settings, sound);
          run.activeBlastId = prevBlast;
        }
      }
    }

    /* Respawn queue with converging telegraph particles */
    const density = (settings?.particleDensity ?? 100) / 100;
    for (let i = run.respawnQueue.length - 1; i >= 0; i--) {
      const rq = run.respawnQueue[i];
      rq.timer -= dt;
      if (rq.brick.alive) {
        run.respawnQueue.splice(i, 1);
      } else if (rq.timer <= 0) {
        run.respawnQueue.splice(i, 1);
        if (run.aliveCount > 0) {
          rq.brick.alive = true;
          rq.brick.hp = rq.brick.maxHp;
          run.aliveCount++;
          BZ.trackEvent?.(run, 'revive');
          spawnBurst(run, settings, rq.brick.x + rq.brick.w * 0.5, rq.brick.y + rq.brick.h * 0.5, rq.brick.color, 5, 0.2);
        }
      } else if (density > 0 && Math.random() < dt * 10 * density) {
        const sx = Math.random() > 0.5 ? 1 : -1;
        const sy = Math.random() > 0.5 ? 1 : -1;
        const cx = rq.brick.x + rq.brick.w * 0.5;
        const cy = rq.brick.y + rq.brick.h * 0.5;
        const ox = sx * rq.brick.w * 0.5;
        const oy = sy * rq.brick.h * 0.5;
        pushParticle(run.pools, cx + ox, cy + oy, -ox * 2.4, -oy * 2.4, 0.0055, 0.22, rq.brick.color, true);
      }
    }

    /* Hot Start per-second decay (-p.headstart / s) */
    if (p.headstart && run.launched && run.aliveCount > 0) {
      run.hotDecayAccum += dt;
      while (run.hotDecayAccum >= 1.0) {
        run.hotDecayAccum -= 1.0;
        addCombo(run, -p.headstart, undefined, undefined, settings, sound);
      }
    }

    /* Zen calm ticker */
    if (p.pacifist && run.launched && run.aliveCount > 0) {
      run.zenTimer += dt;
      if (run.zenTimer >= 3.0) {
        run.zenTimer -= 3.0;
        addCombo(run, p.pacifist, run.paddle.x, run.paddle.y - 0.05, settings, sound);
      }
    }

    /* Addiction countdown (stops as soon as all bricks are cleared) */
    if (p.rushhour && run.launched && run.aliveCount > 0 && run.addictionTimer > 0) {
      run.addictionTimer -= dt;
      if (run.addictionTimer <= 0) {
        resetCombo(run, run.paddle.x, run.paddle.y - 0.06, 'rush hour timeout', settings, sound);
      }
    }

    /* Side Lasers: 2.4s cooldown at Lv 1 (1 bolt), 2.0s at Lv 2+ (2 bolts) */
    if (p.sidelasers && run.launched && run.aliveCount > 0) {
      if (run.laserCooldownSec > 0) run.laserCooldownSec = Math.max(0, run.laserCooldownSec - dt);
      const cooldown = p.sidelasers >= 2 ? 2.0 : 2.4;
      run.laserCharge += Math.abs(run.paddle.vx) * dt;
      if (run.laserCooldownSec <= 0 && run.laserCharge >= 1.2) {
        run.laserCharge = 0;
        run.laserCooldownSec = cooldown;
        const half = run.paddle.w * 0.44;
        if (p.sidelasers >= 2) {
          run.pools.lasers.push({ x: run.paddle.x - half, y: run.paddle.y - 0.018, vy: -1.15, hp: 1 });
          run.pools.lasers.push({ x: run.paddle.x + half, y: run.paddle.y - 0.018, vy: -1.15, hp: 1 });
          BZ.trackEvent?.(run, 'laserShot', 2);
        } else {
          run.pools.lasers.push({ x: run.paddle.x, y: run.paddle.y - 0.018, vy: -1.15, hp: 1 });
          BZ.trackEvent?.(run, 'laserShot', 1);
        }
        sound?.laser(run.paddle.x);
      }
    }

    for (let i = run.pools.lasers.length - 1; i >= 0; i--) {
      const l = run.pools.lasers[i];
      l.y += l.vy * dt;
      if (l.y < 0.01) {
        run.pools.lasers.splice(i, 1);
        continue;
      }
      for (let k = 0; k < run.bricks.length; k++) {
        const br = run.bricks[k];
        if (!br.alive) continue;
        if (l.x >= br.x && l.x <= br.x + br.w && l.y >= br.y && l.y <= br.y + br.h) {
          damageBrick(run, br, 1, null, 'laser', false, settings, sound);
          l.hp = (l.hp || 1) - 1;
          break;
        }
      }
      if ((l.hp || 0) <= 0) run.pools.lasers.splice(i, 1);
    }

    /* Paddle Helper: catches nearby coins only (ignores bricks and bombs) */
    if (p.paddlehelper && run.launched) {
      run.orbitAngle += dt * (2.2 + p.paddlehelper * 0.3);
      const orbitRx = run.paddle.w * 0.54 + 0.02;
      const orbitRy = 0.044;
      const catchRad = 0.028;
      for (let d = 0; d < p.paddlehelper; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.paddlehelper;
        const ox = run.paddle.x + Math.cos(a) * orbitRx;
        const oy = run.paddle.y - 0.02 + Math.sin(a) * orbitRy;
        for (let c = run.coins.length - 1; c >= 0; c--) {
          const coin = run.coins[c];
          if (Math.hypot(coin.x - ox, coin.y - oy) < catchRad) {
            collectCoin(run, coin, settings, sound);
            run.coins.splice(c, 1);
          }
        }
      }
    }

    /* Decay brick hit flash */
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 6);
    }

    if (stepAmbientFx) stepAmbientFx(run, dt, settings);
    if (stepPlusSpecials) stepPlusSpecials(run, dt, settings, sound);
  }

  Object.assign(BZ, { stepSpecials });
})();
