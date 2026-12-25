/* Extra combo rule upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COMBO_PLUS_UPGRADES = [
    {
      id: 'colorspectrum',
      name: 'Color spectrum',
      category: 'combo',
      risk: 'risk',
      icon: 'palette',
      max: 1,
      starter: true,
      summary: '+1 combo per other brick color left on the board. Resets at 1.',
      detail: 'Adds +1 combo per other brick color left on the board. Breaking a brick when only 1 color remains resets combo.'
    },
    {
      id: 'speeddemon',
      name: 'Speed demon',
      category: 'boost',
      risk: 'risk',
      icon: 'flame',
      max: 3,
      summary: 'Faster ball, +1 combo per break above base speed.',
      detail: 'Raises target ball speed by +0.08 per level. Adds +1 combo per level while moving above starting speed.'
    },
    {
      id: 'endgame',
      name: 'Endgame',
      category: 'boost',
      risk: 'benefit',
      icon: 'crown',
      max: 3,
      summary: 'Extra combo per brick below 35% bricks left.',
      detail: 'Below 35% bricks left: +1 combo per level on each break (+2 below 15%).'
    },
    {
      id: 'oneshot',
      name: 'One shot',
      category: 'combo',
      risk: 'risk',
      icon: 'target',
      max: 2,
      summary: 'First break after a paddle hit: +3 combo. 3+ resets.',
      detail: 'Your first break after each paddle hit adds +3 combo per level. Breaking 3+ before bouncing resets combo.'
    },
    {
      id: 'sidebank',
      name: 'Side bank',
      category: 'combo',
      risk: 'risk',
      icon: 'mirrorx',
      max: 2,
      summary: 'Breaks after hitting a side wall add +2 combo.',
      detail: 'Adds +2 combo per level if the ball hit a side wall before breaking the brick. Hitting only the top wall with no side wall hit resets combo.'
    }
  ];

  Object.assign(BZ, { COMBO_PLUS_UPGRADES });
})();
