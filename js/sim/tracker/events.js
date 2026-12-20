/* Event hooks updating per-run and per-stage milestone tracker counters */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { activeTrack } = BZ;

  function startBlastGroup(run) {
    const tr = activeTrack(run);
    if (!tr) return 0;
    const id = ++tr.stage.blastSeq;
    tr.stage.blastCounts[id] = 0;
    return id;
  }

  function recordBlastGroupHit(run, blastId) {
    const tr = activeTrack(run);
    if (!tr || !blastId) return 0;
    const next = (tr.stage.blastCounts[blastId] || 0) + 1;
    tr.stage.blastCounts[blastId] = next;
    if (next > tr.run.maxBlastChain) tr.run.maxBlastChain = next;
    return next;
  }

  function trackBreak(run, source, brick, ball, chainDepth) {
    const tr = activeTrack(run);
    if (!tr) return;
    const r = tr.run;
    const s = tr.stage;
    const isBlast = source === 'blast' || source === 'aftershock' || source === 'cross';
    const isIndirect = isBlast || source === 'laser' || source === 'arc' || source === 'nova' || source === 'phoenix' || source === 'cleanup';

    if (!s.firstBreakRecorded && !brick.isBomb) {
      s.firstBreakRecorded = true;
      if (run.levelTimeMs <= 500) r.quickFirstBreaks++;
    }
    if (!brick.isBomb) {
      s.bricksThisVolley++;
      if (s.bricksThisVolley > r.maxBricksInVolley) r.maxBricksInVolley = s.bricksThisVolley;
      if (ball && (ball.sideWallHits || 0) > 0) {
        s.wallBricksThisVolley++;
        if (s.wallBricksThisVolley > r.maxWallBricksInVolley) r.maxWallBricksInVolley = s.wallBricksThisVolley;
      }
      s.lastBreakWasBank = Boolean(ball && (ball.sideWallHits || 0) > 0 && !isIndirect);
      s.lastBreakWasSteel = Boolean(brick.isSteel);
      s.lastBreakWasIndirect = isIndirect;
    }

    if (brick.isSteel && !brick.isBomb) {
      r.steelBroken++;
      s.steelBroken++;
      if (s.steelBroken > r.maxSteelInStage) r.maxSteelInStage = s.steelBroken;
    }
    if (chainDepth > r.maxBlastChain) r.maxBlastChain = chainDepth;
    if (source === 'laser') r.laserBreaks++;
    else if (source === 'arc') r.arcBreaks++;
    else if (source === 'nova') r.novaBreaks++;

    if (!isIndirect && (source === 'left' || source === 'right')) {
      s.sideHitStreak = (s.lastHitSide === 'left' || s.lastHitSide === 'right') ? s.sideHitStreak + 1 : 1;
      s.lastHitSide = source;
      if (s.sideHitStreak > r.maxSideHitStreak) r.maxSideHitStreak = s.sideHitStreak;
    } else if (!isIndirect) {
      s.lastHitSide = source;
      s.sideHitStreak = 0;
    }
  }

  function trackPaddleHit(run, offset) {
    const tr = activeTrack(run);
    if (!tr) return;
    const s = tr.stage;
    const r = tr.run;
    s.bricksThisVolley = 0;
    s.wallBricksThisVolley = 0;
    const absOff = Math.abs(offset);
    if (absOff >= 0.8) {
      s.edgeHits++;
      if (s.edgeHits > r.maxEdgeHitsStage) r.maxEdgeHitsStage = s.edgeHits;
    } else if (absOff <= 0.12) {
      s.centerHits++;
      if (s.centerHits > r.maxCenterHitsStage) r.maxCenterHitsStage = s.centerHits;
    }
  }

  function trackEvent(run, key, amount = 1) {
    const tr = activeTrack(run);
    if (!tr) return;
    const r = tr.run;
    const s = tr.stage;
    if (key === 'bombDetonate') { r.bombsDetonated += amount; s.bombsDetonated += amount; }
    else if (key === 'bombDisarm') r.bombsDisarmed += amount;
    else if (key === 'bombPlant') r.bombsPlanted += amount;
    else if (key === 'wrap') r.wrapsTotal += amount;
    else if (key === 'voidLoss') r.voidLosses += amount;
    else if (key === 'paint') r.paintsTotal += amount;
    else if (key === 'steelTransmute') r.steelTransmuted += amount;
    else if (key === 'laserShot') r.laserShots += amount;
    else if (key === 'mortarShot') r.mortarShots += amount;
    else if (key === 'echoShot') r.echoShots += amount;
    else if (key === 'phoenixSweep') r.phoenixSweeps += amount;
    else if (key === 'revive') r.revivedBricks += amount;
    else if (key === 'shockBlast') r.shockBlasts += amount;
    else if (key === 'slingshot') r.slingshotHits += amount;
    else if (key === 'midas') r.midasBonuses += amount;
    else if (key === 'doublemint') r.doubleMintCoins += amount;
    else if (key === 'rainbow') r.rainbowBatches += amount;
    else if (key === 'save') {
      r.savesUsed += amount;
      s.savesUsed += amount;
      if (s.savesUsed > r.maxSavesStage) r.maxSavesStage = s.savesUsed;
    } else if (key === 'allOrNothingSave') {
      r.allOrNothingSaves += amount;
      r.savesUsed += amount;
    } else if (key === 'coinCatch') {
      s.coinCatchStreak += amount;
      if (s.coinCatchStreak > r.maxCoinCatchStreak) r.maxCoinCatchStreak = s.coinCatchStreak;
    } else if (key === 'coinDrop') {
      s.coinCatchStreak = 0;
    } else if (key === 'timerExpiredWithCoins') {
      s.timerExpiredWithCoins = true;
      r.timerExpiredWithCoins++;
    }
  }

  function trackBallPeak(run) {
    const tr = activeTrack(run);
    if (!tr) return;
    if (run.balls.length > tr.run.maxBallsAlive) tr.run.maxBallsAlive = run.balls.length;
  }

  function trackComboDrop(run, prevCombo) {
    const tr = activeTrack(run);
    if (!tr) return;
    if (prevCombo >= 30) tr.stage.comboDroppedHigh = true;
  }

  function trackComboClimb(run) {
    const tr = activeTrack(run);
    if (!tr) return;
    if (tr.stage.comboDroppedHigh && !tr.stage.bounceBackDone && run.combo >= 75) {
      tr.stage.bounceBackDone = true;
      tr.run.bounceBacks++;
    }
  }

  Object.assign(BZ, {
    startBlastGroup,
    recordBlastGroupHit,
    trackBreak,
    trackPaddleHit,
    trackEvent,
    trackBallPeak,
    trackComboDrop,
    trackComboClimb
  });
})();
