/* Long descriptions and per-level stats for combo upgrades (part 2) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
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
    },
    colorspectrum: {
      desc: 'Adds combo equal to the number of other normal brick colors still left on the board. As soon as only 1 normal brick color remains, breaking any normal brick resets your combo. Try to keep at least 2 colors alive until the end.',
      perLevel: () => 'Adds (distinct brick colors - 1) combo per normal brick break. Resets when only 1 color remains.',
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Steel bricks and bombs do not count as brick colors.']
    },
    oneshot: {
      desc: 'Rewards clean single-break volleys. Your first direct brick break after each paddle hit adds a big combo boost. Breaking a second brick gives no bonus or penalty, and breaking a third brick before touching the paddle resets your combo.',
      perLevel: (n) => `1st break after paddle hit: +${n * 3} combo. 3rd or later break resets combo.`,
      notes: ['Counter resets on every paddle bounce.', 'Explosion breaks are ignored.']
    },
    sidebank: {
      desc: 'Rewards bouncing off the left or right wall before breaking a brick. If the ball hit a side wall since its last paddle hit, breaks give bonus combo. If it hit only the top wall with zero side wall hits, breaking a brick resets your combo.',
      perLevel: (n) => `+${n * 2} combo per break after a side wall hit. Top-wall-only shots reset combo.`,
      notes: ['Direct shots that hit neither wall before breaking do not reset combo.', 'Explosion breaks are ignored.']
    },
    zigzag: {
      desc: 'Rewards alternating direct breaks between the left half and right half of the board. Each switch to the opposite half adds bonus combo. Four direct breaks in a row on the same half resets your combo.',
      perLevel: (n) => `+${n * 2} combo when switching halves. 4 breaks in a row on one half resets combo.`,
      notes: ['Grid center splits left (gx < size/2) and right (gx >= size/2).', 'Explosion breaks are ignored.']
    },
    centerstage: {
      desc: 'Adds bonus combo whenever a brick breaks inside the middle third of the grid width (columns from 33% to 67% across).',
      perLevel: (n) => `+${n * 2} combo per brick broken in the middle third of the board.`,
      notes: ['Includes explosion breaks.']
    },
    demolition: {
      desc: 'Adds bonus combo whenever a broken brick was touching at least one intact bomb (including diagonal corners). Works well with Bomb planter and Bomb squad.',
      perLevel: (n) => `+${n * 2} combo per break adjacent to an intact bomb.`,
      notes: ['Checks all 8 neighboring grid cells around the broken brick.']
    },
    colorstreak: {
      desc: 'Rewards breaking consecutive normal bricks of the same color. Each matching break in a row grows the bonus (+1, +2, +3, up to 3 times your level). Breaking a different color resets the streak back to 0 without resetting your main combo.',
      perLevel: (n) => `Same-color streak adds +1, +2, ... up to +${n * 3} combo per break.`,
      notes: ['Steel bricks do not update or break your streak.']
    },
    hangtime: {
      desc: 'Adds bonus combo when a ball breaks a brick after spending at least 2.0 seconds in the air since its last paddle hit. Works well with Slower ball, Upper drift, or multi-bounce volleys.',
      perLevel: (n) => `+${n * 3} combo per break when ball airtime is 2.0s or longer.`,
      notes: ['Airtime resets on every paddle bounce.']
    },
    mirrorbonus: {
      desc: 'Adds bonus combo when you break a brick whose horizontal mirror cell (same row, opposite column) is already empty. Encourages clearing one side of symmetrical boards first.',
      perLevel: (n) => `+${n} combo per break when the mirrored cell across the board is empty.`,
      notes: ['On odd-width boards, the exact center column never triggers this bonus.']
    },
    contrast: {
      desc: 'When you break a normal brick, counts every touching brick (all 8 neighbors, including diagonals) that has a different color. Each different-color neighbor adds +1 combo. If all touching normal bricks match the broken brick color and 2 or more colors remain on the board, your combo resets.',
      perLevel: (n) => `+${n} combo per different-color touching brick. Resets if neighbors only match while 2+ colors remain.`,
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Bombs and steel bricks are ignored when checking neighbor colors.']
    },
    colorswap: {
      desc: 'Rewards hitting bricks that differ from your ball color. Breaking a different color adds combo; breaking a matching color subtracts combo (only while 2 or more normal brick colors remain). Your ball changes to the color of the last normal brick it broke.',
      perLevel: (n) => `Different color: +${n} combo. Same color: -${n * 2} combo (when 2+ colors remain).`,
      notes: ['Hard cap is Lv 9.', 'Combo never drops below your Base floor.']
    },
    paddlerhythm: {
      desc: 'Adds combo every time a ball bounces off your paddle, and subtracts combo every time a ball hits a side or top wall. Rewards keeping volleys tight between your paddle and the bricks.',
      perLevel: (n) => `+${n} combo on paddle hit. -${n} combo on any wall hit.`,
      notes: ['Combo never drops below your Base floor.']
    },
    fullhouse: {
      desc: 'Rewards keeping all Multi ball balls alive. Every paddle hit adds +1 combo per extra ball currently on screen. Dropping any ball while another remains resets your combo.',
      perLevel: (n) => `+${n} combo per extra ball on every paddle hit. Losing a ball resets combo.`,
      notes: ['Requires Multi ball.']
    }
  });
})();
