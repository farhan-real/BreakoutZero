/* Trick milestones: volley stunts, paddle hits, and timing feats */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};

  const TRICK_MILESTONES = [
    {
      id: 'glass_jaw',
      name: 'Early Loss',
      desc: 'Lose on Stage 1 with fewer than 10 bricks broken.',
      cat: 'tricks',
      icon: 'close',
      value: (p) => t(p).glassJawCount || 0,
      target: 1,
      tier: 'starter'
    },
    {
      id: 'pacifist_paddle',
      name: 'Bricks per Volley',
      desc: 'Break {t} bricks between 2 paddle hits.',
      cat: 'tricks',
      icon: 'wind',
      value: (p) => b(p).maxBricksInVolley || 0,
      levels: [
        { target: 10, tier: 'starter' },
        { target: 20, tier: 'regular' },
        { target: 36, tier: 'veteran' },
        { target: 60, tier: 'master' }
      ]
    },
    {
      id: 'corner_pocket',
      name: 'Wall Bank Volley',
      desc: 'Hit a side wall, then break {t} brick{s} before hitting the paddle.',
      cat: 'tricks',
      icon: 'arrowright',
      value: (p) => b(p).maxWallBricksInVolley || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 10, tier: 'regular' },
        { target: 20, tier: 'veteran' }
      ]
    },
    {
      id: 'edge_dancer',
      name: 'Paddle Edge Hits',
      desc: 'Hit the outer 20% edges of the paddle 16 times in 1 stage.',
      cat: 'tricks',
      icon: 'paddle',
      value: (p) => b(p).maxEdgeHitsStage || 0,
      target: 16,
      tier: 'veteran'
    },
    {
      id: 'dead_center',
      name: 'Paddle Center Hits',
      desc: 'Hit the middle of the paddle 14 times in 1 stage.',
      cat: 'tricks',
      icon: 'target',
      value: (p) => b(p).maxCenterHitsStage || 0,
      target: 14,
      tier: 'veteran'
    },
    {
      id: 'side_streak',
      name: 'Side Hit Streak',
      desc: 'Hit bricks on their left or right face {t} times in a row.',
      cat: 'tricks',
      icon: 'arrowleft',
      value: (p) => b(p).maxSideHitStreak || 0,
      levels: [
        { target: 6, tier: 'regular' },
        { target: 12, tier: 'veteran' }
      ]
    },
    {
      id: 'bank_clear',
      name: 'Wall Bank Finish',
      desc: 'Break the last brick of a stage after a wall bounce 5 times.',
      cat: 'tricks',
      icon: 'mirrorx',
      value: (p) => t(p).bankClears || 0,
      target: 5,
      tier: 'regular'
    },
    {
      id: 'fast_clear',
      name: 'Fast Clear',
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
        { target: 11000, tier: 'starter', name: 'Under 9s', desc: 'Clear a stage in under 9s.' },
        { target: 14000, tier: 'regular', name: 'Under 6s', desc: 'Clear a stage in under 6s.' },
        { target: 16000, tier: 'veteran', name: 'Under 4s', desc: 'Clear a stage in under 4s.' },
        { target: 17500, tier: 'master', name: 'Under 2.5s', desc: 'Clear a stage in under 2.5s.' }
      ]
    },
    {
      id: 'slow_cook',
      name: 'Slow Clear',
      desc: 'Spend {t} seconds or more on 1 stage and clear it.',
      cat: 'tricks',
      icon: 'clock',
      fmt: 'sec',
      value: (p) => Math.floor((b(p).slowestStageClearMs || 0) / 1000),
      levels: [
        { target: 120, tier: 'regular' },
        { target: 240, tier: 'veteran' }
      ]
    },
    {
      id: 'first_blood_fast',
      name: 'Fast First Brick',
      desc: 'Break the first brick within 0.5s of launch.',
      cat: 'tricks',
      icon: 'bolt',
      value: (p) => t(p).quickFirstBreaks || 0,
      target: 1,
      tier: 'regular'
    },
    {
      id: 'speedrun_win',
      name: 'Win Under 3 Min',
      desc: 'Win a full normal run in under 3 minutes.',
      cat: 'tricks',
      icon: 'clock',
      value: (p) => (b(p).fastestWinMs && b(p).fastestWinMs <= 180000 ? 1 : 0),
      target: 1,
      tier: 'master'
    }
  ];

  BZ.TRICK_MILESTONES = TRICK_MILESTONES;
})();
