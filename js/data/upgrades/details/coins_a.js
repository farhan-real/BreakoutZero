/* Long descriptions and per-level stats for coin upgrades (part 1) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    coinmagnet: {
      desc: 'Pulls falling and sinking coins toward the middle of your paddle. Higher levels pull from farther away and pull harder. The pull pauses while Still hands makes your paddle pass-through.',
      perLevel: (n) => {
        const range = Math.round((0.28 + n * 0.14) * 100);
        const pull = (2.3 + n * 1.3).toFixed(1);
        return `Pull reach is ${range}% of playfield width; pull strength is ${pull}.`;
      },
      notes: ['Works on coins above and below the bottom edge, so sinking coins can still be pulled back.']
    },
    floaters: {
      desc: 'Holds coins near the bottom edge before they sink away. When a coin drops below the bottom line, it floats there for 0.65 seconds per level. With Zero waste, coins only reset your combo once they sink away for good.',
      perLevel: (n) => `Coins float at the bottom for ${(n * 0.65).toFixed(2)}s before sinking.`,
      notes: ['Also stops the end-of-stage timer from dropping down to 0.9s while coins are still on screen.']
    },
    heavyair: {
      desc: 'Slows down coins moving through the air so they fall slower and spread less after a brick breaks. Does nothing if Zero gravity turns off gravity and air drag.',
      perLevel: (n) => `Air drag is ${(0.14 + n * 1.9).toFixed(2)} (base is 0.14).`,
      notes: ['Slows both sideways and downward coin speed.']
    },
    warmcoin: {
      desc: 'Your first direct brick break in each stage drops extra bonus coins right away. Bombs do not trigger this.',
      perLevel: (n) => `First brick break each stage drops +${n * 3} bonus coin${n * 3 === 1 ? '' : 's'}.`,
      notes: ['Triggers once per stage.']
    },
    coinbrake: {
      desc: 'Slows coins down once they enter the bottom 25% of the playfield. Slows both sideways and downward speed right above your paddle so large coin drops are easier to catch.',
      perLevel: (n) => `Bottom-zone drag is ${(n * 1.4).toFixed(1)} (turns on below 75% screen height).`,
      notes: ['Stacks with Heavy air and Floaters.']
    },
    magnetpulse: {
      desc: 'On a timer, pulls every loose coin on screen sideways toward your paddle. Farther coins get a stronger pull than nearby coins. Coins stuck by Sticky coins stay put until freed.',
      perLevel: (n) => {
        const every = Math.max(2.0, 4.5 - n * 0.6);
        return `Pulls coins toward your paddle every ${every.toFixed(1)}s.`;
      },
      notes: ['Timer cannot go faster than every 2.0s.']
    },
    gildedpaddle: {
      desc: 'Adds a flat bonus to every caught coin worth 10 or more. Helpful with high combos and Twin coin where coins often reach 10 or higher.',
      perLevel: (n) => `+${n} extra value on every caught coin worth 10 or more.`,
      notes: ['Added before Hue shift and Lucky payout bonuses.']
    },
    widecatch: {
      desc: 'Makes your coin catch area wider on both left and right sides of your paddle. Ball bounce width stays the same.',
      perLevel: (n) => `Adds +${(n * 2.8).toFixed(1)}% playfield width catch reach on each side (base extra is 2.0%).`,
      notes: ['Total catch reach on each side is half paddle width + 2.0% + this bonus.']
    },
    overdrive: {
      desc: 'The faster your paddle is moving when a brick breaks, the more extra coins that brick drops. Full bonus kicks in at high slide speed.',
      perLevel: (n) => `Up to +${n * 25}% extra coins from breaks based on paddle speed.`,
      notes: ['Adds together with Momentum and High stakes coin bonuses.']
    },
    momentum: {
      desc: 'When your combo is 20 or higher and a brick breaks, that brick drops extra coins.',
      perLevel: (n) => `While combo is 20 or higher: +${n * 15}% coins from broken bricks.`,
      notes: ['Adds together with Overdrive and High stakes.']
    },
    highstakes: {
      desc: 'Every brick drops more coins, and your target ball speed rises by 0.085 arena widths per second per level.',
      perLevel: (n) => `+${n * 50}% coins from bricks. +${(n * 0.085).toFixed(3)} target ball speed.`,
      notes: ['Ball speed still stops at 1.42 arena widths per second.']
    },
    rowsweep: {
      desc: 'When a direct break clears the last normal brick in a row, bonus coins drop across that row and a horizontal line flashes. Bombs left in the row do not block this.',
      perLevel: (n) => `Clearing a row drops +${n * 4} bonus coins.`,
      notes: ['Explosion breaks do not trigger Row sweep.']
    },
    paddlehelper: {
      desc: 'Spawns orbiting orbs around your paddle that catch coins for you. The orbs pass right through balls, bricks, and bombs.',
      perLevel: (n) => `${n} orbiting coin-catcher${n === 1 ? '' : 's'} (orbit speed ${(2.2 + n * 0.3).toFixed(1)} rad/s).`,
      notes: ['Hard cap is Lv 4.']
    }
  });
})();
