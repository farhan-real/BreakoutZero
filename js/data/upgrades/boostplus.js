/* Additional combo booster and high-stakes upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const BOOST_PLUS_UPGRADES = [
    {
      id: 'resurrect',
      name: 'Second wave',
      category: 'boost',
      risk: 'risk',
      icon: 'restart',
      max: 3,
      summary: 'Losing a ball restores 50% of broken bricks and adds +10 combo.',
      detail: 'Whenever a ball drops out of play, half of the stage broken bricks reappear and your combo jumps by +10 per stack—more bricks to farm.'
    },
    {
      id: 'steelbreak',
      name: 'Armor breaker',
      category: 'boost',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Steel bricks take +1 extra damage and drop double coins.',
      detail: 'Cracks steel bricks faster by adding +1 damage per stack against steel and multiplying their coin drops by 2x per stack.'
    },
    {
      id: 'chainboost',
      name: 'Chain reaction',
      category: 'boost',
      risk: 'benefit',
      icon: 'bomb',
      max: 3,
      summary: 'Bomb blasts in the same volley grant escalating combo.',
      detail: 'Each consecutive explosion triggered within a single paddle volley adds +2, +4, +6 (scaled by stack) bonus combo.'
    },
    {
      id: 'overdrive',
      name: 'Overdrive',
      category: 'boost',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Fast paddle movement boosts coin multiplier up to +25%.',
      detail: 'Stay active: whipping your paddle across the floor raises your brick coin drop multiplier by up to +25% per stack.'
    },
    {
      id: 'bloodlust',
      name: 'Last stand',
      category: 'boost',
      risk: 'risk',
      icon: 'heart',
      max: 2,
      summary: 'Down to 1 ball and 0 lives: combo climbs +50% faster per stack.',
      detail: 'When playing on the edge with a single ball and zero extra lives left, all positive combo gains multiply by +50% per stack.'
    }
  ];

  Object.assign(BZ, { BOOST_PLUS_UPGRADES });
})();
