/* Combo boosters and risk multipliers aligned with Breakout 71 */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const BOOSTER_UPGRADES = [
    {
      id: 'foundations',
      name: 'Strong foundations',
      category: 'boost',
      risk: 'benefit',
      icon: 'layers',
      max: 5,
      summary: 'Raises minimum and reset combo floor (+3 at Lv 1, +4 at Lv 2...).',
      detail: 'Raises both your starting combo and combo reset floor progressively: x4 at Lv 1, x8 at Lv 2, x13 at Lv 3, x19 at Lv 4, x26 at Lv 5.'
    },
    {
      id: 'softreset',
      name: 'Soft reset',
      category: 'boost',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Keep 25% / 50% / 62.5% of your combo whenever it resets.',
      detail: 'Softens combo resets so you retain 25% of your combo above the floor at Lv 1, 50% at Lv 2, and 62.5% at Lv 3.'
    },
    {
      id: 'shunt',
      name: 'Shunt',
      category: 'boost',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Carry 25% / 50% / 62.5% of your combo into the next level.',
      detail: 'Carries part of your ending combo directly into the next stage (25% at Lv 1, 50% at Lv 2, 62.5% at Lv 3). Stacks with Hot Start.'
    },
    {
      id: 'doubleornothing',
      name: 'Double or nothing',
      category: 'boost',
      risk: 'extreme',
      icon: 'crown',
      max: 1,
      summary: 'Combo climbs 2x faster, but any combo reset ends the run.',
      detail: 'Doubles all positive combo gains. Triggering a combo reset while above your minimum floor consumes an Extra Life or ends the run immediately.'
    },
    {
      id: 'smallpaddle',
      name: 'Smaller paddle',
      category: 'boost',
      risk: 'risky',
      icon: 'minus',
      max: 3,
      summary: 'Shrinks paddle by 1/12 width, +50% faster combo rise per level.',
      detail: 'Reduces paddle width by 1/12 of the playfield per level in exchange for +50% additive combo growth speed per level.'
    },
    {
      id: 'sturdybricks',
      name: 'Sturdy bricks',
      category: 'boost',
      risk: 'risky',
      icon: 'lock',
      max: 3,
      summary: '+1 HP to all bricks, +50% faster combo rise per level.',
      detail: 'Adds +1 hit point to every normal brick per level (showing cracks as damaged) in exchange for +50% additive combo growth per level.'
    },
    {
      id: 'minefield',
      name: 'Minefield',
      category: 'boost',
      risk: 'risky',
      icon: 'bomb',
      max: 3,
      summary: '+10% combo growth per level for every intact bomb on screen.',
      detail: 'Each intact bomb brick on the playfield adds +10% per level to your combo growth multiplier. Avoid detonating bombs to keep the bonus.'
    },
    {
      id: 'vibrant',
      name: 'Vibrant neighborhood',
      category: 'boost',
      risk: 'risky',
      icon: 'palette',
      max: 3,
      summary: '+1 combo per different-colored neighbor; resets in same-color clusters.',
      detail: 'Breaking a brick adds +1 combo per level for each different-colored neighbor (3x3). Resets combo if all neighbors match its color while multiple colors remain.'
    },
    {
      id: 'varieddiet',
      name: 'Varied diet',
      category: 'boost',
      risk: 'risky',
      icon: 'sparkles',
      max: 3,
      summary: '+1 combo on a different color than the ball, -2 on the same color.',
      detail: 'Breaking a brick of a different color than your ball adds +1 combo per level; breaking the same color subtracts 2 per level (while >1 color remains).'
    },
    {
      id: 'trampoline',
      name: 'Trampoline',
      category: 'boost',
      risk: 'risky',
      icon: 'arrowup',
      max: 3,
      summary: '+1 combo per paddle bounce, -1 per wall bounce.',
      detail: 'Adds +1 combo per level on every paddle bounce and subtracts 1 per level on every wall bounce.'
    },
    {
      id: 'fountaintoss',
      name: 'Fountain toss',
      category: 'boost',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Missed coins have a chance to add +1 combo (up to x30/level).',
      detail: 'Whenever a coin drops off the bottom while your combo is below 30 per level, it has a (level / combo) chance to add +1 combo.'
    },
    {
      id: 'sacrifice',
      name: 'Sacrifice',
      category: 'boost',
      risk: 'risky',
      icon: 'heart',
      max: 3,
      summary: 'Losing a ball or extra life adds +25 combo per level.',
      detail: 'Whenever an Extra Life saves your ball or a spare Multiball drops off-screen, gain +25 combo per level immediately.'
    },
    {
      id: 'transparency',
      name: 'Transparency',
      category: 'boost',
      risk: 'risky',
      icon: 'eye',
      max: 3,
      summary: 'Ball fades near the top of the screen; +50% combo rise per level.',
      detail: 'Makes the ball fade out near the upper arena (starting lower at higher stacks) in exchange for +50% additive combo growth per level.'
    },
    {
      id: 'happyfamily',
      name: 'Happy family',
      category: 'boost',
      risk: 'challenge',
      icon: 'multiball',
      max: 3,
      summary: '+1 combo per extra ball on paddle bounce. Resets if a ball drops.',
      detail: 'Requires Multiball. Each paddle bounce adds +1 combo per extra ball in play per level, but losing any ball resets your combo.'
    },
    {
      id: 'hardhat',
      name: 'Hard hat',
      category: 'boost',
      risk: 'risky',
      icon: 'shield',
      max: 2,
      summary: 'Bricks take half damage from above (50% at Lv 1, 25% at Lv 2).',
      detail: 'Halves ball damage on the top face of normal bricks (50% at Lv 1, 25% at Lv 2). Keeps balls bouncing above the grid longer for Hit Streak, Top Down, or color chains.'
    }
  ];

  Object.assign(BZ, { BOOSTER_UPGRADES });
})();
