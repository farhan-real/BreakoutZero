/* Core helper upgrades */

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
      summary: 'Widens paddle by 1/12 of the screen per stack.',
      detail: 'Makes your paddle wider by 1/12 per stack (starts at 3/12).'
    },
    {
      id: 'biggerball',
      name: 'Bigger ball',
      category: 'core',
      risk: 'benefit',
      icon: 'target',
      max: 2,
      summary: 'Makes balls 25% wider per stack.',
      detail: 'Increases ball size by +25% per stack.'
    },
    {
      id: 'slowerball',
      name: 'Slower ball',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 2,
      summary: 'Slows balls by ~18% per stack.',
      detail: 'Lowers ball speed by 0.13 arena-widths/sec per stack.'
    },
    {
      id: 'extralife',
      name: 'Extra life',
      category: 'core',
      risk: 'benefit',
      icon: 'heart',
      max: 7,
      summary: 'Saves your last ball once per stage per stack.',
      detail: 'Bounces your last ball up from the bottom (or stops All or nothing resets). Shown as bars under the paddle.'
    },
    {
      id: 'multiball',
      name: 'Multi ball',
      category: 'core',
      risk: 'benefit',
      icon: 'multiball',
      max: 6,
      summary: 'Start each stage with +1 extra ball.',
      detail: 'Adds 1 extra ball at the start of every stage (2 at Lv 1, 3 at Lv 2).'
    },
    {
      id: 'coinmagnet',
      name: 'Coin magnet',
      category: 'coins',
      risk: 'benefit',
      icon: 'magnet',
      max: 3,
      summary: 'Paddle pulls nearby coins in.',
      detail: 'Pulls falling and sinking coins toward your paddle. Higher stacks pull farther and harder.'
    },
    {
      id: 'floaters',
      name: 'Floaters',
      category: 'coins',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Coins float at the bottom for 0.65s per stack.',
      detail: 'Coins stay on the bottom line for 0.65s per stack before sinking.'
    },
    {
      id: 'heavyair',
      name: 'Heavy air',
      category: 'coins',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Coins fall much slower.',
      detail: 'Adds strong air drag so falling coins drift slowly.'
    },
    {
      id: 'autofinish',
      name: 'Auto finish',
      category: 'core',
      risk: 'benefit',
      icon: 'sparkles',
      max: 7,
      summary: 'Breaks the last normal brick per stack automatically.',
      detail: 'When remaining normal bricks reach your stack count, they break on their own.'
    },
    {
      id: 'extrachoice',
      name: 'Extra choice',
      category: 'run',
      risk: 'benefit',
      icon: 'plus',
      max: 3,
      summary: '+1 shop choice after each stage.',
      detail: 'Adds 1 more option to each shop menu. Same number of picks.'
    },
    {
      id: 'overtime',
      name: 'Overtime',
      category: 'run',
      risk: 'benefit',
      icon: 'layers',
      max: 3,
      summary: 'Adds +1 / +2 / +3 stages to the 10-stage run.',
      detail: 'Makes the 10-stage run longer: 11 at Lv 1, 13 at Lv 2, 16 at Lv 3.'
    },
    {
      id: 'overclock',
      name: 'Overclock',
      category: 'run',
      risk: 'benefit',
      icon: 'crown',
      max: 1,
      summary: 'Raises every upgrade max level by +1.',
      detail: 'Adds +1 to the max level of all upgrades, including itself.'
    },
    {
      id: 'foresight',
      name: 'Foresight',
      category: 'run',
      risk: 'benefit',
      icon: 'eye',
      max: 1,
      summary: 'Shows upcoming stages, brick HP, and launch aim.',
      detail: 'Shows next stages in the shop, brick HP numbers, and a launch line. Lv 2 outlines bricks; Lv 3 shows live flight lines.'
    },
    {
      id: 'forgiving',
      name: 'Forgiving',
      category: 'core',
      risk: 'benefit',
      icon: 'check',
      max: 1,
      summary: 'Ignores your first missed shot per stage per stack.',
      detail: 'Skips combo reset and gold medal loss on missed shots. Safe ball trails turn cyan.'
    },
    {
      id: 'extrarerolls',
      name: 'Extra rerolls',
      category: 'run',
      risk: 'benefit',
      icon: 'reroll',
      max: 2,
      summary: '+1 shop reroll after every stage.',
      detail: 'Gives +1 extra reroll per stack each time the shop opens.'
    },
    {
      id: 'cornershot',
      name: 'Corner shot',
      category: 'core',
      risk: 'benefit',
      icon: 'arrowright',
      max: 1,
      summary: 'Paddle slides 1 brick past each wall per stack.',
      detail: 'Lets your paddle overhang side walls by 1 brick width per stack.'
    }
  ];

  Object.assign(BZ, { CORE_UPGRADES });
})();
