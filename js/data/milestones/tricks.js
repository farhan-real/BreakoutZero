/* Trick milestones: volley stunts, paddle hits, and timing feats */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};

  const TRICK_MILESTONES = [
    {
      id: 'glass_jaw',
      name: 'Glass Jaw',
      desc: 'Lose a run on Stage 1 with fewer than 10 bricks broken.',
      cat: 'tricks',
      icon: 'close',
      value: (p) => t(p).glassJawCount || 0,
      target: 1,
      tier: 'starter'
    },
    {
      id: 'pacifist_paddle',
      name: 'Hands Off',
      desc: 'Break {t} bricks between two paddle hits.',
      cat: 'tricks',
      icon: 'wind',
      value: (p) => b(p).maxBricksInVolley || 0,
      levels: [
        { target: 6, tier: 'starter' },
        { target: 12, tier: 'regular' },
        { target: 22, tier: 'veteran' },
        { target: 35, tier: 'master' }
      ]
    },
    {
      id: 'corner_pocket',
      name: 'Corner Pocket',
      desc: 'Hit a side wall, then break {t} brick{s} before returning to the paddle.',
      cat: 'tricks',
      icon: 'arrowright',
      value: (p) => b(p).maxWallBricksInVolley || 0,
      levels: [
        { target: 3, tier: 'starter' },
        { target: 6, tier: 'regular' },
        { target: 12, tier: 'veteran' }
      ]
    },
    {
      id: 'edge_dancer',
      name: 'Edge Dancer',
      desc: 'Hit the outer 20% edges of the paddle 10 times in one stage.',
      cat: 'tricks',
      icon: 'paddle',
      value: (p) => b(p).maxEdgeHitsStage || 0,
      target: 10,
      tier: 'regular'
    },
    {
      id: 'dead_center',
      name: 'Dead Center',
      desc: 'Hit the middle of the paddle 8 times in one stage.',
      cat: 'tricks',
      icon: 'target',
      value: (p) => b(p).maxCenterHitsStage || 0,
      target: 8,
      tier: 'regular'
    },
    {
      id: 'side_streak',
      name: 'Flank Shot',
      desc: 'Hit bricks on their left or right face {t} times in a row.',
      cat: 'tricks',
      icon: 'arrowleft',
      value: (p) => b(p).maxSideHitStreak || 0,
      levels: [
        { target: 4, tier: 'regular' },
        { target: 8, tier: 'veteran' }
      ]
    },
    {
      id: 'bank_clear',
      name: 'Bank Shot Clear',
      desc: 'Break the final brick of a stage after a wall bounce in the same volley.',
      cat: 'tricks',
      icon: 'mirrorx',
      value: (p) => t(p).bankClears || 0,
      target: 1,
      tier: 'regular'
    },
    {
      id: 'fast_clear',
      name: 'Quick Board',
      desc: 'Clear a stage in under {t} seconds.',
      cat: 'tricks',
      icon: 'bolt',
      value: (p) => b(p).fastestStageClearMs ? Math.max(0, 20000 - b(p).fastestStageClearMs) : 0,
      customPct: (p, target) => {
        const ms = b(p).fastestStageClearMs;
        if (!ms) return { cur: 0, target, pct: 0, done: false, label: 'No clear yet' };
        const secGoal = (20000 - target) / 1000;
        const secCur = ms / 1000;
        const done = ms <= 20000 - target;
        return {
          cur: done ? secGoal : Math.round(secCur * 10) / 10,
          target: secGoal,
          pct: done ? 100 : Math.max(5, Math.min(99, Math.round((secGoal / Math.max(secGoal, secCur)) * 100))),
          done,
          label: `${secCur.toFixed(1)}s / <=${secGoal}s`
        };
      },
      levels: [
        { target: 8000, tier: 'starter', name: 'Swift Clear', desc: 'Clear a stage in under 12s.' },
        { target: 12000, tier: 'regular', name: 'Blink Clear', desc: 'Clear a stage in under 8s.' },
        { target: 15000, tier: 'veteran', name: 'Photo Finish', desc: 'Clear a stage in under 5s.' }
      ]
    },
    {
      id: 'slow_cook',
      name: 'Long Siege',
      desc: 'Spend at least {t} seconds on one stage and still clear it.',
      cat: 'tricks',
      icon: 'clock',
      fmt: 'sec',
      value: (p) => Math.floor((b(p).slowestStageClearMs || 0) / 1000),
      levels: [
        { target: 75, tier: 'regular' },
        { target: 150, tier: 'veteran' }
      ]
    },
    {
      id: 'first_blood_fast',
      name: 'Quick Open',
      desc: 'Break the first brick within 0.8s of launch.',
      cat: 'tricks',
      icon: 'bolt',
      value: (p) => t(p).quickFirstBreaks || 0,
      target: 1,
      tier: 'starter'
    },
    {
      id: 'speedrun_win',
      name: 'Four-Minute Run',
      desc: 'Win a full normal run in under 4 minutes.',
      cat: 'tricks',
      icon: 'clock',
      value: (p) => (b(p).fastestWinMs && b(p).fastestWinMs <= 240000 ? 1 : 0),
      target: 1,
      tier: 'master'
    }
  ];

  BZ.TRICK_MILESTONES = TRICK_MILESTONES;
})();
