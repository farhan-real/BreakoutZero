/* Long descriptions and per-level stats for bombs and bolts upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    chainreaction: {
      desc: 'Rewards chaining multiple bomb blasts during a single volley. Every bomb explosion before your next paddle hit adds increasing combo (+2, +4, +6, multiplied by level). The chain count resets when a ball hits your paddle.',
      perLevel: (n) => `Bomb blasts before paddle hit add +${n * 2}, +${n * 4}, +${n * 6}... combo.`,
      notes: ['Works well with Cluster bomb, Blast radius, and Chain flash.']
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
    },
    aftershock: {
      desc: 'Every bomb explosion schedules a second burst 0.45 seconds later at the same spot. The aftershock covers 72% of the original blast radius, damages bricks inside it, and pushes nearby coins outward.',
      perLevel: (n) => `0.45s after every bomb: 72% radius burst for ${n >= 3 ? 2 : 1} damage.`,
      notes: ['Hard cap is Lv 3.', 'Stacks with Blast radius since it uses 72% of the final blast size.']
    },
    topmortar: {
      desc: 'Every few paddle hits, fires a fast bolt from your paddle aimed at a random intact brick in the highest remaining row. Great for finishing awkward top corners.',
      perLevel: (n) => {
        const every = Math.max(2, 6 - n);
        return `Every ${every} paddle hits: fires a 1-damage bolt at the top remaining row.`;
      },
      notes: ['Hard cap is Lv 3.']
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
    clusterbomb: {
      desc: 'Gives every bomb explosion a chance to turn 1 nearby normal brick (within 2.1x blast radius) into a new live bomb. Steel bricks and existing bombs cannot be converted.',
      perLevel: (n) => {
        const pct = Math.min(65, 25 * n);
        return `${pct}% chance per explosion to turn 1 nearby normal brick into a bomb.`;
      },
      notes: ['Chance caps at 65%.']
    },
    gildedblast: {
      desc: 'Every bomb explosion spawns extra bonus gold coins straight from the blast center. Works well with Bomb planter, Aftershock, and Cluster bomb.',
      perLevel: (n) => `Each bomb blast drops +${n * 4} bonus coins.`,
      notes: ['Bonus coins use your normal coin value multipliers.']
    }
  });
})();
