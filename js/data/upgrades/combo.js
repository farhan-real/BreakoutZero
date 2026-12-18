/* Combo upgrades that grow coins per brick and add a reset rule */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COMBO_UPGRADES = [
    {
      id: 'compound',
      name: 'Zero waste',
      category: 'combo',
      risk: 'challenge',
      icon: 'coin',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken. Resets if any coin drops.',
      detail: 'Adds +1 combo per level on every brick broken. Letting any coin drop past the bottom line while bricks remain resets your combo.'
    },
    {
      id: 'hitstreak',
      name: 'No touch',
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
      name: 'Low ceiling',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowup',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken. Resets on top wall hit.',
      detail: 'Adds +1 combo per level per brick broken, but touching the ceiling resets combo. At Lv 2 (via Overclock), the top wall disappears completely.'
    },
    {
      id: 'leftlava',
      name: 'No left wall',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowleft',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken. Resets on left wall hit.',
      detail: 'Adds +1 combo per level per brick broken, but hitting the left wall resets combo. At Lv 2 (via Overclock), the left wall disappears completely.'
    },
    {
      id: 'rightlava',
      name: 'No right wall',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowright',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken. Resets on right wall hit.',
      detail: 'Adds +1 combo per level per brick broken, but hitting the right wall resets combo. At Lv 2 (via Overclock), the right wall disappears completely.'
    },
    {
      id: 'topdown',
      name: 'High ground',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowdown',
      max: 1,
      starter: true,
      summary: 'Avoid the lowest brick row to gain its brick count as combo.',
      detail: 'Breaking a brick above the lowest row adds that row\'s brick count to combo. Breaking the lowest row resets combo (ignored if only 1 row remains or the bottom row is full width).'
    },
    {
      id: 'addiction',
      name: 'Rush hour',
      category: 'combo',
      risk: 'challenge',
      icon: 'bolt',
      max: 7,
      starter: true,
      summary: '+1 combo per brick. Resets after 5s without breaking a brick.',
      detail: 'Adds +1 combo per level per brick broken. Combo resets after 5s / level without breaking a brick (starts after the first break, stops when all bricks are gone).'
    },
    {
      id: 'asceticism',
      name: 'Coin allergy',
      category: 'combo',
      risk: 'challenge',
      icon: 'ban',
      max: 1,
      starter: true,
      summary: '+3 combo per brick broken, -1 combo per coin value caught.',
      detail: 'Adds +3 combo per level on every brick break, but loses combo when catching coins. Keep coins aloft while building combo.'
    },
    {
      id: 'hotstart',
      name: 'Head start',
      category: 'combo',
      risk: 'challenge',
      icon: 'clock',
      max: 3,
      starter: true,
      summary: 'Start every level with +30 combo, dropping by 1/s per level.',
      detail: 'Starts every level with +30 combo per level, decaying by -1 per second per level. Clear stages quickly to cash in.'
    },
    {
      id: 'babysteps',
      name: 'Pace yourself',
      category: 'combo',
      risk: 'challenge',
      icon: 'target',
      max: 3,
      starter: true,
      summary: '+2 combo per brick if breaking at most 2 bricks per bounce.',
      detail: 'Adds +2 combo per level per brick broken. Resets combo if a ball breaks more than 2 bricks per level between paddle or wall bounces (explosions count).'
    },
    {
      id: 'pickyeater',
      name: 'Color match',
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
      name: 'Spotlight',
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
      name: 'Bank shot',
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
      name: 'Right flank',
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
      name: 'Left flank',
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
      name: 'Pacifist',
      category: 'combo',
      risk: 'challenge',
      icon: 'sparkles',
      max: 1,
      starter: true,
      summary: '+1 combo every 3 seconds. Resets if any bomb explodes.',
      detail: 'Passively adds +1 combo per level every 3 seconds while bricks remain. Triggering any bomb explosion resets combo (bombs do not need to be broken to clear).'
    },
    {
      id: 'passiveincome',
      name: 'Still hands',
      category: 'combo',
      risk: 'challenge',
      icon: 'lock',
      max: 4,
      starter: true,
      summary: '+1 combo per brick, but a moving paddle cannot catch coins.',
      detail: 'Adds +1 combo per level per brick broken, but moving makes your paddle immaterial to coins for 50ms (+100ms/level). At Lv 2+, balls pass through too.'
    }
  ];

  Object.assign(BZ, { COMBO_UPGRADES });
})();
