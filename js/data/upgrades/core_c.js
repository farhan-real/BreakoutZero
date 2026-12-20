/* More core utility upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const CORE_XTRA_UPGRADES = [
    {
      id: 'safetybounce',
      name: 'Safety bounce',
      category: 'core',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Bottom edge bounces a dropped ball back once per stage.',
      detail: 'Saves a dropped ball off the bottom edge 1 time per stack each stage, before Extra life.'
    },
    {
      id: 'magnetpulse',
      name: 'Magnet pulse',
      category: 'coins',
      risk: 'benefit',
      icon: 'magnet',
      max: 3,
      summary: 'Regularly pulls all coins toward your paddle.',
      detail: 'Every 3.9s (3.3s at Lv 2, 2.7s at Lv 3), pulls loose coins toward your paddle.'
    },
    {
      id: 'luckyshop',
      name: 'Lucky shop',
      category: 'run',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Higher chance of synergy upgrades in the shop.',
      detail: 'Boosts odds (+50% per stack) for upgrades that pair with what you own.'
    },
    {
      id: 'gildedpaddle',
      name: 'Gilded paddle',
      category: 'coins',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Coins worth 10+ give +1 bonus point per stack.',
      detail: 'Adds +1 point per stack whenever you catch a coin worth 10 or more.'
    },
    {
      id: 'widecatch',
      name: 'Wide catch',
      category: 'coins',
      risk: 'benefit',
      icon: 'paddle',
      max: 3,
      summary: 'Wider coin catch range without widening ball bounce.',
      detail: 'Adds coin catch reach on both sides of the paddle. Ball bounce width stays the same.'
    },
    {
      id: 'gentlelaunch',
      name: 'Gentle launch',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 2,
      summary: 'Balls move slower for the first 4s of each stage.',
      detail: 'Lowers ball speed (~15%) for the first 4s of each stage (7s at Lv 2).'
    }
  ];

  Object.assign(BZ, { CORE_XTRA_UPGRADES });
})();
