/* Extra coin transformation, split, and alchemy upgrades */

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
      detail: 'Smooths out busy multi-color stages by splashing matching hues across surviving bricks every tenth break.'
    },
    {
      id: 'coinmagnetball',
      name: 'Orbital pull',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Coins near a ball gain gentle lift to stay airborne longer.',
      detail: 'Slows gravity slightly for drops passing close to any active ball so rallies suspend rich coin clouds.'
    },
    {
      id: 'goldenbomb',
      name: 'Gilded blast',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: 'Bomb explosions burst +4 bonus coins per stack.',
      detail: 'Turns every detonation into a lucrative payday on top of the bricks it clears.'
    },
    {
      id: 'alchemycolor',
      name: 'Hue shift',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Coins matching the lead ball color are worth +25% more.',
      detail: 'Synergizes tightly with Color pierce, Prism ball, and colorful drops for extra catch value.'
    },
    {
      id: 'spores',
      name: 'Coin burst',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: 'Big coins (10+) entering the bottom zone split bonus value.',
      detail: 'Adds a sparkling value burst (+15% per stack) when heavy coins splash past the paddle waterline.'
    },
    {
      id: 'transmute',
      name: 'Steel bloom',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'fill',
      max: 2,
      summary: 'Breaking a brick next to steel softens that steel to 1 HP.',
      detail: 'Crumbles armor from the outside in by converting neighboring steel bricks into normal golden bricks.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_XTRA_UPGRADES });
})();
