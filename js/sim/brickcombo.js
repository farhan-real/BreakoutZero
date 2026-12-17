/* Brick-break combo condition evaluator */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { addCombo, resetCombo } = BZ;

  function countDistinctColors(run) {
    const set = new Set();
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.alive && !b.isBomb && !b.isSteel) set.add(b.color);
    }
    return set.size;
  }

  function getLowestRowIndex(run) {
    let maxY = -1;
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.alive && b.gy > maxY) maxY = b.gy;
    }
    return maxY;
  }

  function countRowBricks(run, gy) {
    let n = 0;
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.alive && b.gy === gy) n++;
    }
    return n;
  }

  function applyBrickComboEffects(run, brick, ball, hitSide, isExplosion, settings, sound) {
    const p = run.perks;
    const cx = brick.x + brick.w * 0.5;
    const cy = brick.y + brick.h * 0.5;

    if (p.compound) addCombo(run, p.compound, cx, cy, settings, sound);
    if (p.hitstreak) addCombo(run, p.hitstreak, cx, cy, settings, sound);
    if (p.skylava) addCombo(run, p.skylava, cx, cy, settings, sound);
    if (p.leftlava) addCombo(run, p.leftlava, cx, cy, settings, sound);
    if (p.rightlava) addCombo(run, p.rightlava, cx, cy, settings, sound);
    if (p.addiction) {
      addCombo(run, p.addiction, cx, cy, settings, sound);
      run.addictionTimer = 3.0;
    }
    if (p.asceticism) addCombo(run, p.asceticism * 3, cx, cy, settings, sound);
    if (p.passiveincome) addCombo(run, p.passiveincome * 2, cx, cy, settings, sound);

    if (p.topdown && !isExplosion) {
      const lowY = getLowestRowIndex(run);
      if (lowY >= 0 && brick.gy === lowY && run.aliveCount > countRowBricks(run, lowY)) {
        resetCombo(run, cx, cy, 'lowest row', settings, sound);
      } else if (lowY >= 0) {
        addCombo(run, Math.max(1, Math.min(4, countRowBricks(run, lowY))) * p.topdown, cx, cy, settings, sound);
      }
    }

    if (p.babysteps && ball && !isExplosion) {
      ball.bricksSinceBounce++;
      if (ball.bricksSinceBounce > 3) resetCombo(run, cx, cy, 'too many bricks', settings, sound);
      else addCombo(run, p.babysteps * 2, cx, cy, settings, sound);
    }

    if (p.pickyeater && ball && !isExplosion && !brick.isBomb) {
      const colors = countDistinctColors(run);
      if (ball.color === brick.color) addCombo(run, Math.max(1, colors - 1) * p.pickyeater, cx, cy, settings, sound);
      else if (colors > 1) resetCombo(run, cx, cy, 'wrong color', settings, sound);
    }

    if (p.varieddiet && ball && !isExplosion && !brick.isBomb) {
      if (ball.color !== brick.color) addCombo(run, 2 * p.varieddiet, cx, cy, settings, sound);
      else addCombo(run, -1 * p.varieddiet, cx, cy, settings, sound);
    }

    if (p.aura && !isExplosion) {
      if (Math.abs(cx - run.paddle.x) <= run.paddle.w * 0.5) addCombo(run, p.aura, cx, cy, settings, sound);
      else resetCombo(run, cx, cy, 'outside paddle column', settings, sound);
    }

    if (p.threecushion && ball && !isExplosion) {
      if (ball.wallBouncesSinceHit > 0) addCombo(run, Math.min(3 * p.threecushion, ball.wallBouncesSinceHit), cx, cy, settings, sound);
      else resetCombo(run, cx, cy, 'direct shot', settings, sound);
    }

    if (p.righthanded && !isExplosion) {
      if (hitSide === 'left') resetCombo(run, cx, cy, 'left face hit', settings, sound);
      else addCombo(run, p.righthanded, cx, cy, settings, sound);
    }

    if (p.lefthanded && !isExplosion) {
      if (hitSide === 'right') resetCombo(run, cx, cy, 'right face hit', settings, sound);
      else addCombo(run, p.lefthanded, cx, cy, settings, sound);
    }

    if (p.vibrant) {
      let diff = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = brick.gx + dx;
          const ny = brick.gy + dy;
          if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
          const nb = run.grid[ny * run.gridSize + nx];
          if (nb && nb.alive && nb.color !== brick.color) diff++;
        }
      }
      if (diff > 0) addCombo(run, Math.min(4, diff) * p.vibrant, cx, cy, settings, sound);
    }
  }

  Object.assign(BZ, { countDistinctColors, getLowestRowIndex, applyBrickComboEffects });
})();
