/* Long descriptions and per-level stats for core combo upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    zerowaste: {
      desc: 'Raises your combo on every brick break, and resets your combo if any coin is missed while bricks remain alive. Without Floaters, the reset happens as soon as a coin crosses the bottom line. With Floaters active, the reset only happens if the coin sinks away below the screen.',
      perLevel: (n) => `+${n} combo per brick break. Resets on any missed coin while bricks remain.`,
      notes: ['Ignored once all normal bricks in the stage are cleared.']
    },
    notouch: {
      desc: 'Raises your combo on every brick break, and resets your combo whenever a ball bounces off your paddle. Strong when paired with Wrap up, Extra balls, Pierce upgrades, or Top bounce tactics.',
      perLevel: (n) => `+${n} combo per brick break. Resets on any paddle hit.`,
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Wrap up sends balls back above your paddle without triggering a paddle hit.']
    },
    lowceiling: {
      desc: 'Raises your combo on every brick break, and resets your combo whenever a ball hits the top wall. At Lv 2 (unlocked with Overclock), the top wall disappears completely so balls and coins can fly out the top and be lost.',
      perLevel: (n) => {
        if (n === 1) return '+1 combo per brick break. Resets on top wall hit.';
        return `+${n} combo per brick break. Removes the top wall; balls and coins can fly out.`;
      },
      notes: ['Hard cap is Lv 2.', 'With Wrap up active, top wall warps instead of resetting combo.']
    },
    noleftwall: {
      desc: 'Raises your combo on every brick break, and resets your combo whenever a ball hits the left wall. At Lv 2 (unlocked with Overclock), the left wall disappears completely so balls and coins can fly off the left side and be lost.',
      perLevel: (n) => {
        if (n === 1) return '+1 combo per brick break. Resets on left wall hit.';
        return `+${n} combo per brick break. Removes the left wall; balls and coins can fly out.`;
      },
      notes: ['Hard cap is Lv 2.', 'Starts your ball launched to the right to help avoid the left wall.', 'With Wrap sides active, side walls warp instead of resetting combo.']
    },
    norightwall: {
      desc: 'Raises your combo on every brick break, and resets your combo whenever a ball hits the right wall. At Lv 2 (unlocked with Overclock), the right wall disappears completely so balls and coins can fly off the right side and be lost.',
      perLevel: (n) => {
        if (n === 1) return '+1 combo per brick break. Resets on right wall hit.';
        return `+${n} combo per brick break. Removes the right wall; balls and coins can fly out.`;
      },
      notes: ['Hard cap is Lv 2.', 'Starts your ball launched to the left to help avoid the right wall.', 'With Wrap sides active, side walls warp instead of resetting combo.']
    },
    highground: {
      desc: 'Rewards breaking upper rows before the lowest remaining row. Each brick broken above the lowest row adds combo equal to the number of intact bricks in that lowest row (times level). Breaking a brick in the lowest row resets your combo. The rule turns off automatically when only 1 row remains or when the lowest row is completely full width.',
      perLevel: (n) => `+${n}x the brick count in the lowest remaining row per break above it. Resets if you break a brick in the lowest row.`,
      notes: ['Ignored when only 1 row of bricks remains or the lowest row spans the full grid width.']
    },
    rushhour: {
      desc: 'Raises your combo on every brick break and starts a countdown timer. If too much time passes without breaking a brick while bricks remain, your combo resets. Higher levels give more combo per break but shorten the timer.',
      perLevel: (n) => `+${n} combo per break. Resets after ${(5 / n).toFixed(2)}s with no brick break.`,
      notes: ['Timer pauses once all normal bricks in the stage are cleared.']
    },
    coinallergy: {
      desc: 'Gives a large combo boost on every brick break, but catching coins subtracts combo equal to your level times the coin value. Works well if you intentionally avoid coins or keep your paddle parked away from drops.',
      perLevel: (n) => `+${n * 3} combo per brick break. Catching a coin subtracts ${n} combo per coin value.`,
      notes: ['Combo never drops below your Base floor.']
    },
    headstart: {
      desc: 'Starts every stage with a big head start on your combo. Once the ball launches and bricks remain, your combo ticks down every second by your level. Clear bricks fast to cash in before it fades.',
      perLevel: (n) => `Start each stage with +${n * 30} combo. Drops by ${n} combo per second.`,
      notes: ['Stacks on top of Base floor and Carryover.', 'Stops decaying once all normal bricks are cleared.']
    },
    paceyourself: {
      desc: 'Raises your combo on each break as long as a ball does not break too many bricks between bounces. Both paddle hits and wall hits reset the break counter. Bomb blasts do not count as a ball break unless caused by that ball hitting a brick directly.',
      perLevel: (n) => `+${n * 2} combo per break. Resets if a ball breaks more than ${n * 2} bricks between bounces.`,
      notes: ['Hard cap is Lv 6 even with Overclock.']
    },
    colormatch: {
      desc: 'Rewards breaking bricks that match your ball color. Breaking a matching brick adds combo equal to the number of other normal brick colors still on the board. Breaking a wrong color resets combo if matching bricks still exist. Your ball always switches to the color of the last normal brick it broke.',
      perLevel: () => 'Matching break adds (distinct colors - 1) combo. Wrong color resets combo while matching bricks remain.',
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Bombs, steel, and explosion breaks never cause a wrong-color reset.']
    },
    spotlight: {
      desc: 'Raises your combo whenever a brick breaks directly above your paddle width (any horizontal overlap). Breaking a brick outside your paddle width resets your combo. Bigger paddle widens your safe column.',
      perLevel: () => '+1 combo per break above your paddle width. Resets if a brick breaks outside that column.',
      notes: ['Hard cap is Lv 1 even with Overclock.']
    },
    bankshot: {
      desc: 'Rewards bouncing off walls before breaking bricks. Each wall bounce since the last paddle hit adds +1 combo on your next brick break (capped at 3 per level). Breaking a brick directly with zero wall bounces resets your combo.',
      perLevel: (n) => `+1 combo per wall bounce before a break (max +${n * 3} per break). Direct hits reset combo.`,
      notes: ['Wall-wrap portals count as wall bounces.', 'Explosion breaks are ignored.']
    },
    rightflank: {
      desc: 'Raises your combo on every brick break, and resets your combo if a ball hits the left side of a brick. Starts your ball angled right on launch to help line up clean hits.',
      perLevel: (n) => `+${n} combo per break. Hitting the left face of a brick resets combo.`,
      notes: ['Explosion breaks are ignored.']
    },
    leftflank: {
      desc: 'Raises your combo on every brick break, and resets your combo if a ball hits the right side of a brick. Starts your ball angled left on launch to help line up clean hits.',
      perLevel: (n) => `+${n} combo per break. Hitting the right face of a brick resets combo.`,
      notes: ['Explosion breaks are ignored.']
    },
    pacifist: {
      desc: 'Steadily adds combo every 3 seconds while bricks remain alive. Any bomb explosion anywhere on the board resets your combo and restarts the 3-second timer. Pairs well with Bomb squad.',
      perLevel: (n) => `+${n} combo every 3.0s while bricks remain. Any bomb blast resets combo.`,
      notes: ['Stops ticking once all normal bricks are cleared.']
    },
    stillhands: {
      desc: 'Raises your combo on every brick break, but moving your paddle makes it briefly immaterial so coins pass straight through it. At Lv 2 and above, balls pass through your moving paddle too. Your paddle turns semi-transparent while immaterial.',
      perLevel: (n) => {
        const ms = 100 * n - 50;
        const hits = n >= 2 ? 'coins and balls' : 'coins only';
        return `+${n} combo per break. Moving makes paddle skip ${hits} for ${ms}ms.`;
      },
      notes: ['Hold still right before a catch to keep your paddle solid.', 'Coin magnet also pauses during the immaterial window.']
    }
  });
})();
