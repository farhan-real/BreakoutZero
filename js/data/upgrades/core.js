/* Helper upgrades that work well in almost any run */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const CORE_UPGRADES = [
    {
      id: 'biggerpaddle',
      name: 'Bigger paddle',
      category: 'core',
      risk: 'benefit',
      icon: 'paddle',
      max: 2,
      summary: 'Widens paddle by 1/12 of the playfield per level.',
      detail: 'Widens your paddle by 1/12 of the playfield width per level (base 3/12), making ball rebounds and coin catches easier.'
    },
    {
      id: 'biggerball',
      name: 'Bigger ball',
      category: 'core',
      risk: 'benefit',
      icon: 'target',
      max: 2,
      summary: 'Increases ball diameter by +25% per level.',
      detail: 'Increases ball diameter by +25% per level, helping you clip neighboring bricks and hit tight gaps.'
    },
    {
      id: 'slowball',
      name: 'Slower ball',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 2,
      summary: 'Reduces ball speed by ~18% per level.',
      detail: 'Lowers ball speed by 0.13 arena-widths per second per level, keeping fast late-stage rallies controllable.'
    },
    {
      id: 'extralife',
      name: 'Extra life',
      category: 'core',
      risk: 'benefit',
      icon: 'heart',
      max: 7,
      summary: 'Saves your final ball once per level per stack.',
      detail: 'Bounces your last ball back up from the bottom line once per level per stack (also saves you from All or nothing resets). Shows as bars under the paddle.'
    },
    {
      id: 'multiball',
      name: 'Multi ball',
      category: 'core',
      risk: 'benefit',
      icon: 'multiball',
      max: 6,
      summary: 'Start every level with +1 extra ball.',
      detail: 'Adds one extra ball at the start of every level (2 at Lv 1, 3 at Lv 2). Lost balls return on the next level.'
    },
    {
      id: 'coinmagnet',
      name: 'Coin magnet',
      category: 'core',
      risk: 'benefit',
      icon: 'magnet',
      max: 3,
      summary: 'Paddle pulls nearby falling coins toward itself.',
      detail: 'Attracts coins within range toward your paddle—even pulling sinking coins back up from just below the bottom line.'
    },
    {
      id: 'buoy',
      name: 'Floaters',
      category: 'core',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Coins bob along the bottom line for 0.65s per level.',
      detail: 'Instead of sinking immediately into the bottom space, coins bob gently along the bottom line for 0.65 seconds per level so you can scoop them up.'
    },
    {
      id: 'viscosity',
      name: 'Heavy air',
      category: 'core',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Thick air drag makes falling coins drift more slowly.',
      detail: 'Adds strong air resistance to coins across the playfield, turning fast coin bursts into easy-to-catch showers.'
    },
    {
      id: 'cleanup',
      name: 'Auto finish',
      category: 'core',
      risk: 'benefit',
      icon: 'sparkles',
      max: 7,
      summary: 'Auto-destroys the last 1 brick per level per stack.',
      detail: 'When only 1 normal brick remains per level of this upgrade (1 at Lv 1, 2 at Lv 2, up to 7), it self-destructs immediately.'
    },
    {
      id: 'extrachoice',
      name: 'Extra choice',
      category: 'core',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: '+1 extra upgrade choice after each level.',
      detail: 'Adds 1 more option to every post-level upgrade menu without changing how many upgrades you can pick.'
    },
    {
      id: 'morelevels',
      name: 'Overtime',
      category: 'core',
      risk: 'benefit',
      icon: 'layers',
      max: 3,
      summary: 'Adds +1 level to the default 7-level run.',
      detail: 'Extends a normal 7-level run by +1 level per stack (8, 9, 10...), giving more upgrades and bigger late-run scores.'
    },
    {
      id: 'limitless',
      name: 'Overclock',
      category: 'core',
      risk: 'benefit',
      icon: 'crown',
      max: 1,
      summary: 'Raises every upgrade max level by +1.',
      detail: 'Increases the maximum level cap of every upgrade by +1, including Overclock itself, unlocking special Lv 2+ milestones.'
    },
    {
      id: 'clairvoyant',
      name: 'Foresight',
      category: 'core',
      risk: 'benefit',
      icon: 'eye',
      max: 1,
      summary: 'Previews upcoming levels, brick HP, and launch aim line.',
      detail: 'Shows upcoming stages in the shop, displays brick HP numbers, and draws a launch aim line. Higher levels via Overclock outline bricks and show live flight lines.'
    },
    {
      id: 'forgiving',
      name: 'Mulligan',
      category: 'core',
      risk: 'benefit',
      icon: 'check',
      max: 1,
      summary: 'Ignores your first missed shot per level per stack.',
      detail: 'Forgives your first missed shot each level without resetting combo or costing you the gold accuracy medal. Potential-miss trails turn cyan while protected.'
    },
    {
      id: 'rerollstock',
      name: 'Extra rerolls',
      category: 'core',
      risk: 'benefit',
      icon: 'reroll',
      max: 2,
      summary: 'Gain +1 shop reroll after every level per stack.',
      detail: 'Grants +1 extra reroll per level of this upgrade whenever you enter the post-level upgrade menu.'
    },
    {
      id: 'cornershot',
      name: 'Corner shot',
      category: 'core',
      risk: 'benefit',
      icon: 'arrowright',
      max: 1,
      summary: 'Paddle can overhang left and right walls by 1 brick per level.',
      detail: 'Lets your paddle slide 1 brick-width past each wall per level so you can aim sharper corner rebounds.'
    }
  ];

  Object.assign(BZ, { CORE_UPGRADES });
})();
