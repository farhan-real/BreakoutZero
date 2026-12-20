/* Long descriptions and per-level stats for combo upgrades (part 2) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    pacifist: {
      desc: 'Adds combo every 3 seconds while normal bricks are still on the board. If any bomb explodes anywhere, your combo resets and the 3-second timer starts over. Works well with Bomb squad.',
      perLevel: (n) => `+${n} combo every 3.0s while bricks remain. Any bomb blast resets combo.`,
      notes: ['Stops ticking once all normal bricks are cleared.']
    },
    stillhands: {
      desc: 'Adds combo on every brick break, but moving your paddle briefly lets coins pass right through it. At Lv 2 and above, balls pass through your moving paddle too. Your paddle fades a bit while it is pass-through.',
      perLevel: (n) => {
        const ms = 100 * n - 50;
        const hits = n >= 2 ? 'coins and balls' : 'coins only';
        return `+${n} combo per break. Moving makes your paddle let ${hits} pass through for ${ms}ms.`;
      },
      notes: ['Hold still right before a catch to keep your paddle solid.', 'Coin magnet also pauses during this time.']
    },
    colorspectrum: {
      desc: 'Adds combo equal to how many other normal brick colors are still on the board. Once only 1 normal brick color is left, breaking any normal brick resets your combo. Try to keep at least 2 colors alive until the end.',
      perLevel: () => 'Adds (brick colors left - 1) combo per normal brick break. Resets when only 1 color is left.',
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Steel bricks and bombs do not count as brick colors.']
    },
    oneshot: {
      desc: 'Your first direct brick break after each paddle hit adds a big combo bonus. A second break gives no bonus and no penalty. A third break (or more) before touching the paddle resets your combo.',
      perLevel: (n) => `1st break after a paddle hit: +${n * 3} combo. 3rd or later break resets combo.`,
      notes: ['Count resets every time a ball hits your paddle.', 'Explosion breaks are skipped.']
    },
    sidebank: {
      desc: 'If a ball hit the left or right wall since its last paddle hit, breaking a brick adds bonus combo. If it hit only the top wall with no side wall hits, breaking a brick resets your combo.',
      perLevel: (n) => `+${n * 2} combo per break after a side wall hit. Top-wall-only shots reset combo.`,
      notes: ['Shots that hit no walls before breaking do not reset combo.', 'Explosion breaks are skipped.']
    },
    zigzag: {
      desc: 'Each time you switch direct brick breaks from the left half of the board to the right half (or back), you get bonus combo. Four direct breaks in a row on the same half resets your combo.',
      perLevel: (n) => `+${n * 2} combo when switching halves. 4 breaks in a row on one half resets combo.`,
      notes: ['Board center splits left (gx < size/2) and right (gx >= size/2).', 'Explosion breaks are skipped.']
    },
    centerstage: {
      desc: 'Adds bonus combo whenever a brick breaks inside the middle third of the board width (columns from 33% to 67% across).',
      perLevel: (n) => `+${n * 2} combo per brick broken in the middle third of the board.`,
      notes: ['Also counts explosion breaks.']
    },
    demolition: {
      desc: 'Adds bonus combo when you break a brick touching at least one live bomb (any of the 8 sides and corners). Works well with Bomb planter and Bomb squad.',
      perLevel: (n) => `+${n * 2} combo per break next to a live bomb.`,
      notes: ['Checks all 8 surrounding spots around the broken brick.']
    },
    colorstreak: {
      desc: 'Breaking normal bricks of the same color in a row builds a growing bonus: +1, +2, +3, up to 3 times your level. Breaking a different color resets this streak back to 0 without resetting your main combo.',
      perLevel: (n) => `Same-color streak adds +1, +2, ... up to +${n * 3} combo per break.`,
      notes: ['Steel bricks do not add to or break the streak.']
    },
    hangtime: {
      desc: 'Adds bonus combo when a ball breaks a brick after staying in the air for at least 2.0 seconds since its last paddle hit. Works well with Slower ball, Upper drift, or long bounces.',
      perLevel: (n) => `+${n * 3} combo per break when ball time in the air is 2.0s or more.`,
      notes: ['Time in the air resets on every paddle hit.']
    },
    mirrorbonus: {
      desc: 'Adds bonus combo when you break a brick whose opposite spot across the board (same row, flipped column) is already empty. Good for clearing one side of balanced boards first.',
      perLevel: (n) => `+${n} combo per break when the opposite spot on the row is empty.`,
      notes: ['On odd-width boards, the exact middle column never triggers this bonus.']
    },
    contrast: {
      desc: 'When you break a normal brick, it counts every touching brick (all 8 sides and corners) with a different color. Each different-color neighbor adds +1 combo per level. If all touching normal bricks match the broken brick color while 2 or more colors are still on the board, your combo resets.',
      perLevel: (n) => `+${n} combo per different-color touching brick. Resets if all touching bricks match while 2+ colors remain.`,
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Bombs and steel bricks are skipped when checking neighbor colors.']
    },
    colorswap: {
      desc: 'Breaking a normal brick that is a different color from your ball adds combo. Breaking the same color lowers your combo (only while 2 or more normal brick colors are left). Your ball switches to the color of the last normal brick it broke.',
      perLevel: (n) => `Different color: +${n} combo. Same color: -${n * 2} combo (when 2+ colors remain).`,
      notes: ['Hard cap is Lv 9.', 'Combo never drops below your Base floor.']
    },
    paddlerhythm: {
      desc: 'Adds combo every time a ball bounces off your paddle. Lowers your combo every time a ball hits a side wall or the top wall.',
      perLevel: (n) => `+${n} combo on a paddle hit. -${n} combo on any wall hit.`,
      notes: ['Combo never drops below your Base floor.']
    },
    fullhouse: {
      desc: 'Every paddle hit adds combo for each extra ball currently on screen. Losing any ball while another ball is still in play resets your combo.',
      perLevel: (n) => `+${n} combo per extra ball on every paddle hit. Losing a ball resets combo.`,
      notes: ['Needs Multi ball to unlock.']
    }
  });
})();
