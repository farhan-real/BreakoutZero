/* Coin spawn, removal, and paddle catch value/fx logic */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    RAINBOW_HEXES,
    getArenaBoundsX,
    addCombo,
    spawnBurst,
    spawnCoinCatchFx,
    getPlusCoinValue
  } = BZ;

  const COIN_RADIUS = 0.0125;

  function removeCoinSwap(coins, i) {
    const last = coins.pop();
    if (i < coins.length) coins[i] = last;
  }

  function spawnCoinsForBrick(run, brick, totalValue, settings, ball = null) {
    const p = run.perks;
    const maxVisible = settings?.maxVisibleCoins ?? 600;
    const cx = brick.x + brick.w * 0.5;
    const cy = brick.y + brick.h * 0.5;

    const rainbowChance = p.rainbow > 0 ? p.rainbow / (1 + p.rainbow) : 0;
    const isRainbow = rainbowChance > 0 && Math.random() < rainbowChance;
    if (isRainbow) BZ.trackEvent?.(run, 'rainbow');
    const finalTotal = Math.max(1, Math.round(totalValue));
    run.levelSpawnedCoins += finalTotal;
    run.stats.totalCoinsSpawned += finalTotal;

    const available = Math.max(1, maxVisible - run.coins.length);
    const budget = Math.max(6, Math.min(48, Math.floor(available * 0.5)));
    const desired = Math.min(finalTotal, budget, available);
    const perCoin = Math.floor(finalTotal / desired);
    let remainder = finalTotal - perCoin * desired;

    const useBrickColor = Boolean(p.paintcoins || p.stickycoins || settings.colorfulCoins);
    const spaceFactor = 5 / (5 + (p.zerogravity || 0));
    const maxOffX = Math.max(0, brick.w * 0.5 - COIN_RADIUS - 0.002) * 0.85;
    const maxOffY = Math.max(0, brick.h * 0.5 - COIN_RADIUS - 0.002) * 0.85;
    const bounds = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    const minSpawnX = bounds.left + COIN_RADIUS + 0.001;
    const maxSpawnX = bounds.right - COIN_RADIUS - 0.001;

    for (let i = 0; i < desired; i++) {
      const rawVal = perCoin + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
      const twin = getPlusCoinValue ? getPlusCoinValue(run, rawVal) : { val: rawVal, isTwin: false };
      const val = twin.val;

      let vx;
      let vy;
      if (p.coinrain) {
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

      let spawnX = cx + (Math.random() * 2 - 1) * maxOffX;
      if (spawnX < minSpawnX) spawnX = minSpawnX;
      else if (spawnX > maxSpawnX) spawnX = maxSpawnX;

      let spawnY = cy + (Math.random() * 2 - 1) * maxOffY;
      if (p.coinrain) {
        const topCell = run.grid[(spawnX * run.gridSize) | 0];
        spawnY = topCell && topCell.alive ? -COIN_RADIUS - 0.001 : COIN_RADIUS + 0.002;
      }

      const weight = (0.8 + Math.random() * 0.25 + Math.min(0.6, val * 0.008)) * spaceFactor;
      const color = twin.isTwin
        ? '#ffe066'
        : isRainbow
          ? RAINBOW_HEXES[Math.floor((run.levelTimeMs * 0.004 + i) % RAINBOW_HEXES.length)]
          : (useBrickColor ? brick.color : '#ffd43b');

      run.coins.push({
        x: spawnX,
        y: spawnY,
        vx,
        vy,
        r: COIN_RADIUS,
        a: Math.random() * Math.PI * 2,
        sa: (Math.random() - 0.5) * 9,
        weight,
        value: val,
        color,
        stainLeft: p.paintcoins || 0,
        floatTime: 0,
        enteredBottom: false,
        stuckBrickId: -1,
        collidedLast: false
      });
      run.levelSpawnedCoinCount++;
      run.stats.totalCoinCountSpawned++;
    }
  }

  function collectCoin(run, coin, settings, sound) {
    const p = run.perks;
    let gain = coin.value;
    if (p.gildedpaddle && gain >= 10) gain += p.gildedpaddle;
    if (p.hueshift && run.balls.length > 0 && coin.color === run.balls[0].color) {
      gain = Math.round(gain * (1 + 0.25 * p.hueshift));
    }

    if (p.luckypayout && Math.random() < Math.min(0.4, 0.1 * p.luckypayout)) {
      const bonus = Math.max(1, Math.round(gain * 0.15));
      gain += bonus;
      run.levelSpawnedCoins += bonus;
      run.stats.totalCoinsSpawned += bonus;
      BZ.trackEvent?.(run, 'midas');
      spawnBurst(run, settings, coin.x, coin.y, '#ffd43b', 4, 0.3);
    }

    run.score += gain;
    run.scoreDirty = true;
    run.levelCaughtCoins += gain;
    run.stats.totalCoinsCaught += gain;
    run.levelCaughtCoinCount++;
    run.stats.totalCoinCountCaught++;
    BZ.trackEvent?.(run, 'coinCatch');
    run.lastScoreMs = run.levelTimeMs;
    run.paddle.catchFlash = 1;
    spawnCoinCatchFx(run, settings, coin.x, coin.y, coin.color);
    sound?.coinCatch(run.combo, coin.x, gain);

    if (p.coinallergy) addCombo(run, -p.coinallergy * coin.value, coin.x, coin.y, settings, sound);
  }

  Object.assign(BZ, { removeCoinSwap, spawnCoinsForBrick, collectCoin });
})();
