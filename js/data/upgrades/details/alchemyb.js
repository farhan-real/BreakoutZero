/* Long descriptions and per-level stats for alchemy plus and extra upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    twincoin: {
      desc: 'Doubles the value of coins spawned on a repeating counter inside each stage. Doubled coins glow bright pale gold so you can spot them in a shower.',
      perLevel: (n) => {
        const every = Math.max(2, 6 - n);
        const suf = every === 2 ? 'nd' : every === 3 ? 'rd' : 'th';
        return `Every ${every}${suf} coin spawned is worth 2x value.`;
      },
      notes: ['Hard cap is Lv 4 (every 2nd coin).', 'Counter resets at the start of each stage.']
    },
    steeltogold: {
      desc: 'Whenever a coin hits a steel brick, it turns that steel brick into a 1-HP yellow normal brick. At Lv 2 and above, the coin also gains +1 value each time it transforms a steel brick.',
      perLevel: (n) => n >= 2 ? 'Coins turn steel into 1-HP yellow bricks and gain +1 value.' : 'Coins turn steel bricks into 1-HP yellow bricks.',
      notes: ['Works cleanly with Ghost coins too.']
    },
    splashcoat: {
      desc: 'Each direct brick break has a chance to paint its 4 side neighbors (up, down, left, right) to match the broken brick color. Diagonal bricks, steel, and bombs are ignored.',
      perLevel: (n) => {
        const pct = Math.min(90, 30 * n);
        return `${pct}% chance on direct break to paint up, down, left, and right neighbors.`;
      },
      notes: ['Chance caps at 90%.']
    },
    prismburst: {
      desc: 'Every 10th direct brick break picks up to 3 random intact normal bricks anywhere on the board and paints them to match the broken brick color.',
      perLevel: () => 'Every 10th direct break paints up to 3 random normal bricks.',
      notes: ['Steel bricks and bombs are skipped.']
    },
    ballsslowcoins: {
      desc: 'Any coin passing close to a ball (within 16% playfield width) receives a gentle upward lift, slowing its fall and keeping it suspended in the air longer.',
      perLevel: (n) => `Coins within 16% width of any ball gain ${(n * 0.45).toFixed(2)} upward lift.`,
      notes: ['Useful for juggling coins above your paddle.']
    },
    gildedblast: {
      desc: 'Every bomb explosion spawns extra bonus gold coins straight from the blast center. Works well with Bomb planter, Aftershock, and Cluster bomb.',
      perLevel: (n) => `Each bomb blast drops +${n * 4} bonus coins.`,
      notes: ['Bonus coins use your normal coin value multipliers.']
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
    },
    steelbloom: {
      desc: 'When you break a brick directly beside a steel brick (up, down, left, right), that steel brick turns into a 1-HP yellow normal brick right away. Diagonal steel bricks are not affected.',
      perLevel: () => 'Direct breaks convert side-adjacent steel bricks into 1-HP yellow bricks.',
      notes: ['Helps clear steel walls without needing Armor breaker.']
    }
  });
})();
