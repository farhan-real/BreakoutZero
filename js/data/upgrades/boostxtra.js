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
      summary: 'Extra damage past brick HP adds +1 combo.',
      detail: 'Each point of damage past what a brick has left adds +1 combo per stack.'
    },
    {
      id: 'momentum',
      name: 'Momentum',
      category: 'coins',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'At 20+ combo, bricks drop +15% more coins.',
      detail: 'While combo is 20 or higher, coin drops rise by +15% per stack.'
    },
    {
      id: 'foundationsacrifice',
      name: 'Foundation Sacrifice',
      category: 'core',
      risk: 'benefit',
      icon: 'heart',
      max: 2,
      summary: 'Extra life saves also clear the lowest remaining brick row.',
      detail: 'Requires Extra life. When an Extra life saves your last ball, it clears every brick in the lowest row that still has bricks.'
    },
    {
      id: 'highstakes',
      name: 'High stakes',
      category: 'coins',
      risk: 'risk',
      icon: 'trophy',
      max: 3,
      summary: '+50% coin drops, but balls move faster (+0.085 speed/stack).',
      detail: 'Raises brick coin drops by +50% per stack. Target ball speed rises by +0.085 arena-widths/sec (~12%) per stack.'
    },
    {
      id: 'openingstrike',
      name: 'Opening strike',
      category: 'boost',
      risk: 'benefit',
      icon: 'star',
      max: 3,
      summary: 'First 3 breaks per stage: +1 damage and +3 combo.',
      detail: 'First 3 direct breaks each stage deal +1 damage and add +3 combo per stack.'
    },
    {
      id: 'steelbounty',
      name: 'Steel bounty',
      category: 'boost',
      risk: 'benefit',
      icon: 'crown',
      max: 3,
      summary: 'Breaking a steel brick adds +5 combo per stack.',
      detail: 'Every steel brick broken grants +5 combo per stack.'
    }
  ];

  Object.assign(BZ, { BOOST_XTRA_UPGRADES });
})();
