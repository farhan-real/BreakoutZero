/* Master upgrade catalog and weighted shop roller */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    CORE_UPGRADES,
    CORE_PLUS_UPGRADES,
    CORE_XTRA_UPGRADES,
    COMBO_UPGRADES,
    COMBO_PLUS_UPGRADES,
    COMBO_XTRA_UPGRADES,
    BOOSTER_UPGRADES,
    BOOST_PLUS_UPGRADES,
    BOOST_XTRA_UPGRADES,
    PIERCE_UPGRADES,
    PIERCE_PLUS_UPGRADES,
    PIERCE_XTRA_UPGRADES,
    PHYSICS_UPGRADES,
    PHYSICS_PLUS_UPGRADES,
    PHYSICS_XTRA_UPGRADES,
    ALCHEMY_UPGRADES,
    ALCHEMY_PLUS_UPGRADES,
    ALCHEMY_XTRA_UPGRADES,
    SYNERGY_PAIRS,
    CONFLICT_PAIRS,
    buildRelationMap,
    UPGRADE_REQUIRES,
    UPGRADE_HARD_LIMITS
  } = BZ;

  const ALL_UPGRADES = [
    ...CORE_UPGRADES,
    ...CORE_PLUS_UPGRADES,
    ...CORE_XTRA_UPGRADES,
    ...COMBO_UPGRADES,
    ...COMBO_PLUS_UPGRADES,
    ...COMBO_XTRA_UPGRADES,
    ...BOOSTER_UPGRADES,
    ...BOOST_PLUS_UPGRADES,
    ...BOOST_XTRA_UPGRADES,
    ...PIERCE_UPGRADES,
    ...PIERCE_PLUS_UPGRADES,
    ...PIERCE_XTRA_UPGRADES,
    ...PHYSICS_UPGRADES,
    ...PHYSICS_PLUS_UPGRADES,
    ...PHYSICS_XTRA_UPGRADES,
    ...ALCHEMY_UPGRADES,
    ...ALCHEMY_PLUS_UPGRADES,
    ...ALCHEMY_XTRA_UPGRADES
  ];

  const UPGRADE_BY_ID = Object.fromEntries(ALL_UPGRADES.map((u) => [u.id, u]));
  const STARTER_UPGRADES = ALL_UPGRADES.filter((u) => u.starter);

  const SYN_MAP = buildRelationMap(SYNERGY_PAIRS);
  const CON_MAP = buildRelationMap(CONFLICT_PAIRS);

  function getSynergies(id) {
    return SYN_MAP.get(id) || [];
  }

  function getConflicts(id) {
    return CON_MAP.get(id) || [];
  }

  function getUpgradeCap(upgrade, perks) {
    const bonus = perks?.limitless || 0;
    const hard = UPGRADE_HARD_LIMITS[upgrade.id] ?? Infinity;
    return Math.min(upgrade.max + bonus, hard);
  }

  function meetsUpgradeRequires(id, perks) {
    const reqs = UPGRADE_REQUIRES[id];
    if (!reqs || reqs.length === 0) return true;
    return reqs.some((r) => (perks[r] || 0) > 0);
  }

  function createEmptyPerks() {
    const map = {};
    for (const u of ALL_UPGRADES) map[u.id] = 0;
    return map;
  }

  function getUpgradePickRate(upgradeStats, id) {
    const st = upgradeStats?.[id];
    if (!st) return 0;
    return (st.picked || 0) / (1 + (st.shown || 0));
  }

  function rollShopUpgrades(perks, excludedIds, count, offersCount = null, upgradeStats = null) {
    const excluded = new Set(excludedIds || []);
    const ownedIds = Object.keys(perks).filter((k) => perks[k] > 0);
    const candidates = [];

    for (const u of ALL_UPGRADES) {
      if (excluded.has(u.id)) continue;
      if (!meetsUpgradeRequires(u.id, perks)) continue;
      const ownedLvl = perks[u.id] || 0;
      const cap = getUpgradeCap(u, perks);
      if (ownedLvl >= cap) continue;

      const syns = getSynergies(u.id);
      const cons = getConflicts(u.id);
      let synCount = 0;
      let conflictCount = 0;

      for (const own of ownedIds) {
        if (syns.includes(own) && ownedLvl === 0) synCount++;
        if (cons.includes(own) && ownedLvl === 0) conflictCount++;
      }

      const reqBonus = (UPGRADE_REQUIRES[u.id]?.length || 0) > 0 && ownedLvl === 0 ? 1 : 0;
      const seen = offersCount ? (offersCount[u.id] || 0) : 0;
      const luckyBoost = synCount > 0 && perks?.luckyshop ? 1 + perks.luckyshop * 0.5 : 1;
      let baseScore = ((1 + synCount + ownedLvl + reqBonus) * luckyBoost) / (1 + seen + conflictCount * 1.5);
      if (u.id === 'chill' && ownedIds.length < 3) baseScore *= 0.25;

      candidates.push({
        upgrade: u,
        synCount,
        pickRate: getUpgradePickRate(upgradeStats, u.id),
        score: Math.max(0.05, baseScore) * (0.35 + Math.random())
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    const chosen = candidates.slice(0, count);
    if (upgradeStats) {
      chosen.sort((a, b) => b.pickRate - a.pickRate || b.score - a.score);
    }
    if (offersCount) {
      for (let i = 0; i < chosen.length; i++) {
        const id = chosen[i].upgrade.id;
        offersCount[id] = (offersCount[id] || 0) + 1;
      }
    }
    return chosen;
  }

  Object.assign(BZ, { ALL_UPGRADES, UPGRADE_BY_ID, STARTER_UPGRADES, getSynergies, getConflicts, getUpgradeCap, getUpgradePickRate, meetsUpgradeRequires, createEmptyPerks, rollShopUpgrades });
})();
