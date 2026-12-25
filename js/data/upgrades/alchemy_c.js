/* More coin and steel upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_XTRA_UPGRADES = [
    {
      id: 'prismburst',
      name: 'Prism burst',
      category: 'bricks',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Every 10th break paints 3 random bricks.',
      detail: 'Every 10th direct break paints up to 3 normal bricks to match its color.'
    },
    {
      id: 'ballsslowcoins',
      name: 'Balls slow coins',
      category: 'coins',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Coins near any ball slow down and float upward slightly.',
      detail: 'Adds upward lift to coins within a short distance of any ball so they fall slower and stay in the air longer.'
    },
    {
      id: 'gildedblast',
      name: 'Gilded blast',
      category: 'power',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Bomb blasts drop +4 bonus coins per level.',
      detail: 'Each bomb explosion spawns +4 extra coins per level.'
    },
    {
      id: 'hueshift',
      name: 'Hue shift',
      category: 'coins',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Coins matching your first ball color pay +25% value.',
      detail: 'Caught coins that match your primary (first) ball color give +25% value per level.'
    },
    {
      id: 'latebonus',
      name: 'Late bonus',
      category: 'coins',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: 'Coins worth 10+ gain +15% value passing the bottom edge.',
      detail: 'Coins worth 10 or more gain +15% value per level when they drop past the bottom edge of the playfield.'
    },
    {
      id: 'steelbloom',
      name: 'Steel bloom',
      category: 'bricks',
      risk: 'benefit',
      icon: 'fill',
      max: 2,
      summary: 'Breaking a brick next to steel turns it 1 HP.',
      detail: 'Turns touching steel bricks (up, down, left, right) into 1-HP yellow bricks.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_XTRA_UPGRADES });
})();
