/* Helper that builds long descriptions and per-level rows for any upgrade */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function getUpgradeLongInfo(upgrade, currentLevel = 0, perks = null) {
    if (!upgrade) return { desc: '', notes: [], rows: [] };
    const id = upgrade.id;
    const entry = BZ.UPGRADE_DETAILS?.[id];
    const hardLimit = BZ.UPGRADE_HARD_LIMITS?.[id] ?? Infinity;
    const baseMax = upgrade.max || 1;
    const inRun = Boolean(perks);
    const activeCap = inRun && BZ.getUpgradeCap ? BZ.getUpgradeCap(upgrade, perks) : baseMax;
    const overclockMax = Math.min(baseMax + 1, hardLimit);
    const msKeys = BZ.LEVEL_MILESTONES?.[id] ? Object.keys(BZ.LEVEL_MILESTONES[id]).map(Number) : [];
    const maxMilestone = msKeys.length ? Math.max(...msKeys) : 0;
    const maxRow = Math.min(hardLimit, Math.max(baseMax, currentLevel, activeCap, overclockMax, maxMilestone));

    const desc = entry?.desc || upgrade.detail || upgrade.summary || '';
    const notes = Array.isArray(entry?.notes) ? entry.notes : [];
    const rows = [];

    for (let lvl = 1; lvl <= maxRow; lvl++) {
      let text = '';
      if (typeof entry?.perLevel === 'function') {
        text = entry.perLevel(lvl);
      } else if (BZ.getUpgradeLevelDesc) {
        text = BZ.getUpgradeLevelDesc(upgrade, lvl);
      } else {
        text = upgrade.detail || upgrade.summary || '';
      }
      rows.push({
        level: lvl,
        text,
        isCurrent: inRun && currentLevel > 0 && lvl === currentLevel,
        isNext: inRun && currentLevel < activeCap && lvl === currentLevel + 1,
        isOverclock: lvl > baseMax
      });
    }

    return { desc, notes, rows, baseMax, activeCap, hardLimit };
  }

  Object.assign(BZ, { getUpgradeLongInfo });
})();
