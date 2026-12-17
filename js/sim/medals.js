/* Level performance medal evaluator driving min 1 to max 4 upgrade picks */

import {
  BASE_UPGRADE_CHOICES,
  BASE_UPGRADE_PICKS,
  MAX_UPGRADE_PICKS,
  MEDAL_RULES,
  MEDAL_REWARDS
} from '../data/constants.js';

export function evaluateMedals(run) {
  const timeMs = run.levelTimeMs;
  const catchRate = run.levelSpawnedCoins > 0
    ? Math.min(1, run.levelCaughtCoins / run.levelSpawnedCoins)
    : 1;
  const effectiveMisses = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));

  const timeTier = timeMs < MEDAL_RULES.timeGoldMs
    ? 'gold'
    : timeMs < MEDAL_RULES.timeSilverMs
      ? 'silver'
      : 'none';

  const catchTier = catchRate >= MEDAL_RULES.catchGoldRate
    ? 'gold'
    : catchRate >= MEDAL_RULES.catchSilverRate
      ? 'silver'
      : 'none';

  const missTier = effectiveMisses <= MEDAL_RULES.missesGoldMax
    ? 'gold'
    : effectiveMisses <= MEDAL_RULES.missesSilverMax
      ? 'silver'
      : 'none';

  const items = [
    {
      id: 'time',
      label: 'Clear Speed',
      valueText: `${Math.ceil(timeMs / 1000)}s`,
      ruleText: 'Gold < 25s, Silver < 45s',
      tier: timeTier,
      reward: MEDAL_REWARDS[timeTier]
    },
    {
      id: 'catch',
      label: 'Coin Catch',
      valueText: `${Math.floor(catchRate * 100)}%`,
      ruleText: 'Gold 98%+, Silver 90%+',
      tier: catchTier,
      reward: MEDAL_REWARDS[catchTier]
    },
    {
      id: 'misses',
      label: 'Shot Accuracy',
      valueText: effectiveMisses === 0 ? 'Perfect' : `${effectiveMisses} miss`,
      ruleText: 'Gold 0 misses, Silver < 6',
      tier: missTier,
      reward: MEDAL_REWARDS[missTier]
    }
  ];

  let picks = BASE_UPGRADE_PICKS;
  let choices = BASE_UPGRADE_CHOICES + (run.perks.extrachoice || 0);
  let goldCount = 0;
  let silverCount = 0;

  for (const m of items) {
    picks += m.reward.picks;
    choices += m.reward.choices;
    if (m.tier === 'gold') goldCount++;
    if (m.tier === 'silver') silverCount++;
  }

  picks = Math.max(BASE_UPGRADE_PICKS, Math.min(MAX_UPGRADE_PICKS, picks));
  return {
    items,
    picks,
    choices,
    goldCount,
    silverCount,
    catchRate,
    effectiveMisses
  };
}
