/* Extra coin and color upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_PLUS_UPGRADES = [
    {
      id: 'twincoin',
      name: 'Twin coin',
      category: 'coins',
      risk: 'benefit',
      icon: 'coin',
      max: 4,
      summary: 'Every 5th spawned coin is worth 2x (faster per level).',
      detail: 'Doubles the value of every 5th coin at Lv 1 (4th at Lv 2, 3rd at Lv 3, 2nd at Lv 4).'
    },
    {
      id: 'steeltogold',
      name: 'Steel to gold',
      category: 'bricks',
      risk: 'benefit',
      icon: 'star',
      max: 2,
      summary: 'Coins hitting steel turn it into a 1-HP brick.',
      detail: 'Turns hit steel bricks into 1-HP yellow bricks. Lv 2: also adds +1 value to that coin.'
    },
    {
      id: 'splashcoat',
      name: 'Splash coat',
      category: 'bricks',
      risk: 'benefit',
      icon: 'fill',
      max: 3,
      summary: 'Breaks can paint the 4 bricks beside them.',
      detail: '30% chance per level (max 90%) on direct breaks to paint up, down, left, and right neighbors.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_PLUS_UPGRADES });
})();
