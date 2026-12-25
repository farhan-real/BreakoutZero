/* Extra combo booster upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const BOOST_PLUS_UPGRADES = [
    {
      id: 'secondwave',
      name: 'Second wave',
      category: 'bricks',
      risk: 'risk',
      icon: 'restart',
      max: 3,
      summary: 'Losing a ball restores half the broken bricks.',
      detail: 'When a ball drops, half the broken bricks come back and combo rises by +10 per level.'
    },
    {
      id: 'armorbreaker',
      name: 'Armor breaker',
      category: 'bricks',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Steel bricks take +1 damage and drop 2x coins.',
      detail: 'Deals +1 damage per level to steel bricks and multiplies their coin drops by 2x / 4x / 6x.'
    },
    {
      id: 'chainreaction',
      name: 'Chain reaction',
      category: 'power',
      risk: 'benefit',
      icon: 'bomb',
      max: 3,
      summary: 'Repeated bomb blasts in one volley add more combo.',
      detail: 'Each bomb blast before your next paddle hit adds +2, +4, +6... combo (times level).'
    },
    {
      id: 'overdrive',
      name: 'Overdrive',
      category: 'coins',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Faster paddle movement during breaks adds up to +25% coins.',
      detail: 'Sliding your paddle fast when a brick breaks raises its coin drop by up to +25% per level.'
    },
    {
      id: 'laststand',
      name: 'Last stand',
      category: 'boost',
      risk: 'risk',
      icon: 'heart',
      max: 2,
      summary: 'With 1 ball and 0 lives, combo climbs +50% faster.',
      detail: 'Down to your last ball and no extra lives: combo gains get +50% per level.'
    }
  ];

  Object.assign(BZ, { BOOST_PLUS_UPGRADES });
})();
