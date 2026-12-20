/* Long descriptions and per-level stats for boost plus and extra upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    secondwave: {
      desc: 'Whenever a ball is permanently lost (not saved by Safety bounce or Extra life), half of the broken bricks in this stage revive at full HP and you gain bonus combo. Reviving bricks give you more coins to farm from the same stage.',
      perLevel: (n) => `Ball loss revives 50% of broken bricks (at least 1) and adds +${n * 10} combo.`,
      notes: ['Only triggers when a ball actually leaves play without being saved.']
    },
    armorbreaker: {
      desc: 'Makes steel bricks much easier to crack and far more rewarding. Each hit against a steel brick deals bonus damage, and broken steel bricks multiply their coin drop.',
      perLevel: (n) => `Steel bricks take +${n} damage and drop ${n * 2}x coins.`,
      notes: ['Bonus damage adds after normal hit modifiers (like Top slam or Sweet spot).']
    },
    chainreaction: {
      desc: 'Rewards chaining multiple bomb blasts during a single volley. Every bomb explosion before your next paddle hit adds increasing combo (+2, +4, +6, multiplied by level). The chain count resets when a ball hits your paddle.',
      perLevel: (n) => `Bomb blasts before paddle hit add +${n * 2}, +${n * 4}, +${n * 6}... combo.`,
      notes: ['Works well with Cluster bomb, Blast radius, and Chain flash.']
    },
    overdrive: {
      desc: 'Rewards active paddle movement during brick breaks. The faster your paddle is moving at the moment a brick breaks, the more bonus coins that brick spawns (reaching full bonus at high slide speed).',
      perLevel: (n) => `Up to +${n * 25}% extra coins from breaks based on paddle speed.`,
      notes: ['Combines additively with Momentum and High stakes coin multipliers.']
    },
    laststand: {
      desc: 'Turns high-pressure moments into huge combo growth. Whenever you have exactly 1 ball left in play and 0 Extra life charges remaining, all positive combo gains are multiplied.',
      perLevel: (n) => `At 1 ball and 0 Extra lives: ${((1 + n * 0.5)).toFixed(1)}x total combo gain.`,
      notes: ['Multiplies on top of other combo boosters like Sturdy bricks and All or nothing.']
    },
    overkill: {
      desc: 'Converts wasted damage into combo. Whenever a hit deals more damage than a brick has HP left, every excess point of damage turns into bonus combo.',
      perLevel: (n) => `+${n} combo per point of excess damage past remaining brick HP.`,
      notes: ['Bombs do not trigger Overkill.']
    },
    momentum: {
      desc: 'Rewards keeping a high combo. Whenever your current combo is 20 or higher at the moment a brick breaks, that brick drops bonus coins.',
      perLevel: (n) => `While combo is 20 or higher: +${n * 15}% coins from broken bricks.`,
      notes: ['Stacks additively with Overdrive and High stakes.']
    },
    foundationsacrifice: {
      desc: 'Makes Extra life saves fight back. Whenever an Extra life saves your last ball, it fires a wave that destroys every brick in the lowest remaining row (dealing 99 damage to each).',
      perLevel: () => 'Extra life save clears the lowest remaining brick row.',
      notes: ['Requires Extra life.', 'Triggers on ball-drop saves. All or nothing saves do not trigger it.']
    },
    highstakes: {
      desc: 'Trades higher ball speed for much richer stages. Every brick drops more coins, while your target ball speed rises by 0.085 arena widths per second per level.',
      perLevel: (n) => `+${n * 50}% coins from bricks. +${(n * 0.085).toFixed(3)} target ball speed.`,
      notes: ['Ball speed still caps at 1.42 arena widths per second.']
    },
    openingstrike: {
      desc: 'Empowers the first 3 direct brick breaks of every stage with bonus damage and bonus combo. Gives you a fast start on tough multi-HP boards.',
      perLevel: (n) => `First 3 direct breaks per stage: +${n} damage and +${n * 3} combo.`,
      notes: ['Resets at the start of each stage. Explosions do not count toward the 3 breaks.']
    },
    steelbounty: {
      desc: 'Awards a flat combo bonus every time a steel brick is broken, whether by ball hits, bombs, or lasers.',
      perLevel: (n) => `+${n * 5} combo whenever a steel brick breaks.`,
      notes: ['Pairs well with Armor breaker.']
    }
  });
})();
