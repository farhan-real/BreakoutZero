/* Timers and active gadgets: Side Lasers, Paddle Helpers, Respawn, Zen, Hot Start */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { addCombo, resetCombo, damageBrick, collectCoin, spawnBurst, pushParticle } = BZ;

  function stepSpecials(run, dt, settings, sound) {
    const p = run.perks;

    /* Pending staggered explosion damage (both bricks and chain bombs) */
    for (let i = run.pendingBlasts.length - 1; i >= 0; i--) {
      const item = run.pendingBlasts[i];
      item.delay -= dt;
      if (item.delay <= 0) {
        run.pendingBlasts.splice(i, 1);
        if (item.brick.alive) {
          damageBrick(run, item.brick, item.dmg || 1, item.ball || null, 'blast', true, settings, sound);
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

    /* Hot Start per-second decay (-p.hotstart / s) */
    if (p.hotstart && run.launched && run.aliveCount > 0) {
      run.hotDecayAccum += dt;
      while (run.hotDecayAccum >= 1.0) {
        run.hotDecayAccum -= 1.0;
        addCombo(run, -p.hotstart, undefined, undefined, settings, sound);
      }
    }

    /* Zen calm ticker */
    if (p.zen && run.launched && run.aliveCount > 0) {
      run.zenTimer += dt;
      if (run.zenTimer >= 3.0) {
        run.zenTimer -= 3.0;
        addCombo(run, p.zen, run.paddle.x, run.paddle.y - 0.05, settings, sound);
      }
    }

    /* Addiction countdown (stops as soon as all bricks are cleared) */
    if (p.addiction && run.launched && run.aliveCount > 0 && run.addictionTimer > 0) {
      run.addictionTimer -= dt;
      if (run.addictionTimer <= 0) {
        resetCombo(run, run.paddle.x, run.paddle.y - 0.06, 'addiction timeout', settings, sound);
      }
    }

    /* Balanced Side Lasers: real cooldown + charge threshold, 1 bolt Lv1, 2 bolts Lv2, faster Lv3 */
    if (p.laserpaddle && run.launched && run.aliveCount > 0) {
      if (run.laserCooldownSec > 0) run.laserCooldownSec = Math.max(0, run.laserCooldownSec - dt);
      const cooldown = p.laserpaddle >= 3 ? 1.25 : p.laserpaddle >= 2 ? 1.55 : 1.9;
      run.laserCharge += Math.abs(run.paddle.vx) * dt;
      if (run.laserCooldownSec <= 0 && run.laserCharge >= 0.85) {
        run.laserCharge = 0;
        run.laserCooldownSec = cooldown;
        const half = run.paddle.w * 0.44;
        if (p.laserpaddle >= 2) {
          run.pools.lasers.push({ x: run.paddle.x - half, y: run.paddle.y - 0.018, vy: -1.15, hp: 1 });
          run.pools.lasers.push({ x: run.paddle.x + half, y: run.paddle.y - 0.018, vy: -1.15, hp: 1 });
        } else {
          run.pools.lasers.push({ x: run.paddle.x, y: run.paddle.y - 0.018, vy: -1.15, hp: 1 });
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

    /* Balanced Paddle Helper: catches nearby coins from Lv 1; Lv 2+ widens orbit & chips low bricks */
    if (p.orbitball && run.launched) {
      run.orbitAngle += dt * (2.4 + p.orbitball * 0.35);
      const orbitRx = run.paddle.w * 0.56 + 0.025 + (p.orbitball >= 2 ? 0.018 : 0);
      const orbitRy = 0.048;
      const catchRad = p.orbitball >= 2 ? 0.04 : 0.032;
      for (let d = 0; d < p.orbitball; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
        const ox = run.paddle.x + Math.cos(a) * orbitRx;
        const oy = run.paddle.y - 0.025 + Math.sin(a) * orbitRy;
        for (let c = run.coins.length - 1; c >= 0; c--) {
          const coin = run.coins[c];
          if (Math.hypot(coin.x - ox, coin.y - oy) < catchRad) {
            collectCoin(run, coin, settings, sound);
            run.coins.splice(c, 1);
          }
        }
        if (p.orbitball >= 2) {
          for (let b = 0; b < run.bricks.length; b++) {
            const br = run.bricks[b];
            if (!br.alive) continue;
            if (ox >= br.x && ox <= br.x + br.w && oy >= br.y && oy <= br.y + br.h) {
              damageBrick(run, br, 1, null, 'orbit', false, settings, sound);
            }
          }
        }
      }
    }

    /* Decay brick hit flash */
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 6);
    }
  }

  Object.assign(BZ, { stepSpecials });
})();
