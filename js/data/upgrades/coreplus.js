/* Extra helper and utility upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const CORE_PLUS_UPGRADES = [
    {
      id: 'bonusreroll',
      name: 'Bonus reroll',
      category: 'run',
      risk: 'benefit',
      icon: 'reroll',
      max: 3,
      summary: '+1 shop reroll per stack on a Gold medal clear.',
      detail: 'Gives +1 reroll per stack when you finish a stage with at least one Gold medal.'
    },
    {
      id: 'catchandaim',
      name: 'Catch and aim',
      category: 'core',
      risk: 'benefit',
      icon: 'magnet',
      max: 2,
      summary: 'Briefly holds the ball on paddle catch.',
      detail: 'Holds the ball for 0.25s (0.45s at Lv 2) so you can aim before it launches.'
    },
    {
      id: 'warmcoin',
      name: 'Warm coin',
      category: 'coins',
      risk: 'benefit',
      icon: 'coin',
      max: 4,
      starter: true,
      summary: 'First brick break each stage drops +3 coins.',
      detail: 'Your first break in each stage spawns +3 bonus coins per stack.'
    },
    {
      id: 'coinbrake',
      name: 'Coin brake',
      category: 'coins',
      risk: 'benefit',
      icon: 'clock',
      max: 3,
      summary: 'Coins slow down in the bottom 25% of the screen.',
      detail: 'Slows coins once they pass below 75% of the screen height.'
    }
  ];

  Object.assign(BZ, { CORE_PLUS_UPGRADES });
})();
