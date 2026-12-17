/* Coin physics, color tricks, and special rule upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_UPGRADES = [
    {
      id: 'spacecoins',
      name: 'Coins, in Space',
      category: 'alchemy',
      risk: 'risky',
      icon: 'orbit',
      max: 2,
      summary: 'Coins have no gravity and keep bouncing off bricks and walls.',
      detail: 'Coins drift through the arena without falling until magnet or bounces bring them down.'
    },
    {
      id: 'ghostcoins',
      name: 'Ghost coins',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'eye',
      max: 3,
      summary: 'Coins pass slowly through bricks instead of bouncing off them.',
      detail: 'Prevents coins from getting stuck on top of solid rows. Higher stacks move faster.'
    },
    {
      id: 'stickycoins',
      name: 'Sticky coins',
      category: 'alchemy',
      risk: 'risky',
      icon: 'lock',
      max: 2,
      summary: 'Coins stick to bricks of the same color.',
      detail: 'Level 1 sticks to matching bricks; level 2 sticks to any brick until that brick breaks.'
    },
    {
      id: 'ballcoins',
      name: 'Balls attract coins',
      category: 'alchemy',
      risk: 'risky',
      icon: 'coin',
      max: 3,
      summary: 'Coins follow the nearest ball.',
      detail: 'Pulls loose coins into trails around moving balls.'
    },
    {
      id: 'brickcoins',
      name: 'Bricks attract coins',
      category: 'alchemy',
      risk: 'risky',
      icon: 'layers',
      max: 3,
      summary: 'Coins are pulled toward intact bricks.',
      detail: 'Helps keep coins up in the grid while you build combo with Asceticism.'
    },
    {
      id: 'goldengoose',
      name: 'Golden goose',
      category: 'alchemy',
      risk: 'risky',
      icon: 'sparkles',
      max: 2,
      summary: 'Coins teleport to the nearest ball after hitting a brick.',
      detail: 'At level 2, coins also teleport after bouncing off a wall.'
    },
    {
      id: 'trickledown',
      name: 'Trickle down',
      category: 'alchemy',
      risk: 'risky',
      icon: 'arrowdown',
      max: 1,
      summary: 'Coins spawn at the top of the screen.',
      detail: 'Coins land on top of the upper bricks and cascade down as you open holes.'
    },
    {
      id: 'helium',
      name: 'Helium',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Reduced or reversed gravity left and right of the paddle.',
      detail: 'Coins outside your paddle width slow down or float up until you move underneath.'
    },
    {
      id: 'metamorphosis',
      name: 'Metamorphosis',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Each coin stains 1 brick per stack with its color.',
      detail: 'Coins take their brick color and repaint the first intact brick they bounce off.'
    },
    {
      id: 'fumes',
      name: 'Fumes',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'wind',
      max: 2,
      summary: 'Breaking a brick paints all bricks above it with its color.',
      detail: 'At level 2, paints bricks in the same row as well.'
    },
    {
      id: 'softbrush',
      name: 'Soft brush',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'editor',
      max: 2,
      summary: 'Hitting a different-colored brick paints it instead of breaking it.',
      detail: 'Happens once per stack after each paddle bounce. Useful with Picky eater.'
    },
    {
      id: 'rainbow',
      name: 'Rainbow',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'star',
      max: 3,
      summary: 'Spawns rainbow coins worth +25% bonus value.',
      detail: 'Higher stacks spawn more rainbow coins and shift colors over time.'
    },
    {
      id: 'discoball',
      name: 'Disco ball',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'sparkles',
      max: 1,
      summary: 'Every wall bounce changes the ball color.',
      detail: 'Cycles ball color through the palette so you can match targets for Color pierce.'
    },
    {
      id: 'respawn',
      name: 'Respawn',
      category: 'alchemy',
      risk: 'risky',
      icon: 'restart',
      max: 3,
      summary: '15% per stack of broken bricks respawn after 4 seconds.',
      detail: 'Gives extra bricks to break when your combo is already high.'
    },
    {
      id: 'midas',
      name: 'Coin split',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Caught coins have an 18% chance per stack to give bonus coins.',
      detail: 'Triggers extra coin value directly when caught by the paddle.'
    },
    {
      id: 'chill',
      name: 'Chill',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'clock',
      max: 1,
      summary: 'Unlimited levels, slower ball speed, no more upgrade menus.',
      detail: 'Locks in your build and lets you play endlessly.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_UPGRADES });
})();
