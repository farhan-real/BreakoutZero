/* Long descriptions and per-level stats for coin upgrades (part 2) */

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
    luckypayout: {
      desc: 'Gives every caught coin a random chance to pay an extra +15% bonus value (minimum +1). Bonus coins also count toward your stage coin catch stats.',
      perLevel: (n) => {
        const pct = Math.min(40, n * 10);
        return `${pct}% chance per caught coin to add +15% bonus value (min +1).`;
      },
      notes: ['Hard cap is Lv 4 (40% max chance).']
    },
    twincoin: {
      desc: 'Doubles the value of coins spawned on a repeating counter inside each stage. Doubled coins glow bright pale gold so you can spot them in a shower.',
      perLevel: (n) => {
        const every = Math.max(2, 6 - n);
        const suf = every === 2 ? 'nd' : every === 3 ? 'rd' : 'th';
        return `Every ${every}${suf} coin spawned is worth 2x value.`;
      },
      notes: ['Hard cap is Lv 4 (every 2nd coin).', 'Counter resets at the start of each stage.']
    },
    ballsslowcoins: {
      desc: 'Any coin passing close to a ball (within 16% playfield width) receives a gentle upward lift, slowing its fall and keeping it suspended in the air longer.',
      perLevel: (n) => `Coins within 16% width of any ball gain ${(n * 0.45).toFixed(2)} upward lift.`,
      notes: ['Useful for juggling coins above your paddle.']
    },
    hueshift: {
      desc: 'When you catch a coin whose color matches your first (primary) ball color, its value increases by a percentage per level. Pairs well with Paint coins, Color match, and Color swap.',
      perLevel: (n) => `Coins matching your first ball color give +${n * 25}% value.`,
      notes: ['Applied before Lucky payout bonus checks.']
    },
    latebonus: {
      desc: 'Coins worth 10 or more gain extra value the instant they drop past the bottom edge of the playfield. Works great with Floaters and Coin magnet so you can rescue boosted coins.',
      perLevel: (n) => `Coins worth 10+ gain +${n * 15}% value when crossing the bottom edge.`,
      notes: ['Only triggers once per coin on its first drop past the bottom edge.']
    }
  });
})();
