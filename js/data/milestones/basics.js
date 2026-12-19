/* Basics milestones: runs, wins, scores, stages, and play time */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { BASE_LEVELS } = BZ;
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};

  const BASIC_MILESTONES = [
    {
      id: 'first_brick',
      name: 'First Crack',
      desc: 'Break your first brick in a normal run.',
      cat: 'basics',
      icon: 'target',
      value: (p) => p.totalBricks || 0,
      target: 1,
      tier: 'starter'
    },
    {
      id: 'first_stage',
      name: 'Board Cleared',
      desc: 'Clear {t} total stage{s}.',
      cat: 'basics',
      icon: 'check',
      value: (p) => t(p).stagesCleared || 0,
      levels: [
        { target: 1, tier: 'starter', name: 'Board Cleared' },
        { target: 5, tier: 'starter' },
        { target: 20, tier: 'regular' },
        { target: 60, tier: 'regular' },
        { target: 150, tier: 'veteran' },
        { target: 400, tier: 'master' }
      ]
    },
    {
      id: 'runs',
      name: 'Run Log',
      desc: 'Finish {t} normal run{s}.',
      cat: 'basics',
      icon: 'play',
      value: (p) => p.totalRuns || 0,
      levels: [
        { target: 1, tier: 'starter', id: 'first_run', name: 'First Launch' },
        { target: 3, tier: 'starter' },
        { target: 10, tier: 'regular', id: 'runs_10', name: 'Regular Player' },
        { target: 25, tier: 'regular' },
        { target: 50, tier: 'veteran' },
        { target: 100, tier: 'veteran' },
        { target: 250, tier: 'master' }
      ]
    },
    {
      id: 'wins',
      name: 'Winner Circle',
      desc: `Win {t} full ${BASE_LEVELS}-stage run{s}.`,
      cat: 'basics',
      icon: 'crown',
      value: (p) => p.totalWins || 0,
      levels: [
        { target: 1, tier: 'regular', id: 'first_win', name: 'Stage Master' },
        { target: 3, tier: 'regular' },
        { target: 10, tier: 'veteran' },
        { target: 25, tier: 'veteran' },
        { target: 50, tier: 'master' }
      ]
    },
    {
      id: 'run_score',
      name: 'Single Run Payout',
      desc: 'Reach {t} in a single run.',
      cat: 'basics',
      icon: 'coin',
      fmt: 'money',
      value: (p) => p.highScore || 0,
      levels: [
        { target: 500, tier: 'starter' },
        { target: 2500, tier: 'starter' },
        { target: 10000, tier: 'starter', id: 'score_10k', name: 'Five Figures' },
        { target: 25000, tier: 'regular' },
        { target: 100000, tier: 'regular', id: 'score_100k', name: 'High Roller' },
        { target: 250000, tier: 'veteran' },
        { target: 1000000, tier: 'veteran' },
        { target: 5000000, tier: 'master' }
      ]
    },
    {
      id: 'total_score',
      name: 'Lifetime Bank',
      desc: 'Earn {t} total across all runs.',
      cat: 'basics',
      icon: 'trophy',
      fmt: 'money',
      value: (p) => p.totalScore || 0,
      levels: [
        { target: 5000, tier: 'starter' },
        { target: 20000, tier: 'starter' },
        { target: 50000, tier: 'regular', id: 'total_50k', name: 'Coin Hoarder' },
        { target: 150000, tier: 'regular' },
        { target: 500000, tier: 'veteran', id: 'total_500k', name: 'Vault Keeper' },
        { target: 1500000, tier: 'veteran' },
        { target: 5000000, tier: 'master' },
        { target: 20000000, tier: 'master' }
      ]
    },
    {
      id: 'stage_score',
      name: 'Big Stage Haul',
      desc: 'Earn {t} on a single stage.',
      cat: 'basics',
      icon: 'sparkles',
      fmt: 'money',
      value: (p) => b(p).bestStageScore || 0,
      levels: [
        { target: 500, tier: 'starter' },
        { target: 2500, tier: 'regular' },
        { target: 15000, tier: 'regular' },
        { target: 75000, tier: 'veteran' },
        { target: 300000, tier: 'master' }
      ]
    },
    {
      id: 'max_stage',
      name: 'Deep Run',
      desc: 'Reach Stage {t} in a run.',
      cat: 'basics',
      icon: 'levels',
      value: (p) => p.maxLevelReached || 0,
      levels: [
        { target: 2, tier: 'starter' },
        { target: 4, tier: 'starter' },
        { target: 7, tier: 'regular' },
        { target: 10, tier: 'regular' },
        { target: 15, tier: 'veteran' },
        { target: 25, tier: 'master' }
      ]
    },
    {
      id: 'play_time',
      name: 'Table Time',
      desc: 'Play for {t} total in normal runs.',
      cat: 'basics',
      icon: 'clock',
      fmt: 'time',
      value: (p) => p.totalPlayTimeMs || 0,
      levels: [
        { target: 3 * 60 * 1000, tier: 'starter' },
        { target: 15 * 60 * 1000, tier: 'starter' },
        { target: 60 * 60 * 1000, tier: 'regular' },
        { target: 3 * 60 * 60 * 1000, tier: 'veteran' },
        { target: 10 * 60 * 60 * 1000, tier: 'master' }
      ]
    },
    {
      id: 'first_loss',
      name: 'Gravity Wins',
      desc: 'Drop your last ball and end a run.',
      cat: 'basics',
      icon: 'arrowdown',
      value: (p) => Math.max(0, (p.totalRuns || 0) - (p.totalWins || 0)),
      target: 1,
      tier: 'starter'
    },
    {
      id: 'beat_best',
      name: 'New Record',
      desc: 'Beat your personal best score {t} time{s}.',
      cat: 'basics',
      icon: 'arrowup',
      value: (p) => t(p).newBestCount || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 3, tier: 'regular' },
        { target: 8, tier: 'veteran' },
        { target: 20, tier: 'master' }
      ]
    },
    {
      id: 'win_streak',
      name: 'Hot Run',
      desc: 'Win {t} normal runs in a row.',
      cat: 'basics',
      icon: 'flame',
      value: (p) => b(p).bestWinStreak || 0,
      levels: [
        { target: 2, tier: 'regular' },
        { target: 4, tier: 'veteran' },
        { target: 8, tier: 'master' }
      ]
    }
  ];

  BZ.BASIC_MILESTONES = BASIC_MILESTONES;
})();
