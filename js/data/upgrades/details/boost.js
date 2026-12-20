/* Long descriptions and per-level stats for booster upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  function calcMinCombo(lvl) {
    let base = 1;
    for (let i = 0; i < lvl; i++) base += 3 + i;
    return base;
  }

  function calcSoftPct(lvl) {
    return Math.round(Math.max(0, Math.min(1, 1 - 1.5 / (1 + lvl))) * 1000) / 10;
  }

  Object.assign(D, {
    speeddemon: {
      desc: 'Raises target ball speed by 0.08 arena widths per second for each level. When a ball breaks a brick while moving faster than base speed (0.71), you get bonus combo.',
      perLevel: (n) => `+${(n * 0.08).toFixed(2)} target ball speed. +${n} combo per break while faster than 0.71 speed.`,
      notes: ['Speed still stops at 1.42 arena widths per second.']
    },
    endgame: {
      desc: 'Gives extra combo on every brick break when few normal bricks are left in the stage. The bonus doubles once less than 15% of the starting bricks remain.',
      perLevel: (n) => `+${n} combo per break below 35% bricks left; +${n * 2} combo per break below 15% bricks left.`,
      notes: ['Starting brick count is saved when the stage begins. Bombs are not counted.']
    },
    basefloor: {
      desc: 'Raises the lowest combo you can have. You start every stage at or above this floor, and combo resets cannot drop you below it. Each level adds more than the last: +3 at Lv 1, +4 at Lv 2, +5 at Lv 3, and so on.',
      perLevel: (n) => `Sets your starting and reset combo floor to x${calcMinCombo(n)}.`,
      notes: ['Carryover and Head start add on top of this floor when a stage starts.']
    },
    safetynet: {
      desc: 'When your combo resets, you keep part of the combo you built above your Base floor. Formula for the kept share: 1 - 1.5 / (1 + level). Higher levels keep more, getting closer to 100% in smaller steps.',
      perLevel: (n) => `Keeps ${calcSoftPct(n)}% of combo above the floor on reset.`,
      notes: ['At Lv 1 you keep 25%, at Lv 2 you keep 50%, at Lv 3 you keep 62.5%, and gains get smaller each level.']
    },
    carryover: {
      desc: 'Brings part of your ending combo from one stage into the next stage. Only the combo above your Base floor is counted. Formula: 1 - 1.5 / (1 + level). Stacks with Head start.',
      perLevel: (n) => `Brings ${calcSoftPct(n)}% of ending combo above the floor into the next stage.`,
      notes: ['Starts working on stage 2.']
    },
    allornothing: {
      desc: 'Doubles every combo gain you earn. In return, if your combo resets while above your Base floor, you lose 1 Extra life charge or your run ends right away if you have none left.',
      perLevel: () => '2x all combo gains. Any combo reset costs 1 Extra life or ends the run.',
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Resets when combo is already at your Base floor or after all bricks are cleared do not end your run.']
    },
    smallerpaddle: {
      desc: 'Makes your paddle narrower by 1/12 of the playfield width per level, and gives +50% combo gain per level. The paddle never shrinks smaller than 1/12 of the playfield (or 2.5x ball radius).',
      perLevel: (n) => {
        const slots = Math.max(1.2, 3 - n);
        return `Paddle width -${n}/12 (${Math.round((slots / 12) * 100)}% wide without Bigger paddle). +${n * 50}% combo gain.`;
      },
      notes: ['Stacks in the same combo multiplier group as Sturdy bricks and Phantom ball.']
    },
    sturdybricks: {
      desc: 'Adds +1 HP per level to every normal brick when a stage starts, and gives +50% combo gain per level. Bombs stay at 1 HP.',
      perLevel: (n) => `Normal bricks get +${n} HP. +${n * 50}% combo gain.`,
      notes: ['Good with pierce and damage upgrades since you get more hits and combo from each brick.']
    },
    liveordnance: {
      desc: 'Gives extra combo gain for each bomb still unexploded on the board. Higher levels raise the bonus per bomb.',
      perLevel: (n) => `+${n * 10}% combo gain for each live bomb on screen.`,
      notes: ['Works well with Bomb planter and Bomb squad.']
    },
    wishingwell: {
      desc: 'When a coin falls off the bottom while your combo is under 30 times your level, it has a random chance to add +1 combo. The chance is (level x coin value) / current combo.',
      perLevel: (n) => `Missed coins can add +1 combo while combo is under x${n * 30}.`,
      notes: ['Higher coin value and lower current combo give a better chance.']
    },
    martyr: {
      desc: 'Gives a big combo burst whenever an Extra life saves your last ball, when an Extra life stops All or nothing from ending your run, or when a spare ball falls off the bottom during Multi ball.',
      perLevel: (n) => `+${n * 25} combo when an Extra life saves you or a spare ball is lost.`,
      notes: ['Needs Extra life to unlock.']
    },
    phantomball: {
      desc: 'Makes your ball fade out when it rises above a set height, so rebounds are harder to see. In return, you get +50% combo gain per level. Higher levels lower the height where the ball starts to fade.',
      perLevel: (n) => {
        const startPct = Math.max(5, Math.round((0.95 - n * 0.16) * 100));
        return `Ball starts fading above ${startPct}% playfield height (0% is top). +${n * 50}% combo gain.`;
      },
      notes: ['Only changes how visible the ball is. Movement and bounces stay the same.']
    },
    laststand: {
      desc: 'Multiplies all combo gains when you are down to exactly 1 ball in play and 0 Extra life charges left.',
      perLevel: (n) => `With 1 ball and 0 Extra lives left: ${(1 + n * 0.5).toFixed(1)}x total combo gain.`,
      notes: ['Multiplies on top of other combo bonuses like Sturdy bricks and All or nothing.']
    },
    overkill: {
      desc: 'When a hit does more damage than a brick has HP left, each extra point of damage becomes +1 combo per level.',
      perLevel: (n) => `+${n} combo for each extra point of damage past remaining brick HP.`,
      notes: ['Bombs do not trigger Overkill.']
    },
    openingstrike: {
      desc: 'Makes the first 3 direct brick breaks of every stage deal extra damage and give extra combo.',
      perLevel: (n) => `First 3 direct breaks per stage: +${n} damage and +${n * 3} combo.`,
      notes: ['Resets at the start of every stage. Bombs and explosions do not count toward the 3 breaks.']
    },
    steelbounty: {
      desc: 'Gives a flat combo bonus every time a steel brick breaks, whether from a ball hit, bomb, or laser.',
      perLevel: (n) => `+${n * 5} combo whenever a steel brick breaks.`,
      notes: ['Works well with Armor breaker.']
    }
  });
})();
