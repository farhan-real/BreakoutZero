/* Combo upgrades that grow coins per brick and add a reset rule */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COMBO_UPGRADES = [
    {
      id: 'compound',
      name: 'Compound interest',
      category: 'combo',
      risk: 'challenge',
      icon: 'coin',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken. Resets if any coin drops.',
      detail: 'Adds +1 combo per level on every brick broken. Missing any coin off the bottom while bricks remain resets your combo.'
    },
    {
      id: 'hitstreak',
      name: 'Hit streak',
      category: 'combo',
      risk: 'challenge',
      icon: 'flame',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken. Resets on paddle bounce.',
      detail: 'Adds +1 combo on every brick broken, but resets whenever the ball touches your paddle. Send balls above the grid for long chains.'
    },
    {
      id: 'skylava',
      name: 'Sky is the limit',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowup',
      max: 2,
      starter: true,
      summary: '+1 combo per brick broken. Resets on top wall hit.',
      detail: 'Adds +1 combo per level per brick broken, but touching the ceiling resets combo. At Lv 2, the top wall disappears completely.'
    },
    {
      id: 'leftlava',
      name: 'Avoid left side',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowleft',
      max: 2,
      starter: true,
      summary: '+1 combo per brick broken. Resets on left wall hit.',
      detail: 'Adds +1 combo per level per brick broken, but hitting the left wall resets combo. At Lv 2, the left wall disappears completely.'
    },
    {
      id: 'rightlava',
      name: 'Avoid right side',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowright',
      max: 2,
      starter: true,
      summary: '+1 combo per brick broken. Resets on right wall hit.',
      detail: 'Adds +1 combo per level per brick broken, but hitting the right wall resets combo. At Lv 2, the right wall disappears completely.'
    },
    {
      id: 'topdown',
      name: 'Top down',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowdown',
      max: 3,
      starter: true,
      summary: 'Avoid the lowest brick row to gain its brick count as combo.',
      detail: 'Breaking a brick above the lowest row adds that row\'s brick count to combo. Breaking the lowest row resets combo (ignored if only 1 row remains or the bottom row is full width).'
    },
    {
      id: 'addiction',
      name: 'Addiction',
      category: 'combo',
      risk: 'challenge',
      icon: 'bolt',
      max: 3,
      starter: true,
      summary: '+1 combo per brick. Resets after 5s without breaking a brick.',
      detail: 'Adds +1 combo per level per brick broken. Combo resets after 5s / level without breaking a brick (starts after the first break, stops when all bricks are gone).'
    },
    {
      id: 'asceticism',
      name: 'Asceticism',
      category: 'combo',
      risk: 'challenge',
      icon: 'ban',
      max: 3,
      starter: true,
      summary: '+3 combo per brick broken, -1 combo per coin value caught.',
      detail: 'Adds +3 combo per level on every brick break, but loses combo when catching coins. Keep coins aloft while building combo.'
    },
    {
      id: 'hotstart',
      name: 'Hot start',
      category: 'combo',
      risk: 'challenge',
      icon: 'clock',
      max: 4,
      starter: true,
      summary: 'Start every level with +30 combo, dropping by 1/s per level.',
      detail: 'Starts every level with +30 combo per level, decaying by -1 per second per level. Clear stages quickly to cash in.'
    },
    {
      id: 'babysteps',
      name: 'Baby steps',
      category: 'combo',
      risk: 'challenge',
      icon: 'target',
      max: 3,
      starter: true,
      summary: '+2 combo per brick if breaking at most 2 bricks per bounce.',
      detail: 'Adds +2 combo per level per brick broken. Resets combo if a ball breaks more than 2 bricks per level between paddle or wall bounces.'
    },
    {
      id: 'pickyeater',
      name: 'Picky eater',
      category: 'combo',
      risk: 'challenge',
      icon: 'palette',
      max: 1,
      starter: true,
      summary: 'Break bricks matching the ball color for +(colors - 1) combo.',
      detail: 'Breaking a brick matching the ball color adds (remaining colors - 1) to combo. Hitting another color resets combo only if matching bricks still remain.'
    },
    {
      id: 'aura',
      name: 'Aura',
      category: 'combo',
      risk: 'challenge',
      icon: 'paddle',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken directly above your paddle.',
      detail: 'Adds +1 combo whenever a brick breaks inside your paddle\'s vertical column. Breaking a brick outside your paddle column resets combo.'
    },
    {
      id: 'threecushion',
      name: 'Three cushion',
      category: 'combo',
      risk: 'challenge',
      icon: 'reroll',
      max: 3,
      starter: true,
      summary: '+1 combo per wall bounce before hitting bricks (max +3/level).',
      detail: 'Bank shots off walls add +1 combo per wall bounce since the last paddle hit (capped at +3 per level). Direct shots with zero wall bounces reset combo.'
    },
    {
      id: 'righthanded',
      name: 'Right handed',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: '+1 combo per brick. Resets if you hit a brick\'s left side.',
      detail: 'Adds +1 combo per level per brick broken. Hitting any brick from its left face resets combo (explosions do not trigger resets).'
    },
    {
      id: 'lefthanded',
      name: 'Left handed',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: '+1 combo per brick. Resets if you hit a brick\'s right side.',
      detail: 'Adds +1 combo per level per brick broken. Hitting any brick from its right face resets combo (explosions do not trigger resets).'
    },
    {
      id: 'zen',
      name: 'Zen',
      category: 'combo',
      risk: 'challenge',
      icon: 'sparkles',
      max: 3,
      starter: true,
      summary: '+1 combo every 3 seconds. Resets if any bomb explodes.',
      detail: 'Passively adds +1 combo per level every 3 seconds while bricks remain. Triggering any bomb explosion resets combo.'
    },
    {
      id: 'passiveincome',
      name: 'Passive income',
      category: 'combo',
      risk: 'challenge',
      icon: 'lock',
      max: 3,
      starter: true,
      summary: '+1 combo per brick, but a moving paddle cannot catch coins.',
      detail: 'Adds +1 combo per level per brick broken, but moving makes your paddle immaterial to coins for 50ms/150ms/250ms. At Lv 2+, balls pass through too.'
    }
  ];

  Object.assign(BZ, { COMBO_UPGRADES });
})();
