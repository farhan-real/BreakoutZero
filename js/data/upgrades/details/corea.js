/* Long descriptions and per-level stats for core upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    biggerpaddle: {
      desc: 'Widens your paddle by 1/12 of the playfield width per level. The default paddle is 3/12 (25%) of the playfield wide. A wider paddle makes balls and coins easier to catch, and it also widens the area above your paddle used by Spotlight, Sweet spot, Helium, and Gentle bounce.',
      perLevel: (n) => {
        const slots = Math.min(12, 3 + n);
        return `Paddle width is ${slots}/12 (${Math.round((slots / 12) * 100)}%, +${n}/12 from default).`;
      },
      notes: ['Paddle width caps at 12/12 (full playfield).', 'Smaller paddle subtracts 1/12 per level from the same total.']
    },
    biggerball: {
      desc: 'Makes every ball 25% wider per level. Base ball radius is 0.019 arena widths. Bigger balls hit bricks more easily and are harder to miss, though they can bounce off tight gaps differently.',
      perLevel: (n) => {
        const r = Math.min(0.044, 0.019 * (1 + n * 0.25));
        const pct = Math.round((r / 0.019) * 100);
        return `Ball size is ${pct}% of base${r >= 0.044 ? ' (radius cap reached)' : ''}.`;
      },
      notes: ['Ball radius caps at 0.044 arena widths (about 232% of base).', 'Hard cap is Lv 8 even with Overclock.']
    },
    slowerball: {
      desc: 'Lowers target ball speed by 0.13 arena widths per second per level. Base starting speed is 0.71 arena widths per second, and speed rises slightly with each stage and time spent in the stage. Slower balls give you more time to aim and catch coins.',
      perLevel: (n) => {
        const spd = Math.max(0.36, 0.71 - n * 0.13);
        return `-${(n * 0.13).toFixed(2)} speed. Stage 1 starting speed is ${spd.toFixed(2)} (${Math.round((spd / 0.71) * 100)}% of base).`;
      },
      notes: ['Ball speed never drops below 0.36 arena widths per second.']
    },
    extralife: {
      desc: 'Gives you save charges each stage that refill at the start of every new stage. When your last remaining ball drops off the bottom or exits an open wall, one charge is spent to bounce it back upward from above the paddle (or near the bottom edge). Charges show as bars under your paddle. With All or nothing active, a charge stops a combo reset from ending your run.',
      perLevel: (n) => `${n} save charge${n === 1 ? '' : 's'} per stage (refills every stage).`,
      notes: ['Safety bounce triggers before Extra life on bottom drops.', 'Only saves your last ball; spare balls in Multi ball drop without using a charge.']
    },
    multiball: {
      desc: 'Adds 1 extra ball at the start of every stage per level. Balls fan out from the paddle when launched. Each extra ball has its own pierce, color, and hit tracking. Dropping a spare ball does not end the stage or use an Extra life.',
      perLevel: (n) => `Start each stage with ${n + 1} balls (+${n} extra).`,
      notes: ['Required to unlock Full house, Ball flock, Ball repel, and Collider.']
    },
    coinmagnet: {
      desc: 'Pulls falling and sinking coins toward the center of your paddle. Higher levels pull from farther away and with stronger force. The pull turns off briefly while Still hands makes your paddle immaterial.',
      perLevel: (n) => {
        const range = Math.round((0.28 + n * 0.14) * 100);
        const pull = (2.3 + n * 1.3).toFixed(1);
        return `Pull range is ${range}% of playfield width; pull strength is ${pull}.`;
      },
      notes: ['Works on coins both above and below the bottom edge so sinking coins can still be saved.']
    },
    floaters: {
      desc: 'Keeps coins floating near the bottom edge before they sink out of reach. Once a coin drops below the bottom line, an upward push holds it there for 0.65 seconds per level. With Zero waste active, coins only reset your combo once they sink away for good.',
      perLevel: (n) => `Coins float at the bottom for ${(n * 0.65).toFixed(2)}s before sinking.`,
      notes: ['Also stops the end-of-stage timer from rushing down to 0.9s while coins remain.']
    },
    heavyair: {
      desc: 'Adds strong air drag to coins so they drift down much slower and spread less after brick breaks. Helps you catch big coin showers from high combos. Has no effect while Zero gravity removes gravity and drag.',
      perLevel: (n) => `Air drag factor is ${(0.14 + n * 1.9).toFixed(2)} (base is 0.14).`,
      notes: ['Slows both sideways and downward coin motion.']
    },
    autofinish: {
      desc: 'Automatically breaks the last remaining normal bricks in a stage once the count reaches your level. Bombs are ignored by this count and left intact. Auto-broken bricks still spawn coins and count as breaks.',
      perLevel: (n) => `Breaks the last ${n} normal brick${n === 1 ? '' : 's'} automatically.`,
      notes: ['Does not count bombs toward the remaining brick threshold.']
    },
    extrachoice: {
      desc: 'Adds 1 extra upgrade card to every post-stage shop menu per level. Your number of picks stays the same, so you simply see more options to pick from each time.',
      perLevel: (n) => `+${n} shop choice${n === 1 ? '' : 's'} per stage (base is 6 plus medal bonuses).`,
      notes: ['Hard cap is Lv 6 even with Overclock.']
    },
    overtime: {
      desc: 'Extends a normal 10-stage run so you can earn more upgrades and chase a higher score. Each new level adds more stages than the previous level (triangular growth: +1, then +2 more, then +3 more).',
      perLevel: (n) => {
        const bonus = (n * (n + 1)) / 2;
        return `+${n} stage${n === 1 ? '' : 's'} at this level (+${bonus} total, ${10 + bonus} stages in the run).`;
      },
      notes: ['Has no effect if Endless zen is active, since stages are already unlimited.']
    },
    overclock: {
      desc: 'Raises the normal max level of every upgrade by +1 per stack, including Overclock itself. Some upgrades still stop at a hard safety cap (such as 1-level toggle rules like All or nothing, Color match, and Endless zen).',
      perLevel: (n) => `Adds +${n} to max level of all upgrades (unless capped by a hard limit).`,
      notes: ['Unlocks Lv 2 effects on No left wall, No right wall, Low ceiling, Rising tint, Sticky coins, Coin warp, Wrap sides, and Wrap up.']
    },
    foresight: {
      desc: 'Shows extra planning information during a run and in menus. At Lv 1, you see the next 5 stages in the shop and build screen, exact HP numbers on bricks, and a longer launch aim line before starting each stage. Lv 2 switches bricks to outlined style so coins and balls behind them remain visible. Lv 3 adds live flight direction lines on moving balls.',
      perLevel: (n) => {
        if (n === 1) return 'Shows up to 5 upcoming stages, brick HP numbers, and a long launch aim line.';
        if (n === 2) return 'Also draws bricks as outlines and keeps HP numbers clear inside them.';
        return 'Also draws live flight direction lines on every moving ball.';
      },
      notes: ['Extra levels above Lv 1 require Overclock.']
    },
    forgiving: {
      desc: 'Ignores your first missed shot per stage per level. A missed shot happens when a ball hits the top wall and returns to the paddle without touching a brick while bricks remain. Forgiven misses keep your combo intact and do not count against the Accuracy medal. Safe ball trails turn cyan.',
      perLevel: (n) => `Forgives the first ${n} missed shot${n === 1 ? '' : 's'} each stage.`,
      notes: ['Resets at the start of every stage.']
    },
    extrarerolls: {
      desc: 'Adds extra shop rerolls every time the upgrade shop opens after a stage. Rerolls carry over if you do not spend them right away.',
      perLevel: (n) => `+${n} reroll${n === 1 ? '' : 's'} added after every cleared stage.`,
      notes: ['Hard cap is Lv 4 even with Overclock.']
    },
    cornershot: {
      desc: 'Lets your paddle slide 1 brick width past both the left and right playfield walls per level. Makes it much easier to catch steep wall-hugging coins and aim sharp angled shots into side columns.',
      perLevel: (n) => `Paddle can overhang each side wall by ${n} brick width${n === 1 ? '' : 's'}.`,
      notes: ['Works with Side gutter by overhanging past the moved-in walls.']
    }
  });
})();
