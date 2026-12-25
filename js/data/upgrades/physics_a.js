/* Ball and arena physics modifiers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PHYSICS_UPGRADES = [
    {
      id: 'updraftguide',
      name: 'Updraft guide',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 1,
      summary: 'Rising balls curve toward your paddle.',
      detail: 'While a ball goes up, it gently bends left or right toward your paddle.'
    },
    {
      id: 'returnpull',
      name: 'Return pull',
      category: 'physics',
      risk: 'benefit',
      icon: 'magnet',
      max: 1,
      summary: 'Falling balls curve toward your paddle.',
      detail: 'While a ball drops, it gently bends toward your paddle for easier catches.'
    },
    {
      id: 'steering',
      name: 'Steering',
      category: 'physics',
      risk: 'benefit',
      icon: 'sliders',
      max: 4,
      summary: 'Moving the paddle steers balls in mid-air.',
      detail: 'Sliding left or right bends flying balls that way. Lv 2+: draws direction lines on each ball.'
    },
    {
      id: 'concavepaddle',
      name: 'Concave paddle',
      category: 'physics',
      risk: 'benefit',
      icon: 'paddle',
      max: 1,
      summary: 'Paddle edges curve up and reverse bounce angles.',
      detail: 'Hitting the right edge bounces left, and angles are narrower. Center launches straight up.'
    },
    {
      id: 'airbrake',
      name: 'Air brake',
      category: 'physics',
      risk: 'benefit',
      icon: 'shield',
      max: 2,
      summary: 'Slows falling balls near the bottom.',
      detail: 'Gives you a little extra time to catch balls before they reach your paddle.'
    },
    {
      id: 'ballflock',
      name: 'Ball flock',
      category: 'physics',
      risk: 'benefit',
      icon: 'multiball',
      max: 3,
      summary: 'Far-apart balls pull toward each other.',
      detail: 'Requires Multi ball. Pulls widely spaced balls closer together.'
    },
    {
      id: 'ballrepel',
      name: 'Ball repel',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Close balls push away from each other.',
      detail: 'Requires Multi ball. Keeps balls spread out across the board.'
    },
    {
      id: 'bricksattractballs',
      name: 'Bricks attract balls',
      category: 'physics',
      risk: 'benefit',
      icon: 'target',
      max: 1,
      summary: 'Balls curve toward bricks for 3 hits per level.',
      detail: 'Bends balls toward nearby bricks for 3 hits per level after each paddle hit.'
    },
    {
      id: 'collider',
      name: 'Collider',
      category: 'physics',
      risk: 'risky',
      icon: 'bolt',
      max: 1,
      summary: 'Colliding balls swap paths and blast nearby bricks.',
      detail: 'Requires Multi ball. Two balls hitting each other swap speeds and deal 1 blast damage nearby. Higher levels widen the blast.'
    },
    {
      id: 'wrapsides',
      name: 'Wrap sides',
      category: 'physics',
      risk: 'benefit',
      icon: 'reroll',
      max: 1,
      summary: 'Left and right walls warp the ball across.',
      detail: 'Balls exit the opposite wall. Lv 2 (via Overclock): coins wrap too.'
    },
    {
      id: 'wrapup',
      name: 'Wrap up',
      category: 'physics',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 1,
      summary: 'Top wall warps the ball above your paddle.',
      detail: 'Ball reappears going up above your paddle (keeps No touch). Lv 2 (via Overclock): coins wrap too.'
    },
    {
      id: 'wind',
      name: 'Wind',
      category: 'physics',
      risk: 'risky',
      icon: 'wind',
      max: 3,
      summary: 'Paddle on the left half blows wind left; right half blows right.',
      detail: 'Your paddle position on the left or right half of the board blows balls and coins toward that side.'
    },
    {
      id: 'roundbricks',
      name: 'Round bricks',
      category: 'physics',
      risk: 'risky',
      icon: 'target',
      max: 1,
      summary: 'Turns bricks into round bumpers.',
      detail: 'Makes bricks round for angled bounces instead of flat ones.'
    },
    {
      id: 'bullettime',
      name: 'Bullet time',
      category: 'physics',
      risk: 'risky',
      icon: 'clock',
      max: 3,
      summary: 'Time slows while your paddle stops moving.',
      detail: 'Stop moving to slow balls and coins (22% speed at Lv 1, 11% at Lv 2, 7% at Lv 3).'
    },
    {
      id: 'paddlehelper',
      name: 'Paddle helper',
      category: 'coins',
      risk: 'benefit',
      icon: 'orbit',
      max: 2,
      summary: 'Adds 1 orbiting helper per level to catch coins.',
      detail: 'Circles your paddle and collects coins only. Does not hit bricks or bombs.'
    }
  ];

  Object.assign(BZ, { PHYSICS_UPGRADES });
})();
