/* More core utility upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const CORE_XTRA_UPGRADES = [
    {
      id: 'safefloor',
      name: 'Safety bounce',
      category: 'core',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Bounces a dropped ball off the floor once per stage per stack.',
      detail: 'Adds a one-time energy bounce line at the bottom of the arena per stack each stage so a stray drop pops straight back into play.'
    },
    {
      id: 'autolook',
      name: 'Magnet pulse',
      category: 'coins',
      risk: 'benefit',
      icon: 'magnet',
      max: 3,
      summary: 'Every 4 seconds pulls all falling coins briefly inward.',
      detail: 'Sends a rhythmic inward pulse toward the paddle every 4s (faster at higher stacks), herding scattered coins back into catch range.'
    },
    {
      id: 'luckyshop',
      name: 'Lucky shop',
      category: 'run',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Boosts synergy odds inside every upgrade shop roll.',
      detail: 'Makes synergizing upgrades show up more often when rolling shop choices.'
    },
    {
      id: 'goldenpaddle',
      name: 'Gilded paddle',
      category: 'coins',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Big coin catches (10+) award +1 bonus coin per stack.',
      detail: 'Every coin worth 10 or more points gives extra bonus score when you catch it.'
    },
    {
      id: 'widecatch',
      name: 'Wide catch',
      category: 'coins',
      risk: 'benefit',
      icon: 'paddle',
      max: 3,
      summary: 'Widens coin catch reach without changing ball bounce width.',
      detail: 'Widens coin catch reach on both sides of the paddle without changing the ball bounce width.'
    },
    {
      id: 'headstart',
      name: 'Gentle launch',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 2,
      summary: 'Keeps ball speed calmer for the first 4 seconds of each stage.',
      detail: 'Keeps ball speed slightly lower at the start of each stage (4s at Lv 1, 7s at Lv 2).'
    }
  ];

  Object.assign(BZ, { CORE_XTRA_UPGRADES });
})();
