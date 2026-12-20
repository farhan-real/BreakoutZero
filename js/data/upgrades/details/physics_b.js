/* Long descriptions and per-level stats for ball and arena physics upgrades (part 2) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    bullettime: {
      desc: 'Slows down time (balls, coins, timers, and effects) when your paddle stops moving. Sliding fast runs at full 100% speed. Holding completely still slows time way down.',
      perLevel: (n) => {
        const pct = Math.round(Math.max(0.06, 0.22 / n) * 100);
        return `Time slows down to ${pct}% speed when your paddle stops moving.`;
      },
      notes: ['The stage timer also slows down with the game.']
    },
    gentlebounce: {
      desc: 'Balls only damage normal bricks above your paddle width. Normal bricks outside your paddle width bounce the ball back with no damage. Bombs still blow up when hit.',
      perLevel: () => 'Balls deal 0 damage to normal bricks outside your paddle strip.',
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Helpful for keeping Spotlight combos alive or getting extra bounces.']
    },
    topgravity: {
      desc: 'After a ball hits the top wall, downward gravity pulls it back toward your paddle until it hits your paddle again.',
      perLevel: (n) => `Downward gravity after a top wall hit is ${(n * 0.9).toFixed(1)}.`,
      notes: ['Hard cap is Lv 3.', 'Turns off on every paddle hit.']
    },
    leftgravity: {
      desc: 'After a ball hits the left wall, downward gravity pulls it back toward your paddle until it hits your paddle again.',
      perLevel: (n) => `Downward gravity after a left wall hit is ${(n * 0.9).toFixed(1)}.`,
      notes: ['Hard cap is Lv 3.', 'Turns off on every paddle hit.']
    },
    sidegutter: {
      desc: 'Moves both side walls inward so the playfield is narrower. Balls bounce faster between walls, and coins have less sideways room to spread.',
      perLevel: (n) => {
        const inset = Math.min(14, n * 6);
        return `Each side wall moves in by ${inset}% (${100 - inset * 2}% playfield width left).`;
      },
      notes: ['Hard cap is Lv 2 (12% inward per side).', 'Margin stops at 14% per side.']
    },
    corepull: {
      desc: 'Gently pulls balls toward the middle of the brick area (50% across, 45% down) when they are more than 4% away from that spot. Helps send stray balls back into the bricks.',
      perLevel: (n) => `Pull strength toward the center is ${(n * 0.32).toFixed(2)}.`,
      notes: ['Ball speed stays the same. Only the path bends.']
    },
    edgeboost: {
      desc: 'Hitting a ball on the outer 20% left or right edge of your paddle boosts its speed for a short time. Speed slowly drops back to normal.',
      perLevel: (n) => `Outer 20% paddle hits add +${n * 15}% ball speed.`,
      notes: ['Boosted speed stops at 1.15x normal max ball speed.']
    },
    rightgravity: {
      desc: 'After a ball hits the right wall, downward gravity pulls it back toward your paddle until it hits your paddle again.',
      perLevel: (n) => `Downward gravity after a right wall hit is ${(n * 0.9).toFixed(1)}.`,
      notes: ['Hard cap is Lv 3.', 'Turns off on every paddle hit.']
    },
    turbowalls: {
      desc: 'Every wall bounce (including wall wraps) boosts ball speed by +12% per level. Speed slowly drops back toward your normal target speed.',
      perLevel: (n) => `+${n * 12}% ball speed on every wall bounce (up to 1.15x max speed).`,
      notes: ['Works well with Speed demon and Echo shot.']
    },
    paddlekick: {
      desc: 'Gives the ball sideways speed when your paddle is moving at the moment you hit it. Slide left or right as you catch to push the ball that way.',
      perLevel: (n) => `Adds ${(n * 0.16).toFixed(2)}x paddle speed to the ball sideways speed.`,
      notes: ['Only triggers when paddle speed is above 0.04.']
    },
    upperdrift: {
      desc: 'Slows rising balls once they enter the top 35% of the playfield. Balls stay longer inside the top brick rows before hitting the top wall.',
      perLevel: (n) => `Upward slow factor is ${(n * 0.65).toFixed(2)} above 35% height.`,
      notes: ['Only slows rising balls, never falling balls.']
    },
    cornerkick: {
      desc: 'When a ball hits the top wall near either top corner (the outer 16% of width), it always bounces down at least 45% of its total speed so it drops cleanly out of the corner.',
      perLevel: () => 'Top-corner wall hits bounce downward at least 45% of ball speed.',
      notes: ['Stops balls from getting stuck moving nearly flat along the top wall.']
    },
    widespread: {
      desc: 'Makes the angle gap wider between the two balls made by Split shot so they spread across more of the board right away.',
      perLevel: (n) => {
        const rad = (0.28 + n * 0.14).toFixed(2);
        const deg = Math.round((0.28 + n * 0.14) * (180 / Math.PI));
        return `Split shot angle spread is ${deg} degrees (${rad} rad; base is 16 degrees).`;
      },
      notes: ['Needs Multi ball or Split shot to unlock.']
    }
  });
})();
