/* Long descriptions and per-level stats for run and shop upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    extrachoice: {
      desc: 'Shows 1 extra upgrade card in the shop after every stage per level. The number of upgrades you can pick stays the same.',
      perLevel: (n) => `+${n} shop choice${n === 1 ? '' : 's'} per stage (base is 6 plus medal bonuses).`,
      notes: ['Hard cap is Lv 6, even with Overclock.']
    },
    overtime: {
      desc: 'Adds extra stages to the normal 10-stage run so you can earn more upgrades and a higher score. Lv 1 adds 1 stage (11 total), Lv 2 adds 2 more (13 total), Lv 3 adds 3 more (16 total), and so on. Formula for total bonus stages: level x (level + 1) / 2.',
      perLevel: (n) => {
        const bonus = (n * (n + 1)) / 2;
        return `+${n} stage${n === 1 ? '' : 's'} at this level (+${bonus} total, ${10 + bonus} stages in the run).`;
      },
      notes: ['Does nothing if Endless zen is active, since stages already have no limit.']
    },
    overclock: {
      desc: 'Raises the normal max level of every upgrade by +1 per level, including Overclock itself. Some upgrades still stop at a hard limit (like 1-level upgrades: All or nothing, Color match, and Endless zen).',
      perLevel: (n) => `Adds +${n} to the max level of all upgrades (unless stopped by a hard cap).`,
      notes: ['Opens up extra effects on No left wall, No right wall, Low ceiling, Rising tint, Sticky coins, Coin warp, Wrap sides, Wrap up, Foresight (Lv 2 and Lv 3), Blast radius, Vacuum blast, and Collider.']
    },
    foresight: {
      desc: 'Shows extra info while you play and in the shop. At Lv 1, you see the next 5 stages in the shop and build screen, HP numbers on bricks, and a longer aim line before launching. At Lv 2, bricks draw as outlines so coins and balls behind them are easy to see. At Lv 3, lines show where every moving ball is heading.',
      perLevel: (n) => {
        if (n === 1) return 'Shows up to 5 upcoming stages, brick HP numbers, and a long launch aim line.';
        if (n === 2) return 'Also draws bricks as outlines so HP numbers stay clear inside them.';
        return 'Also draws lines showing which way each moving ball is heading.';
      },
      notes: ['Levels past Lv 1 need Overclock.']
    },
    extrarerolls: {
      desc: 'Gives you extra shop rerolls after every cleared stage. Any rerolls you do not use stay for later stages.',
      perLevel: (n) => `+${n} reroll${n === 1 ? '' : 's'} added after every cleared stage.`,
      notes: ['Hard cap is Lv 4, even with Overclock.']
    },
    bonusreroll: {
      desc: 'When you clear a stage and earn at least one Gold medal (Speed, Coins, or Accuracy), you get +1 shop reroll per level. You only get this once per stage, even if you earn 2 or 3 Gold medals.',
      perLevel: (n) => `+${n} shop reroll${n === 1 ? '' : 's'} on any stage clear with 1 or more Gold medals.`,
      notes: ['Hard cap is Lv 3.', 'Unused rerolls carry over to later stages.']
    },
    luckyshop: {
      desc: 'Makes upgrades you do not own yet show up more often in the shop when they pair well with upgrades you already have.',
      perLevel: (n) => `+${n * 50}% higher shop chance weight for unowned matching upgrades.`,
      notes: ['Only boosts upgrades you do not own yet.']
    },
    endlesszen: {
      desc: 'Removes the stage limit and turns off post-stage shops, locking in your current build for an endless run. Ball speed grows much slower as you play (11x slower across stages, 5x slower during each stage).',
      perLevel: () => 'No stage limit, no shop menus, much slower speed growth.',
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Overrides Overtime.']
    }
  });
})();
