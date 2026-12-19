/* Economy milestones: combo streaks, coins, medals, accuracy, and mishaps */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};

  const ECONOMY_MILESTONES = [
    {
      id: 'best_combo',
      name: 'Combo Ladder',
      desc: 'Reach {t} combo in a run.',
      cat: 'economy',
      icon: 'flame',
      fmt: 'combo',
      value: (p) => p.bestCombo || 1,
      levels: [
        { target: 15, tier: 'starter' },
        { target: 30, tier: 'starter' },
        { target: 50, tier: 'regular', id: 'combo_50', name: 'Hot Streak' },
        { target: 100, tier: 'regular' },
        { target: 150, tier: 'veteran', id: 'combo_150', name: 'Unstoppable' },
        { target: 300, tier: 'veteran' },
        { target: 600, tier: 'master' },
        { target: 1000, tier: 'master' }
      ]
    },
    {
      id: 'coins_caught',
      name: 'Coin Catcher',
      desc: 'Catch {t} total coin value.',
      cat: 'economy',
      icon: 'coin',
      fmt: 'int',
      value: (p) => p.totalCoinsCaught || 0,
      levels: [
        { target: 500, tier: 'starter' },
        { target: 5000, tier: 'starter' },
        { target: 25000, tier: 'regular' },
        { target: 150000, tier: 'veteran' },
        { target: 750000, tier: 'master' },
        { target: 3000000, tier: 'master' }
      ]
    },
    {
      id: 'catch_streak',
      name: 'Open Tray',
      desc: 'Catch {t} coin drops in a row on one stage without letting one sink.',
      cat: 'economy',
      icon: 'magnet',
      value: (p) => b(p).bestCoinCatchStreak || 0,
      levels: [
        { target: 25, tier: 'starter' },
        { target: 75, tier: 'regular' },
        { target: 200, tier: 'veteran' },
        { target: 500, tier: 'master' }
      ]
    },
    {
      id: 'midas_bonus',
      name: 'Extra Shaving',
      desc: 'Trigger Midas bonus coins {t} times.',
      cat: 'economy',
      icon: 'sparkles',
      value: (p) => t(p).midasBonuses || 0,
      levels: [
        { target: 5, tier: 'regular' },
        { target: 30, tier: 'veteran' },
        { target: 120, tier: 'master' }
      ]
    },
    {
      id: 'doublemint',
      name: 'Twin Mint',
      desc: 'Spawn {t} doubled coins with Double Mint.',
      cat: 'economy',
      icon: 'copy',
      value: (p) => t(p).doubleMintCoins || 0,
      levels: [
        { target: 10, tier: 'regular' },
        { target: 60, tier: 'veteran' },
        { target: 250, tier: 'master' }
      ]
    },
    {
      id: 'rainbow_coins',
      name: 'Color Shower',
      desc: 'Spawn {t} rainbow coin batches.',
      cat: 'economy',
      icon: 'palette',
      value: (p) => t(p).rainbowBatches || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 30, tier: 'regular' },
        { target: 150, tier: 'veteran' }
      ]
    },
    {
      id: 'gold_medals',
      name: 'Gold Tray',
      desc: 'Earn {t} lifetime gold medal{s}.',
      cat: 'economy',
      icon: 'medal',
      value: (p) => p.totalGoldMedals || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 10, tier: 'regular', id: 'gold_10', name: 'Gold Collector' },
        { target: 35, tier: 'regular' },
        { target: 100, tier: 'veteran' },
        { target: 250, tier: 'master' }
      ]
    },
    {
      id: 'silver_medals',
      name: 'Silver Tray',
      desc: 'Earn {t} lifetime silver medal{s}.',
      cat: 'economy',
      icon: 'medal',
      value: (p) => p.totalSilverMedals || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 15, tier: 'regular' },
        { target: 50, tier: 'veteran' },
        { target: 150, tier: 'master' }
      ]
    },
    {
      id: 'run_gold',
      name: 'Heavy Neck',
      desc: 'Earn {t} gold medals in a single run.',
      cat: 'economy',
      icon: 'trophy',
      value: (p) => b(p).bestRunGold || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 12, tier: 'regular' },
        { target: 20, tier: 'veteran' },
        { target: 28, tier: 'master' }
      ]
    },
    {
      id: 'triple_crown',
      name: 'All Three Gold',
      desc: 'Earn 3 gold medals on the same stage {t} time{s}.',
      cat: 'economy',
      icon: 'crown',
      value: (p) => t(p).tripleCrownStages || 0,
      levels: [
        { target: 1, tier: 'regular' },
        { target: 5, tier: 'veteran' },
        { target: 20, tier: 'master' }
      ]
    },
    {
      id: 'zero_miss_stage',
      name: 'Clean Shot',
      desc: 'Clear {t} stage{s} with 0 missed shots.',
      cat: 'economy',
      icon: 'target',
      value: (p) => t(p).zeroMissStages || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 10, tier: 'regular' },
        { target: 50, tier: 'veteran' },
        { target: 150, tier: 'master' }
      ]
    },
    {
      id: 'perfect_catch_stage',
      name: 'Every Coin',
      desc: 'Clear {t} stage{s} catching 100% of spawned coins.',
      cat: 'economy',
      icon: 'coin',
      value: (p) => t(p).fullCatchStages || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 5, tier: 'regular' },
        { target: 25, tier: 'veteran' },
        { target: 75, tier: 'master' }
      ]
    },
    {
      id: 'dry_clean',
      name: 'Dry Clean',
      desc: 'Clear a stage with 0 misses and 100% coins caught.',
      cat: 'economy',
      icon: 'star',
      value: (p) => t(p).dryCleanStages || 0,
      levels: [
        { target: 1, tier: 'regular' },
        { target: 10, tier: 'veteran' },
        { target: 30, tier: 'master' }
      ]
    },
    {
      id: 'clean_run',
      name: 'Zero Miss Run',
      desc: 'Win a full normal run with 0 total missed shots.',
      cat: 'economy',
      icon: 'crown',
      value: (p) => t(p).zeroMissWins || 0,
      target: 1,
      tier: 'master'
    },
    {
      id: 'bounce_back',
      name: 'Bounce Back',
      desc: 'Drop a combo of x20 or higher and climb back past x50 in the same stage.',
      cat: 'economy',
      icon: 'restart',
      value: (p) => t(p).bounceBacks || 0,
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'hole_pocket',
      name: 'Hole in the Pocket',
      desc: 'Clear a stage catching under 25% of coins (at least 20 spawned).',
      cat: 'economy',
      icon: 'arrowdown',
      value: (p) => t(p).holeInPocketStages || 0,
      target: 1,
      tier: 'regular'
    },
    {
      id: 'balls_lost',
      name: 'Butterfingers',
      desc: 'Lose {t} balls lifetime.',
      cat: 'economy',
      icon: 'close',
      value: (p) => p.totalBallsLost || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 100, tier: 'veteran' },
        { target: 300, tier: 'master' }
      ]
    }
  ];

  BZ.ECONOMY_MILESTONES = ECONOMY_MILESTONES;
})();
