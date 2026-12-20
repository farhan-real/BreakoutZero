/* Long descriptions and per-level stats for core plus and extra upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    bonusreroll: {
      desc: 'Rewards clean clears with extra shop rerolls. Whenever you finish a stage and earn at least one Gold medal (Speed, Coins, or Accuracy), you gain +1 reroll per level. You only get the bonus once per stage even if you earn 2 or 3 Gold medals.',
      perLevel: (n) => `+${n} shop reroll${n === 1 ? '' : 's'} on any stage clear with 1 or more Gold medals.`,
      notes: ['Hard cap is Lv 3.', 'Unused rerolls stay in your total for later stages.']
    },
    catchandaim: {
      desc: 'Briefly holds a ball onto your paddle when it lands so you can slide left or right before it launches. The launch angle matches where the ball sits on the paddle (center shoots straight up, outer edges shoot angled). Has a 1.6s cooldown per ball so it never freezes rapid volleys.',
      perLevel: (n) => `Holds the ball for ${(0.25 + (n - 1) * 0.2).toFixed(2)}s on catch (1.6s cooldown).`,
      notes: ['Hard cap is Lv 2.', 'Only activates while bricks remain alive.']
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
    safetybounce: {
      desc: 'Gives you bottom-edge rescue bounces each stage. When a ball falls past the bottom edge, it bounces straight back upward instead of being lost. Triggers before Extra life and does not cost an Extra life charge. Only rescues bottom drops, not balls flying out of open side or top walls.',
      perLevel: (n) => `Bounces a dropped ball back ${n} time${n === 1 ? '' : 's'} per stage.`,
      notes: ['Resets at the start of every stage.', 'Does not trigger Martyr or Second wave since the ball is not lost.']
    },
    magnetpulse: {
      desc: 'Periodically pulls every loose coin on screen sideways toward your paddle. The pull scales with horizontal distance, so far coins receive a stronger nudge than nearby ones. Coins stuck to bricks by Sticky coins are not affected until freed.',
      perLevel: (n) => {
        const every = Math.max(2.0, 4.5 - n * 0.6);
        return `Pulses coins toward your paddle every ${every.toFixed(1)}s.`;
      },
      notes: ['Interval cannot go lower than 2.0s.']
    },
    luckyshop: {
      desc: 'Increases the shop weight of unowned upgrades that have a synergy with upgrades you already own. Makes it easier to complete matching builds without burning rerolls.',
      perLevel: (n) => `+${n * 50}% higher shop weight for unowned synergy upgrades.`,
      notes: ['Only boosts upgrades you do not own yet.']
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
    gentlelaunch: {
      desc: 'Lowers target ball speed by 0.11 arena widths per second during the opening seconds of every stage. Gives you a calm start to line up your first breaks and avoid early missed shots.',
      perLevel: (n) => `-0.11 ball speed for the first ${n >= 2 ? 7 : 4}s of each stage.`,
      notes: ['Stacks with Slower ball; speed floor stays at 0.36.']
    }
  });
})();
