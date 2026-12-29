/* Ball-loss resurrection and extended combo perk helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { ARENA_H, addCombo, resetCombo, spawnBurst } = BZ;

  function onPlusBallLost(run, pad, settings, sound) {
    const p = run.perks;
    if (!p.secondwave || !run.brokenBricks || run.brokenBricks.length === 0) return;
    const count = Math.max(1, Math.ceil(run.brokenBricks.length * 0.5));
    let revived = 0;
    for (let i = run.brokenBricks.length - 1; i >= 0 && revived < count; i--) {
      const br = run.brokenBricks.splice(i, 1)[0];
      if (br && !br.alive) {
        br.alive = true;
        br.hp = br.maxHp;
        if (!br.isBomb) run.aliveCount++;
        spawnBurst(run, settings, br.x + br.w * 0.5, br.y + br.h * 0.5, br.color, 4, 0.24);
        BZ.trackEvent?.(run, 'revive');
        revived++;
      }
    }
    if (revived > 0) addCombo(run, 10 * p.secondwave, pad.x, ARENA_H - 0.14, settings, sound);
  }

  function evalPlusBrickCombo(run, brick, ball, isExplosion, settings, sound) {
    const p = run.perks;
    const cx = brick.x + brick.w * 0.5;
    const cy = brick.y + brick.h * 0.5;
    let bonus = 0;

    if (p.zigzag && !isExplosion) {
      const side = brick.gx < run.gridSize * 0.5 ? 'L' : 'R';
      if (run.lastZigSide && run.lastZigSide !== side) {
        run.zigSameCount = 1;
        bonus += 2 * p.zigzag;
      } else {
        run.zigSameCount = (run.zigSameCount || 0) + 1;
        if (run.zigSameCount >= 4) {
          run.zigSameCount = 0;
          resetCombo(run, cx, cy, 'same half streak', settings, sound);
        }
      }
      run.lastZigSide = side;
    }

    if (p.centerstage) {
      const frac = (brick.gx + 0.5) / run.gridSize;
      if (frac >= 0.33 && frac <= 0.67) bonus += 2 * p.centerstage;
    }

    if (p.demolition) {
      let nearBomb = false;
      for (let dy = -1; dy <= 1 && !nearBomb; dy++) {
        for (let dx = -1; dx <= 1 && !nearBomb; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = brick.gx + dx;
          const ny = brick.gy + dy;
          if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
          const nb = run.grid[ny * run.gridSize + nx];
          if (nb && nb.alive && nb.isBomb) nearBomb = true;
        }
      }
      if (nearBomb) bonus += 2 * p.demolition;
    }

    if (p.colorstreak && !brick.isSteel) {
      if (run.lastChainColor === brick.color) {
        run.colorChainLen = Math.min(3 * p.colorstreak, (run.colorChainLen || 0) + 1);
        bonus += run.colorChainLen;
      } else {
        run.lastChainColor = brick.color;
        run.colorChainLen = 0;
      }
    }

    if (p.hangtime && ball && (ball.airtimeSec || 0) >= 2) {
      bonus += 3 * p.hangtime;
    }

    if (p.mirrorbonus) {
      const mx = run.gridSize - 1 - brick.gx;
      if (mx !== brick.gx) {
        const mb = run.grid[brick.gy * run.gridSize + mx];
        if (!mb || !mb.alive) bonus += p.mirrorbonus;
      }
    }

    return bonus;
  }

  Object.assign(BZ, { onPlusBallLost, evalPlusBrickCombo });
})();
