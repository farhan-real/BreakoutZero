/* Level medal evaluator driving 1-4 picks and 6-18+ choices */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { BASE_UPGRADE_CHOICES, BASE_UPGRADE_PICKS, MAX_UPGRADE_PICKS, MEDAL_RULES, MEDAL_REWARDS } = BZ;

  function evaluateMedals(run) {
    const timeMs = run.levelTimeMs;
    const spawned = run.levelSpawnedCoinCount || 0;
    const caught = run.levelCaughtCoinCount || 0;
    const catchRate = spawned > 0 ? Math.min(1, caught / spawned) : 1;
    const forgiven = Math.min(run.levelMisses, run.perks.forgiving || 0);
    const effectiveMisses = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));

    const timeTier = timeMs < MEDAL_RULES.timeGoldMs
      ? 'gold'
      : timeMs < MEDAL_RULES.timeSilverMs
        ? 'silver'
        : 'none';

    const catchTier = (catchRate > MEDAL_RULES.catchGoldRate || (spawned > 0 && caught >= spawned))
      ? 'gold'
      : catchRate > MEDAL_RULES.catchSilverRate
        ? 'silver'
        : 'none';

    const missTier = effectiveMisses <= MEDAL_RULES.missesGoldMax
      ? 'gold'
      : effectiveMisses <= MEDAL_RULES.missesSilverMax
        ? 'silver'
        : 'none';

    const secVal = timeMs / 1000;
    const timeLabel = secVal < 60 ? `${secVal.toFixed(1)}s` : `${Math.floor(secVal)}s`;
    const items = [
      {
        id: 'time',
        label: 'Speed',
        headline: `${timeLabel} played`,
        valueText: timeLabel,
        ruleText: `Gold < ${MEDAL_RULES.timeGoldMs / 1000}s, Silver < ${MEDAL_RULES.timeSilverMs / 1000}s`,
        tier: timeTier,
        reward: MEDAL_REWARDS[timeTier]
      },
      {
        id: 'catch',
        label: 'Coins',
        headline: `${caught} of ${spawned} coins caught (${Math.floor(catchRate * 100)}%)`,
        valueText: `${Math.floor(catchRate * 100)}%`,
        ruleText: 'Gold > 98%, Silver > 90%',
        tier: catchTier,
        reward: MEDAL_REWARDS[catchTier]
      },
      {
        id: 'misses',
        label: 'Accuracy',
        headline: effectiveMisses === 0
          ? (forgiven > 0 ? `No missed shots (${forgiven} forgiven)` : 'No missed shots')
          : `${effectiveMisses} missed shot${effectiveMisses === 1 ? '' : 's'}`,
        valueText: String(effectiveMisses),
        ruleText: `Gold ${MEDAL_RULES.missesGoldMax} misses, Silver < ${MEDAL_RULES.missesSilverMax + 1}`,
        tier: missTier,
        reward: MEDAL_REWARDS[missTier]
      }
    ];

    let bonusPicks = 0;
    let bonusChoices = 0;
    let goldCount = 0;
    let silverCount = 0;

    for (const m of items) {
      bonusPicks += m.reward.picks;
      bonusChoices += m.reward.choices;
      if (m.tier === 'gold') goldCount++;
      if (m.tier === 'silver') silverCount++;
    }

    const extraChoiceBonus = run.perks.extrachoice || 0;
    const picks = Math.max(BASE_UPGRADE_PICKS, Math.min(MAX_UPGRADE_PICKS, BASE_UPGRADE_PICKS + bonusPicks));
    const choices = BASE_UPGRADE_CHOICES + bonusChoices + extraChoiceBonus;

    return {
      items,
      picks,
      choices,
      bonusPicks,
      bonusChoices,
      extraChoiceBonus,
      goldCount,
      silverCount,
      earnedCount: goldCount + silverCount,
      catchRate,
      effectiveMisses
    };
  }

  Object.assign(BZ, { evaluateMedals });
})();
