/* Extra core utility upgrades */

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
      category: 'core',
      risk: 'benefit',
      icon: 'magnet',
      max: 3,
      summary: 'Every 4 seconds pulls all falling coins briefly inward.',
      detail: 'Sends a rhythmic inward pulse toward the paddle every 4s (faster at higher stacks), herding scattered coins back into catch range.'
    },
    {
      id: 'luckyshop',
      name: 'Lucky shop',
      category: 'core',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Boosts synergy odds inside every upgrade shop roll.',
      detail: 'Raises the weighting of synergizing upgrades when rolling shop choices so cohesive builds come together much faster.'
    },
    {
      id: 'goldenpaddle',
      name: 'Gilded paddle',
      category: 'core',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Big coin catches (10+) award +1 bonus coin per stack.',
      detail: 'Rewards catching juicy drops: every coin worth 10 or more points grants extra bonus score on paddle catch.'
    },
    {
      id: 'widecatch',
      name: 'Wide catch',
      category: 'core',
      risk: 'benefit',
      icon: 'paddle',
      max: 3,
      summary: 'Widens coin catch reach without changing ball bounce width.',
      detail: 'Extends the magnetic lip on both sides of the paddle for catching coins cleanly while keeping your crisp ball rebound feel.'
    },
    {
      id: 'headstart',
      name: 'Gentle launch',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 2,
      summary: 'Keeps ball speed calmer for the first 4 seconds of each stage.',
      detail: 'Reduces ball pace slightly at the opening of every stage (4s at Lv 1, 7s at Lv 2) so you can read the pattern comfortably.'
    }
  ];

  Object.assign(BZ, { CORE_XTRA_UPGRADES });
})();
