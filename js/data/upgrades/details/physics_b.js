/* Long descriptions and per-level stats for ball and arena physics upgrades (part 2) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    bullettime: {
      desc: 'Slows down game time (balls, coins, timers, and animations) whenever your paddle stops moving. Sliding fast runs at full 100% speed; holding completely still drops time down to a slow crawl.',
      perLevel: (n) => {
        const pct = Math.round(Math.max(0.06, 0.22 / n) * 100);
        return `Time slows down to ${pct}% speed when your paddle stops moving.`;
      },
      notes: ['Stage clock slows down along with the simulation.']
    },
    gentlebounce: {
      desc: 'Stops balls from damaging normal bricks outside your paddle width. Bricks directly above your paddle take normal damage; bricks elsewhere simply bounce the ball away harmlessly. Bombs still detonate when hit.',
      perLevel: () => 'Ball damage becomes 0 against normal bricks outside your paddle column.',
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Helps keep Spotlight combos alive or farm extra bounces.']
    },
    topgravity: {
      desc: 'After a ball bounces off the top wall, downward gravity pulls it back toward your paddle until your next paddle hit. Clears as soon as the ball touches your paddle.',
      perLevel: (n) => `Downward gravity strength after top wall hit is ${(n * 0.9).toFixed(1)}.`,
      notes: ['Hard cap is Lv 3.', 'Resets on every paddle bounce.']
    },
    leftgravity: {
      desc: 'After a ball bounces off the left wall, downward gravity pulls it back toward your paddle until your next paddle hit. Clears as soon as the ball touches your paddle.',
      perLevel: (n) => `Downward gravity strength after left wall hit is ${(n * 0.9).toFixed(1)}.`,
      notes: ['Hard cap is Lv 3.', 'Resets on every paddle bounce.']
    },
    sidegutter: {
      desc: 'Moves both the left and right playfield walls inward, making the play area narrower. Tighter walls lead to faster bank shots and wall-bounce combos, with less horizontal room for coins to scatter.',
      perLevel: (n) => {
        const inset = Math.min(14, n * 6);
        return `Each side wall moves inward by ${inset}% (${100 - inset * 2}% playfield width left).`;
      },
      notes: ['Hard cap is Lv 2 (12% inset per side).', 'Margin caps at 14% per side.']
    },
    corepull: {
      desc: 'Gently pulls balls back toward the center of the brick area (50% across, 45% down) whenever they drift more than 4% away from that spot. Keeps stray balls returning into the bricks.',
      perLevel: (n) => `Center pull strength is ${(n * 0.32).toFixed(2)}.`,
      notes: ['Ball speed stays normalized so pull only bends the path.']
    },
    edgeboost: {
      desc: 'Hitting a ball on the outer 20% tips of your paddle (left or right edge) temporarily boosts that ball speed above normal. Speed gradually eases back toward target speed over time.',
      perLevel: (n) => `Outer 20% paddle hits boost ball speed by +${n * 15}%.`,
      notes: ['Max boosted speed caps at 1.15x normal max ball speed.']
    },
    rightgravity: {
      desc: 'After a ball bounces off the right wall, downward gravity pulls it back toward your paddle until your next paddle hit. Clears as soon as the ball touches your paddle.',
      perLevel: (n) => `Downward gravity strength after right wall hit is ${(n * 0.9).toFixed(1)}.`,
      notes: ['Hard cap is Lv 3.', 'Resets on every paddle bounce.']
    },
    turbowalls: {
      desc: 'Every wall bounce (including wraps) boosts the ball speed by +12% per level. Speed gradually settles back toward your normal target speed in open space, rewarding tight wall-bounce bursts.',
      perLevel: (n) => `+${n * 12}% ball speed on every wall bounce (up to 1.15x max speed).`,
      notes: ['Works well with Speed demon and Echo shot.']
    },
    paddlekick: {
      desc: 'Adds sideways spin to the ball when your paddle is moving at impact. Slide left or right on contact to push the ball horizontally toward target columns.',
      perLevel: (n) => `Adds ${(n * 0.16).toFixed(2)}x paddle velocity to ball horizontal speed.`,
      notes: ['Only triggers when paddle speed exceeds 0.04.']
    },
    upperdrift: {
      desc: 'Slows the upward climb of balls once they fly into the top 35% of the playfield. Keeps balls lingering longer inside upper brick rows before hitting the ceiling.',
      perLevel: (n) => `Upper-zone upward damping factor is ${(n * 0.65).toFixed(2)} (above 35% height).`,
      notes: ['Only affects rising balls (vy < 0).']
    },
    cornerkick: {
      desc: 'When a ball hits the top wall near either top corner (outer 16% of width), forces its downward speed to be at least 45% of its total speed so it drops cleanly out of the corner.',
      perLevel: () => 'Top-corner wall hits bounce down at least 45% of ball speed.',
      notes: ['Stops balls from getting stuck bouncing nearly flat along the ceiling.']
    },
    widespread: {
      desc: 'Increases the launch angle gap between copied balls spawned by Split shot. Spreads split volleys across more of the board right away.',
      perLevel: (n) => {
        const rad = (0.28 + n * 0.14).toFixed(2);
        const deg = Math.round((0.28 + n * 0.14) * (180 / Math.PI));
        return `Split shot launch angle spread is ${deg} degrees (${rad} rad; base is 16 degrees).`;
      },
      notes: ['Requires Multi ball or Split shot.']
    }
  });
})();
