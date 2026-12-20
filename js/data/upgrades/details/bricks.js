/* Long descriptions and per-level stats for bricks and color upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    armoredtops: {
      desc: 'Cuts damage in half for each level when a ball hits the top side of a brick. Balls stay bouncing above the bricks longer so you can get more hits up top.',
      perLevel: (n) => {
        const pct = Math.round(100 / Math.pow(2, n));
        return `Top-side hits deal ${pct}% damage (1/${Math.pow(2, n)}).`;
      },
      notes: ['Hard cap is Lv 3.', 'Does not lower damage to bombs.']
    },
    secondwave: {
      desc: 'When you lose a ball for good (not saved by Safety bounce or Extra life), half of the broken bricks in this stage come back at full HP and you get bonus combo. The revived bricks drop more coins when you break them again.',
      perLevel: (n) => `Losing a ball brings back 50% of broken bricks (at least 1) and adds +${n * 10} combo.`,
      notes: ['Only triggers when a ball leaves play without being saved.']
    },
    armorbreaker: {
      desc: 'Hits against steel bricks deal extra damage, and breaking a steel brick multiplies the coins it drops.',
      perLevel: (n) => `Steel bricks take +${n} damage and drop ${n * 2}x coins.`,
      notes: ['The extra damage is added after normal hit bonuses like Top slam or Sweet spot.']
    },
    brittlehits: {
      desc: 'When a ball hits a multi-HP brick and does not break it, every multi-HP brick touching it (all 8 sides and corners) loses 1 HP, down to a minimum of 1 HP. This only happens once per ball between paddle hits.',
      perLevel: () => 'First non-breaking hit per paddle bounce lowers touching multi-HP bricks by 1 HP (min 1).',
      notes: ['Only affects non-bomb bricks that have more than 1 HP left.', 'Helpful with Sturdy bricks.']
    },
    paintcoins: {
      desc: 'Coins take on the color of the brick that dropped them. As a coin moves, it paints the first normal bricks it touches to match its own color.',
      perLevel: (n) => `Each coin paints the first ${n} normal brick${n === 1 ? '' : 's'} it touches.`,
      notes: ['Works well with Rainbow and Color match.']
    },
    risingtint: {
      desc: 'Breaking a normal brick paints every normal brick above it in the same column to match its color. At Lv 2 (with Overclock), it also paints every normal brick in the same row.',
      perLevel: (n) => n >= 2 ? 'Breaking a brick paints all normal bricks above it and in the same row.' : 'Breaking a brick paints all normal bricks above it in the same column.',
      notes: ['Hard cap is Lv 2.', 'Bombs and steel bricks are skipped.']
    },
    colorcoat: {
      desc: 'After each paddle hit, when a ball hits a normal brick of the wrong color, the first hits repaint that brick to match the ball color with no damage done. Charges refill every time a ball hits your paddle.',
      perLevel: (n) => `First ${n} wrong-color hit${n === 1 ? '' : 's'} after a paddle hit paint${n === 1 ? 's' : ''} the brick with no damage.`,
      notes: ['Helps keep Color match combos alive when you hit the wrong color by mistake.']
    },
    rainbow: {
      desc: 'Gives every brick break a chance to drop coins in cycling rainbow colors. Formula: level / (1 + level). Higher levels raise the chance, getting closer to 100% in smaller steps.',
      perLevel: (n) => {
        const pct = Math.round((n / (1 + n)) * 100);
        return `${pct}% of coin drops cycle through rainbow colors.`;
      },
      notes: ['At Lv 1 the chance is 50%, at Lv 2 it is 67%, at Lv 3 it is 75%.', 'Works well with Paint coins to recolor the board.']
    },
    discoball: {
      desc: 'Each time a ball hits a wall (or wraps through a wall portal), it switches to the next color in the 8-color rainbow loop. This overrides normal color matching from broken bricks.',
      perLevel: () => 'Wall bounces cycle the ball through 8 rainbow colors.',
      notes: ['Hard cap is Lv 1, even with Overclock.']
    },
    respawn: {
      desc: 'Broken normal bricks have a chance to grow back at full HP after a short wait. Formula for the chance: 1 - 1.5 / (1 + level). Sparks pull together where each brick will come back.',
      perLevel: (n) => {
        const pct = Math.round(Math.max(0, Math.min(1, 1 - 1.5 / (1 + n))) * 1000) / 10;
        const sec = (3 / n).toFixed(2);
        return `${pct}% chance for broken bricks to come back after ${sec}s.`;
      },
      notes: ['At Lv 1 the chance is 25%, at Lv 2 it is 50%, at Lv 3 it is 62.5%, and gains get smaller each level.', 'Waiting bricks cancel automatically if you clear all remaining bricks in the stage.']
    },
    steeltogold: {
      desc: 'When a coin touches a steel brick, the steel brick turns into a 1-HP yellow normal brick. At Lv 2 and above, the coin also gets +1 value each time it changes a steel brick.',
      perLevel: (n) => n >= 2 ? 'Coins turn steel bricks into 1-HP yellow bricks and gain +1 value.' : 'Coins turn steel bricks into 1-HP yellow bricks.',
      notes: ['Also works with Ghost coins.']
    },
    splashcoat: {
      desc: 'Each direct brick break has a chance to paint the bricks touching its top, bottom, left, and right sides to match its color. Corner bricks, steel bricks, and bombs are skipped.',
      perLevel: (n) => {
        const pct = Math.min(90, 30 * n);
        return `${pct}% chance on a direct break to paint up, down, left, and right neighbors.`;
      },
      notes: ['Chance stops at 90%.']
    },
    prismburst: {
      desc: 'Every 10th direct brick break picks up to 3 random normal bricks anywhere on the board and paints them to match the broken brick color.',
      perLevel: () => 'Every 10th direct break paints up to 3 random normal bricks.',
      notes: ['Steel bricks and bombs are skipped.']
    },
    steelbloom: {
      desc: 'Breaking a brick right next to a steel brick (up, down, left, or right) turns that steel brick into a 1-HP yellow normal brick right away. Corner steel bricks do not change.',
      perLevel: () => 'Direct breaks turn side-touching steel bricks into 1-HP yellow bricks.',
      notes: ['Helps clear steel walls without needing Armor breaker.']
    }
  });
})();
