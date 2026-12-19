/* Build milestones: upgrades, synergies, shop habits, starters, and risks */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};
  const sets = (p) => pr(p).sets || {};
  const pickedCount = (p) => Object.keys(p.upgradeStats || {}).filter((k) => (p.upgradeStats[k]?.picked || 0) > 0).length;
  const starterWins = (p) => Object.entries(p.starterRecords || {}).filter(([k, r]) => k !== 'random' && k !== 'random_any' && (r?.wins || 0) > 0).length;
  const starterRuns = (p) => Object.entries(p.starterRecords || {}).filter(([k, r]) => k !== 'random' && k !== 'random_any' && (r?.runs || 0) > 0).length;

  const BUILD_MILESTONES = [
    {
      id: 'distinct_upgs',
      name: 'Upgrades Tried',
      desc: 'Pick {t} different upgrade{s} across runs.',
      cat: 'builds',
      icon: 'upgrades',
      value: pickedCount,
      levels: [
        { target: 10, tier: 'starter' },
        { target: 25, tier: 'starter' },
        { target: 50, tier: 'regular', id: 'perks_25', name: '50 Upgrades' },
        { target: 85, tier: 'regular' },
        { target: 125, tier: 'veteran' },
        { target: 156, tier: 'master' }
      ]
    },
    {
      id: 'total_picks',
      name: 'Upgrades Picked',
      desc: 'Pick {t} upgrade{s} total in shops.',
      cat: 'builds',
      icon: 'plus',
      value: (p) => t(p).shopPicks || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 40, tier: 'starter' },
        { target: 150, tier: 'regular' },
        { target: 450, tier: 'veteran' },
        { target: 1200, tier: 'master' }
      ]
    },
    {
      id: 'upgrade_maxed',
      name: 'Upgrades Maxed',
      desc: 'Reach the level cap on {t} different upgrade{s} in normal runs.',
      cat: 'builds',
      icon: 'star',
      value: (p) => (sets(p).maxedUpgrades || []).length,
      levels: [
        { target: 3, tier: 'regular' },
        { target: 12, tier: 'veteran' },
        { target: 35, tier: 'master' }
      ]
    },
    {
      id: 'full_shelf',
      name: 'Upgrades in 1 Run',
      desc: 'Hold {t} different upgrades in 1 run.',
      cat: 'builds',
      icon: 'layers',
      value: (p) => b(p).maxDistinctUpgradesRun || 0,
      levels: [
        { target: 8, tier: 'starter' },
        { target: 15, tier: 'regular' },
        { target: 24, tier: 'veteran' },
        { target: 36, tier: 'master' }
      ]
    },
    {
      id: 'all_categories',
      name: 'Categories Tried',
      desc: 'Pick upgrades from {t} of 9 categories.',
      cat: 'builds',
      icon: 'fill',
      value: (p) => (sets(p).upgradeCategories || []).length,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 8, tier: 'regular' },
        { target: 9, tier: 'veteran' }
      ]
    },
    {
      id: 'synergy_pair',
      name: 'Synergy Pair',
      desc: 'Finish 10 runs holding a matching synergy pair.',
      cat: 'builds',
      icon: 'sparkles',
      value: (p) => t(p).synergyRuns || 0,
      target: 10,
      tier: 'regular'
    },
    {
      id: 'rerolls',
      name: 'Rerolls Used',
      desc: 'Use {t} shop reroll{s}.',
      cat: 'builds',
      icon: 'reroll',
      value: (p) => t(p).rerollsUsed || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 90, tier: 'veteran' },
        { target: 250, tier: 'master' }
      ]
    },
    {
      id: 'run_rerolls',
      name: 'Rerolls in 1 Run',
      desc: 'Use {t} rerolls in 1 run.',
      cat: 'builds',
      icon: 'reroll',
      value: (p) => b(p).maxRerollsRun || 0,
      levels: [
        { target: 5, tier: 'regular' },
        { target: 10, tier: 'veteran' }
      ]
    },
    {
      id: 'shop_skips',
      name: 'Shops Skipped',
      desc: 'Skip an upgrade shop without picking anything {t} time{s}.',
      cat: 'builds',
      icon: 'ban',
      value: (p) => t(p).shopSkips || 0,
      levels: [
        { target: 3, tier: 'starter' },
        { target: 15, tier: 'regular' }
      ]
    },
    {
      id: 'big_menu',
      name: 'Shop Choices',
      desc: 'See {t} or more upgrade choices in 1 shop.',
      cat: 'builds',
      icon: 'menu',
      value: (p) => b(p).maxShopChoices || 0,
      levels: [
        { target: 12, tier: 'starter' },
        { target: 18, tier: 'regular' },
        { target: 22, tier: 'veteran' }
      ]
    },
    {
      id: 'quad_pick',
      name: '4 Picks in 1 Shop',
      desc: 'Get 4 upgrade picks in a single shop.',
      cat: 'builds',
      icon: 'crown',
      value: (p) => (b(p).maxShopPicks >= 4 ? 1 : 0),
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'all_in_win',
      name: 'All or Nothing Win',
      desc: 'Win 3 full normal runs while holding All or Nothing.',
      cat: 'builds',
      icon: 'flame',
      value: (p) => t(p).allInWins || 0,
      target: 3,
      tier: 'master'
    },
    {
      id: 'risky_win',
      name: 'Risky Starter Win',
      desc: 'Win 5 runs starting with a risk, risky, challenge, or extreme upgrade.',
      cat: 'builds',
      icon: 'shield',
      value: (p) => t(p).riskyStarterWins || 0,
      target: 5,
      tier: 'veteran'
    },
    {
      id: 'endless_drift',
      name: 'Endless Mode',
      desc: 'Reach Stage {t} with Chill active.',
      cat: 'builds',
      icon: 'orbit',
      value: (p) => b(p).maxEndlessStage || 0,
      levels: [
        { target: 15, tier: 'regular' },
        { target: 30, tier: 'veteran' },
        { target: 60, tier: 'master' }
      ]
    },
    {
      id: 'extended_tour',
      name: 'Long Run Win',
      desc: 'Win 5 runs with Overtime at Lv 2 or higher.',
      cat: 'builds',
      icon: 'levels',
      value: (p) => t(p).overtimeWins || 0,
      target: 5,
      tier: 'veteran'
    },
    {
      id: 'starters_tried',
      name: 'Starters Played',
      desc: 'Finish runs with {t} different starters.',
      cat: 'builds',
      icon: 'play',
      value: starterRuns,
      levels: [
        { target: 6, tier: 'starter' },
        { target: 18, tier: 'regular' },
        { target: 40, tier: 'veteran' },
        { target: 75, tier: 'master' }
      ]
    },
    {
      id: 'starters_won',
      name: 'Starters Won',
      desc: 'Win runs with {t} different starters.',
      cat: 'builds',
      icon: 'trophy',
      value: starterWins,
      levels: [
        { target: 5, tier: 'regular' },
        { target: 15, tier: 'veteran' },
        { target: 35, tier: 'master' }
      ]
    }
  ];

  BZ.BUILD_MILESTONES = BUILD_MILESTONES;
})();
