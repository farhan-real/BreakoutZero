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
      summary: 'Raises starting and reset combo floor.',
      detail: 'Sets your combo floor to x4, x8, x13, x19, x26, x34, or x43 (by stack).'
    },
    {
      id: 'softreset',
      name: 'Safety net',
      category: 'boost',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Keeps 25% / 50% / 62.5% of combo on reset.',
      detail: 'Saves part of your combo above the floor whenever it resets (25% / 50% / 62.5% by stack).'
    },
    {
      id: 'shunt',
      name: 'Carryover',
      category: 'boost',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Carries 25% / 50% / 62.5% of combo to the next stage.',
      detail: 'Brings part of your ending combo into the next stage (25% / 50% / 62.5% by stack). Stacks with Head start.'
    },
    {
      id: 'doubleornothing',
      name: 'All or nothing',
      category: 'boost',
      risk: 'extreme',
      icon: 'crown',
      max: 1,
      summary: '2x combo gains. Any combo reset ends the run.',
      detail: 'Doubles combo gains. Resetting above the floor uses an Extra life or ends the run right away.'
    },
    {
      id: 'smallpaddle',
      name: 'Smaller paddle',
      category: 'boost',
      risk: 'risky',
      icon: 'minus',
      max: 2,
      summary: 'Shrinks paddle by 1/12, +50% combo gain per stack.',
      detail: 'Cuts paddle width by 1/12 per stack. Combo climbs +50% faster per stack.'
    },
    {
      id: 'sturdybricks',
      name: 'Sturdy bricks',
      category: 'boost',
      risk: 'risky',
      icon: 'lock',
      max: 4,
      summary: '+1 HP to bricks, +50% combo gain per stack.',
      detail: 'Adds +1 HP to normal bricks per stack. Combo climbs +50% faster per stack.'
    },
    {
      id: 'minefield',
      name: 'Live ordnance',
      category: 'boost',
      risk: 'risky',
      icon: 'bomb',
      max: 3,
      summary: '+10% combo gain per stack for each live bomb.',
      detail: 'Every intact bomb on screen adds +10% per stack to combo gains.'
    },
    {
      id: 'vibrant',
      name: 'Contrast',
      category: 'combo',
      risk: 'risky',
      icon: 'palette',
      max: 1,
      summary: '+1 combo per different-color neighbor.',
      detail: 'Adds +1 combo per different-colored neighbor (3x3). Resets if all neighbors match and 2+ colors remain.'
    },
    {
      id: 'varieddiet',
      name: 'Color swap',
      category: 'combo',
      risk: 'risky',
      icon: 'sparkles',
      max: 3,
      summary: '+1 combo on a different color, -2 on the same.',
      detail: 'Different color from the ball: +1 combo per stack. Same color: -2 per stack (while 2+ colors remain).'
    },
    {
      id: 'trampoline',
      name: 'Paddle rhythm',
      category: 'combo',
      risk: 'risky',
      icon: 'arrowup',
      max: 1,
      summary: '+1 combo on paddle hit, -1 on wall hit.',
      detail: 'Adds +1 combo per stack when hitting the paddle. Subtracts 1 per stack when hitting a wall.'
    },
    {
      id: 'fountaintoss',
      name: 'Wishing well',
      category: 'boost',
      risk: 'benefit',
      icon: 'coin',
      max: 7,
      summary: 'Missed coins can add +1 combo (up to x30/stack).',
      detail: 'While combo is under 30 per stack, each missed coin can randomly add +1 combo.'
    },
    {
      id: 'sacrifice',
      name: 'Martyr',
      category: 'boost',
      risk: 'risky',
      icon: 'heart',
      max: 7,
      summary: 'Losing a life or spare ball adds +25 combo.',
      detail: 'Requires Extra life. Adds +25 combo per stack when an Extra life saves you or a spare ball drops.'
    },
    {
      id: 'transparency',
      name: 'Phantom ball',
      category: 'boost',
      risk: 'risky',
      icon: 'eye',
      max: 3,
      summary: 'Ball fades near the top. +50% combo gain per stack.',
      detail: 'Fades the ball near the top (lower at higher stacks). Combo climbs +50% faster per stack.'
    },
    {
      id: 'happyfamily',
      name: 'Full house',
      category: 'combo',
      risk: 'challenge',
      icon: 'multiball',
      max: 1,
      summary: '+1 combo per extra ball on paddle hit. Losing one resets.',
      detail: 'Requires Multi ball. Paddle hits add +1 combo per extra ball per stack. Dropping any ball resets combo.'
    },
    {
      id: 'hardhat',
      name: 'Armored tops',
      category: 'bricks',
      risk: 'risky',
      icon: 'shield',
      max: 1,
      summary: 'Bricks take less damage from above (50% / 25%).',
      detail: 'Top brick hits deal 50% damage at Lv 1 (25% at Lv 2 via Overclock). Keeps balls up top longer.'
    }
  ];

  Object.assign(BZ, { BOOSTER_UPGRADES });
})();
