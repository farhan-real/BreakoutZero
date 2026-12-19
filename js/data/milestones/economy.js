/* Economy milestones: combo streaks, coins, medals, accuracy, and mishaps */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};

  const ECONOMY_MILESTONES = [
    {
      id: 'best_combo',
      name: 'Best Combo',
      desc: 'Reach {t} combo in a run.',
      cat: 'economy',
      icon: 'flame',
      fmt: 'combo',
      value: (p) => p.bestCombo || 1,
      levels: [
        { target: 25, tier: 'starter' },
        { target: 60, tier: 'starter' },
        { target: 120, tier: 'regular', id: 'combo_50', name: 'x120 Combo' },
        { target: 225, tier: 'regular' },
        { target: 400, tier: 'veteran', id: 'combo_150', name: 'x400 Combo' },
        { target: 750, tier: 'veteran' },
        { target: 1500, tier: 'master' },
        { target: 3000, tier: 'master' }
      ]
    },
    {
      id: 'coins_caught',
      name: 'Coins Caught',
      desc: 'Catch {t} total coin value.',
      cat: 'economy',
      icon: 'coin',
      fmt: 'int',
      value: (p) => p.totalCoinsCaught || 0,
      levels: [
        { target: 2000, tier: 'starter' },
        { target: 15000, tier: 'starter' },
        { target: 75000, tier: 'regular' },
        { target: 400000, tier: 'veteran' },
        { target: 2000000, tier: 'master' },
        { target: 8000000, tier: 'master' }
      ]
    },
    {
      id: 'catch_streak',
      name: 'Coin Catch Streak',
      desc: 'Catch {t} coins in a row on 1 stage before dropping any.',
      cat: 'economy',
      icon: 'magnet',
      value: (p) => b(p).bestCoinCatchStreak || 0,
      levels: [
        { target: 50, tier: 'starter' },
        { target: 150, tier: 'regular' },
        { target: 400, tier: 'veteran' },
        { target: 1000, tier: 'master' }
      ]
    },
    {
      id: 'midas_bonus',
      name: 'Midas Bonuses',
      desc: 'Trigger Midas bonus coins {t} times.',
      cat: 'economy',
      icon: 'sparkles',
      value: (p) => t(p).midasBonuses || 0,
      levels: [
        { target: 20, tier: 'regular' },
        { target: 100, tier: 'veteran' },
        { target: 350, tier: 'master' }
      ]
    },
    {
      id: 'doublemint',
      name: 'Doubled Coins',
      desc: 'Spawn {t} doubled coins with Double Mint.',
      cat: 'economy',
      icon: 'copy',
      value: (p) => t(p).doubleMintCoins || 0,
      levels: [
        { target: 30, tier: 'regular' },
        { target: 150, tier: 'veteran' },
        { target: 600, tier: 'master' }
      ]
    },
    {
      id: 'rainbow_coins',
      name: 'Rainbow Drops',
      desc: 'Spawn {t} rainbow coin batches.',
      cat: 'economy',
      icon: 'palette',
      value: (p) => t(p).rainbowBatches || 0,
      levels: [
        { target: 15, tier: 'starter' },
        { target: 80, tier: 'regular' },
        { target: 350, tier: 'veteran' }
      ]
    },
    {
      id: 'gold_medals',
      name: 'Gold Medals',
      desc: 'Earn {t} gold medal{s} total.',
      cat: 'economy',
      icon: 'medal',
      value: (p) => p.totalGoldMedals || 0,
      levels: [
        { target: 3, tier: 'starter' },
        { target: 20, tier: 'regular', id: 'gold_10', name: '20 Gold Medals' },
        { target: 75, tier: 'regular' },
        { target: 225, tier: 'veteran' },
        { target: 600, tier: 'master' }
      ]
    },
    {
      id: 'silver_medals',
      name: 'Silver Medals',
      desc: 'Earn {t} silver medal{s} total.',
      cat: 'economy',
      icon: 'medal',
      value: (p) => p.totalSilverMedals || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 35, tier: 'regular' },
        { target: 125, tier: 'veteran' },
        { target: 350, tier: 'master' }
      ]
    },
    {
      id: 'run_gold',
      name: 'Gold in One Run',
      desc: 'Earn {t} gold medals in a single run.',
      cat: 'economy',
      icon: 'trophy',
      value: (p) => b(p).bestRunGold || 0,
      levels: [
        { target: 8, tier: 'starter' },
        { target: 18, tier: 'regular' },
        { target: 28, tier: 'veteran' },
        { target: 40, tier: 'master' }
      ]
    },
    {
      id: 'triple_crown',
      name: '3 Gold Stage',
      desc: 'Earn 3 gold medals on the same stage {t} time{s}.',
      cat: 'economy',
      icon: 'crown',
      value: (p) => t(p).tripleCrownStages || 0,
      levels: [
        { target: 2, tier: 'regular' },
        { target: 12, tier: 'veteran' },
        { target: 45, tier: 'master' }
      ]
    },
    {
      id: 'zero_miss_stage',
      name: '0 Miss Stages',
      desc: 'Clear {t} stage{s} with 0 missed shots.',
      cat: 'economy',
      icon: 'target',
      value: (p) => t(p).zeroMissStages || 0,
      levels: [
        { target: 3, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 100, tier: 'veteran' },
        { target: 350, tier: 'master' }
      ]
    },
    {
      id: 'perfect_catch_stage',
      name: '100% Coin Stages',
      desc: 'Clear {t} stage{s} catching 100% of spawned coins.',
      cat: 'economy',
      icon: 'coin',
      value: (p) => t(p).fullCatchStages || 0,
      levels: [
        { target: 3, tier: 'starter' },
        { target: 15, tier: 'regular' },
        { target: 60, tier: 'veteran' },
        { target: 180, tier: 'master' }
      ]
    },
    {
      id: 'dry_clean',
      name: 'Perfect Stages',
      desc: 'Clear a stage with 0 misses and 100% coins caught.',
      cat: 'economy',
      icon: 'star',
      value: (p) => t(p).dryCleanStages || 0,
      levels: [
        { target: 3, tier: 'regular' },
        { target: 20, tier: 'veteran' },
        { target: 75, tier: 'master' }
      ]
    },
    {
      id: 'clean_run',
      name: '0 Miss Win',
      desc: 'Win 3 full normal runs with 0 total missed shots.',
      cat: 'economy',
      icon: 'crown',
      value: (p) => t(p).zeroMissWins || 0,
      target: 3,
      tier: 'master'
    },
    {
      id: 'bounce_back',
      name: 'Combo Comeback',
      desc: 'Drop a combo of x30 or higher and reach x75 again in the same stage.',
      cat: 'economy',
      icon: 'restart',
      value: (p) => t(p).bounceBacks || 0,
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'hole_pocket',
      name: 'Under 15% Coins',
      desc: 'Clear a stage catching under 15% of coins (at least 30 spawned).',
      cat: 'economy',
      icon: 'arrowdown',
      value: (p) => t(p).holeInPocketStages || 0,
      target: 1,
      tier: 'regular'
    },
    {
      id: 'balls_lost',
      name: 'Balls Lost',
      desc: 'Lose {t} balls total.',
      cat: 'economy',
      icon: 'close',
      value: (p) => p.totalBallsLost || 0,
      levels: [
        { target: 15, tier: 'starter' },
        { target: 75, tier: 'regular' },
        { target: 250, tier: 'veteran' },
        { target: 750, tier: 'master' }
      ]
    }
  ];

  BZ.ECONOMY_MILESTONES = ECONOMY_MILESTONES;
})();
