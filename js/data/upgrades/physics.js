/* Ball and arena physics modifiers */

export const PHYSICS_UPGRADES = [
  {
    id: 'telekinesis',
    name: 'Telekinesis',
    category: 'physics',
    risk: 'benefit',
    icon: 'orbit',
    max: 3,
    summary: 'Paddle position steers rising balls.',
    detail: 'Slide left or right while the ball climbs to bend its arc toward exact target bricks.'
  },
  {
    id: 'yoyo',
    name: 'Yo-Yo Pull',
    category: 'physics',
    risk: 'benefit',
    icon: 'magnet',
    max: 3,
    summary: 'Falling balls curve gently toward the paddle.',
    detail: 'Makes saves on extreme angles forgiving while keeping rallies brisk.'
  },
  {
    id: 'steering',
    name: 'Kinetic Steering',
    category: 'physics',
    risk: 'benefit',
    icon: 'sliders',
    max: 3,
    summary: 'Paddle motion directly curves ball velocity.',
    detail: 'Snap the paddle sideways to whip balls around obstacles in mid-air.'
  },
  {
    id: 'concave',
    name: 'Concave Paddle',
    category: 'physics',
    risk: 'benefit',
    icon: 'paddle',
    max: 3,
    summary: 'Tighter vertical rebound angles for precision.',
    detail: 'Reduces extreme horizontal deflections so you can laser-aim straight up columns.'
  },
  {
    id: 'softlanding',
    name: 'Soft Landing',
    category: 'physics',
    risk: 'benefit',
    icon: 'shield',
    max: 3,
    summary: 'Paddle cushions balls right before impact.',
    detail: 'Decelerates approaching balls near the bottom rail so fast volleys feel controllable.'
  },
  {
    id: 'groupproject',
    name: 'Group Project',
    category: 'physics',
    risk: 'benefit',
    icon: 'multiball',
    max: 2,
    summary: 'Distant balls attract each other together.',
    detail: 'Keeps multiball formations tighter so you can catch them on one sweep.'
  },
  {
    id: 'personalspace',
    name: 'Personal Space',
    category: 'physics',
    risk: 'benefit',
    icon: 'orbit',
    max: 2,
    summary: 'Nearby balls push apart to cover more board.',
    detail: 'Spreads multiball volleys across left and right flanks automatically.'
  },
  {
    id: 'brickmagnet',
    name: 'Brick Homing',
    category: 'physics',
    risk: 'benefit',
    icon: 'target',
    max: 3,
    summary: 'Balls curve toward nearby intact bricks.',
    detail: 'Guides the first 3 bricks per stack after each paddle hit to wipe out stragglers.'
  },
  {
    id: 'shocks',
    name: 'Ball Collider',
    category: 'physics',
    risk: 'risky',
    icon: 'bolt',
    max: 2,
    summary: 'Colliding balls trigger explosive sparks.',
    detail: 'Multiball collisions swap momentum and emit a blast wave that shatters nearby bricks.'
  },
  {
    id: 'wrapwalls',
    name: 'Side Portals',
    category: 'physics',
    risk: 'benefit',
    icon: 'reroll',
    max: 2,
    summary: 'Left and right walls warp balls across the arena.',
    detail: 'Level 1 wraps balls seamlessly across sides. Level 2 wraps coins as well.'
  },
  {
    id: 'wraptop',
    name: 'Sky Portal',
    category: 'physics',
    risk: 'benefit',
    icon: 'arrowdown',
    max: 2,
    summary: 'Ceiling warps balls just above the paddle.',
    detail: 'Skips counting as a paddle hit, keeping Hit Streak alive through continuous top warps.'
  },
  {
    id: 'superhot',
    name: 'Superhot Flow',
    category: 'physics',
    risk: 'risky',
    icon: 'clock',
    max: 1,
    summary: 'Time slows to 18% whenever the paddle stops.',
    detail: 'Freeze chaotic multiball moments to plan exact angles, then move to accelerate time.'
  },
  {
    id: 'orbitball',
    name: 'Orbital Drone',
    category: 'physics',
    risk: 'benefit',
    icon: 'orbit',
    max: 3,
    summary: 'Glowing drone orbits paddle catching coins.',
    detail: 'Each stack adds a swift orbiting satellite that scoops nearby coins and chips low bricks.'
  }
];
