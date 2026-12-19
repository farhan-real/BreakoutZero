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
      name: 'Upgrade Catalog',
      desc: 'Pick {t} different upgrade{s} across runs.',
      cat: 'builds',
      icon: 'upgrades',
      value: pickedCount,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 12, tier: 'starter' },
        { target: 25, tier: 'regular', id: 'perks_25', name: 'Build Crafter' },
        { target: 50, tier: 'regular' },
        { target: 100, tier: 'veteran' },
        { target: 156, tier: 'master' }
      ]
    },
    {
      id: 'total_picks',
      name: 'Shopper',
      desc: 'Pick {t} upgrade{s} total in shops.',
      cat: 'builds',
      icon: 'plus',
      value: (p) => t(p).shopPicks || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 15, tier: 'starter' },
        { target: 60, tier: 'regular' },
        { target: 200, tier: 'veteran' },
        { target: 500, tier: 'master' }
      ]
    },
    {
      id: 'upgrade_maxed',
      name: 'Maxed Out',
      desc: 'Reach the level cap on {t} different upgrade{s} in normal runs.',
      cat: 'builds',
      icon: 'star',
      value: (p) => (sets(p).maxedUpgrades || []).length,
      levels: [
        { target: 1, tier: 'regular' },
        { target: 5, tier: 'veteran' },
        { target: 15, tier: 'master' }
      ]
    },
    {
      id: 'full_shelf',
      name: 'Packed Build',
      desc: 'Hold {t} distinct upgrades in a single run.',
      cat: 'builds',
      icon: 'layers',
      value: (p) => b(p).maxDistinctUpgradesRun || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 10, tier: 'regular' },
        { target: 16, tier: 'veteran' },
        { target: 24, tier: 'master' }
      ]
    },
    {
      id: 'all_categories',
      name: 'Balanced Diet',
      desc: 'Pick upgrades from {t} of 9 gameplay categories.',
      cat: 'builds',
      icon: 'fill',
      value: (p) => (sets(p).upgradeCategories || []).length,
      levels: [
        { target: 4, tier: 'starter' },
        { target: 7, tier: 'regular' },
        { target: 9, tier: 'veteran' }
      ]
    },
    {
      id: 'synergy_pair',
      name: 'Good Chemistry',
      desc: 'Hold an active synergy pair in a single run.',
      cat: 'builds',
      icon: 'sparkles',
      value: (p) => t(p).synergyRuns || 0,
      target: 1,
      tier: 'regular'
    },
    {
      id: 'rerolls',
      name: 'Roll Again',
      desc: 'Use {t} shop reroll{s}.',
      cat: 'builds',
      icon: 'reroll',
      value: (p) => t(p).rerollsUsed || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 10, tier: 'regular' },
        { target: 35, tier: 'veteran' },
        { target: 100, tier: 'master' }
      ]
    },
    {
      id: 'run_rerolls',
      name: 'Indecisive',
      desc: 'Use {t} rerolls in one run.',
      cat: 'builds',
      icon: 'reroll',
      value: (p) => b(p).maxRerollsRun || 0,
      levels: [
        { target: 3, tier: 'regular' },
        { target: 6, tier: 'veteran' }
      ]
    },
    {
      id: 'shop_skips',
      name: 'Walk Away',
      desc: 'Skip an upgrade shop without picking anything {t} time{s}.',
      cat: 'builds',
      icon: 'ban',
      value: (p) => t(p).shopSkips || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 5, tier: 'regular' }
      ]
    },
    {
      id: 'big_menu',
      name: 'Big Menu',
      desc: 'See {t} or more upgrade choices in one shop.',
      cat: 'builds',
      icon: 'menu',
      value: (p) => b(p).maxShopChoices || 0,
      levels: [
        { target: 10, tier: 'starter' },
        { target: 14, tier: 'regular' },
        { target: 18, tier: 'veteran' }
      ]
    },
    {
      id: 'quad_pick',
      name: 'Quad Pick',
      desc: 'Earn 4 upgrade picks from a single shop.',
      cat: 'builds',
      icon: 'crown',
      value: (p) => (b(p).maxShopPicks >= 4 ? 1 : 0),
      target: 1,
      tier: 'regular'
    },
    {
      id: 'all_in_win',
      name: 'All In',
      desc: 'Win a full normal run while holding All or Nothing.',
      cat: 'builds',
      icon: 'flame',
      value: (p) => t(p).allInWins || 0,
      target: 1,
      tier: 'master'
    },
    {
      id: 'risky_win',
      name: 'Against the Grain',
      desc: 'Win a run starting with a risk, risky, challenge, or extreme starter.',
      cat: 'builds',
      icon: 'shield',
      value: (p) => t(p).riskyStarterWins || 0,
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'endless_drift',
      name: 'Endless Drift',
      desc: 'Reach Stage {t} in Endless (Chill) mode.',
      cat: 'builds',
      icon: 'orbit',
      value: (p) => b(p).maxEndlessStage || 0,
      levels: [
        { target: 10, tier: 'regular' },
        { target: 20, tier: 'veteran' },
        { target: 40, tier: 'master' }
      ]
    },
    {
      id: 'extended_tour',
      name: 'Overtime Tour',
      desc: 'Win a run with More Levels at Lv 2 or higher.',
      cat: 'builds',
      icon: 'levels',
      value: (p) => t(p).overtimeWins || 0,
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'starters_tried',
      name: 'Starter Sampler',
      desc: 'Finish runs with {t} different starters.',
      cat: 'builds',
      icon: 'play',
      value: starterRuns,
      levels: [
        { target: 3, tier: 'starter' },
        { target: 10, tier: 'regular' },
        { target: 20, tier: 'veteran' },
        { target: 40, tier: 'master' }
      ]
    },
    {
      id: 'starters_won',
      name: 'Starter Specialist',
      desc: 'Win runs with {t} different starters.',
      cat: 'builds',
      icon: 'trophy',
      value: starterWins,
      levels: [
        { target: 2, tier: 'regular' },
        { target: 6, tier: 'veteran' },
        { target: 15, tier: 'master' }
      ]
    }
  ];

  BZ.BUILD_MILESTONES = BUILD_MILESTONES;
})();
