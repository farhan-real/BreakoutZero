/* Combines milestone definitions and normalizes multi-level goals */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    BASIC_MILESTONES,
    COMBAT_MILESTONES,
    ECONOMY_MILESTONES,
    TRICK_MILESTONES,
    TRICK_EXTRA_MILESTONES,
    BUILD_MILESTONES,
    EXPLORER_MILESTONES,
    formatScore
  } = BZ;

  const MILESTONE_CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'basics', label: 'Basics' },
    { id: 'combat', label: 'Combat' },
    { id: 'economy', label: 'Economy' },
    { id: 'tricks', label: 'Tricks' },
    { id: 'builds', label: 'Builds' },
    { id: 'explorer', label: 'Explorer' }
  ];

  const MILESTONE_TIERS = [
    { id: 'all', label: 'All' },
    { id: 'starter', label: 'New' },
    { id: 'regular', label: 'Normal' },
    { id: 'veteran', label: 'Veteran' },
    { id: 'master', label: 'Master' }
  ];

  const TIER_RANK = { starter: 0, regular: 1, veteran: 2, master: 3 };

  function formatGoalValue(val, fmt = 'int', shortNum = true) {
    const n = Number(val) || 0;
    if (fmt === 'money') return `$${formatScore(n, shortNum)}`;
    if (fmt === 'combo') return `x${formatScore(n, shortNum)}`;
    if (fmt === 'sec') return `${Math.round(n)}s`;
    if (fmt === 'time') {
      const mins = Math.round(n / 60000);
      return mins >= 60 ? `${Math.round((mins / 60) * 10) / 10}h` : `${mins}m`;
    }
    return formatScore(n, shortNum);
  }

  function formatGoalDesc(template, target, fmt) {
    const tStr = formatGoalValue(target, fmt, true);
    const sStr = target === 1 ? '' : 's';
    return String(template || '').replace(/\{t\}/g, tStr).replace(/\{s\}/g, sStr);
  }

  function normalizeMilestone(raw) {
    const rawLevels = Array.isArray(raw.levels) && raw.levels.length
      ? raw.levels
      : [{ target: raw.target || 1, tier: raw.tier || 'starter', id: raw.id, name: raw.name, desc: raw.desc }];
    const multi = rawLevels.length > 1;
    const levels = rawLevels.map((lv, idx) => {
      const num = idx + 1;
      const unlockId = lv.id || (multi ? `${raw.id}_l${num}` : raw.id);
      const label = lv.name || (multi ? `${raw.name} ${num}` : raw.name);
      const desc = lv.desc || formatGoalDesc(raw.desc, lv.target, raw.fmt);
      return {
        id: unlockId,
        parentId: raw.id,
        level: num,
        totalLevels: rawLevels.length,
        name: label,
        desc,
        target: lv.target,
        tier: lv.tier || 'starter'
      };
    });
    return {
      id: raw.id,
      name: raw.name,
      cat: raw.cat,
      icon: raw.icon || 'trophy',
      fmt: raw.fmt || 'int',
      multi,
      value: raw.value,
      customPct: raw.customPct || null,
      levels
    };
  }

  const MILESTONE_GROUPS = [
    ...BASIC_MILESTONES,
    ...COMBAT_MILESTONES,
    ...ECONOMY_MILESTONES,
    ...TRICK_MILESTONES,
    ...TRICK_EXTRA_MILESTONES,
    ...BUILD_MILESTONES,
    ...EXPLORER_MILESTONES
  ].map(normalizeMilestone);

  const PROFILE_MILESTONES = [];
  const MILESTONE_GROUP_BY_ID = {};
  const MILESTONE_BY_ID = {};

  for (const g of MILESTONE_GROUPS) {
    MILESTONE_GROUP_BY_ID[g.id] = g;
    for (const lv of g.levels) {
      const flat = {
        ...lv,
        cat: g.cat,
        icon: g.icon,
        fmt: g.fmt,
        multi: g.multi,
        groupName: g.name,
        test: (p) => (g.customPct ? g.customPct(p, lv.target).done : (g.value(p) || 0) >= lv.target)
      };
      PROFILE_MILESTONES.push(flat);
      MILESTONE_BY_ID[flat.id] = flat;
    }
  }

  function getGroupState(group, profile, unlockedSet) {
    const curVal = group.value(profile) || 0;
    let doneCount = 0;
    for (const lv of group.levels) {
      if (unlockedSet.has(lv.id)) doneCount++;
    }
    const allDone = doneCount >= group.levels.length;
    const nextIdx = Math.min(group.levels.length - 1, doneCount);
    const active = allDone ? group.levels[group.levels.length - 1] : group.levels[nextIdx];
    let pct = 100;
    let label = '';
    if (group.customPct) {
      const cp = group.customPct(profile, active.target);
      pct = allDone ? 100 : cp.pct;
      label = cp.label;
    } else {
      const target = Math.max(1, active.target);
      pct = allDone ? 100 : Math.max(0, Math.min(99, Math.round((curVal / target) * 100)));
      label = `${formatGoalValue(Math.min(curVal, target), group.fmt)} / ${formatGoalValue(target, group.fmt)}`;
    }
    return {
      doneCount,
      totalLevels: group.levels.length,
      allDone,
      inProgress: !allDone && (doneCount > 0 || pct > 0),
      active,
      pct,
      label,
      curVal
    };
  }

  Object.assign(BZ, {
    MILESTONE_CATEGORIES,
    MILESTONE_TIERS,
    TIER_RANK,
    MILESTONE_GROUPS,
    MILESTONE_GROUP_BY_ID,
    PROFILE_MILESTONES,
    MILESTONE_BY_ID,
    formatGoalValue,
    getGroupState
  });
})();
