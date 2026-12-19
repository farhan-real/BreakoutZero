/* Additional helper and utility upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const CORE_PLUS_UPGRADES = [
    {
      id: 'twinreroll',
      name: 'Bonus reroll',
      category: 'core',
      risk: 'benefit',
      icon: 'reroll',
      max: 3,
      summary: 'Earn +1 shop reroll on every Gold medal stage clear.',
      detail: 'Rewards clean clears: whenever you finish a stage with at least one Gold medal, your reroll count grows by +1 per stack.'
    },
    {
      id: 'stickycatch',
      name: 'Catch and aim',
      category: 'core',
      risk: 'benefit',
      icon: 'magnet',
      max: 2,
      summary: 'Briefly cradles the ball on paddle catch before launching.',
      detail: 'Holds the incoming ball on your paddle for 0.25s (0.45s at Lv 2) so you can reposition and line up your return shot.'
    },
    {
      id: 'goldstart',
      name: 'Warm coin',
      category: 'core',
      risk: 'benefit',
      icon: 'coin',
      max: 4,
      starter: true,
      summary: 'First brick break of each stage spawns +3 bonus coins.',
      detail: 'Kickstarts every stage economy by bursting +3 bonus coins per stack on your very first brick break.'
    },
    {
      id: 'slowcoins',
      name: 'Coin brake',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 3,
      summary: 'Coins slow down by 35% in the bottom quarter of the arena.',
      detail: 'Applies gentle air braking once coins dip below 75% of the playfield height, giving you extra reaction time near the paddle.'
    }
  ];

  Object.assign(BZ, { CORE_PLUS_UPGRADES });
})();
