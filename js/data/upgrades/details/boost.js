/* Long descriptions and per-level stats for booster upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  function calcMinCombo(lvl) {
    let base = 1;
    for (let i = 0; i < lvl; i++) base += 3 + i;
    return base;
  }

  function calcSoftPct(lvl) {
    return Math.round(Math.max(0, Math.min(1, 1 - 1.5 / (1 + lvl))) * 1000) / 10;
  }

  Object.assign(D, {
    speeddemon: {
      desc: 'Raises your target ball speed by 0.08 arena widths per second per level. Whenever a ball breaks a brick while moving faster than base speed (0.71), you gain bonus combo.',
      perLevel: (n) => `+${(n * 0.08).toFixed(2)} target ball speed. +${n} combo per break while above 0.71 speed.`,
      notes: ['Speed still caps at 1.42 arena widths per second.']
    },
    endgame: {
      desc: 'Gives extra combo on every break near the end of a stage, based on the fraction of initial normal bricks remaining.',
      perLevel: (n) => `+${n} combo per break below 35% bricks left; +${n * 2} combo per break below 15% bricks left.`,
      notes: ['Initial brick count is captured when the stage begins (bombs excluded).']
    },
    basefloor: {
      desc: 'Permanently raises your minimum combo floor. You start every stage at or above this floor, and combo resets cannot push you below it. Each level adds more floor than the previous level (+3, +4, +5, and so on).',
      perLevel: (n) => `Sets starting and reset combo floor to x${calcMinCombo(n)}.`,
      notes: ['Carryover and Head start add on top of this floor at stage start.']
    },
    safetynet: {
      desc: 'Protects part of your combo above your Base floor whenever a reset happens. Instead of dropping all the way to the floor, you keep a diminishing percentage of the extra combo (formula: 1 - 1.5 / (1 + level)).',
      perLevel: (n) => `Keeps ${calcSoftPct(n)}% of combo above the floor on reset.`,
      notes: ['Higher levels keep more, approaching 100% slowly with diminishing gains.']
    },
    carryover: {
      desc: 'Carries part of your ending combo from one stage into the next stage. Only the combo above your Base floor is scaled by the carry percentage (formula: 1 - 1.5 / (1 + level)). Stacks with Head start.',
      perLevel: (n) => `Carries ${calcSoftPct(n)}% of ending combo above the floor into the next stage.`,
      notes: ['Applies starting on stage 2.']
    },
    allornothing: {
      desc: 'Doubles every positive combo gain you earn. In exchange, any combo reset while above your Base floor either spends 1 Extra life (if available) or ends your run immediately.',
      perLevel: () => '2x all combo gains. Any combo reset spends 1 Extra life or ends the run.',
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Resets when combo is already at your Base floor or after all bricks are cleared do not kill you.']
    },
    smallerpaddle: {
      desc: 'Shrinks your paddle by 1/12 of the playfield width per level in exchange for +50% combo gain per level. Minimum paddle width is kept above 1/12 (or 2.5x ball radius) so it never disappears.',
      perLevel: (n) => {
        const slots = Math.max(1.2, 3 - n);
        return `Paddle width -${n}/12 (${Math.round((slots / 12) * 100)}% wide without Bigger paddle). +${n * 50}% combo gain.`;
      },
      notes: ['Adds into the same combo multiplier group as Sturdy bricks and Phantom ball.']
    },
    sturdybricks: {
      desc: 'Adds +1 HP to every normal brick at the start of each stage per level, and boosts all positive combo gains by +50% per level. Bombs stay at 1 HP.',
      perLevel: (n) => `Normal bricks gain +${n} HP. +${n * 50}% combo gain.`,
      notes: ['Works well with pierce and damage upgrades since you earn more hits and combo per brick.']
    },
    liveordnance: {
      desc: 'Boosts all positive combo gains for every intact bomb currently sitting on the board. Keeping bombs alive pays off more at higher levels.',
      perLevel: (n) => `+${n * 10}% combo gain for each intact bomb on screen.`,
      notes: ['Pairs well with Bomb planter and Bomb squad.']
    },
    wishingwell: {
      desc: 'Turns missed coins into a small comeback chance. Whenever a coin drops off the bottom while your combo is below 30 times your level, it has a random chance (level * coin value / current combo) to add +1 combo.',
      perLevel: (n) => `Missed coins can add +1 combo while combo is under x${n * 30}.`,
      notes: ['Chance increases with higher coin value and lower current combo.']
    },
    martyr: {
      desc: 'Grants a large combo burst whenever an Extra life saves your last ball (or stops All or nothing), or whenever a spare ball drops off the bottom during Multi ball.',
      perLevel: (n) => `+${n * 25} combo when an Extra life saves you or a spare ball is lost.`,
      notes: ['Requires Extra life.']
    },
    phantomball: {
      desc: 'Fades your ball out when it flies above a height threshold near the top, making rebounds harder to read, and boosts all positive combo gains by +50% per level. Higher levels move the fade threshold lower on the screen.',
      perLevel: (n) => {
        const startPct = Math.max(5, Math.round((0.95 - n * 0.16) * 100));
        return `Ball starts fading above ${startPct}% playfield height (0% is top). +${n * 50}% combo gain.`;
      },
      notes: ['Only affects ball visibility; physics and collision are unchanged.']
    },
    laststand: {
      desc: 'Turns high-pressure moments into huge combo growth. Whenever you have exactly 1 ball left in play and 0 Extra life charges remaining, all positive combo gains are multiplied.',
      perLevel: (n) => `At 1 ball and 0 Extra lives: ${((1 + n * 0.5)).toFixed(1)}x total combo gain.`,
      notes: ['Multiplies on top of other combo boosters like Sturdy bricks and All or nothing.']
    },
    overkill: {
      desc: 'Converts wasted damage into combo. Whenever a hit deals more damage than a brick has HP left, every excess point of damage turns into bonus combo.',
      perLevel: (n) => `+${n} combo per point of excess damage past remaining brick HP.`,
      notes: ['Bombs do not trigger Overkill.']
    },
    openingstrike: {
      desc: 'Empowers the first 3 direct brick breaks of every stage with bonus damage and bonus combo. Gives you a fast start on tough multi-HP boards.',
      perLevel: (n) => `First 3 direct breaks per stage: +${n} damage and +${n * 3} combo.`,
      notes: ['Resets at the start of each stage. Explosions do not count toward the 3 breaks.']
    },
    steelbounty: {
      desc: 'Awards a flat combo bonus every time a steel brick is broken, whether by ball hits, bombs, or lasers.',
      perLevel: (n) => `+${n * 5} combo whenever a steel brick breaks.`,
      notes: ['Pairs well with Armor breaker.']
    }
  });
})();
