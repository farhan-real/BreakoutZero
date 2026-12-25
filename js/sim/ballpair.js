/* Ball-to-ball attraction, repulsion, and Collider collisions */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { RAINBOW_HEXES, damageBrick, spawnShockwave, pushParticle, addShake, getArenaBoundsX } = BZ;

  const COLLIDER_COOLDOWN_MS = 220;

  function ensureUid(run, ball) {
    if (!ball.uid) ball.uid = (run.nextBallUid = (run.nextBallUid || 0) + 1);
    return ball.uid;
  }

  function separateBalls(run, a, b, nx, ny, overlap) {
    const p = run.perks;
    const bounds = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    const half = overlap * 0.5;
    a.x -= nx * half;
    a.y -= ny * half;
    b.x += nx * half;
    b.y += ny * half;

    const leftOpen = (p.noleftwall || 0) >= 2;
    const rightOpen = (p.norightwall || 0) >= 2;
    const topOpen = (p.lowceiling || 0) >= 2;
    if (!leftOpen) {
      if (a.x - a.r < bounds.left) a.x = bounds.left + a.r;
      if (b.x - b.r < bounds.left) b.x = bounds.left + b.r;
    }
    if (!rightOpen) {
      if (a.x + a.r > bounds.right) a.x = bounds.right - a.r;
      if (b.x + b.r > bounds.right) b.x = bounds.right - b.r;
    }
    if (!topOpen) {
      if (a.y - a.r < 0) a.y = a.r;
      if (b.y - b.r < 0) b.y = b.r;
    }
  }

  function resolveBallToBall(run, settings, sound, dt = 0.016) {
    const p = run.perks;
    const balls = run.balls;
    if (balls.length < 2 || !run.launched) return;
    if (!p.ballflock && !p.ballrepel && !p.collider) return;

    const stepDt = Math.max(0.001, Math.min(0.05, dt || 0.016));
    const density = (settings?.particleDensity ?? 100) / 100;
    const fxChance = density > 0 ? Math.min(1, stepDt * 60 * density) : 0;
    const fxColor = RAINBOW_HEXES[Math.floor((run.levelTimeMs || 0) / 50) % RAINBOW_HEXES.length];
    const nowMs = run.totalTimeMs || 0;
    const times = run.colliderTimes || (run.colliderTimes = Object.create(null));

    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if ((a.stickyTimer || 0) > 0 || (b.stickyTimer || 0) > 0) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        const minR = a.r + b.r;
        const needDist = (p.ballflock && d2 > 0.4225) || (p.ballrepel && d2 < 0.0784) || (p.collider && d2 < minR * minR);
        if (!needDist) continue;

        const dist = Math.sqrt(d2);
        const nx = dist > 0.0001 ? dx / dist : 1;
        const ny = dist > 0.0001 ? dy / dist : 0;

        if (p.ballflock && dist > 0.65) {
          const pull = 0.1 * p.ballflock * stepDt;
          a.vx += nx * pull;
          a.vy += ny * pull;
          b.vx -= nx * pull;
          b.vy -= ny * pull;
          if (fxChance > 0 && Math.random() < fxChance) {
            pushParticle(run.pools, a.x, a.y, -nx * 0.72 + a.vx * 0.25 + (Math.random() - 0.5) * 0.18, -ny * 0.72 + a.vy * 0.25 + (Math.random() - 0.5) * 0.18, 0.008, 0.12, fxColor, true);
            pushParticle(run.pools, b.x, b.y, nx * 0.72 + b.vx * 0.25 + (Math.random() - 0.5) * 0.18, ny * 0.72 + b.vy * 0.25 + (Math.random() - 0.5) * 0.18, 0.008, 0.12, fxColor, true);
          }
        }
        if (p.ballrepel && dist < 0.28) {
          const push = 0.16 * p.ballrepel * stepDt;
          a.vx -= nx * push;
          a.vy -= ny * push;
          b.vx += nx * push;
          b.vy += ny * push;
          if (fxChance > 0 && Math.random() < fxChance) {
            pushParticle(run.pools, a.x, a.y, nx * 0.72 + a.vx * 0.25 + (Math.random() - 0.5) * 0.18, ny * 0.72 + a.vy * 0.25 + (Math.random() - 0.5) * 0.18, 0.008, 0.12, fxColor, true);
            pushParticle(run.pools, b.x, b.y, -nx * 0.72 + b.vx * 0.25 + (Math.random() - 0.5) * 0.18, -ny * 0.72 + b.vy * 0.25 + (Math.random() - 0.5) * 0.18, 0.008, 0.12, fxColor, true);
          }
        }

        if (!p.collider || dist >= minR) continue;
        if ((a.colliderGrace || 0) > 0 || (b.colliderGrace || 0) > 0) continue;

        // Always separate overlapping balls so they cannot stay stuck inside each other.
        separateBalls(run, a, b, nx, ny, minR + 0.001 - dist);

        // Only swap paths and blast when the balls are moving toward each other.
        const relNormal = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (relNormal >= 0) continue;

        const ua = ensureUid(run, a);
        const ub = ensureUid(run, b);
        const key = ua < ub ? `${ua}:${ub}` : `${ub}:${ua}`;
        const lastMs = times[key];
        if (lastMs !== undefined && nowMs - lastMs < COLLIDER_COOLDOWN_MS) continue;
        times[key] = nowMs;

        const tx = a.vx;
        const ty = a.vy;
        const ts = a.speed;
        a.vx = b.vx;
        a.vy = b.vy;
        a.speed = b.speed;
        b.vx = tx;
        b.vy = ty;
        b.speed = ts;

        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        const blastR = 0.14 + (p.collider - 1) * 0.08;
        const blastR2 = blastR * blastR;
        spawnShockwave(run, mx, my, blastR, '#ff8a96', 0.3);
        BZ.trackEvent?.(run, 'shockBlast');
        addShake(run, settings, 0.009 + (p.collider - 1) * 0.004);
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

  Object.assign(BZ, { resolveBallToBall });
})();
