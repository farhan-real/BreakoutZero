/* Long descriptions and per-level stats for paddle and safety upgrades */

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
    autofinish: {
      desc: 'Automatically breaks the last remaining normal bricks in a stage once the count reaches your level. Bombs are ignored by this count and left intact. Auto-broken bricks still spawn coins and count as breaks.',
      perLevel: (n) => `Breaks the last ${n} normal brick${n === 1 ? '' : 's'} automatically.`,
      notes: ['Does not count bombs toward the remaining brick threshold.']
    },
    forgiving: {
      desc: 'Ignores your first missed shot per stage per level. A missed shot happens when a ball hits the top wall and returns to the paddle without touching a brick while bricks remain. Forgiven misses keep your combo intact and do not count against the Accuracy medal. Safe ball trails turn cyan.',
      perLevel: (n) => `Forgives the first ${n} missed shot${n === 1 ? '' : 's'} each stage.`,
      notes: ['Resets at the start of every stage.']
    },
    cornershot: {
      desc: 'Lets your paddle slide 1 brick width past both the left and right playfield walls per level. Makes it much easier to catch steep wall-hugging coins and aim sharp angled shots into side columns.',
      perLevel: (n) => `Paddle can overhang each side wall by ${n} brick width${n === 1 ? '' : 's'}.`,
      notes: ['Works with Side gutter by overhanging past the moved-in walls.']
    },
    catchandaim: {
      desc: 'Briefly holds a ball onto your paddle when it lands so you can slide left or right before it launches. The launch angle matches where the ball sits on the paddle (center shoots straight up, outer edges shoot angled). Has a 1.6s cooldown per ball so it never freezes rapid volleys.',
      perLevel: (n) => `Holds the ball for ${(0.25 + (n - 1) * 0.2).toFixed(2)}s on catch (1.6s cooldown).`,
      notes: ['Hard cap is Lv 2.', 'Only activates while bricks remain alive.']
    },
    safetybounce: {
      desc: 'Gives you bottom-edge rescue bounces each stage. When a ball falls past the bottom edge, it bounces straight back upward instead of being lost. Triggers before Extra life and does not cost an Extra life charge. Only rescues bottom drops, not balls flying out of open side or top walls.',
      perLevel: (n) => `Bounces a dropped ball back ${n} time${n === 1 ? '' : 's'} per stage.`,
      notes: ['Resets at the start of every stage.', 'Does not trigger Martyr or Second wave since the ball is not lost.']
    },
    gentlelaunch: {
      desc: 'Lowers target ball speed by 0.11 arena widths per second during the opening seconds of every stage. Gives you a calm start to line up your first breaks and avoid early missed shots.',
      perLevel: (n) => `-0.11 ball speed for the first ${n >= 2 ? 7 : 4}s of each stage.`,
      notes: ['Stacks with Slower ball; speed floor stays at 0.36.']
    },
    foundationsacrifice: {
      desc: 'Makes Extra life saves fight back. Whenever an Extra life saves your last ball, it fires a wave that destroys every brick in the lowest remaining row (dealing 99 damage to each).',
      perLevel: () => 'Extra life save clears the lowest remaining brick row.',
      notes: ['Requires Extra life.', 'Triggers on ball-drop saves. All or nothing saves do not trigger it.']
    },
    splitshot: {
      desc: 'Copies your ball into two on the first paddle hits of each stage. Split balls fan out at an angle (widened by Wide spread) and inherit the original ball speed and perks. Stops splitting if you hit the 24-ball cap.',
      perLevel: (n) => `First ${n} paddle hit${n === 1 ? '' : 's'} per stage copy the ball into two.`,
      notes: ['Hard cap is Lv 2.', 'Resets at the start of every stage.']
    }
  });
})();
