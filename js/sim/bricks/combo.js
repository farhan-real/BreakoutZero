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

  function hasAliveColor(run, color) {
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.alive && !b.isBomb && !b.isSteel && b.color === color) return true;
    }
    return false;
  }

  /* Returns lowest row index, or -1 if only 1 row or lowest row is full width */
  function getDangerLowRow(run) {
    if (!run.perks.highground) return -1;
    let topRow = -1;
    let botRow = -1;
    let botCount = 0;
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (!b.alive) continue;
      if (topRow === -1 || b.gy < topRow) topRow = b.gy;
      if (b.gy > botRow) {
        botRow = b.gy;
        botCount = 1;
      } else if (b.gy === botRow) {
        botCount++;
      }
    }
    if (botRow < 1 || botRow === topRow || botCount >= run.gridSize) return -1;
    return botRow;
  }

  function countRowBricks(run, gy) {
    let n = 0;
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.alive && b.gy === gy) n++;
    }
    return n;
  }

  function isBrickAbovePaddle(run, brick) {
    const padLeft = run.paddle.x - run.paddle.w * 0.5;
    const padRight = run.paddle.x + run.paddle.w * 0.5;
    return brick.x + brick.w > padLeft && brick.x < padRight;
  }

  /* Returns +diff count if any different-color neighbor, -1 if only same-color & >1 color left, else 0 */
  function evalVibrantNeighbors(run, brick, distinctColors) {
    let same = 0;
    let diff = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = brick.gx + dx;
        const ny = brick.gy + dy;
        if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
        const nb = run.grid[ny * run.gridSize + nx];
        if (nb && nb.alive && !nb.isBomb && !nb.isSteel) {
          if (nb.color === brick.color) same++;
          else diff++;
        }
      }
    }
    if (diff >= 1) return diff;
    if (same > 0 && distinctColors > 1) return -1;
    return 0;
  }

  function capturePreBreakState(run, brick, ball) {
    const distinctColors = countDistinctColors(run);
    const dangerRow = getDangerLowRow(run);
    const dangerRowCount = dangerRow >= 0 ? countRowBricks(run, dangerRow) : 0;
    const hadBallColor = Boolean(ball && run.perks.colormatch && hasAliveColor(run, ball.color));
    const vibrantDelta = run.perks.contrast && !brick.isBomb && !brick.isSteel
      ? evalVibrantNeighbors(run, brick, distinctColors)
      : 0;
    return { distinctColors, dangerRow, dangerRowCount, hadBallColor, vibrantDelta };
  }

  function applyBrickComboEffects(run, brick, ball, hitSide, isExplosion, pre, settings, sound) {
    const p = run.perks;
    const cx = brick.x + brick.w * 0.5;
    const cy = brick.y + brick.h * 0.5;
    let shouldReset = false;
    let resetReason = '';
    let gain = (p.zerowaste || 0)
      + (p.notouch || 0)
      + (p.lowceiling || 0)
      + (p.noleftwall || 0)
      + (p.norightwall || 0)
      + (p.rushhour || 0)
      + (p.coinallergy || 0) * 3
      + (p.stillhands || 0)
      + (p.spotlight || 0)
      + (p.rightflank || 0)
      + (p.leftflank || 0);

    if (p.rushhour) {
      run.addictionTimer = 5.0 / p.rushhour;
    }

    if (p.colorswap && ball && !brick.isBomb && !brick.isSteel) {
      if (brick.color !== ball.color) gain += p.colorswap;
      else if (pre.distinctColors > 1) gain -= 2 * p.colorswap;
    }

    if (p.contrast && !brick.isBomb && !brick.isSteel) {
      if (pre.vibrantDelta < 0) {
        shouldReset = true;
        resetReason = 'same-color cluster';
      } else {
        gain += pre.vibrantDelta * p.contrast;
      }
    }

    if (p.paceyourself && ball) {
      ball.bricksSinceBounce++;
      if (ball.bricksSinceBounce > 2 * p.paceyourself) {
        shouldReset = true;
        resetReason = 'too many bricks';
      } else {
        gain += 2 * p.paceyourself;
      }
    }

    if (p.rightflank && !isExplosion && hitSide === 'left') {
      shouldReset = true;
      resetReason = 'left face hit';
    }
    if (p.leftflank && !isExplosion && hitSide === 'right') {
      shouldReset = true;
      resetReason = 'right face hit';
    }

    if (p.colormatch && ball && !brick.isBomb && !brick.isSteel) {
      if (!isExplosion && ball.color !== brick.color) {
        if (pre.hadBallColor) {
          shouldReset = true;
          resetReason = 'wrong color';
        }
      } else {
        gain += Math.max(0, (pre.distinctColors - 1) * p.colormatch);
      }
    }

    if (p.bankshot && ball && !isExplosion) {
      if (ball.wallBouncesSinceHit > 0) {
        gain += Math.min(3 * p.bankshot, ball.wallBouncesSinceHit);
      } else {
        shouldReset = true;
        resetReason = 'direct shot';
      }
    }

    if (p.highground && pre.dangerRow >= 0) {
      if (brick.gy === pre.dangerRow) {
        shouldReset = true;
        resetReason = 'lowest row';
      } else {
        gain += pre.dangerRowCount * p.highground;
      }
    }

    if (p.spotlight && !isBrickAbovePaddle(run, brick)) {
      shouldReset = true;
      resetReason = 'outside paddle column';
    }

    if (p.colorspectrum && !brick.isBomb && !brick.isSteel) {
      if (pre.distinctColors <= 1) {
        shouldReset = true;
        resetReason = 'only one color';
      } else {
        gain += pre.distinctColors - 1;
      }
    }

    if (p.speeddemon && ball && ball.speed > 0.71) {
      gain += p.speeddemon;
    }

    if (p.endgame) {
      const frac = run.aliveCount / Math.max(1, run.initialAliveCount || 1);
      if (frac < 0.15) gain += 2 * p.endgame;
      else if (frac < 0.35) gain += p.endgame;
    }

    if (p.oneshot && ball && !isExplosion) {
      ball.volleyBreaks = (ball.volleyBreaks || 0) + 1;
      if (ball.volleyBreaks === 1) gain += 3 * p.oneshot;
      else if (ball.volleyBreaks >= 3) {
        shouldReset = true;
        resetReason = 'too many breaks';
      }
    }

    if (p.sidebank && ball && !isExplosion) {
      if ((ball.sideWallHits || 0) > 0) {
        gain += 2 * p.sidebank;
      } else if (ball.topOnlyHit) {
        shouldReset = true;
        resetReason = 'direct top shot';
      }
    }

    if (BZ.evalPlusBrickCombo) {
      gain += BZ.evalPlusBrickCombo(run, brick, ball, isExplosion, settings, sound);
    }

    if (shouldReset) {
      resetCombo(run, cx, cy, resetReason, settings, sound);
    } else if (gain !== 0) {
      addCombo(run, gain, cx, cy, settings, sound);
    }
  }

  Object.assign(BZ, {
    countDistinctColors,
    hasAliveColor,
    getDangerLowRow,
    isBrickAbovePaddle,
    evalVibrantNeighbors,
    capturePreBreakState,
    applyBrickComboEffects
  });
})();
