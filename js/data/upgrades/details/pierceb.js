/* Long descriptions and per-level stats for pierce plus and extra upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    leftedge: {
      desc: 'Hitting the left side of any brick deals bonus damage and lets the ball pass straight through without bouncing. There is no charge limit per volley. Starts your ball angled left on launch to line up side cuts.',
      perLevel: (n) => `Left-side brick hits deal +${n} damage and always pass through.`,
      notes: ['Ignored if damage is reduced to 0 by Gentle bounce.']
    },
    rightedge: {
      desc: 'Hitting the right side of any brick deals bonus damage and lets the ball pass straight through without bouncing. There is no charge limit per volley. Starts your ball angled right on launch to line up side cuts.',
      perLevel: (n) => `Right-side brick hits deal +${n} damage and always pass through.`,
      notes: ['Ignored if damage is reduced to 0 by Gentle bounce.']
    },
    aftershock: {
      desc: 'Every bomb explosion schedules a second burst 0.45 seconds later at the same spot. The aftershock covers 72% of the original blast radius, damages bricks inside it, and pushes nearby coins outward.',
      perLevel: (n) => `0.45s after every bomb: 72% radius burst for ${n >= 3 ? 2 : 1} damage.`,
      notes: ['Hard cap is Lv 3.', 'Stacks with Blast radius since it uses 72% of the final blast size.']
    },
    splitshot: {
      desc: 'Copies your ball into two on the first paddle hits of each stage. Split balls fan out at an angle (widened by Wide spread) and inherit the original ball speed and perks. Stops splitting if you hit the 24-ball cap.',
      perLevel: (n) => `First ${n} paddle hit${n === 1 ? '' : 's'} per stage copy the ball into two.`,
      notes: ['Hard cap is Lv 2.', 'Resets at the start of every stage.']
    },
    topmortar: {
      desc: 'Every few paddle hits, fires a fast bolt from your paddle aimed at a random intact brick in the highest remaining row. Great for finishing awkward top corners.',
      perLevel: (n) => {
        const every = Math.max(2, 6 - n);
        return `Every ${every} paddle hits: fires a 1-damage bolt at the top remaining row.`;
      },
      notes: ['Hard cap is Lv 3.']
    },
    bottomdrill: {
      desc: 'Hitting the bottom face of any brick deals bonus damage and lets the ball pass straight through without bouncing. There is no charge limit per volley, so you can tear straight up through columns.',
      perLevel: (n) => `Bottom-face brick hits deal +${n} damage and always pass through.`,
      notes: ['Ignored if damage is reduced to 0 by Gentle bounce.']
    },
    crossblast: {
      desc: 'Every few direct brick breaks, damages the 4 side-adjacent neighbors (up, down, left, right) for 1 damage each. Diagonal bricks are not hit. Explosions do not advance the counter.',
      perLevel: (n) => {
        const every = Math.max(3, 8 - n);
        return `Every ${every}${every === 2 ? 'nd' : every === 3 ? 'rd' : 'th'} direct break hits up, down, left, and right neighbors for 1 damage.`;
      },
      notes: ['Counter keeps going across paddle hits.']
    },
    echoshot: {
      desc: 'Every few wall bounces (including wall wraps), fires 1 bolt straight upward from the center of your paddle for 1 damage. Works well with fast balls and narrow arenas like Side gutter.',
      perLevel: (n) => {
        const every = Math.max(2, 5 - n);
        return `Every ${every} wall bounces: fires 1 upward laser (1 damage) from your paddle.`;
      },
      notes: ['Only fires while bricks remain alive.']
    },
    rowsweep: {
      desc: 'Whenever a direct break clears the very last normal brick in a row, it spawns bonus coins across the row and flashes a horizontal beam. Bombs in that row do not block the clear.',
      perLevel: (n) => `Clearing a row drops +${n * 4} bonus coins.`,
      notes: ['Explosion breaks do not trigger Row sweep.']
    },
    brittlehits: {
      desc: 'When you hit a multi-HP brick without breaking it, it lowers the HP of every touching multi-HP brick (all 8 neighbors) by 1 HP, down to a minimum of 1 HP. Only triggers once per ball between paddle hits.',
      perLevel: () => 'First non-lethal hit per volley drops touching multi-HP bricks by 1 HP (min 1).',
      notes: ['Only affects non-bomb bricks that have more than 1 HP left.', 'Helpful with Sturdy bricks.']
    },
    clusterbomb: {
      desc: 'Gives every bomb explosion a chance to turn 1 nearby normal brick (within 2.1x blast radius) into a new live bomb. Steel bricks and existing bombs cannot be converted.',
      perLevel: (n) => {
        const pct = Math.min(65, 25 * n);
        return `${pct}% chance per explosion to turn 1 nearby normal brick into a bomb.`;
      },
      notes: ['Chance caps at 65%.']
    }
  });
})();
