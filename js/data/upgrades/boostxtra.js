/* Extra combo booster and high-stakes upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const BOOST_XTRA_UPGRADES = [
    {
      id: 'overkill',
      name: 'Overkill',
      category: 'boost',
      risk: 'benefit',
      icon: 'flame',
      max: 3,
      summary: 'Excess damage past a brick HP grants +1 bonus combo.',
      detail: 'Rewards stacking power upgrades: every point of overkill damage beyond what broke the brick converts into +1 bonus combo per stack.'
    },
    {
      id: 'comborush',
      name: 'Momentum',
      category: 'boost',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'While combo is 20+, coin drops grow by +15% per stack.',
      detail: 'Keeps big rallies snowballing: once your active combo reaches 20 or higher, every brick drop multiplier climbs +15% per stack.'
    },
    {
      id: 'phoenix',
      name: 'Phoenix core',
      category: 'boost',
      risk: 'benefit',
      icon: 'heart',
      max: 2,
      summary: 'Saving a ball with an extra life sweeps the lowest brick row.',
      detail: 'Turns near-misses into comebacks: triggering an extra life unleashes a fiery shockwave clearing surviving bricks along the bottom row.'
    },
    {
      id: 'greed',
      name: 'High stakes',
      category: 'boost',
      risk: 'risk',
      icon: 'trophy',
      max: 3,
      summary: '+50% brick coin drops, but ball speed ramps faster.',
      detail: 'A bold risk-reward trade: boosts coin drop multiplier by +50% per stack while pushing target ball speed +12% higher.'
    },
    {
      id: 'firstblood',
      name: 'Opening strike',
      category: 'boost',
      risk: 'benefit',
      icon: 'star',
      max: 3,
      summary: 'First 3 brick breaks per stage deal +1 damage and +3 combo.',
      detail: 'Explode off the launch pad: your opening 3 breaks every stage smash harder and immediately spike your combo counter.'
    },
    {
      id: 'bounty',
      name: 'Steel bounty',
      category: 'boost',
      risk: 'benefit',
      icon: 'crown',
      max: 3,
      summary: 'Destroying steel bricks grants +5 bonus combo per stack.',
      detail: 'Makes armored stages lucrative targets: every steel brick shattered triggers a flat +5 combo payout per stack.'
    }
  ];

  Object.assign(BZ, { BOOST_XTRA_UPGRADES });
})();
