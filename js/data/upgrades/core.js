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
      max: 4,
      summary: 'Widens paddle by 1/12 of the playfield per level.',
      detail: 'Widens your paddle by 1/12 of the playfield width per level (base 3/12), making ball rebounds and coin catches easier.'
    },
    {
      id: 'biggerball',
      name: 'Bigger ball',
      category: 'core',
      risk: 'benefit',
      icon: 'target',
      max: 4,
      summary: 'Increases ball diameter by +25% per level.',
      detail: 'Increases ball diameter by +25% per level, helping you clip neighboring bricks and hit tight gaps.'
    },
    {
      id: 'slowball',
      name: 'Slower ball',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 4,
      summary: 'Reduces ball speed by ~18% per level.',
      detail: 'Lowers ball speed by 0.13 arena-widths per second per level, keeping fast late-stage rallies controllable.'
    },
    {
      id: 'extralife',
      name: 'Extra life',
      category: 'core',
      risk: 'benefit',
      icon: 'heart',
      max: 3,
      summary: 'Saves your final ball once per level per stack.',
      detail: 'Bounces your last ball back up from the floor once per level per stack (also protects against Double or Nothing resets). Shows as bars under the paddle.'
    },
    {
      id: 'multiball',
      name: 'Multi ball',
      category: 'core',
      risk: 'benefit',
      icon: 'multiball',
      max: 4,
      summary: 'Start every level with +1 extra ball.',
      detail: 'Adds one extra ball at the start of every level (2 at Lv 1, 3 at Lv 2). Lost balls return on the next level.'
    },
    {
      id: 'coinmagnet',
      name: 'Coins magnet',
      category: 'core',
      risk: 'benefit',
      icon: 'magnet',
      max: 4,
      summary: 'Paddle pulls nearby falling coins toward itself.',
      detail: 'Attracts coins within range toward your paddle. Pull strength and capture radius grow with each level.'
    },
    {
      id: 'buoy',
      name: 'Buoy',
      category: 'core',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Coins float along the bottom edge for 2.5s per level.',
      detail: 'Instead of falling off immediately, coins bounce and bob along the bottom line for 2.5 seconds per level so you can sweep them up.'
    },
    {
      id: 'viscosity',
      name: 'Viscosity',
      category: 'core',
      risk: 'benefit',
      icon: 'wind',
      max: 4,
      summary: 'Adds air drag so coins fall more slowly.',
      detail: 'Slows falling and exploding coins with air resistance, making big coin showers much easier to catch.'
    },
    {
      id: 'cleanup',
      name: 'Easy cleanup',
      category: 'core',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Auto-destroys the last 1 brick per level per stack.',
      detail: 'When only 1 brick remains per level of this upgrade (1 at Lv 1, 2 at Lv 2, 3 at Lv 3), it self-destructs immediately.'
    },
    {
      id: 'extrachoice',
      name: 'Extra choice',
      category: 'core',
      risk: 'benefit',
      icon: 'plus',
      max: 4,
      summary: '+1 extra upgrade choice after each level.',
      detail: 'Adds 1 more option to every post-level upgrade menu without changing how many upgrades you can pick.'
    },
    {
      id: 'morelevels',
      name: '5 min more',
      category: 'core',
      risk: 'benefit',
      icon: 'layers',
      max: 5,
      summary: 'Adds +1 level to the default 7-level run.',
      detail: 'Extends a normal 7-level run by +1 level per stack (8, 9, 10...), giving more upgrades and bigger late-run scores.'
    },
    {
      id: 'limitless',
      name: 'Limitless',
      category: 'core',
      risk: 'benefit',
      icon: 'crown',
      max: 1,
      summary: 'Raises every upgrade max level by +1.',
      detail: 'Increases the maximum level cap of every upgrade by +1, including Limitless itself so you can pick it again.'
    },
    {
      id: 'clairvoyant',
      name: 'Clairvoyant',
      category: 'core',
      risk: 'benefit',
      icon: 'eye',
      max: 3,
      summary: 'Previews upcoming levels, brick HP, and launch aim line.',
      detail: 'Lv 1 previews upcoming levels in the shop, shows brick HP numbers, and draws a launch aim line. Lv 2 outlines bricks; Lv 3 shows live ball direction lines.'
    },
    {
      id: 'forgiving',
      name: 'Forgiving',
      category: 'core',
      risk: 'benefit',
      icon: 'check',
      max: 3,
      summary: 'Ignores your first missed shot per level per stack.',
      detail: 'Forgives your first missed shot(s) each level without resetting combo or costing you the gold accuracy medal.'
    },
    {
      id: 'rerollstock',
      name: 'Extra rerolls',
      category: 'core',
      risk: 'benefit',
      icon: 'reroll',
      max: 3,
      summary: 'Gain +1 shop reroll after every level per stack.',
      detail: 'Grants +1 extra reroll per level of this upgrade whenever you enter the post-level upgrade menu.'
    },
    {
      id: 'cornershot',
      name: 'Corner shot',
      category: 'core',
      risk: 'benefit',
      icon: 'arrowright',
      max: 3,
      summary: 'Paddle can overhang left and right walls by 1 brick per level.',
      detail: 'Lets your paddle slide 1 brick-width past each wall per level so you can aim sharper corner rebounds.'
    }
  ];

  Object.assign(BZ, { CORE_UPGRADES });
})();
