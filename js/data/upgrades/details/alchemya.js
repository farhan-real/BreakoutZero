/* Long descriptions and per-level stats for core alchemy upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    zerogravity: {
      desc: 'Removes coin gravity and air drag so coins float freely and bounce off walls and bricks with 96% elasticity until you catch them or pull them in. Also slightly lowers coin launch weight.',
      perLevel: (n) => `No coin gravity or drag. Bounce keep is 96%. Coin weight factor is ${Math.round((5 / (5 + n)) * 100)}%.`,
      notes: ['Pairs very well with Coin magnet and Paddle helper.']
    },
    ghostcoins: {
      desc: 'Lets coins pass straight through intact bricks instead of bouncing off them. Higher levels let coins glide through bricks faster with less drag. Paint coins, Sticky coins, and Steel to gold still trigger while passing through.',
      perLevel: (n) => `Coins pass through bricks with drag rate ${(2.4 / n).toFixed(2)} (lower means faster pass-through).`,
      notes: ['Helpful on dense levels so coins do not get trapped on upper rows.']
    },
    stickycoins: {
      desc: 'Colors spawned coins to match their brick and makes them stick to matching-color normal bricks on contact. Stuck coins drop once that brick breaks or a bomb blast shakes them free. At Lv 2 (via Overclock), coins stick to any normal brick color.',
      perLevel: (n) => n >= 2 ? 'Coins stick to any normal brick color until broken or blasted.' : 'Coins stick to matching-color normal bricks until broken or blasted.',
      notes: ['Does not stick to bombs.']
    },
    ballsattractcoins: {
      desc: 'Coins curve toward whichever ball is closest to them (within 42% playfield width). Keeps coins suspended up near the action longer.',
      perLevel: (n) => `Coins pull toward the nearest ball within 42% width (strength ${(n * 1.5).toFixed(1)}).`,
      notes: ['Useful with Coin allergy when you want to keep coins away from the paddle.']
    },
    bricksattractcoins: {
      desc: 'Intact bricks gently pull nearby coins (within 2 grid cells) toward them. Holds coins up inside the brick formation longer.',
      perLevel: (n) => `Nearby bricks pull coins inward (multiplier ${n}x within 2 cells).`,
      notes: ['Only affects coins above 1.05 arena heights.']
    },
    coinwarp: {
      desc: 'Whenever a coin bounces off a brick, it instantly warps to the position of the nearest ball. At Lv 2 (via Overclock), coins also warp to the nearest ball when bouncing off walls.',
      perLevel: (n) => n >= 2 ? 'Coins warp to the nearest ball on brick or wall hits.' : 'Coins warp to the nearest ball on brick hits.',
      notes: ['Leaves a short purple spark burst at the warp origin.']
    },
    coinrain: {
      desc: 'Spawns every dropped coin along the top edge of the playfield falling downward instead of exploding out of the broken brick. Creates piles of coins above intact upper rows.',
      perLevel: () => 'All coins spawn at the top wall with gentle downward velocity.',
      notes: ['Hard cap is Lv 1 even with Overclock.']
    },
    helium: {
      desc: 'Changes coin gravity whenever a coin sits outside your paddle width (above the bottom area). Coins above your paddle fall normally so you can catch them, while off-side coins slow down or float upward until you move underneath.',
      perLevel: (n) => {
        if (n === 1) return 'Off-side coins fall 65% slower (35% gravity).';
        if (n === 2) return 'Off-side coins float slowly upward (-24% net gravity).';
        const liftPct = Math.round((0.55 + (n - 3) * 0.3) * 100);
        return `Off-side coins rise fast upward (-${liftPct}% net gravity).`;
      },
      notes: ['Slide your paddle under a floating coin to let gravity drop it to you.']
    },
    paintcoins: {
      desc: 'Colors spawned coins to match their brick. Each coin can paint normal bricks it touches to match the coin color, spending 1 stain charge per painted brick.',
      perLevel: (n) => `Each coin paints the first ${n} normal brick${n === 1 ? '' : 's'} it touches.`,
      notes: ['Pairs very well with Rainbow and Color match.']
    },
    risingtint: {
      desc: 'Whenever you break a normal brick, paints every normal brick in the same column above it to match that brick color. At Lv 2 (via Overclock), paints every normal brick in the same row too.',
      perLevel: (n) => n >= 2 ? 'Breaking a brick paints all bricks above it and in the same row.' : 'Breaking a brick paints all normal bricks above it in the same column.',
      notes: ['Hard cap is Lv 2.', 'Bombs and steel bricks are skipped.']
    },
    colorcoat: {
      desc: 'After each paddle hit, the first wrong-color normal brick hit(s) repaint that brick to match your ball color instead of dealing damage. Charges refill on every paddle hit.',
      perLevel: (n) => `First ${n} wrong-color hit${n === 1 ? '' : 's'} after a paddle hit paint${n === 1 ? 's' : ''} instead of breaking.`,
      notes: ['Helps protect Color match combos from accidental wrong-color breaks.']
    },
    rainbow: {
      desc: 'Gives every brick break a chance (formula: level / (1 + level)) to spawn coins cycling through rainbow colors. Pairs nicely with Paint coins to recolor the board.',
      perLevel: (n) => {
        const pct = Math.round((n / (1 + n)) * 100);
        return `${pct}% of coin bursts cycle through rainbow colors.`;
      },
      notes: ['Approaches 100% slowly with diminishing gains.']
    },
    discoball: {
      desc: 'Every time a ball hits a wall (or wraps through a wall portal), it switches to the next color in the 8-color rainbow cycle. Overrides normal brick-break color syncing.',
      perLevel: () => 'Wall bounces cycle the ball through 8 rainbow colors.',
      notes: ['Hard cap is Lv 1 even with Overclock.']
    },
    respawn: {
      desc: 'Broken normal bricks have a diminishing chance (formula: 1 - 1.5 / (1 + level)) to regenerate at full HP after a short countdown. Converging sparks telegraph where each brick will return.',
      perLevel: (n) => {
        const pct = Math.round(Math.max(0, Math.min(1, 1 - 1.5 / (1 + n))) * 1000) / 10;
        const sec = (3 / n).toFixed(2);
        return `${pct}% chance for broken bricks to return after ${sec}s.`;
      },
      notes: ['Pending respawns cancel automatically if you clear all remaining bricks in the stage.']
    },
    luckypayout: {
      desc: 'Gives every caught coin a random chance to pay an extra +15% bonus value (minimum +1). Bonus coins also count toward your stage coin catch stats.',
      perLevel: (n) => {
        const pct = Math.min(40, n * 10);
        return `${pct}% chance per caught coin to add +15% bonus value (min +1).`;
      },
      notes: ['Hard cap is Lv 4 (40% max chance).']
    },
    endlesszen: {
      desc: 'Removes the stage limit and disables post-stage shop menus, locking in your current build for an endless run. Ball speed grows much slower across stages (11x slower per-stage ramp, 5x slower per-stage time ramp).',
      perLevel: () => 'Unlimited stages, no shop menus, much slower speed ramp.',
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Overrides Overtime.']
    }
  });
})();
