/* More coin and steel upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_XTRA_UPGRADES = [
    {
      id: 'rainbowburst',
      name: 'Prism burst',
      category: 'bricks',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Every 10th break paints 3 random bricks.',
      detail: 'Every 10th direct break paints up to 3 normal bricks to match its color.'
    },
    {
      id: 'coinmagnetball',
      name: 'Orbital pull',
      category: 'coins',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Coins near a ball fall slower.',
      detail: 'Adds upward lift to coins close to any ball so they stay in the air longer.'
    },
    {
      id: 'goldenbomb',
      name: 'Gilded blast',
      category: 'power',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Bomb blasts drop +4 bonus coins per stack.',
      detail: 'Each bomb explosion spawns +4 extra coins per stack.'
    },
    {
      id: 'alchemycolor',
      name: 'Hue shift',
      category: 'coins',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Coins matching the first ball color pay +25%.',
      detail: 'Caught coins that match your first ball color give +25% value per stack.'
    },
    {
      id: 'spores',
      name: 'Coin burst',
      category: 'coins',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: 'Big coins (10+) gain +15% value passing the bottom.',
      detail: 'Coins worth 10+ gain +15% value per stack when they drop past the bottom line.'
    },
    {
      id: 'transmute',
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
