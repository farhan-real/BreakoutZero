/* Combo rules that grow coins per brick with a reset condition */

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
      summary: '+1 combo per brick. Resets if any coin drops.',
      detail: 'Adds +1 combo per stack on each break. Resets if a coin drops off the bottom while bricks remain.'
    },
    {
      id: 'hitstreak',
      name: 'No touch',
      category: 'combo',
      risk: 'challenge',
      icon: 'flame',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets on paddle hit.',
      detail: 'Adds +1 combo on each break. Resets when a ball hits your paddle.'
    },
    {
      id: 'skylava',
      name: 'Low ceiling',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowup',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets on top wall hit.',
      detail: 'Adds +1 combo per stack on each break. Resets on top wall hit. Lv 2 (via Overclock): removes top wall.'
    },
    {
      id: 'leftlava',
      name: 'No left wall',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowleft',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets on left wall hit.',
      detail: 'Adds +1 combo per stack on each break. Resets on left wall hit. Lv 2 (via Overclock): removes left wall.'
    },
    {
      id: 'rightlava',
      name: 'No right wall',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowright',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets on right wall hit.',
      detail: 'Adds +1 combo per stack on each break. Resets on right wall hit. Lv 2 (via Overclock): removes right wall.'
    },
    {
      id: 'topdown',
      name: 'High ground',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowdown',
      max: 1,
      starter: true,
      summary: 'Break above the bottom row to gain its brick count.',
      detail: 'Adds the bottom row brick count to combo. Breaking a bottom-row brick resets combo (ignored if 1 row left or bottom row is full).'
    },
    {
      id: 'addiction',
      name: 'Rush hour',
      category: 'combo',
      risk: 'challenge',
      icon: 'bolt',
      max: 7,
      starter: true,
      summary: '+1 combo per brick. Resets after 5s with no break.',
      detail: 'Adds +1 combo per stack on each break. Resets after 5s / stack with no break.'
    },
    {
      id: 'asceticism',
      name: 'Coin allergy',
      category: 'combo',
      risk: 'challenge',
      icon: 'ban',
      max: 1,
      starter: true,
      summary: '+3 combo per brick, -1 per coin value caught.',
      detail: 'Adds +3 combo per stack on each break. Catching coins lowers combo by 1 per stack times coin value.'
    },
    {
      id: 'hotstart',
      name: 'Head start',
      category: 'combo',
      risk: 'challenge',
      icon: 'clock',
      max: 3,
      starter: true,
      summary: 'Start each stage at +30 combo. Drops by 1/s.',
      detail: 'Starts every stage with +30 combo per stack. Drops by 1/s per stack.'
    },
    {
      id: 'babysteps',
      name: 'Pace yourself',
      category: 'combo',
      risk: 'challenge',
      icon: 'target',
      max: 3,
      starter: true,
      summary: '+2 combo per brick (max 2 breaks per bounce).',
      detail: 'Adds +2 combo per stack on each break. Resets if a ball breaks over 2 bricks per stack between bounces (bombs count).'
    },
    {
      id: 'pickyeater',
      name: 'Color match',
      category: 'combo',
      risk: 'challenge',
      icon: 'palette',
      max: 1,
      starter: true,
      summary: 'Matching ball color adds (colors - 1) combo.',
      detail: 'Breaking the ball color adds (remaining colors - 1) combo. Wrong color resets combo if matching bricks remain.'
    },
    {
      id: 'aura',
      name: 'Spotlight',
      category: 'combo',
      risk: 'challenge',
      icon: 'paddle',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken above your paddle.',
      detail: 'Adds +1 combo when a brick breaks in your paddle column. Breaking one outside resets combo.'
    },
    {
      id: 'threecushion',
      name: 'Bank shot',
      category: 'combo',
      risk: 'challenge',
      icon: 'reroll',
      max: 3,
      starter: true,
      summary: '+1 combo per wall hit before bricks (max +3/stack).',
      detail: 'Wall hits before a brick add +1 combo each (max +3 per stack). Direct hits with no wall bounce reset combo.'
    },
    {
      id: 'righthanded',
      name: 'Right flank',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: '+1 combo per brick. Resets on left-side hits.',
      detail: 'Adds +1 combo per stack on each break. Hitting a brick on its left side resets combo (bombs ignored).'
    },
    {
      id: 'lefthanded',
      name: 'Left flank',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: '+1 combo per brick. Resets on right-side hits.',
      detail: 'Adds +1 combo per stack on each break. Hitting a brick on its right side resets combo (bombs ignored).'
    },
    {
      id: 'zen',
      name: 'Pacifist',
      category: 'combo',
      risk: 'challenge',
      icon: 'sparkles',
      max: 1,
      starter: true,
      summary: '+1 combo every 3s. Resets if any bomb blows up.',
      detail: 'Adds +1 combo per stack every 3s while bricks remain. Any bomb blast resets combo.'
    },
    {
      id: 'passiveincome',
      name: 'Still hands',
      category: 'combo',
      risk: 'challenge',
      icon: 'lock',
      max: 4,
      starter: true,
      summary: '+1 combo per brick. Moving paddle drops coins.',
      detail: 'Adds +1 combo per stack per break. Moving lets coins pass through your paddle for 50ms (+100ms per extra stack; balls too at Lv 2+).'
    }
  ];

  Object.assign(BZ, { COMBO_UPGRADES });
})();
