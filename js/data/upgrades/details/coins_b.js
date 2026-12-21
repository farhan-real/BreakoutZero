/* Long descriptions and per-level stats for coin upgrades (part 2) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    zerogravity: {
      desc: 'Turns off gravity and air drag for coins. Coins float and bounce off walls and bricks, keeping 96% of their speed on each bounce until you catch or pull them in. Also lowers how strongly coins launch out of broken bricks.',
      perLevel: (n) => `No coin gravity or drag. Keeps 96% bounce speed. Launch weight is ${Math.round((5 / (5 + n)) * 100)}%.`,
      notes: ['Works well with Coin magnet and Paddle helper.']
    },
    ghostcoins: {
      desc: 'Coins pass straight through bricks. Higher levels let them glide through faster with less slowdown. Paint coins, Sticky coins, and Steel to gold still work as coins pass through.',
      perLevel: (n) => `Coins pass through bricks with drag ${(2.4 / n).toFixed(2)} (lower is faster).`,
      notes: ['Helpful on dense stages so coins do not get stuck on top rows.']
    },
    stickycoins: {
      desc: 'Coins take on their brick color and stick to matching-color normal bricks they touch. They drop when that brick breaks or a bomb blast shakes them loose. At Lv 2 (with Overclock), coins stick to any normal brick color.',
      perLevel: (n) => n >= 2 ? 'Coins stick to any normal brick color until broken or blasted.' : 'Coins stick to matching-color normal bricks until broken or blasted.',
      notes: ['Coins do not stick to bombs.']
    },
    ballsattractcoins: {
      desc: 'Coins pull toward the nearest ball if that ball is within 42% of playfield width. This keeps coins up in the air near the balls longer.',
      perLevel: (n) => `Coins pull toward the nearest ball within 42% width (strength ${(n * 1.5).toFixed(1)}).`,
      notes: ['Helpful with Coin allergy if you want to keep coins away from your paddle.']
    },
    bricksattractcoins: {
      desc: 'Bricks still on the board gently pull nearby coins (within 2 grid cells) toward them. This keeps coins up inside the bricks longer.',
      perLevel: (n) => `Nearby bricks pull coins in (${n}x strength within 2 cells).`,
      notes: ['Only affects coins above 1.05 arena heights.']
    },
    coinwarp: {
      desc: 'When a coin bounces off a brick, it jumps straight to the nearest ball. At Lv 2 (with Overclock), coins also jump to the nearest ball when they bounce off walls.',
      perLevel: (n) => n >= 2 ? 'Coins jump to the nearest ball on brick or wall hits.' : 'Coins jump to the nearest ball on brick hits.',
      notes: ['Leaves a short purple spark flash where the coin jumped from.']
    },
    coinrain: {
      desc: 'All dropped coins spawn along the top wall falling down. They do not burst out of the broken brick. Coins can pile up above top brick rows.',
      perLevel: () => 'All coins spawn at the top wall moving slowly downward.',
      notes: ['Hard cap is Lv 1, even with Overclock.']
    },
    helium: {
      desc: 'Changes how fast coins fall when they are not directly above your paddle (and still above the bottom area), and pulls them inward into your paddle width. Coins above your paddle fall normally so you can catch them.',
      perLevel: (n) => {
        if (n === 1) return 'Coins to the side pull inward and fall 65% slower (35% gravity).';
        if (n === 2) return 'Coins to the side pull inward and float slowly upward (-24% gravity).';
        const liftPct = Math.round((0.55 + (n - 3) * 0.3) * 100);
        return `Coins to the side pull inward and rise quickly upward (-${liftPct}% gravity).`;
      },
      notes: ['Coins drift inward until they enter your paddle width, then fall normally.']
    },
    luckypayout: {
      desc: 'Each coin you catch has a random chance to pay an extra 15% value (at least +1). This bonus also counts toward your stage coin catch stats.',
      perLevel: (n) => {
        const pct = Math.min(40, n * 10);
        return `${pct}% chance per caught coin to add +15% value (min +1).`;
      },
      notes: ['Hard cap is Lv 4 (40% max chance).']
    },
    twincoin: {
      desc: 'Doubles the value of coins spawned on a repeating count in each stage. Doubled coins glow bright pale gold so you can spot them easily.',
      perLevel: (n) => {
        const every = Math.max(2, 6 - n);
        const suf = every === 2 ? 'nd' : every === 3 ? 'rd' : 'th';
        return `Every ${every}${suf} coin spawned is worth 2x value.`;
      },
      notes: ['Hard cap is Lv 4 (every 2nd coin).', 'The count resets at the start of each stage.']
    },
    ballsslowcoins: {
      desc: 'Any coin within 16% of playfield width from a ball gets a gentle upward push, slowing its fall and keeping it in the air longer.',
      perLevel: (n) => `Coins within 16% width of any ball get ${(n * 0.45).toFixed(2)} upward push.`,
      notes: ['Helpful for keeping coins in the air above your paddle.']
    },
    hueshift: {
      desc: 'When you catch a coin that matches your first ball color, it pays extra value. Works well with Paint coins, Color match, and Color swap.',
      perLevel: (n) => `Coins matching your first ball color pay +${n * 25}% value.`,
      notes: ['Applied before Lucky payout checks.']
    },
    latebonus: {
      desc: 'Coins worth 10 or more gain extra value the moment they cross past the bottom edge of the playfield. Works well with Floaters and Coin magnet so you can still catch them.',
      perLevel: (n) => `Coins worth 10+ gain +${n * 15}% value when passing the bottom edge.`,
      notes: ['Only happens once per coin, on the first time it drops past the bottom edge.']
    }
  });
})();
