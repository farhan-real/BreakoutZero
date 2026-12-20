/* Long descriptions and per-level stats for core physics upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    updraftguide: {
      desc: 'While a ball is flying upward, it gently curves horizontally toward your paddle. Lets you guide rising shots into specific columns by sliding your paddle underneath.',
      perLevel: (n) => `Upward pull strength is ${(1.2 + n * 0.65).toFixed(2)} toward your paddle X position.`,
      notes: ['Ball speed stays normalized so curve only changes direction.']
    },
    returnpull: {
      desc: 'While a ball is falling downward, it gently curves horizontally toward your paddle. Makes catches much more forgiving even during fast multi-ball chaos.',
      perLevel: (n) => `Downward pull strength is ${(1.25 + n * 0.7).toFixed(2)} toward your paddle X position.`,
      notes: ['Ball speed stays normalized so curve only changes direction.']
    },
    steering: {
      desc: 'Sliding your paddle left or right pushes all flying balls sideways in that same direction, letting you curve shots mid-air. At Lv 2 and above, live direction lines draw on every moving ball.',
      perLevel: (n) => `Mid-air steering force is ${(n * 0.28).toFixed(2)}x paddle velocity${n >= 2 ? ' (draws ball direction lines)' : ''}.`,
      notes: ['Works on every ball in play at the same time.']
    },
    concavepaddle: {
      desc: 'Curves your paddle top surface inward like a dish and flips bounce angles. Hitting the right edge bounces the ball left, hitting the left edge bounces it right, and the center launches straight up. Bounce angles are also tighter for focused vertical aim.',
      perLevel: (n) => `Reverses bounce direction and narrows angle factor to 1/${1 + n}.`,
      notes: ['Starts each stage launched straight up instead of angled.']
    },
    airbrake: {
      desc: 'Slows down falling balls once they drop below 72% of playfield height. Gives you extra reaction time right before balls reach your paddle.',
      perLevel: (n) => `Downward damping rate is ${(n * 0.35).toFixed(2)} below 72% screen height.`,
      notes: ['Only affects downward vertical speed (never slows rising balls).']
    },
    ballflock: {
      desc: 'Whenever two balls drift more than 65% of playfield width apart, they gently pull back toward each other. Keeps Multi ball groups clustered together so one paddle can cover them.',
      perLevel: (n) => `Pulls balls together when farther than 65% width apart (strength ${(n * 0.1).toFixed(2)}).`,
      notes: ['Requires Multi ball.']
    },
    ballrepel: {
      desc: 'Whenever two balls come within 28% of playfield width of each other, they gently push apart. Keeps Multi ball shots spread across the entire board.',
      perLevel: (n) => `Pushes balls apart when closer than 28% width (strength ${(n * 0.16).toFixed(2)}).`,
      notes: ['Requires Multi ball.']
    },
    bricksattractballs: {
      desc: 'Curves balls toward the nearest intact brick within a short search radius. Each ball gets 3 homing hits per level after every paddle bounce.',
      perLevel: (n) => `Homes toward nearby bricks for ${n * 3} brick hits per paddle bounce (pull ${(1.1 + n * 0.5).toFixed(1)}).`,
      notes: ['Charges refill on every paddle hit.']
    },
    collider: {
      desc: 'When two balls collide in mid-air, they swap velocities and trigger a 1-damage shockwave blast around the impact point. Higher levels (via Overclock) widen the shockwave radius.',
      perLevel: (n) => {
        const rad = Math.round((0.14 + (n - 1) * 0.08) * 100);
        return `Ball collisions swap paths and blast bricks within ${rad}% playfield width for 1 damage.`;
      },
      notes: ['Requires Multi ball.']
    },
    wrapsides: {
      desc: 'Turns the left and right playfield walls into linked portals. Balls leaving one side instantly exit the opposite wall moving the same direction. At Lv 2 (via Overclock), coins wrap across side walls too.',
      perLevel: (n) => n >= 2 ? 'Balls and coins warp between the left and right walls.' : 'Balls warp between the left and right walls (coins still bounce).',
      notes: ['Counts as a wall bounce for Wall reload, Bank shot, Echo shot, and Disco ball.', 'Prevents No left wall and No right wall from resetting combo.']
    },
    wrapup: {
      desc: 'Turns the top wall into a portal that warps the ball directly above your paddle moving upward. Keeps No touch active because it skips the paddle hit. At Lv 2 (via Overclock), coins wrap from the top edge too.',
      perLevel: (n) => n >= 2 ? 'Balls and coins warp from the top wall to above your paddle.' : 'Balls warp from the top wall to above your paddle (coins still bounce).',
      notes: ['Counts as a wall bounce for Wall reload, Bank shot, Echo shot, and Disco ball.', 'Prevents Low ceiling from resetting combo.']
    },
    wind: {
      desc: 'Creates sideways wind controlled by your paddle position. Parking on the left half blows balls and coins left; parking on the right half blows them right; the exact center has zero wind.',
      perLevel: (n) => `Sideways wind strength is ${(n * 0.65).toFixed(2)} on balls and ${(n * 1.25).toFixed(2)} on coins.`,
      notes: ['Strength grows the farther your paddle sits from center.']
    },
    roundbricks: {
      desc: 'Switches ball and coin collision against bricks from flat rectangles to circular bumpers. Produces wild angled rebounds off brick edges and corners.',
      perLevel: () => 'Bricks use circular bumper bounce normals.',
      notes: ['Hard cap is Lv 1 even with Overclock.']
    },
    bullettime: {
      desc: 'Slows down game time (balls, coins, timers, and animations) whenever your paddle stops moving. Sliding fast runs at full 100% speed; holding completely still drops time down to a slow crawl.',
      perLevel: (n) => {
        const pct = Math.round(Math.max(0.06, 0.22 / n) * 100);
        return `Time slows down to ${pct}% speed when your paddle stops moving.`;
      },
      notes: ['Stage clock slows down along with the simulation.']
    },
    paddlehelper: {
      desc: 'Adds orbiting helper orbs that circle around your paddle and catch coins automatically. Helpers ignore balls, bricks, and bombs.',
      perLevel: (n) => `${n} orbiting coin-catcher${n === 1 ? '' : 's'} (orbit speed ${(2.2 + n * 0.3).toFixed(1)} rad/s).`,
      notes: ['Hard cap is Lv 4.']
    }
  });
})();
