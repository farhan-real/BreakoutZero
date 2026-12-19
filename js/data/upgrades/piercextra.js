/* Extra pierce, blast, beam, and brick-breaking upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PIERCE_XTRA_UPGRADES = [
    {
      id: 'piercebottom',
      name: 'Bottom drill',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowup',
      max: 3,
      summary: 'Upward hits on a brick bottom face deal +1 damage and pierce.',
      detail: 'Turns classic paddle rebounds into drilling strikes that carry upward through bricks hit from underneath.'
    },
    {
      id: 'crosscut',
      name: 'Cross blast',
      category: 'pierce',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: 'Every 7th direct break damages all 4 orthogonal neighbors.',
      detail: 'Fires a crisp plus-shaped pulse (faster cadence at higher stacks) chipping or breaking up, down, left, and right bricks.'
    },
    {
      id: 'echoball',
      name: 'Echo shot',
      category: 'pierce',
      risk: 'benefit',
      icon: 'copy',
      max: 3,
      summary: 'Wall bounces periodically fire a bonus upward laser bolt.',
      detail: 'Every 4th wall bounce (faster at higher stacks) discharges a sleek vertical bolt straight up from the paddle.'
    },
    {
      id: 'rowbeam',
      name: 'Row sweep',
      category: 'pierce',
      risk: 'benefit',
      icon: 'layers',
      max: 3,
      summary: 'Clearing the final brick of any row spawns +4 bonus coins.',
      detail: 'Celebrates clean horizontal sweeps by bursting a shower of bonus coins across the emptied row.'
    },
    {
      id: 'frostbite',
      name: 'Brittle hits',
      category: 'pierce',
      risk: 'benefit',
      icon: 'sparkles',
      max: 2,
      summary: 'Chipping a tough brick weakens adjacent bricks by 1 HP.',
      detail: 'When a ball damages a multi-HP brick without breaking it, nearby bricks crack once per volley.'
    },
    {
      id: 'novabomb',
      name: 'Cluster bomb',
      category: 'pierce',
      risk: 'risk',
      icon: 'bomb',
      max: 3,
      summary: 'Explosions may turn 1 nearby brick into a live bomb.',
      detail: 'Gives every detonation a chance (25% per stack) to arm a neighboring color brick for chain-explosion chaos.'
    }
  ];

  Object.assign(BZ, { PIERCE_XTRA_UPGRADES });
})();
