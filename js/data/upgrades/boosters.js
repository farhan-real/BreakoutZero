/* Combo boosters and risk multipliers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const BOOSTER_UPGRADES = [
    {
      id: 'foundations',
      name: 'Base floor',
      category: 'boost',
      risk: 'benefit',
      icon: 'layers',
      max: 7,
      summary: 'Raises minimum and reset combo floor (+3 at Lv 1, +4 at Lv 2...).',
      detail: 'Raises both your starting combo and combo reset floor progressively: x4 at Lv 1, x8 at Lv 2, x13 at Lv 3, x19 at Lv 4, x26 at Lv 5, x34 at Lv 6, x43 at Lv 7.'
    },
    {
      id: 'softreset',
      name: 'Safety net',
      category: 'boost',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Keep 25% / 50% / 62.5% of your combo whenever it resets.',
      detail: 'Softens combo resets so you retain 25% of your combo above the floor at Lv 1, 50% at Lv 2, and 62.5% at Lv 3.'
    },
    {
      id: 'shunt',
      name: 'Carryover',
      category: 'boost',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Carry 25% / 50% / 62.5% of your combo into the next level.',
      detail: 'Carries part of your ending combo directly into the next stage (25% at Lv 1, 50% at Lv 2, 62.5% at Lv 3). Stacks with Head start.'
    },
    {
      id: 'doubleornothing',
      name: 'All or nothing',
      category: 'boost',
      risk: 'extreme',
      icon: 'crown',
      max: 1,
      summary: 'Combo climbs 2x faster, but any combo reset ends the run.',
      detail: 'Doubles all positive combo gains. Triggering a combo reset while above your minimum floor consumes an Extra life or ends the run immediately.'
    },
    {
      id: 'smallpaddle',
      name: 'Smaller paddle',
      category: 'boost',
      risk: 'risky',
      icon: 'minus',
      max: 2,
      summary: 'Shrinks paddle by 1/12 width, +50% faster combo rise per level.',
      detail: 'Reduces paddle width by 1/12 of the playfield per level in exchange for +50% additive combo growth speed per level.'
    },
    {
      id: 'sturdybricks',
      name: 'Sturdy bricks',
      category: 'boost',
      risk: 'risky',
      icon: 'lock',
      max: 4,
      summary: '+1 HP to all bricks, +50% faster combo rise per level.',
      detail: 'Adds +1 hit point to every normal brick per level (showing cracks as damaged) in exchange for +50% additive combo growth per level.'
    },
    {
      id: 'minefield',
      name: 'Live ordnance',
      category: 'boost',
      risk: 'risky',
      icon: 'bomb',
      max: 3,
      summary: '+10% combo growth per level for every intact bomb on screen.',
      detail: 'Each intact bomb brick on the playfield adds +10% per level to your combo growth multiplier. Leave bombs unbroken to keep the bonus.'
    },
    {
      id: 'vibrant',
      name: 'Contrast',
      category: 'boost',
      risk: 'risky',
      icon: 'palette',
      max: 1,
      summary: '+1 combo per different-colored neighbor; resets in same-color clusters.',
      detail: 'Breaking a brick adds +1 combo for each different-colored neighbor (3x3). Resets combo if all neighbors match its color while multiple colors remain.'
    },
    {
      id: 'varieddiet',
      name: 'Color swap',
      category: 'boost',
      risk: 'risky',
      icon: 'sparkles',
      max: 3,
      summary: '+1 combo on a different color than the ball, -2 on the same color.',
      detail: 'Breaking a brick of a different color than your ball adds +1 combo per level; breaking the same color subtracts 2 per level (while >1 color remains).'
    },
    {
      id: 'trampoline',
      name: 'Paddle rhythm',
      category: 'boost',
      risk: 'risky',
      icon: 'arrowup',
      max: 1,
      summary: '+1 combo per paddle bounce, -1 per wall bounce.',
      detail: 'Adds +1 combo per level on every paddle bounce and subtracts 1 per level on every wall bounce.'
    },
    {
      id: 'fountaintoss',
      name: 'Wishing well',
      category: 'boost',
      risk: 'benefit',
      icon: 'coin',
      max: 7,
      summary: 'Missed coins have a chance to add +1 combo (up to x30/level).',
      detail: 'Whenever coins sink off the bottom while your combo is below 30 per level, each missed coin value has a (level / combo) chance to add +1 combo.'
    },
    {
      id: 'sacrifice',
      name: 'Martyr',
      category: 'boost',
      risk: 'risky',
      icon: 'heart',
      max: 7,
      summary: 'Losing an extra life or spare ball adds +25 combo per level.',
      detail: 'Requires Extra life. Whenever an Extra life saves you or a spare Multi ball drops off-screen, gain +25 combo per level immediately.'
    },
    {
      id: 'transparency',
      name: 'Phantom ball',
      category: 'boost',
      risk: 'risky',
      icon: 'eye',
      max: 3,
      summary: 'Ball fades near the top of the screen; +50% combo rise per level.',
      detail: 'Makes the ball fade out near the upper arena (starting lower at higher stacks) in exchange for +50% additive combo growth per level.'
    },
    {
      id: 'happyfamily',
      name: 'Full house',
      category: 'boost',
      risk: 'challenge',
      icon: 'multiball',
      max: 1,
      summary: '+1 combo per extra ball on paddle bounce. Resets if a ball drops.',
      detail: 'Requires Multi ball. Each paddle bounce adds +1 combo per extra ball in play per level, but losing any ball resets your combo.'
    },
    {
      id: 'hardhat',
      name: 'Armored tops',
      category: 'boost',
      risk: 'risky',
      icon: 'shield',
      max: 1,
      summary: 'Bricks take half damage from above (50% at Lv 1, 25% at Lv 2).',
      detail: 'Halves ball damage on the top face of normal bricks (50% at Lv 1, 25% at Lv 2 via Overclock). Keeps balls bouncing above the grid longer for No touch or High ground.'
    }
  ];

  Object.assign(BZ, { BOOSTER_UPGRADES });
})();
