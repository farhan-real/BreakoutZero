/* Long descriptions and per-level stats for bombs and bolts upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    chainreaction: {
      desc: 'Each bomb explosion before your next paddle hit adds bigger combo: +2, then +4, then +6, and so on (multiplied by your level). The count resets when a ball hits your paddle.',
      perLevel: (n) => `Bomb blasts before a paddle hit add +${n * 2}, +${n * 4}, +${n * 6}... combo.`,
      notes: ['Works well with Cluster bomb, Blast radius, and Chain flash.']
    },
    bombplanter: {
      desc: 'The first direct brick breaks after each paddle hit break normally (dropping coins and giving combo), then place a live bomb in that spot. Good for chain blasts and Demolition bonuses, risky with Pacifist.',
      perLevel: (n) => `First ${n} break${n === 1 ? '' : 's'} after each paddle hit leave${n === 1 ? 's' : ''} a bomb behind.`,
      notes: ['Charges refill on every paddle hit.', 'Explosion breaks do not plant new bombs.']
    },
    bombsquad: {
      desc: 'When you break a normal brick touching a live bomb (any of the 8 sides and corners), that bomb turns into a normal brick of the same color (1 HP plus Sturdy bricks). Helpful for keeping Pacifist runs safe.',
      perLevel: (n) => `Turns ${n} touching bomb${n === 1 ? '' : 's'} into normal brick${n === 1 ? '' : 's'} on break.`,
      notes: ['If you also own Bomb planter, this skips hits where a bomb was already planted.']
    },
    blastradius: {
      desc: 'Makes every bomb blast 1 grid ring wider per level (default is 3x3). Also raises how hard blasts push or pull coins from 0.95 to 1.35.',
      perLevel: (n) => {
        const side = 1 + 2 * (1 + n);
        return `Bomb blasts cover a ${side}x${side} brick area (coin force 1.35).`;
      },
      notes: ['Levels past Lv 1 need Overclock.', 'Stacks with extra blast radius levels from Vacuum blast.']
    },
    vacuumblast: {
      desc: 'Flips bomb blasts so nearby coins pull toward the blast center and do not get pushed away. Levels past Lv 1 (with Overclock) also widen the blast by 1 grid ring per extra level.',
      perLevel: (n) => {
        const extra = Math.max(0, n - 1);
        const side = 1 + 2 * (1 + extra);
        return extra > 0
          ? `Pulls coins inward. Blast covers ${side}x${side} bricks.`
          : 'Pulls nearby coins inward toward the blast.';
      },
      notes: ['Works well with Aftershock and Blast radius.']
    },
    chainflash: {
      desc: 'Removes the short random delay (0.02s to 0.15s) inside bomb blasts. Every brick and nearby bomb in the blast area gets hit and blows up on the exact same frame.',
      perLevel: () => 'Bomb blasts hit and chain right away with no delay.',
      notes: ['Hard cap is Lv 1, even with Overclock.']
    },
    chainshock: {
      desc: 'On every few direct breaks, hits 1 touching brick (checking all 8 sides and corners) with a bolt for 1 damage. Only direct ball breaks count, not bomb explosions.',
      perLevel: (n) => `Every ${n >= 2 ? 3 : 4}${n >= 2 ? 'rd' : 'th'} direct break hits 1 touching brick for 1 damage.`,
      notes: ['Hard cap is Lv 4.']
    },
    sidelasers: {
      desc: 'Moving your paddle charges up an upward 1-damage laser once you slide a total distance of 1.2 arena widths. At Lv 1 it fires 1 center bolt on a 2.4s cooldown. At Lv 2 and above it fires 2 edge bolts on a 2.0s cooldown.',
      perLevel: (n) => {
        if (n === 1) return 'Fires 1 center bolt (1 damage) with a 2.4s cooldown.';
        return 'Fires 2 edge bolts (1 damage each) with a 2.0s cooldown.';
      },
      notes: ['Hard cap is Lv 4.']
    },
    shockwave: {
      desc: 'Every set number of total breaks, sends out a round 1-damage blast around the broken brick. Higher levels fire sooner and make the blast slightly wider. At Lv 2 and above, it also nudges nearby coins toward your paddle.',
      perLevel: (n) => {
        const every = n >= 2 ? 16 : 20;
        const rad = Math.round((0.11 + (n - 1) * 0.02) * 100);
        return `Every ${every} breaks: 1-damage wave (${rad}% width radius)${n >= 2 ? ' that nudges coins toward your paddle' : ''}.`;
      },
      notes: ['Hard cap is Lv 4.']
    },
    aftershock: {
      desc: 'Every bomb blast sets off a second burst 0.45 seconds later in the same spot. The second burst covers 72% of the original blast size, hits bricks inside it, and pushes nearby coins outward.',
      perLevel: (n) => `0.45s after every bomb: 72% size second burst for ${n >= 3 ? 2 : 1} damage.`,
      notes: ['Hard cap is Lv 3.', 'Stacks with Blast radius because it uses 72% of the final blast size.']
    },
    topmortar: {
      desc: 'Every few paddle hits, fires a fast bolt from your paddle at a random brick in the highest row left.',
      perLevel: (n) => {
        const every = Math.max(2, 6 - n);
        return `Every ${every} paddle hits: fires a 1-damage bolt at the top row left.`;
      },
      notes: ['Hard cap is Lv 3.']
    },
    crossblast: {
      desc: 'Every few direct brick breaks, deals 1 damage to the bricks touching its top, bottom, left, and right sides. Corner bricks are skipped. Explosions do not count.',
      perLevel: (n) => {
        const every = Math.max(3, 8 - n);
        return `Every ${every}${every === 2 ? 'nd' : every === 3 ? 'rd' : 'th'} direct break hits up, down, left, and right neighbors for 1 damage.`;
      },
      notes: ['The count carries across paddle hits.']
    },
    echoshot: {
      desc: 'Every few wall bounces (including wall wraps), fires 1 bolt straight up from the middle of your paddle for 1 damage. Works well with fast balls and narrow walls like Side gutter.',
      perLevel: (n) => {
        const every = Math.max(2, 5 - n);
        return `Every ${every} wall bounces: fires 1 upward bolt (1 damage) from your paddle.`;
      },
      notes: ['Only fires while bricks are still left.']
    },
    clusterbomb: {
      desc: 'Every bomb blast has a chance to turn 1 nearby normal brick (within 2.1x blast size) into a new live bomb. Steel bricks and existing bombs cannot change.',
      perLevel: (n) => {
        const pct = Math.min(65, 25 * n);
        return `${pct}% chance per blast to turn 1 nearby normal brick into a bomb.`;
      },
      notes: ['Chance stops at 65%.']
    },
    gildedblast: {
      desc: 'Every bomb blast drops extra bonus gold coins from the blast center. Works well with Bomb planter, Aftershock, and Cluster bomb.',
      perLevel: (n) => `Each bomb blast drops +${n * 4} bonus coins.`,
      notes: ['Bonus coins use your normal coin value bonuses.']
    }
  });
})();
