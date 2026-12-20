/* Long descriptions and per-level stats for combo upgrades (part 1) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    zerowaste: {
      desc: 'Adds combo on every brick break. If you miss any coin while normal bricks are still on the board, your combo resets. Without Floaters, the reset happens when a coin drops past the bottom line. With Floaters, it only happens if the coin sinks away below the screen.',
      perLevel: (n) => `+${n} combo per brick break. Resets on any missed coin while bricks remain.`,
      notes: ['Stops resetting once all normal bricks in the stage are cleared.']
    },
    notouch: {
      desc: 'Adds combo on every brick break, and resets your combo whenever a ball bounces off your paddle. Works well with Wrap up, Extra balls, pierce upgrades, or bouncing balls along the top.',
      perLevel: (n) => `+${n} combo per brick break. Resets on any paddle hit.`,
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Wrap up puts balls back above your paddle without counting as a paddle hit.']
    },
    lowceiling: {
      desc: 'Adds combo on every brick break, and resets your combo whenever a ball hits the top wall. At Lv 2 (with Overclock), the top wall goes away completely, so balls and coins can fly out the top and be lost.',
      perLevel: (n) => {
        if (n === 1) return '+1 combo per brick break. Resets on a top wall hit.';
        return `+${n} combo per brick break. Removes the top wall, so balls and coins can fly out.`;
      },
      notes: ['Hard cap is Lv 2.', 'With Wrap up, the top wall warps the ball and does not reset combo.']
    },
    noleftwall: {
      desc: 'Adds combo on every brick break, and resets your combo whenever a ball hits the left wall. At Lv 2 (with Overclock), the left wall goes away completely, so balls and coins can fly off the left side and be lost.',
      perLevel: (n) => {
        if (n === 1) return '+1 combo per brick break. Resets on a left wall hit.';
        return `+${n} combo per brick break. Removes the left wall, so balls and coins can fly out.`;
      },
      notes: ['Hard cap is Lv 2.', 'Launches your ball to the right at stage start to help avoid the left wall.', 'With Wrap sides, side walls warp the ball and do not reset combo.']
    },
    norightwall: {
      desc: 'Adds combo on every brick break, and resets your combo whenever a ball hits the right wall. At Lv 2 (with Overclock), the right wall goes away completely, so balls and coins can fly off the right side and be lost.',
      perLevel: (n) => {
        if (n === 1) return '+1 combo per brick break. Resets on a right wall hit.';
        return `+${n} combo per brick break. Removes the right wall, so balls and coins can fly out.`;
      },
      notes: ['Hard cap is Lv 2.', 'Launches your ball to the left at stage start to help avoid the right wall.', 'With Wrap sides, side walls warp the ball and do not reset combo.']
    },
    highground: {
      desc: 'Break upper rows before the bottom row. Each brick broken above the lowest row adds combo equal to the number of bricks left in that lowest row, times your level. Breaking a brick in the lowest row resets your combo. This rule turns off when only 1 row is left or when the lowest row is completely full across.',
      perLevel: (n) => `+${n}x the bricks left in the lowest row for each break above it. Resets if you break a brick in the lowest row.`,
      notes: ['Turns off when only 1 row of bricks is left or when the lowest row fills the whole width.']
    },
    rushhour: {
      desc: 'Adds combo on every brick break and starts a countdown timer. If too much time passes without breaking a brick while bricks are still left, your combo resets. Higher levels give more combo per break and a shorter timer.',
      perLevel: (n) => `+${n} combo per break. Resets after ${(5 / n).toFixed(2)}s with no brick break.`,
      notes: ['The timer stops once all normal bricks in the stage are cleared.']
    },
    coinallergy: {
      desc: 'Adds a lot of combo on every brick break, but catching a coin lowers your combo by your level times the coin value. Works well if you stay away from falling coins.',
      perLevel: (n) => `+${n * 3} combo per brick break. Catching a coin drops combo by ${n} per coin value.`,
      notes: ['Combo never drops below your Base floor.']
    },
    headstart: {
      desc: 'Starts every stage with extra combo. Once the ball launches and bricks are still left, your combo drops every second by your level. Break bricks fast before it fades.',
      perLevel: (n) => `Start each stage with +${n * 30} combo. Drops by ${n} combo per second.`,
      notes: ['Stacks on top of Base floor and Carryover.', 'Stops dropping once all normal bricks are cleared.']
    },
    paceyourself: {
      desc: 'Adds combo on each brick break as long as a ball does not break too many bricks between bounces. Both paddle hits and wall hits reset the count. Bomb blasts do not count as a ball break unless that ball hit a brick directly.',
      perLevel: (n) => `+${n * 2} combo per break. Resets if a ball breaks more than ${n * 2} bricks between bounces.`,
      notes: ['Hard cap is Lv 6, even with Overclock.']
    },
    colormatch: {
      desc: 'Breaking a brick that matches your ball color adds combo equal to how many other normal brick colors are still on the board. Breaking a wrong color resets your combo if any matching-color bricks are still left. Your ball always turns the color of the last normal brick it broke.',
      perLevel: () => 'Matching break adds (brick colors left - 1) combo. Wrong color resets combo while matching bricks remain.',
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Bombs, steel bricks, and explosion breaks never cause a wrong-color reset.']
    },
    spotlight: {
      desc: 'Adds combo whenever a brick breaks above your paddle width (any part of the brick lining up with your paddle). Breaking a brick outside your paddle width resets your combo. Bigger paddle makes the safe strip wider.',
      perLevel: () => '+1 combo per break above your paddle width. Resets if a brick breaks outside that strip.',
      notes: ['Hard cap is Lv 1, even with Overclock.']
    },
    bankshot: {
      desc: 'Bounce off walls before breaking a brick. Each wall bounce since the last paddle hit adds +1 combo on the next break (up to 3 per level). Breaking a brick straight from your paddle with no wall bounces resets your combo.',
      perLevel: (n) => `+1 combo per wall bounce before a break (max +${n * 3} per break). Direct hits reset combo.`,
      notes: ['Wall-wrap portals count as wall bounces.', 'Explosion breaks are skipped.']
    },
    rightflank: {
      desc: 'Adds combo on every brick break, and resets your combo if a ball hits the left side of a brick. Launches your ball angled right at stage start.',
      perLevel: (n) => `+${n} combo per break. Hitting the left side of a brick resets combo.`,
      notes: ['Explosion breaks are skipped.']
    },
    leftflank: {
      desc: 'Adds combo on every brick break, and resets your combo if a ball hits the right side of a brick. Launches your ball angled left at stage start.',
      perLevel: (n) => `+${n} combo per break. Hitting the right side of a brick resets combo.`,
      notes: ['Explosion breaks are skipped.']
    }
  });
})();
