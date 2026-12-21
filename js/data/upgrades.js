/* Upgrade list and weighted shop roller */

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
    const bonus = perks?.overclock || 0;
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

  const FAV_MIN_PICKS = 6;
  const FAV_MIN_RATE = 0.45;

  function getUpgradePickRate(upgradeStats, id) {
    const st = upgradeStats?.[id];
    if (!st || !st.shown) return 0;
    return Math.min(1, (st.picked || 0) / st.shown);
  }

  function getFavoriteBoost(upgradeStats, id, mode = 'small') {
    if (!mode || mode === 'off') return 1;
    const st = upgradeStats?.[id];
    if (!st || (st.picked || 0) < FAV_MIN_PICKS) return 1;
    const rate = getUpgradePickRate(upgradeStats, id);
    if (rate < FAV_MIN_RATE) return 1;
    const t = Math.min(1, (rate - FAV_MIN_RATE) / (1 - FAV_MIN_RATE));
    if (mode === 'big') return 1 + 0.4 + 1.1 * t;
    return 1 + 0.15 + 0.35 * t;
  }

  function rollShopUpgrades(perks, excludedIds, count, offersCount = null, upgradeStats = null, shopCtx = null) {
    const excluded = new Set(excludedIds || []);
    const ownedIds = Object.keys(perks).filter((k) => perks[k] > 0);
    const levelIndex = shopCtx?.levelIndex ?? 0;
    const pureRandom = Boolean(shopCtx?.random);
    const favMode = shopCtx?.favoriteBoost || 'small';
    const favStats = shopCtx?.favoriteStats || upgradeStats;
    const hasEndless = Boolean(perks?.endlesszen);
    const pool = [];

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

      const ownedBonus = ownedLvl > 0 ? 1 : 0;
      const seen = offersCount ? (offersCount[u.id] || 0) : 0;
      const luckyBoost = synCount > 0 && perks?.luckyshop ? 1 + perks.luckyshop * 0.5 : 1;
      const favBoost = getFavoriteBoost(favStats, u.id, favMode);
      let baseScore = ((3 + ownedBonus) * luckyBoost * favBoost) / (1 + seen + conflictCount * 1.5);
      if (u.id === 'endlesszen' && ownedIds.length < 3) baseScore *= 0.25;
      if (u.id === 'overtime' && levelIndex >= 6 && !hasEndless) baseScore *= 1.6;

      pool.push({
        upgrade: u,
        synCount,
        pickRate: getUpgradePickRate(upgradeStats, u.id),
        baseScore,
        score: 0
      });
    }

    const totalToPick = Math.min(count, pool.length);
    const chosen = [];

    if (pureRandom) {
      for (let slot = 0; slot < totalToPick; slot++) {
        const pickIdx = Math.floor(Math.random() * pool.length);
        const picked = pool.splice(pickIdx, 1)[0];
        picked.score = 1;
        chosen.push(picked);
      }
    } else {
      const earlySlotCount = Math.max(1, Math.round(totalToPick * 0.3));
      const randomSlotCount = totalToPick >= 2 ? Math.max(1, Math.round(totalToPick * 0.3)) : 0;
      const weightedSlotCount = totalToPick - randomSlotCount;
      // Draw the truly random slots first from the full eligible pool so weights cannot skew them.
      const randomPicks = [];
      for (let slot = 0; slot < randomSlotCount; slot++) {
        const pickIdx = Math.floor(Math.random() * pool.length);
        const picked = pool.splice(pickIdx, 1)[0];
        picked.score = 1;
        randomPicks.push(picked);
      }
      for (let slot = 0; slot < weightedSlotCount; slot++) {
        const catMult = slot < earlySlotCount ? 1.4 : 0.7;
        let totalWeight = 0;
        const weights = new Array(pool.length);
        for (let i = 0; i < pool.length; i++) {
          const cat = pool[i].upgrade.category;
          const mult = (cat === 'boost' || cat === 'combo') ? catMult : 1;
          const w = Math.max(0.05, pool[i].baseScore * mult);
          weights[i] = w;
          totalWeight += w;
        }
        let r = Math.random() * totalWeight;
        let pickIdx = pool.length - 1;
        for (let i = 0; i < pool.length; i++) {
          r -= weights[i];
          if (r <= 0) {
            pickIdx = i;
            break;
          }
        }
        const picked = pool.splice(pickIdx, 1)[0];
        picked.score = weights[pickIdx];
        chosen.push(picked);
      }
      for (let i = 0; i < randomPicks.length; i++) chosen.push(randomPicks[i]);
    }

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

  Object.assign(BZ, { ALL_UPGRADES, UPGRADE_BY_ID, STARTER_UPGRADES, FAV_MIN_PICKS, FAV_MIN_RATE, getSynergies, getConflicts, getUpgradeCap, getUpgradePickRate, getFavoriteBoost, meetsUpgradeRequires, createEmptyPerks, rollShopUpgrades });
})();
