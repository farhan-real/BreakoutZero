/* Long descriptions and per-level stats for run and shop upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    extrachoice: {
      desc: 'Adds 1 extra upgrade card to every post-stage shop menu per level. Your number of picks stays the same, so you simply see more options to pick from each time.',
      perLevel: (n) => `+${n} shop choice${n === 1 ? '' : 's'} per stage (base is 6 plus medal bonuses).`,
      notes: ['Hard cap is Lv 6 even with Overclock.']
    },
    overtime: {
      desc: 'Extends a normal 10-stage run so you can earn more upgrades and chase a higher score. Each new level adds more stages than the previous level (triangular growth: +1, then +2 more, then +3 more).',
      perLevel: (n) => {
        const bonus = (n * (n + 1)) / 2;
        return `+${n} stage${n === 1 ? '' : 's'} at this level (+${bonus} total, ${10 + bonus} stages in the run).`;
      },
      notes: ['Has no effect if Endless zen is active, since stages are already unlimited.']
    },
    overclock: {
      desc: 'Raises the normal max level of every upgrade by +1 per stack, including Overclock itself. Some upgrades still stop at a hard safety cap (such as 1-level toggle rules like All or nothing, Color match, and Endless zen).',
      perLevel: (n) => `Adds +${n} to max level of all upgrades (unless capped by a hard limit).`,
      notes: ['Unlocks Lv 2 effects on No left wall, No right wall, Low ceiling, Rising tint, Sticky coins, Coin warp, Wrap sides, and Wrap up.']
    },
    foresight: {
      desc: 'Shows extra planning information during a run and in menus. At Lv 1, you see the next 5 stages in the shop and build screen, exact HP numbers on bricks, and a longer launch aim line before starting each stage. Lv 2 switches bricks to outlined style so coins and balls behind them remain visible. Lv 3 adds live flight direction lines on moving balls.',
      perLevel: (n) => {
        if (n === 1) return 'Shows up to 5 upcoming stages, brick HP numbers, and a long launch aim line.';
        if (n === 2) return 'Also draws bricks as outlines and keeps HP numbers clear inside them.';
        return 'Also draws live flight direction lines on every moving ball.';
      },
      notes: ['Extra levels above Lv 1 require Overclock.']
    },
    extrarerolls: {
      desc: 'Adds extra shop rerolls every time the upgrade shop opens after a stage. Rerolls carry over if you do not spend them right away.',
      perLevel: (n) => `+${n} reroll${n === 1 ? '' : 's'} added after every cleared stage.`,
      notes: ['Hard cap is Lv 4 even with Overclock.']
    },
    bonusreroll: {
      desc: 'Rewards clean clears with extra shop rerolls. Whenever you finish a stage and earn at least one Gold medal (Speed, Coins, or Accuracy), you gain +1 reroll per level. You only get the bonus once per stage even if you earn 2 or 3 Gold medals.',
      perLevel: (n) => `+${n} shop reroll${n === 1 ? '' : 's'} on any stage clear with 1 or more Gold medals.`,
      notes: ['Hard cap is Lv 3.', 'Unused rerolls stay in your total for later stages.']
    },
    luckyshop: {
      desc: 'Increases the shop weight of unowned upgrades that have a synergy with upgrades you already own. Makes it easier to complete matching builds without burning rerolls.',
      perLevel: (n) => `+${n * 50}% higher shop weight for unowned synergy upgrades.`,
      notes: ['Only boosts upgrades you do not own yet.']
    },
    endlesszen: {
      desc: 'Removes the stage limit and disables post-stage shop menus, locking in your current build for an endless run. Ball speed grows much slower across stages (11x slower per-stage ramp, 5x slower per-stage time ramp).',
      perLevel: () => 'Unlimited stages, no shop menus, much slower speed ramp.',
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Overrides Overtime.']
    }
  });
})();
