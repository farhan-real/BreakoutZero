/* Ball-to-ball attraction, repulsion, and Chain Shock collisions */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { damageBrick, spawnShockwave, addShake } = BZ;

  function resolveBallToBall(run, settings, sound) {
    const p = run.perks;
    const balls = run.balls;
    if (balls.length < 2) return;

    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i];
        const b = balls[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.00000001) continue;
        const minR = a.r + b.r;
        const needDist = (p.groupproject && d2 > 0.4225) || (p.personalspace && d2 < 0.0784) || (p.shocks && d2 < minR * minR);
        if (!needDist) continue;
        const dist = Math.sqrt(d2);

        if (p.groupproject && dist > 0.65) {
          const pull = (0.1 * p.groupproject * 0.016) / dist;
          a.vx += dx * pull;
          a.vy += dy * pull;
          b.vx -= dx * pull;
          b.vy -= dy * pull;
        }
        if (p.personalspace && dist < 0.28) {
          const push = (0.16 * p.personalspace * 0.016) / dist;
          a.vx -= dx * push;
          a.vy -= dy * push;
          b.vx += dx * push;
          b.vy += dy * push;
        }

        if (p.shocks && dist < minR) {
          const tx = a.vx;
          const ty = a.vy;
          a.vx = b.vx;
          a.vy = b.vy;
          b.vx = tx;
          b.vy = ty;
          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;
          const blastR = 0.14 + (p.shocks - 1) * 0.08;
          const blastR2 = blastR * blastR;
          spawnShockwave(run, mx, my, blastR, '#ff8a96', 0.3);
          BZ.trackEvent?.(run, 'shockBlast');
          addShake(run, settings, 0.009 + (p.shocks - 1) * 0.004);
          sound?.explosion(mx);
          for (let k = 0; k < run.bricks.length; k++) {
            const br = run.bricks[k];
            if (!br.alive) continue;
            const bx = (br.x + br.w * 0.5) - mx;
            const by = (br.y + br.h * 0.5) - my;
            if (bx * bx + by * by < blastR2) {
              damageBrick(run, br, 1, null, 'shock', true, settings, sound);
            }
          }
        }
      }
    }
  }

  Object.assign(BZ, { resolveBallToBall });
})();
