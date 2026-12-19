/* Extra combo booster upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const BOOST_PLUS_UPGRADES = [
    {
      id: 'resurrect',
      name: 'Second wave',
      category: 'bricks',
      risk: 'risk',
      icon: 'restart',
      max: 3,
      summary: 'Losing a ball restores 50% of broken bricks and adds +10 combo.',
      detail: 'When a ball drops out of play, half of the broken bricks in the stage come back and your combo goes up by +10 per stack.'
    },
    {
      id: 'steelbreak',
      name: 'Armor breaker',
      category: 'bricks',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Steel bricks take +1 extra damage and drop double coins.',
      detail: 'Deals +1 damage per stack to steel bricks and multiplies their coin drops by 2x per stack.'
    },
    {
      id: 'chainboost',
      name: 'Chain reaction',
      category: 'power',
      risk: 'benefit',
      icon: 'bomb',
      max: 3,
      summary: 'Bomb blasts in the same volley grant escalating combo.',
      detail: 'Each consecutive explosion triggered within a single paddle volley adds +2, +4, +6 (scaled by stack) bonus combo.'
    },
    {
      id: 'overdrive',
      name: 'Overdrive',
      category: 'coins',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Fast paddle movement boosts coin multiplier up to +25%.',
      detail: 'Moving the paddle fast across the bottom raises your brick coin drop multiplier by up to +25% per stack.'
    },
    {
      id: 'bloodlust',
      name: 'Last stand',
      category: 'boost',
      risk: 'risk',
      icon: 'heart',
      max: 2,
      summary: 'Down to 1 ball and 0 lives: combo climbs +50% faster per stack.',
      detail: 'With one ball left and zero extra lives, all positive combo gains increase by +50% per stack.'
    }
  ];

  Object.assign(BZ, { BOOST_PLUS_UPGRADES });
})();
