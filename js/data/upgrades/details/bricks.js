/* Long descriptions and per-level stats for bricks and color upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    armoredtops: {
      desc: 'Reduces damage when a ball hits the top face of a brick, cutting damage in half per level. Keeps balls bouncing above the brick formation longer to rack up upper hits.',
      perLevel: (n) => {
        const pct = Math.round(100 / Math.pow(2, n));
        return `Top-face hits deal ${pct}% damage (1/${Math.pow(2, n)}).`;
      },
      notes: ['Hard cap is Lv 3.', 'Does not reduce damage against bombs.']
    },
    secondwave: {
      desc: 'Whenever a ball is permanently lost (not saved by Safety bounce or Extra life), half of the broken bricks in this stage revive at full HP and you gain bonus combo. Reviving bricks give you more coins to farm from the same stage.',
      perLevel: (n) => `Ball loss revives 50% of broken bricks (at least 1) and adds +${n * 10} combo.`,
      notes: ['Only triggers when a ball actually leaves play without being saved.']
    },
    armorbreaker: {
      desc: 'Makes steel bricks much easier to crack and far more rewarding. Each hit against a steel brick deals bonus damage, and broken steel bricks multiply their coin drop.',
      perLevel: (n) => `Steel bricks take +${n} damage and drop ${n * 2}x coins.`,
      notes: ['Bonus damage adds after normal hit modifiers (like Top slam or Sweet spot).']
    },
    brittlehits: {
      desc: 'When you hit a multi-HP brick without breaking it, it lowers the HP of every touching multi-HP brick (all 8 neighbors) by 1 HP, down to a minimum of 1 HP. Only triggers once per ball between paddle hits.',
      perLevel: () => 'First non-lethal hit per volley drops touching multi-HP bricks by 1 HP (min 1).',
      notes: ['Only affects non-bomb bricks that have more than 1 HP left.', 'Helpful with Sturdy bricks.']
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
    steelbloom: {
      desc: 'When you break a brick directly beside a steel brick (up, down, left, right), that steel brick turns into a 1-HP yellow normal brick right away. Diagonal steel bricks are not affected.',
      perLevel: () => 'Direct breaks convert side-adjacent steel bricks into 1-HP yellow bricks.',
      notes: ['Helps clear steel walls without needing Armor breaker.']
    }
  });
})();
