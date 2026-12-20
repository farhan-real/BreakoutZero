/* Long descriptions and per-level stats for paddle and safety upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    biggerpaddle: {
      desc: 'Makes your paddle wider by 1/12 of the playfield width per level. The starting paddle is 3/12 (25%) of the playfield wide. A wider paddle also widens the strip above your paddle used by Spotlight, Sweet spot, Helium, and Gentle bounce.',
      perLevel: (n) => {
        const slots = Math.min(12, 3 + n);
        return `Paddle width is ${slots}/12 (${Math.round((slots / 12) * 100)}%, +${n}/12 from base).`;
      },
      notes: ['Width stops at 12/12 (the full playfield width).', 'Smaller paddle takes away 1/12 per level from the same total.']
    },
    biggerball: {
      desc: 'Makes every ball 25% wider per level. Starting ball radius is 0.019 arena widths. Bigger balls hit bricks more easily and are harder to miss, though they bounce off tight gaps differently.',
      perLevel: (n) => {
        const r = Math.min(0.044, 0.019 * (1 + n * 0.25));
        const pct = Math.round((r / 0.019) * 100);
        return `Ball size is ${pct}% of base${r >= 0.044 ? ' (radius cap reached)' : ''}.`;
      },
      notes: ['Ball radius stops at 0.044 arena widths (about 232% of base).', 'Hard cap is Lv 8, even with Overclock.']
    },
    slowerball: {
      desc: 'Lowers target ball speed by 0.13 arena widths per second per level. Starting speed is 0.71 arena widths per second, and speed rises slightly on later stages and over time inside each stage.',
      perLevel: (n) => {
        const spd = Math.max(0.36, 0.71 - n * 0.13);
        return `-${(n * 0.13).toFixed(2)} speed. Stage 1 starting speed is ${spd.toFixed(2)} (${Math.round((spd / 0.71) * 100)}% of base).`;
      },
      notes: ['Ball speed never drops below 0.36 arena widths per second.']
    },
    extralife: {
      desc: 'Gives you save charges that refill at the start of every stage. If your last ball falls off the bottom or leaves through an open wall, one charge bounces it back up from above your paddle (or near the bottom edge). Charges show as bars under your paddle. With All or nothing, a charge stops a combo reset from ending your run.',
      perLevel: (n) => `${n} save charge${n === 1 ? '' : 's'} per stage (refills every stage).`,
      notes: ['Safety bounce triggers before Extra life on bottom drops.', 'Only saves your last ball. Spare balls in Multi ball drop without using a charge.']
    },
    multiball: {
      desc: 'Adds 1 extra ball at the start of every stage per level. Balls spread out from your paddle on launch. Each ball has its own pierce charges, color, and hit tracking. Losing a spare ball does not end the stage or use an Extra life.',
      perLevel: (n) => `Start each stage with ${n + 1} balls (+${n} extra).`,
      notes: ['Needed to unlock Full house, Ball flock, Ball repel, and Collider.']
    },
    autofinish: {
      desc: 'Breaks the last few normal bricks in a stage on its own once the count reaches your level. Bombs are skipped and left alone. These auto-broken bricks still drop coins and count as breaks.',
      perLevel: (n) => `Breaks the last ${n} normal brick${n === 1 ? '' : 's'} on its own.`,
      notes: ['Bombs are not counted toward the remaining brick number.']
    },
    forgiving: {
      desc: 'Ignores your first missed shots each stage (1 per level). A missed shot is when a ball hits the top wall and comes back to your paddle without hitting any brick while bricks remain. Forgiven misses keep your combo and do not hurt your Accuracy medal. Safe ball trails turn cyan.',
      perLevel: (n) => `Ignores the first ${n} missed shot${n === 1 ? '' : 's'} each stage.`,
      notes: ['Resets at the start of every stage.']
    },
    cornershot: {
      desc: 'Lets your paddle move 1 brick width past both the left and right walls per level. Helpful for catching coins along the walls and hitting sharp angles into side columns.',
      perLevel: (n) => `Paddle can go ${n} brick width${n === 1 ? '' : 's'} past each side wall.`,
      notes: ['Works with Side gutter by moving past the moved-in walls.']
    },
    catchandaim: {
      desc: 'Holds a ball on your paddle for a moment when it lands so you can move left or right before it launches. The launch angle matches where the ball sits on the paddle (center shoots straight up, edges shoot angled). Has a 1.6s cooldown per ball.',
      perLevel: (n) => `Holds the ball for ${(0.25 + (n - 1) * 0.2).toFixed(2)}s on catch (1.6s cooldown).`,
      notes: ['Hard cap is Lv 2.', 'Only turns on while bricks are still left.']
    },
    safetybounce: {
      desc: 'Gives you bottom-edge save bounces each stage. When a ball drops past the bottom edge, it bounces straight back up and is not lost. Triggers before Extra life and does not use an Extra life charge. Only saves bottom drops, not balls leaving through open side or top walls.',
      perLevel: (n) => `Bounces a dropped ball back ${n} time${n === 1 ? '' : 's'} per stage.`,
      notes: ['Resets at the start of every stage.', 'Does not trigger Martyr or Second wave because the ball is not lost.']
    },
    gentlelaunch: {
      desc: 'Lowers target ball speed by 0.11 arena widths per second during the first few seconds of each stage. Gives you more time for your opening shots.',
      perLevel: (n) => `-0.11 ball speed for the first ${n >= 2 ? 7 : 4}s of each stage.`,
      notes: ['Stacks with Slower ball. Minimum speed stays at 0.36.']
    },
    foundationsacrifice: {
      desc: 'When an Extra life saves your last ball, a wave breaks every brick in the lowest remaining row (99 damage each).',
      perLevel: () => 'Extra life save clears the lowest brick row left.',
      notes: ['Needs Extra life to unlock.', 'Triggers on ball-drop saves. All or nothing saves do not trigger it.']
    },
    splitshot: {
      desc: 'Splits your ball into two on the first paddle hits of each stage. The new balls fan out at an angle (wider with Wide spread) and keep the original ball speed and upgrades. Stops splitting once you hit the 24-ball cap.',
      perLevel: (n) => `First ${n} paddle hit${n === 1 ? '' : 's'} per stage split the ball into two.`,
      notes: ['Hard cap is Lv 2.', 'Resets at the start of every stage.']
    }
  });
})();
