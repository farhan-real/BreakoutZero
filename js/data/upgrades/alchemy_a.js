/* Coin physics, color tricks, and special rules */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_UPGRADES = [
    {
      id: 'zerogravity',
      name: 'Zero gravity',
      category: 'coins',
      risk: 'risky',
      icon: 'orbit',
      max: 1,
      summary: 'Coins float with no gravity and keep bouncing.',
      detail: 'Removes coin gravity so coins keep bouncing until caught or pulled in.'
    },
    {
      id: 'ghostcoins',
      name: 'Ghost coins',
      category: 'coins',
      risk: 'benefit',
      icon: 'eye',
      max: 3,
      summary: 'Coins pass slowly through bricks.',
      detail: 'Coins drift through intact bricks without bouncing. Higher stacks move faster.'
    },
    {
      id: 'stickycoins',
      name: 'Sticky coins',
      category: 'coins',
      risk: 'risky',
      icon: 'lock',
      max: 1,
      summary: 'Coins stick to matching-color bricks until broken.',
      detail: 'Coins take their brick color and stick to same-color bricks. Lv 2 (via Overclock): sticks to any color.'
    },
    {
      id: 'ballsattractcoins',
      name: 'Balls attract coins',
      category: 'coins',
      risk: 'risky',
      icon: 'coin',
      max: 3,
      summary: 'Coins pull toward the nearest ball.',
      detail: 'Falling coins curve toward the closest ball in play.'
    },
    {
      id: 'bricksattractcoins',
      name: 'Bricks attract coins',
      category: 'coins',
      risk: 'risky',
      icon: 'layers',
      max: 3,
      summary: 'Bricks pull nearby coins toward them.',
      detail: 'Intact bricks hold coins up longer. Useful with Coin allergy.'
    },
    {
      id: 'coinwarp',
      name: 'Coin warp',
      category: 'coins',
      risk: 'risky',
      icon: 'sparkles',
      max: 1,
      summary: 'Coins bouncing off a brick warp to the nearest ball.',
      detail: 'When a coin bounces off a brick, it warps to the nearest ball. Lv 2 (via Overclock): warps when bouncing off walls too.'
    },
    {
      id: 'coinrain',
      name: 'Coin rain',
      category: 'coins',
      risk: 'risky',
      icon: 'arrowdown',
      max: 1,
      summary: 'All coins drop from the top edge.',
      detail: 'Spawns every coin at the ceiling so they pile up on upper rows.'
    },
    {
      id: 'helium',
      name: 'Helium',
      category: 'coins',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Coins outside your paddle slow or float up and pull inward.',
      detail: 'Coins outside your paddle width pull toward it and fall 65% slower at Lv 1, float up slowly at Lv 2, and rise fast at Lv 3.'
    },
    {
      id: 'paintcoins',
      name: 'Paint coins',
      category: 'bricks',
      risk: 'benefit',
      icon: 'palette',
      max: 1,
      summary: 'Coins paint the first normal brick they touch.',
      detail: 'Coins take their brick color and paint 1 normal brick per stack that they hit.'
    },
    {
      id: 'risingtint',
      name: 'Rising tint',
      category: 'bricks',
      risk: 'benefit',
      icon: 'wind',
      max: 1,
      summary: 'Breaking a brick paints all bricks above it.',
      detail: 'Paints every normal brick in the same column above the break. Lv 2 (via Overclock): paints the same row too.'
    },
    {
      id: 'colorcoat',
      name: 'Color coat',
      category: 'bricks',
      risk: 'benefit',
      icon: 'editor',
      max: 7,
      summary: 'First wrong-color hit after a paddle hit paints it.',
      detail: 'After each paddle hit, the first 1 wrong-color brick hit (per stack) changes to your ball color instead of breaking.'
    },
    {
      id: 'rainbow',
      name: 'Rainbow',
      category: 'bricks',
      risk: 'benefit',
      icon: 'star',
      max: 7,
      summary: 'Some coins cycle through rainbow colors.',
      detail: '50% of coins cycle rainbow colors at Lv 1, 67% at Lv 2, 75% at Lv 3. Pairs with Paint coins.'
    },
    {
      id: 'discoball',
      name: 'Disco ball',
      category: 'bricks',
      risk: 'benefit',
      icon: 'sparkles',
      max: 1,
      summary: 'Wall bounces cycle the ball to the next rainbow color.',
      detail: 'Changes the ball to the next rainbow color each time it hits a wall.'
    },
    {
      id: 'respawn',
      name: 'Respawn',
      category: 'bricks',
      risk: 'risky',
      icon: 'restart',
      max: 4,
      summary: 'Broken bricks can come back after a short wait.',
      detail: 'Chance: 25% / 50% / 62.5% / 70% by stack. Delay: 3s / stack.'
    },
    {
      id: 'luckypayout',
      name: 'Lucky payout',
      category: 'coins',
      risk: 'benefit',
      icon: 'coin',
      max: 2,
      summary: '10% chance per stack for caught coins to pay +15%.',
      detail: 'Caught coins have a 10% chance per stack (max 40%) to add +15% value.'
    },
    {
      id: 'endlesszen',
      name: 'Endless zen',
      category: 'run',
      risk: 'benefit',
      icon: 'clock',
      max: 1,
      summary: 'Unlimited stages, slower speed ramp, no shop menus.',
      detail: 'Locks in your build and lets you play forever with much slower ball speed growth.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_UPGRADES });
})();
