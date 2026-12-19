/* Extra combo rule upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COMBO_PLUS_UPGRADES = [
    {
      id: 'palette',
      name: 'Color spectrum',
      category: 'combo',
      risk: 'risk',
      icon: 'palette',
      max: 1,
      starter: true,
      summary: '+1 combo per other brick color on screen; resets at 1 color.',
      detail: 'Each brick break adds +1 combo per other color still on screen. Breaking a brick when only one color is left resets your combo.'
    },
    {
      id: 'speeddemon',
      name: 'Speed demon',
      category: 'combo',
      risk: 'risk',
      icon: 'flame',
      max: 3,
      summary: 'Faster ball speed, +1 extra combo per break above base speed.',
      detail: 'Raises target ball speed by +8% per stack and adds +1 bonus combo per stack on breaks while moving above base speed.'
    },
    {
      id: 'minimalist',
      name: 'Endgame',
      category: 'combo',
      risk: 'benefit',
      icon: 'crown',
      max: 3,
      summary: 'Bonus combo per brick when fewer than 35% of bricks remain.',
      detail: 'Once fewer than 35% of the stage bricks are left, every break adds +1 bonus combo per stack (+2 below 15%).'
    },
    {
      id: 'sniper',
      name: 'One shot',
      category: 'combo',
      risk: 'risk',
      icon: 'target',
      max: 2,
      summary: '1 brick per volley grants +3 combo; breaking 3+ resets.',
      detail: 'Breaking your first brick after a paddle bounce adds +3 combo per stack. Breaking 3 or more before bouncing resets combo.'
    },
    {
      id: 'cornercombo',
      name: 'Side bank',
      category: 'combo',
      risk: 'risk',
      icon: 'mirrorx',
      max: 2,
      summary: 'Side wall bounces before bricks add combo; top-only resets.',
      detail: 'Grants +2 combo per stack when breaking a brick after bouncing off the left or right walls. Direct top-wall shots without a side bank reset combo.'
    }
  ];

  Object.assign(BZ, { COMBO_PLUS_UPGRADES });
})();
