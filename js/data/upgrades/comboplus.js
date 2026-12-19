/* Additional combo rule and risk-reward upgrades */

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
      detail: 'Rewards keeping a varied board: every brick break gains +1 combo per other color still alive. Breaking a brick when only one color remains resets your combo.'
    },
    {
      id: 'speeddemon',
      name: 'Speed demon',
      category: 'combo',
      risk: 'risk',
      icon: 'flame',
      max: 3,
      summary: 'Faster ball speed, +1 extra combo per break above base speed.',
      detail: 'Raises target ball speed by +8% per stack and awards +1 bonus combo per stack on every brick broken while moving above baseline pace.'
    },
    {
      id: 'minimalist',
      name: 'Endgame',
      category: 'combo',
      risk: 'benefit',
      icon: 'crown',
      max: 3,
      summary: 'Bonus combo per brick when fewer than 35% of bricks remain.',
      detail: 'Turns cleanups into score sprints: once less than 35% of the stage bricks remain, every break grants +1 bonus combo per stack (+2 below 15%).'
    },
    {
      id: 'sniper',
      name: 'One shot',
      category: 'combo',
      risk: 'risk',
      icon: 'target',
      max: 2,
      summary: '1 brick per volley grants +3 combo; breaking 3+ resets.',
      detail: 'Encourages surgical volleys: breaking your first brick after a paddle bounce grants +3 combo per stack, while breaking 3 or more before bouncing resets combo.'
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
