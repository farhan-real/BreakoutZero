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
    contrast: {
      desc: 'When you break a normal brick, counts every touching brick (all 8 neighbors, including diagonals) that has a different color. Each different-color neighbor adds +1 combo. If all touching normal bricks match the broken brick color and 2 or more colors remain on the board, your combo resets.',
      perLevel: (n) => `+${n} combo per different-color touching brick. Resets if neighbors only match while 2+ colors remain.`,
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Bombs and steel bricks are ignored when checking neighbor colors.']
    },
    colorswap: {
      desc: 'Rewards hitting bricks that differ from your ball color. Breaking a different color adds combo; breaking a matching color subtracts combo (only while 2 or more normal brick colors remain). Your ball changes to the color of the last normal brick it broke.',
      perLevel: (n) => `Different color: +${n} combo. Same color: -${n * 2} combo (when 2+ colors remain).`,
      notes: ['Hard cap is Lv 9.', 'Combo never drops below your Base floor.']
    },
    paddlerhythm: {
      desc: 'Adds combo every time a ball bounces off your paddle, and subtracts combo every time a ball hits a side or top wall. Rewards keeping volleys tight between your paddle and the bricks.',
      perLevel: (n) => `+${n} combo on paddle hit. -${n} combo on any wall hit.`,
      notes: ['Combo never drops below your Base floor.']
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
    fullhouse: {
      desc: 'Rewards keeping all Multi ball balls alive. Every paddle hit adds +1 combo per extra ball currently on screen. Dropping any ball while another remains resets your combo.',
      perLevel: (n) => `+${n} combo per extra ball on every paddle hit. Losing a ball resets combo.`,
      notes: ['Requires Multi ball.']
    },
    armoredtops: {
      desc: 'Reduces damage when a ball hits the top face of a brick, cutting damage in half per level. Keeps balls bouncing above the brick formation longer to rack up upper hits.',
      perLevel: (n) => {
        const pct = Math.round(100 / Math.pow(2, n));
        return `Top-face hits deal ${pct}% damage (1/${Math.pow(2, n)}).`;
      },
      notes: ['Hard cap is Lv 3.', 'Does not reduce damage against bombs.']
    }
  });
})();
