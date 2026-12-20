/* Long descriptions and per-level stats for combo plus and extra upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    colorspectrum: {
      desc: 'Adds combo equal to the number of other normal brick colors still left on the board. As soon as only 1 normal brick color remains, breaking any normal brick resets your combo. Try to keep at least 2 colors alive until the end.',
      perLevel: () => 'Adds (distinct brick colors - 1) combo per normal brick break. Resets when only 1 color remains.',
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Steel bricks and bombs do not count as brick colors.']
    },
    speeddemon: {
      desc: 'Raises your target ball speed by 0.08 arena widths per second per level. Whenever a ball breaks a brick while moving faster than base speed (0.71), you gain bonus combo.',
      perLevel: (n) => `+${(n * 0.08).toFixed(2)} target ball speed. +${n} combo per break while above 0.71 speed.`,
      notes: ['Speed still caps at 1.42 arena widths per second.']
    },
    endgame: {
      desc: 'Gives extra combo on every break near the end of a stage, based on the fraction of initial normal bricks remaining.',
      perLevel: (n) => `+${n} combo per break below 35% bricks left; +${n * 2} combo per break below 15% bricks left.`,
      notes: ['Initial brick count is captured when the stage begins (bombs excluded).']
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
    }
  });
})();
