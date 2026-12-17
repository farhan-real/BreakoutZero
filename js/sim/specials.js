/* Timers and active gadgets: Pulse Turrets, Orbital Drones, Echo Bricks, Zen, Hot Start */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { addCombo, resetCombo, damageBrick, triggerExplosion, collectCoin, spawnBurst } = BZ;

  function stepSpecials(run, dt, settings, sound) {
    const p = run.perks;

    /* Pending delayed bomb detonations */
    for (let i = run.pendingBlasts.length - 1; i >= 0; i--) {
      const item = run.pendingBlasts[i];
      item.delay -= dt;
      if (item.delay <= 0) {
        run.pendingBlasts.splice(i, 1);
        if (item.brick.alive) {
          const b = item.brick;
          b.alive = false;
          run.aliveCount--;
          triggerExplosion(run, b.x + b.w * 0.5, b.y + b.h * 0.5, b.gx, b.gy, settings, sound);
        }
      }
    }

    /* Echo Bricks respawn queue */
    for (let i = run.respawnQueue.length - 1; i >= 0; i--) {
      const rq = run.respawnQueue[i];
      rq.timer -= dt;
      if (rq.timer <= 0) {
        run.respawnQueue.splice(i, 1);
        if (!rq.brick.alive && run.aliveCount > 0) {
          rq.brick.alive = true;
          rq.brick.hp = rq.brick.maxHp;
          rq.brick.spawnAnim = 1;
          run.aliveCount++;
          spawnBurst(run, settings, rq.brick.x + rq.brick.w * 0.5, rq.brick.y + rq.brick.h * 0.5, rq.brick.color, 5, 0.2);
        }
      }
    }

    /* Hot Start per-second decay */
    if (p.hotstart && run.launched) {
      run.hotDecayAccum += dt;
      while (run.hotDecayAccum >= 1.0) {
        run.hotDecayAccum -= 1.0;
        addCombo(run, -1, undefined, undefined, settings, sound);
      }
    }

    /* Zen calm ticker */
    if (p.zen && run.launched) {
      run.zenTimer += dt;
      if (run.zenTimer >= 2.5) {
        run.zenTimer -= 2.5;
        addCombo(run, p.zen, run.paddle.x, run.paddle.y - 0.05, settings, sound);
      }
    }

    /* Addiction countdown */
    if (p.addiction && run.launched && run.addictionTimer > 0) {
      run.addictionTimer -= dt;
      if (run.addictionTimer <= 0) {
        resetCombo(run, run.paddle.x, run.paddle.y - 0.06, 'addiction timeout', settings, sound);
      }
    }

    /* Side lasers: Lv 1 twin bolts, Lv 2 faster + pierce 2 bricks, Lv 3+ center heavy bolt */
    if (p.laserpaddle && run.launched) {
      const rate = p.laserpaddle >= 2 ? 0.32 : 0.42;
      run.laserCharge += Math.abs(run.paddle.vx) * dt * (1.2 + p.laserpaddle * 0.7);
      if (run.laserCharge >= rate) {
        run.laserCharge = 0;
        const half = run.paddle.w * 0.46;
        const pierce = p.laserpaddle >= 2 ? 2 : 1;
        run.pools.lasers.push({ x: run.paddle.x - half, y: run.paddle.y - 0.018, vy: -1.48, hp: pierce });
        run.pools.lasers.push({ x: run.paddle.x + half, y: run.paddle.y - 0.018, vy: -1.48, hp: pierce });
        if (p.laserpaddle >= 3) {
          run.pools.lasers.push({ x: run.paddle.x, y: run.paddle.y - 0.022, vy: -1.55, hp: 3 });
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

    /* Paddle orbiters: Lv 1 breaks bricks, Lv 2+ also collects nearby coins */
    if (p.orbitball && run.launched) {
      run.orbitAngle += dt * (2.8 + p.orbitball * 0.45);
      const orbitRx = run.paddle.w * 0.62 + 0.03;
      const orbitRy = 0.055;
      for (let d = 0; d < p.orbitball; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
        const ox = run.paddle.x + Math.cos(a) * orbitRx;
        const oy = run.paddle.y - 0.03 + Math.sin(a) * orbitRy;
        for (let b = 0; b < run.bricks.length; b++) {
          const br = run.bricks[b];
          if (!br.alive) continue;
          if (ox >= br.x && ox <= br.x + br.w && oy >= br.y && oy <= br.y + br.h) {
            damageBrick(run, br, 1, null, 'orbit', false, settings, sound);
          }
        }
        if (p.orbitball >= 2) {
          for (let c = run.coins.length - 1; c >= 0; c--) {
            const coin = run.coins[c];
            if (Math.hypot(coin.x - ox, coin.y - oy) < 0.046) {
              collectCoin(run, coin, settings, sound);
              run.coins.splice(c, 1);
            }
          }
        }
      }
    }

    /* Decay brick flash and spawn animations */
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 6);
      if (b.spawnAnim > 0) b.spawnAnim = Math.max(0, b.spawnAnim - dt * 4.5);
    }
  }

  Object.assign(BZ, { stepSpecials });
})();
