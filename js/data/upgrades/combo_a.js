/* Combo rules that grow coins per brick with a reset condition */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COMBO_UPGRADES = [
    {
      id: 'zerowaste',
      name: 'Zero waste',
      category: 'combo',
      risk: 'challenge',
      icon: 'coin',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets if any coin drops.',
      detail: 'Adds +1 combo per level on each break. Resets if a coin drops off the bottom while bricks remain.'
    },
    {
      id: 'notouch',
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
      id: 'lowceiling',
      name: 'Low ceiling',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowup',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets on top wall hit.',
      detail: 'Adds +1 combo per level on each break. Resets on top wall hit. Lv 2 (via Overclock): removes top wall.'
    },
    {
      id: 'noleftwall',
      name: 'No left wall',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowleft',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets on left wall hit.',
      detail: 'Adds +1 combo per level on each break. Resets on left wall hit. Lv 2 (via Overclock): removes left wall.'
    },
    {
      id: 'norightwall',
      name: 'No right wall',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowright',
      max: 1,
      starter: true,
      summary: '+1 combo per brick. Resets on right wall hit.',
      detail: 'Adds +1 combo per level on each break. Resets on right wall hit. Lv 2 (via Overclock): removes right wall.'
    },
    {
      id: 'highground',
      name: 'High ground',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowdown',
      max: 1,
      starter: true,
      summary: 'Break above the lowest remaining brick row to gain its brick count.',
      detail: 'Adds the count of bricks in the lowest remaining row to combo. Breaking a brick in that lowest row resets combo (ignored if 1 row is left or that row is full width).'
    },
    {
      id: 'rushhour',
      name: 'Rush hour',
      category: 'combo',
      risk: 'challenge',
      icon: 'bolt',
      max: 7,
      starter: true,
      summary: '+1 combo per brick. Resets after 5s with no break.',
      detail: 'Adds +1 combo per level on each break. Resets after 5s / level with no break.'
    },
    {
      id: 'coinallergy',
      name: 'Coin allergy',
      category: 'combo',
      risk: 'challenge',
      icon: 'ban',
      max: 1,
      starter: true,
      summary: '+3 combo per brick, -1 per coin value caught.',
      detail: 'Adds +3 combo per level on each break. Catching coins lowers combo by 1 per level times coin value.'
    },
    {
      id: 'headstart',
      name: 'Head start',
      category: 'combo',
      risk: 'challenge',
      icon: 'clock',
      max: 3,
      starter: true,
      summary: 'Start each stage at +30 combo. Drops by 1/s.',
      detail: 'Starts every stage with +30 combo per level. Drops by 1/s per level.'
    },
    {
      id: 'paceyourself',
      name: 'Pace yourself',
      category: 'combo',
      risk: 'challenge',
      icon: 'target',
      max: 3,
      starter: true,
      summary: '+2 combo per brick (max 2 breaks per bounce).',
      detail: 'Adds +2 combo per level on each break. Resets if a ball breaks over 2 bricks per level between bounces (bombs count).'
    },
    {
      id: 'colormatch',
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
      id: 'spotlight',
      name: 'Spotlight',
      category: 'combo',
      risk: 'challenge',
      icon: 'paddle',
      max: 1,
      starter: true,
      summary: '+1 combo per brick broken directly above your paddle.',
      detail: 'Adds +1 combo when a brick breaks directly above your paddle width. Breaking a brick outside that width resets combo.'
    },
    {
      id: 'bankshot',
      name: 'Bank shot',
      category: 'combo',
      risk: 'challenge',
      icon: 'reroll',
      max: 3,
      starter: true,
      summary: '+1 combo per wall hit before bricks (max +3/level).',
      detail: 'Wall hits before a brick add +1 combo each (max +3 per level). Direct hits with no wall bounce reset combo.'
    },
    {
      id: 'rightflank',
      name: 'Right flank',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: 'Breaks add +1 combo. Hitting the left side of a brick resets combo.',
      detail: 'Adds +1 combo per level on each break. Hitting the left side of a brick resets combo (bombs ignored).'
    },
    {
      id: 'leftflank',
      name: 'Left flank',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: 'Breaks add +1 combo. Hitting the right side of a brick resets combo.',
      detail: 'Adds +1 combo per level on each break. Hitting the right side of a brick resets combo (bombs ignored).'
    },
    {
      id: 'pacifist',
      name: 'Pacifist',
      category: 'combo',
      risk: 'challenge',
      icon: 'sparkles',
      max: 1,
      starter: true,
      summary: '+1 combo every 3s. Resets if any bomb blows up.',
      detail: 'Adds +1 combo per level every 3s while bricks remain. Any bomb blast resets combo.'
    },
    {
      id: 'stillhands',
      name: 'Still hands',
      category: 'combo',
      risk: 'challenge',
      icon: 'lock',
      max: 4,
      starter: true,
      summary: '+1 combo per brick. Moving paddle drops coins.',
      detail: 'Adds +1 combo per level on each break. Moving lets coins pass through your paddle for 50ms (+100ms per extra level; balls too at Lv 2+).'
    }
  ];

  Object.assign(BZ, { COMBO_UPGRADES });
})();
