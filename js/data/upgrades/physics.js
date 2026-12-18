/* Ball and arena physics modifiers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PHYSICS_UPGRADES = [
    {
      id: 'telekinesis',
      name: 'Updraft guide',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 1,
      summary: 'Paddle position curves rising balls toward your paddle.',
      detail: 'While a ball travels upward, it gently curves toward your paddle\'s horizontal position. Higher levels via Overclock pull more strongly.'
    },
    {
      id: 'yoyo',
      name: 'Return pull',
      category: 'physics',
      risk: 'benefit',
      icon: 'magnet',
      max: 1,
      summary: 'Falling balls curve horizontally toward your paddle.',
      detail: 'While a ball descends toward the bottom, it curves toward your paddle\'s position, making difficult catches much easier.'
    },
    {
      id: 'steering',
      name: 'Steering',
      category: 'physics',
      risk: 'benefit',
      icon: 'sliders',
      max: 4,
      summary: 'Moving the paddle bends ball flight in mid-air.',
      detail: 'Sliding your paddle left or right steers flying balls in that direction. At Lv 2+, draws live velocity direction lines on every ball.'
    },
    {
      id: 'concave',
      name: 'Concave paddle',
      category: 'physics',
      risk: 'benefit',
      icon: 'paddle',
      max: 1,
      summary: 'Launches straight up and narrows horizontal bounce angles.',
      detail: 'Launches balls nearly straight up and tightens paddle rebound angles so vertical precision shots are much easier.'
    },
    {
      id: 'softlanding',
      name: 'Air brake',
      category: 'physics',
      risk: 'benefit',
      icon: 'shield',
      max: 2,
      summary: 'Slows descending balls near the bottom before paddle contact.',
      detail: 'Damps downward ball velocity in the lower playfield, giving you extra reaction time to line up your paddle.'
    },
    {
      id: 'groupproject',
      name: 'Ball flock',
      category: 'physics',
      risk: 'benefit',
      icon: 'multiball',
      max: 3,
      summary: 'Far-apart balls gently pull toward each other.',
      detail: 'Requires Multi ball. Pulls widely separated balls closer together so you can catch multiple balls in the same area.'
    },
    {
      id: 'personalspace',
      name: 'Ball repel',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Close balls gently push away from each other.',
      detail: 'Requires Multi ball. Keeps balls spread out across the grid so they clear wide formations faster.'
    },
    {
      id: 'brickmagnet',
      name: 'Bricks attract balls',
      category: 'physics',
      risk: 'benefit',
      icon: 'target',
      max: 1,
      summary: 'Balls curve toward nearby bricks for 3 hits per level.',
      detail: 'Gently homes balls toward nearby bricks for the first 3 brick hits per level after each paddle bounce.'
    },
    {
      id: 'shocks',
      name: 'Collider',
      category: 'physics',
      risk: 'risky',
      icon: 'bolt',
      max: 1,
      summary: 'Colliding balls swap velocity and emit a damaging blast.',
      detail: 'Requires Multi ball. When two balls collide, they swap speeds and burst nearby bricks. Higher levels via Overclock widen the blast.'
    },
    {
      id: 'wrapwalls',
      name: 'Wrap sides',
      category: 'physics',
      risk: 'benefit',
      icon: 'reroll',
      max: 1,
      summary: 'Left and right walls warp the ball to the opposite side.',
      detail: 'Balls hitting the left or right wall teleport cleanly to the opposite edge. At Lv 2 (via Overclock), falling coins wrap across side walls too.'
    },
    {
      id: 'wraptop',
      name: 'Wrap up',
      category: 'physics',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 1,
      summary: 'Hitting the ceiling warps the ball just above your paddle.',
      detail: 'Ceiling hits teleport the ball above your paddle going upward (without resetting No touch). At Lv 2 (via Overclock), coins wrap too.'
    },
    {
      id: 'wind',
      name: 'Wind',
      category: 'physics',
      risk: 'risky',
      icon: 'wind',
      max: 3,
      summary: 'Paddle side blows wind left or right across balls and coins.',
      detail: 'Staying on the left half blows balls and coins leftward; staying on the right half blows them rightward.'
    },
    {
      id: 'roundbricks',
      name: 'Round bricks',
      category: 'physics',
      risk: 'risky',
      icon: 'target',
      max: 1,
      summary: 'Turns bricks into circular bumpers with angled ricochets.',
      detail: 'Replaces square bricks with circular bumpers for curved rebounds and lively coin cascades.'
    },
    {
      id: 'superhot',
      name: 'Bullet time',
      category: 'physics',
      risk: 'risky',
      icon: 'clock',
      max: 3,
      summary: 'Time slows when your paddle stops moving (slower per level).',
      detail: 'Hold the paddle still to slow ball and coin motion (22% speed at Lv 1, 11% at Lv 2, 7% at Lv 3), then move to resume full speed.'
    },
    {
      id: 'orbitball',
      name: 'Paddle helper',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 2,
      summary: 'Spawns 1 orbiter per level circling your paddle to catch coins.',
      detail: 'Adds 1 orbiting helper per level around your paddle that catches nearby falling coins without interfering with bricks or bombs.'
    }
  ];

  Object.assign(BZ, { PHYSICS_UPGRADES });
})();
