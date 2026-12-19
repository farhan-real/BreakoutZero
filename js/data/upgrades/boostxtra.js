/* More combo booster upgrades */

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
      detail: 'Every point of damage past what a brick has left adds +1 bonus combo per stack.'
    },
    {
      id: 'comborush',
      name: 'Momentum',
      category: 'boost',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'While combo is 20+, coin drops grow by +15% per stack.',
      detail: 'Once your combo hits 20 or higher, your brick coin drop multiplier goes up by +15% per stack.'
    },
    {
      id: 'phoenix',
      name: 'Phoenix core',
      category: 'boost',
      risk: 'benefit',
      icon: 'heart',
      max: 2,
      summary: 'Saving a ball with an extra life sweeps the lowest brick row.',
      detail: 'When an extra life saves a ball, a shockwave clears the remaining bricks in the lowest row.'
    },
    {
      id: 'greed',
      name: 'High stakes',
      category: 'boost',
      risk: 'risk',
      icon: 'trophy',
      max: 3,
      summary: '+50% brick coin drops, but ball speed ramps faster.',
      detail: 'Boosts coin drop multiplier by +50% per stack, while target ball speed goes up +12%.'
    },
    {
      id: 'firstblood',
      name: 'Opening strike',
      category: 'boost',
      risk: 'benefit',
      icon: 'star',
      max: 3,
      summary: 'First 3 brick breaks per stage deal +1 damage and +3 combo.',
      detail: 'Your first 3 brick breaks in every stage deal +1 damage and add +3 combo.'
    },
    {
      id: 'bounty',
      name: 'Steel bounty',
      category: 'boost',
      risk: 'benefit',
      icon: 'crown',
      max: 3,
      summary: 'Destroying steel bricks grants +5 bonus combo per stack.',
      detail: 'Every steel brick you break adds a flat +5 combo per stack.'
    }
  ];

  Object.assign(BZ, { BOOST_XTRA_UPGRADES });
})();
