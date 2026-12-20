/* Long descriptions and per-level stats for core pierce and power upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    piercing: {
      desc: 'Lets each ball pass straight through bricks without bouncing off them. Charges refill every time a ball hits your paddle (and on wall hits if you own Wall reload). Armed balls emit sparks as a visual cue.',
      perLevel: (n) => `Passes through ${n * 2} bricks per paddle hit.`,
      notes: ['Charges are separate for each ball in Multi ball.']
    },
    colorpierce: {
      desc: 'Lets each ball pass through bricks matching its own color without bouncing. Charges refill on every paddle hit (and on wall hits with Wall reload). Your ball switches to the color of the last normal brick it broke.',
      perLevel: (n) => `Passes through ${n * 3} matching-color bricks per paddle hit.`,
      notes: ['Does not spend charges on bombs or wrong-color bricks.']
    },
    sweetspot: {
      desc: 'Rewards breaking bricks positioned directly above your paddle width. Those bricks take extra damage, and if a hit kills one while you have pass-through charges left, the ball keeps flying straight through. Charges refill on every paddle hit (and on wall hits with Wall reload).',
      perLevel: (n) => `Above paddle: +${n} damage and ${n * 2} pass-through kills per volley.`,
      notes: ['Bigger paddle widens the active column.']
    },
    topslam: {
      desc: 'Hitting the top face of any brick deals bonus damage and bumps the ball speed up by +0.03 arena widths per second (up to the speed cap). Unlike Left edge, Right edge, and Bottom drill, Top slam does not pass through bricks.',
      perLevel: (n) => `Top-face brick hits deal +${n} damage and +0.03 ball speed.`,
      notes: ['Pairs with Wrap up, Top wall bounces, and Armored tops.']
    },
    wallreload: {
      desc: 'Every wall bounce (or wall wrap) refills your Piercing, Color pierce, and Sweet spot pass-through charges and adds +1 bonus Piercing hit (even if you only own a different pierce perk). Shows a quick Refill popup when empty charges come back.',
      perLevel: (n) => `Wall bounces refill all pierce charges and grant +${n} bonus pass-through hit.`,
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Requires at least one pierce upgrade.']
    },
    bombplanter: {
      desc: 'The first direct brick breaks after each paddle hit break normally (spawning coins and combo), then place a live bomb in that exact spot. Great for setting up chain explosions and Demolition bonuses, risky with Pacifist.',
      perLevel: (n) => `First ${n} break${n === 1 ? '' : 's'} after each paddle hit leave${n === 1 ? 's' : ''} a bomb behind.`,
      notes: ['Charges refill on every paddle hit.', 'Explosion breaks do not plant new bombs.']
    },
    bombsquad: {
      desc: 'When you break a normal brick next to a live bomb (any of the 8 surrounding cells), it disarms that bomb into a normal brick of the same color (1 HP plus Sturdy bricks). Helps keep Pacifist runs safe.',
      perLevel: (n) => `Disarms ${n} adjacent bomb${n === 1 ? '' : 's'} into normal brick${n === 1 ? '' : 's'} on break.`,
      notes: ['If you also own Bomb planter, disarming skips volleys where a bomb was already planted.']
    },
    blastradius: {
      desc: 'Expands every bomb explosion by +1 grid ring per level (default is 3x3). Also raises coin blast push/pull force from 0.95 to 1.35.',
      perLevel: (n) => {
        const side = 1 + 2 * (1 + n);
        return `Bomb blasts cover a ${side}x${side} brick area (coin force 1.35).`;
      },
      notes: ['Extra levels above Lv 1 require Overclock.', 'Stacks with Vacuum blast extra radius levels.']
    },
    vacuumblast: {
      desc: 'Reverses bomb blast force so nearby coins are pulled inward toward the blast center instead of scattered outward. Extra levels above Lv 1 (via Overclock) also widen the bomb blast by +1 grid ring per extra level.',
      perLevel: (n) => {
        const extra = Math.max(0, n - 1);
        const side = 1 + 2 * (1 + extra);
        return extra > 0
          ? `Pulls coins inward. Blast radius widened to ${side}x${side}.`
          : 'Reverses bomb force to pull nearby coins inward.';
      },
      notes: ['Pairs with Aftershock and Blast radius.']
    },
    chainflash: {
      desc: 'Removes the short random delay (0.02s to 0.15s) inside bomb explosions. Every brick and chained bomb in the blast radius takes damage and detonates on the exact same frame.',
      perLevel: () => 'Bomb explosions hit and chain immediately with zero delay.',
      notes: ['Hard cap is Lv 1 even with Overclock.']
    },
    chainshock: {
      desc: 'Periodically zaps a nearby intact brick (checking all 8 surrounding cells) for 1 damage with a lightning bolt. Only direct ball breaks advance the counter, not chain explosions.',
      perLevel: (n) => `Every ${n >= 2 ? 3 : 4}${n >= 2 ? 'rd' : 'th'} direct break zaps 1 touching brick for 1 damage.`,
      notes: ['Hard cap is Lv 4.']
    },
    sidelasers: {
      desc: 'Sliding your paddle charges an upward 1-damage laser once movement reaches 1.2 arena widths. At Lv 1 it fires 1 center bolt on a 2.4s cooldown. At Lv 2 and above it fires 2 edge bolts on a 2.0s cooldown.',
      perLevel: (n) => {
        if (n === 1) return 'Fires 1 center bolt (1 damage) with a 2.4s cooldown.';
        return 'Fires 2 edge bolts (1 damage each) with a 2.0s cooldown.';
      },
      notes: ['Hard cap is Lv 4.']
    },
    shockwave: {
      desc: 'After a set number of total breaks, emits a circular 1-damage shockwave pulse around the broken brick. Higher levels trigger sooner and grow the pulse radius slightly. At Lv 2 and above, it also nudges nearby coins toward your paddle.',
      perLevel: (n) => {
        const every = n >= 2 ? 16 : 20;
        const rad = Math.round((0.11 + (n - 1) * 0.02) * 100);
        return `Every ${every} breaks: 1-damage pulse (${rad}% width radius)${n >= 2 ? ' that nudges coins toward your paddle' : ''}.`;
      },
      notes: ['Hard cap is Lv 4.']
    }
  });
})();
