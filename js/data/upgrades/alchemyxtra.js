/* More coin and steel upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_XTRA_UPGRADES = [
    {
      id: 'rainbowburst',
      name: 'Prism burst',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Every 10th break paints 3 random bricks to match its color.',
      detail: 'Makes multi-color boards easier by painting 3 surviving bricks to match every tenth break.'
    },
    {
      id: 'coinmagnetball',
      name: 'Orbital pull',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Coins near a ball gain gentle lift to stay airborne longer.',
      detail: 'Slows gravity slightly for coins passing close to an active ball so they stay in the air longer.'
    },
    {
      id: 'goldenbomb',
      name: 'Gilded blast',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Bomb explosions burst +4 bonus coins per stack.',
      detail: 'Every bomb blast drops 4 extra coins per stack on top of the bricks it breaks.'
    },
    {
      id: 'alchemycolor',
      name: 'Hue shift',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Coins matching the lead ball color are worth +25% more.',
      detail: 'Pairs with Color pierce, Prism ball, and colorful drops for bigger coin catches.'
    },
    {
      id: 'spores',
      name: 'Coin burst',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: 'Big coins (10+) entering the bottom zone split bonus value.',
      detail: 'Adds +15% bonus value per stack when big coins pass below the paddle line.'
    },
    {
      id: 'transmute',
      name: 'Steel bloom',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'fill',
      max: 2,
      summary: 'Breaking a brick next to steel softens that steel to 1 HP.',
      detail: 'Turns neighboring steel bricks into normal golden 1 HP bricks when you break a brick beside them.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_XTRA_UPGRADES });
})();
