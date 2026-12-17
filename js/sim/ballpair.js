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
        const dist = Math.hypot(dx, dy);
        if (dist < 0.0001) continue;

        if (p.groupproject && dist > 0.65) {
          const pull = 0.1 * p.groupproject;
          a.vx += (dx / dist) * pull * 0.016;
          a.vy += (dy / dist) * pull * 0.016;
          b.vx -= (dx / dist) * pull * 0.016;
          b.vy -= (dy / dist) * pull * 0.016;
        }
        if (p.personalspace && dist < 0.28) {
          const push = 0.16 * p.personalspace;
          a.vx -= (dx / dist) * push * 0.016;
          a.vy -= (dy / dist) * push * 0.016;
          b.vx += (dx / dist) * push * 0.016;
          b.vy += (dy / dist) * push * 0.016;
        }

        if (p.shocks && dist < a.r + b.r) {
          const tx = a.vx;
          const ty = a.vy;
          a.vx = b.vx;
          a.vy = b.vy;
          b.vx = tx;
          b.vy = ty;
          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;
          const blastR = 0.14 + (p.shocks - 1) * 0.08;
          spawnShockwave(run, mx, my, blastR, '#ff8a96', 0.3);
          addShake(run, settings, 0.009 + (p.shocks - 1) * 0.004);
          sound?.explosion(mx);
          for (let k = 0; k < run.bricks.length; k++) {
            const br = run.bricks[k];
            if (!br.alive) continue;
            if (Math.hypot((br.x + br.w * 0.5) - mx, (br.y + br.h * 0.5) - my) < blastR) {
              damageBrick(run, br, 1, null, 'shock', true, settings, sound);
            }
          }
        }
      }
    }
  }

  Object.assign(BZ, { resolveBallToBall });
})();
