/* Combo boosters and risk multipliers */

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
      summary: '+3 base coins per brick broken.',
      detail: 'Raises the starting and reset floor of your combo by 3 per stack.'
    },
    {
      id: 'softreset',
      name: 'Soft reset',
      category: 'boost',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Keep 25% per stack of your combo on reset.',
      detail: 'Reduces how much combo you lose whenever a reset triggers.'
    },
    {
      id: 'shunt',
      name: 'Shunt',
      category: 'boost',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Keep 30% per stack of your combo between levels.',
      detail: 'Carries part of your ending combo straight into the next stage.'
    },
    {
      id: 'doubleornothing',
      name: 'Double or nothing',
      category: 'boost',
      risk: 'extreme',
      icon: 'crown',
      max: 1,
      summary: 'Combo climbs twice as fast, but any combo reset ends the run.',
      detail: 'Only triggers when your combo was above the minimum floor.'
    },
    {
      id: 'smallpaddle',
      name: 'Smaller paddle',
      category: 'boost',
      risk: 'risky',
      icon: 'minus',
      max: 3,
      summary: 'Shrinks paddle 18%, +40% faster combo rise.',
      detail: 'Harder catches and rebounds in exchange for much faster combo scaling.'
    },
    {
      id: 'sturdybricks',
      name: 'Sturdy bricks',
      category: 'boost',
      risk: 'risky',
      icon: 'lock',
      max: 3,
      summary: '+1 brick HP, +50% faster combo rise.',
      detail: 'Bricks take extra hits to break and show cracks as they take damage.'
    },
    {
      id: 'minefield',
      name: 'Minefield',
      category: 'boost',
      risk: 'risky',
      icon: 'bomb',
      max: 3,
      summary: '+18% coins per stack for every bomb brick on screen.',
      detail: 'Leave bomb bricks intact as long as you can to multiply coin drops.'
    },
    {
      id: 'vibrant',
      name: 'Vibrant neighborhood',
      category: 'boost',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Gain combo from adjacent bricks of different colors.',
      detail: 'Breaking a brick adds combo for each different-colored neighbor in its 3x3 box.'
    },
    {
      id: 'varieddiet',
      name: 'Varied diet',
      category: 'boost',
      risk: 'risky',
      icon: 'sparkles',
      max: 3,
      summary: '+2 combo on a different color than the ball, -1 on same color.',
      detail: 'Rewards alternating colors without adding a full combo reset.'
    },
    {
      id: 'trampoline',
      name: 'Trampoline',
      category: 'boost',
      risk: 'risky',
      icon: 'arrowup',
      max: 3,
      summary: '+1 combo per paddle bounce, -1 per wall bounce.',
      detail: 'Avoid side and top walls to slowly grow your combo on every volley.'
    },
    {
      id: 'fountaintoss',
      name: 'Fountain toss',
      category: 'boost',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Chance to gain combo whenever you miss coins.',
      detail: 'While your combo is under 30 per stack, dropped coins can raise it by +1.'
    },
    {
      id: 'sacrifice',
      name: 'Sacrifice',
      category: 'boost',
      risk: 'risky',
      icon: 'heart',
      max: 3,
      summary: 'Losing a ball or extra life adds +20 combo per stack.',
      detail: 'Turns spare balls and extra lives into big combo jumps.'
    },
    {
      id: 'transparency',
      name: 'Transparency',
      category: 'boost',
      risk: 'risky',
      icon: 'eye',
      max: 3,
      summary: 'Ball fades at the top of the screen. +40% combo and coins.',
      detail: 'Higher stacks fade the ball earlier in exchange for bigger payouts.'
    },
    {
      id: 'happyfamily',
      name: 'Happy family',
      category: 'boost',
      risk: 'challenge',
      icon: 'multiball',
      max: 3,
      summary: '+1 combo per extra ball on paddle bounce. Resets if a ball drops.',
      detail: 'Keep all your balls alive together to grow combo steadily.'
    },
    {
      id: 'hardhat',
      name: 'Hard hat',
      category: 'boost',
      risk: 'risky',
      icon: 'shield',
      max: 2,
      summary: 'Bricks take half damage from above, +35% faster combo rise.',
      detail: 'Keeps balls bouncing above the formation longer while boosting combo gains.'
    }
  ];

  Object.assign(BZ, { BOOSTER_UPGRADES });
})();
