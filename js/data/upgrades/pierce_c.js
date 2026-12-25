/* More pierce, blast, and beam upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PIERCE_XTRA_UPGRADES = [
    {
      id: 'bottomdrill',
      name: 'Bottom drill',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowup',
      max: 3,
      summary: 'Hitting the bottom side of a brick deals +1 damage and passes through.',
      detail: 'Hitting the bottom side of a brick deals +1 damage per level and goes straight through without bouncing. No limit.'
    },
    {
      id: 'crossblast',
      name: 'Cross blast',
      category: 'power',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: 'Every 7th break hits up, down, left, and right bricks.',
      detail: 'Every 7th direct break (6 at Lv 2, 5 at Lv 3) deals 1 damage to the 4 bricks beside it.'
    },
    {
      id: 'echoshot',
      name: 'Echo shot',
      category: 'power',
      risk: 'benefit',
      icon: 'copy',
      max: 3,
      summary: 'Every 4th wall hit fires an upward laser.',
      detail: 'Every 4 wall bounces (3 at Lv 2, 2 at Lv 3) shoots 1 bolt straight up from your paddle.'
    },
    {
      id: 'rowsweep',
      name: 'Row sweep',
      category: 'coins',
      risk: 'benefit',
      icon: 'layers',
      max: 3,
      summary: 'Finishing the last brick in a row drops +4 coins.',
      detail: 'Direct breaks that clear the final normal brick in a row spawn +4 coins per level.'
    },
    {
      id: 'brittlehits',
      name: 'Brittle hits',
      category: 'bricks',
      risk: 'benefit',
      icon: 'sparkles',
      max: 2,
      summary: 'Chipping a tough brick lowers neighbors by 1 HP.',
      detail: 'Once per paddle hit, hitting a multi-HP brick without breaking it takes 1 HP off touching multi-HP bricks (down to 1 HP).'
    },
    {
      id: 'clusterbomb',
      name: 'Cluster bomb',
      category: 'power',
      risk: 'risk',
      icon: 'bomb',
      max: 3,
      summary: 'Bombs may turn 1 nearby brick into a bomb.',
      detail: 'Each explosion has a 25% chance per level (max 65%) to turn a nearby normal brick into a live bomb.'
    }
  ];

  Object.assign(BZ, { PIERCE_XTRA_UPGRADES });
})();
