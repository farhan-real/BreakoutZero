/* Long descriptions and per-level stats for coin upgrades (part 1) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    coinmagnet: {
      desc: 'Pulls falling and sinking coins toward the center of your paddle. Higher levels pull from farther away and with stronger force. The pull turns off briefly while Still hands makes your paddle immaterial.',
      perLevel: (n) => {
        const range = Math.round((0.28 + n * 0.14) * 100);
        const pull = (2.3 + n * 1.3).toFixed(1);
        return `Pull range is ${range}% of playfield width; pull strength is ${pull}.`;
      },
      notes: ['Works on coins both above and below the bottom edge so sinking coins can still be saved.']
    },
    floaters: {
      desc: 'Keeps coins floating near the bottom edge before they sink out of reach. Once a coin drops below the bottom line, an upward push holds it there for 0.65 seconds per level. With Zero waste active, coins only reset your combo once they sink away for good.',
      perLevel: (n) => `Coins float at the bottom for ${(n * 0.65).toFixed(2)}s before sinking.`,
      notes: ['Also stops the end-of-stage timer from rushing down to 0.9s while coins remain.']
    },
    heavyair: {
      desc: 'Adds strong air drag to coins so they drift down much slower and spread less after brick breaks. Helps you catch big coin showers from high combos. Has no effect while Zero gravity removes gravity and drag.',
      perLevel: (n) => `Air drag factor is ${(0.14 + n * 1.9).toFixed(2)} (base is 0.14).`,
      notes: ['Slows both sideways and downward coin motion.']
    },
    warmcoin: {
      desc: 'Your first direct brick break in each stage spawns extra bonus coins right away. Helps build early score and gives you something to catch on the opening volley before combos grow. Bombs do not trigger this.',
      perLevel: (n) => `First brick break each stage drops +${n * 3} bonus coin${n * 3 === 1 ? '' : 's'}.`,
      notes: ['Triggers once per stage.']
    },
    coinbrake: {
      desc: 'Applies extra drag to coins once they drop into the bottom 25% of the playfield. Slows both sideways and downward coin speed right above your paddle so fast coin bursts are easier to catch.',
      perLevel: (n) => `Bottom-zone drag factor is ${(n * 1.4).toFixed(1)} (active below 75% screen height).`,
      notes: ['Stacks smoothly with Heavy air and Floaters.']
    },
    magnetpulse: {
      desc: 'Periodically pulls every loose coin on screen sideways toward your paddle. The pull scales with horizontal distance, so far coins receive a stronger nudge than nearby ones. Coins stuck to bricks by Sticky coins are not affected until freed.',
      perLevel: (n) => {
        const every = Math.max(2.0, 4.5 - n * 0.6);
        return `Pulses coins toward your paddle every ${every.toFixed(1)}s.`;
      },
      notes: ['Interval cannot go lower than 2.0s.']
    },
    gildedpaddle: {
      desc: 'Adds a flat bonus to every caught coin worth 10 or more. Good for high-combo runs and Twin coin builds where coins often reach double digits.',
      perLevel: (n) => `+${n} extra value on every caught coin worth 10 or more.`,
      notes: ['Applied before Hue shift and Lucky payout bonuses.']
    },
    widecatch: {
      desc: 'Expands the horizontal catch zone for coins on both sides of your paddle. Ball bounce width stays the same, so you can scoop stray coins while keeping your usual paddle bounce feel.',
      perLevel: (n) => `Adds +${(n * 2.8).toFixed(1)}% playfield width catch reach on each side (base extra is 2.0%).`,
      notes: ['Total catch reach equals half paddle width + 2.0% + this bonus.']
    },
    overdrive: {
      desc: 'Rewards active paddle movement during brick breaks. The faster your paddle is moving at the moment a brick breaks, the more bonus coins that brick spawns (reaching full bonus at high slide speed).',
      perLevel: (n) => `Up to +${n * 25}% extra coins from breaks based on paddle speed.`,
      notes: ['Combines additively with Momentum and High stakes coin multipliers.']
    },
    momentum: {
      desc: 'Rewards keeping a high combo. Whenever your current combo is 20 or higher at the moment a brick breaks, that brick drops bonus coins.',
      perLevel: (n) => `While combo is 20 or higher: +${n * 15}% coins from broken bricks.`,
      notes: ['Stacks additively with Overdrive and High stakes.']
    },
    highstakes: {
      desc: 'Trades higher ball speed for much richer stages. Every brick drops more coins, while your target ball speed rises by 0.085 arena widths per second per level.',
      perLevel: (n) => `+${n * 50}% coins from bricks. +${(n * 0.085).toFixed(3)} target ball speed.`,
      notes: ['Ball speed still caps at 1.42 arena widths per second.']
    },
    rowsweep: {
      desc: 'Whenever a direct break clears the very last normal brick in a row, it spawns bonus coins across the row and flashes a horizontal beam. Bombs in that row do not block the clear.',
      perLevel: (n) => `Clearing a row drops +${n * 4} bonus coins.`,
      notes: ['Explosion breaks do not trigger Row sweep.']
    },
    paddlehelper: {
      desc: 'Adds orbiting helper orbs that circle around your paddle and catch coins automatically. Helpers ignore balls, bricks, and bombs.',
      perLevel: (n) => `${n} orbiting coin-catcher${n === 1 ? '' : 's'} (orbit speed ${(2.2 + n * 0.3).toFixed(1)} rad/s).`,
      notes: ['Hard cap is Lv 4.']
    }
  });
})();
