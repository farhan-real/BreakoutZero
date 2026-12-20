/* Global versioned save migration runner for upgrades, levels, settings, and profile data */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { LEGACY_SCHEMA_VERSION = 1, LEGACY_MIGRATIONS = [] } = BZ;

  const KEEP_STARTER_IDS = new Set(['random', 'random_any']);

  function buildAliasMap(entries) {
    const map = {};
    if (!Array.isArray(entries)) return map;
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (!entry || !entry.to) continue;
      const olds = Array.isArray(entry.old) ? entry.old : (entry.old ? [entry.old] : []);
      for (let j = 0; j < olds.length; j++) {
        const oldId = olds[j];
        if (oldId && oldId !== entry.to) map[oldId] = entry.to;
      }
    }
    return map;
  }

  function makeResolver(aliasMap, keepSet = null) {
    return (id) => {
      if (!id || (keepSet && keepSet.has(id))) return id;
      return Object.prototype.hasOwnProperty.call(aliasMap, id) ? aliasMap[id] : id;
    };
  }

  function hasEntries(aliasMap) {
    for (const k in aliasMap) {
      if (Object.prototype.hasOwnProperty.call(aliasMap, k)) return true;
    }
    return false;
  }

  /* Resolve an ID step-by-step through all versioned migrations for a domain */
  function resolveLegacyId(domain, id, fromVersion = 1, keepSet = null) {
    if (!id || (keepSet && keepSet.has(id))) return id;
    let cur = id;
    const steps = [...LEGACY_MIGRATIONS].sort((a, b) => a.version - b.version);
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (step.version <= fromVersion) continue;
      const entries = step.renames?.[domain];
      if (!entries?.length) continue;
      const map = buildAliasMap(entries);
      if (Object.prototype.hasOwnProperty.call(map, cur)) cur = map[cur];
    }
    return cur;
  }

  function remapCountMap(map, resolve) {
    if (!map || typeof map !== 'object') return {};
    const out = {};
    for (const [k, v] of Object.entries(map)) {
      const nk = resolve(k);
      const n = Number(v) || 0;
      if (n <= 0) continue;
      out[nk] = (out[nk] || 0) + n;
    }
    return out;
  }

  function remapMaxMap(map, resolve) {
    if (!map || typeof map !== 'object') return {};
    const out = {};
    for (const [k, v] of Object.entries(map)) {
      const nk = resolve(k);
      const n = Number(v) || 0;
      out[nk] = Math.max(out[nk] || 0, n);
    }
    return out;
  }

  function remapObjectKeys(obj, resolve) {
    if (!obj || typeof obj !== 'object') return obj;
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      const nk = resolve(k);
      if (nk === k || !Object.prototype.hasOwnProperty.call(out, nk)) out[nk] = v;
    }
    return out;
  }

  function remapIdList(list, resolve) {
    if (!Array.isArray(list)) return [];
    return [...new Set(list.map(resolve).filter(Boolean))];
  }

  function remapUpgradeStats(stats, resolve) {
    if (!stats || typeof stats !== 'object') return {};
    const out = {};
    for (const [k, v] of Object.entries(stats)) {
      if (!v || typeof v !== 'object') continue;
      const nk = resolve(k);
      const prev = out[nk] || { shown: 0, picked: 0 };
      out[nk] = { shown: prev.shown + (v.shown || 0), picked: prev.picked + (v.picked || 0) };
    }
    return out;
  }

  function remapStarterRecords(records, resolve) {
    if (!records || typeof records !== 'object') return {};
    const out = {};
    for (const [k, v] of Object.entries(records)) {
      if (!v || typeof v !== 'object') continue;
      const nk = resolve(k);
      const prev = out[nk] || { highScore: 0, maxLevel: 0, runs: 0, wins: 0 };
      out[nk] = {
        highScore: Math.max(prev.highScore, v.highScore || 0),
        maxLevel: Math.max(prev.maxLevel, v.maxLevel || 0),
        runs: prev.runs + (v.runs || 0),
        wins: prev.wins + (v.wins || 0)
      };
    }
    return out;
  }

  function remapLevelStats(stats, resolve) {
    if (!stats || typeof stats !== 'object') return {};
    const out = {};
    for (const [k, v] of Object.entries(stats)) {
      if (!v || typeof v !== 'object') continue;
      const nk = resolve(k);
      const prev = out[nk] || { clears: 0, bestTimeMs: Infinity, bestCatchRate: 0 };
      out[nk] = {
        clears: prev.clears + (v.clears || 0),
        bestTimeMs: Math.min(prev.bestTimeMs || Infinity, v.bestTimeMs || Infinity),
        bestCatchRate: Math.max(prev.bestCatchRate || 0, v.bestCatchRate || 0)
      };
    }
    return out;
  }

  function applyDomainRenames(bundle, domain, aliasMap) {
    if (!hasEntries(aliasMap)) return;
    if (domain === 'upgrades') {
      const resolve = makeResolver(aliasMap, KEEP_STARTER_IDS);
      if (bundle.starterPerk) bundle.starterPerk = resolve(bundle.starterPerk);
      const p = bundle.profile;
      if (p && typeof p === 'object') {
        p.starterPerk = resolve(p.starterPerk || 'random') || 'random';
        p.starterRecords = remapStarterRecords(p.starterRecords, resolve);
        p.upgradeStats = remapUpgradeStats(p.upgradeStats, resolve);
        p.excludedUpgrades = remapIdList(p.excludedUpgrades, resolve);
        if (p.progress?.sets?.maxedUpgrades) {
          p.progress.sets.maxedUpgrades = remapIdList(p.progress.sets.maxedUpgrades, resolve);
        }
        if (Array.isArray(p.history)) {
          for (let i = 0; i < p.history.length; i++) {
            const h = p.history[i];
            if (!h || typeof h !== 'object') continue;
            if (h.starter) h.starter = resolve(h.starter);
            if (h.perks) h.perks = remapCountMap(h.perks, resolve);
          }
        }
      }
      if (bundle.autosave && typeof bundle.autosave === 'object') {
        if (bundle.autosave.starterPerkId) bundle.autosave.starterPerkId = resolve(bundle.autosave.starterPerkId);
        if (bundle.autosave.perks) bundle.autosave.perks = remapCountMap(bundle.autosave.perks, resolve);
        if (bundle.autosave.offersCount) bundle.autosave.offersCount = remapCountMap(bundle.autosave.offersCount, resolve);
      }
      if (bundle.sandbox && typeof bundle.sandbox === 'object' && bundle.sandbox.perks) {
        bundle.sandbox.perks = remapCountMap(bundle.sandbox.perks, resolve);
      }
      return;
    }

    const resolve = makeResolver(aliasMap);
    if (domain === 'levels') {
      const p = bundle.profile;
      if (p && typeof p === 'object') {
        p.levelStats = remapLevelStats(p.levelStats, resolve);
        p.excludedLevels = remapIdList(p.excludedLevels, resolve);
      }
      if (bundle.autosave?.queueIds) bundle.autosave.queueIds = bundle.autosave.queueIds.map(resolve);
      if (bundle.sandbox?.levelId) bundle.sandbox.levelId = resolve(bundle.sandbox.levelId);
      if (Array.isArray(bundle.customLevels)) {
        for (let i = 0; i < bundle.customLevels.length; i++) {
          if (bundle.customLevels[i]?.id) bundle.customLevels[i].id = resolve(bundle.customLevels[i].id);
        }
      }
    } else if (domain === 'settings') {
      if (bundle.settings && typeof bundle.settings === 'object') bundle.settings = remapObjectKeys(bundle.settings, resolve);
      if (bundle.uiPrefs && typeof bundle.uiPrefs === 'object') bundle.uiPrefs = remapObjectKeys(bundle.uiPrefs, resolve);
    } else if (domain === 'milestones' && bundle.profile?.unlockedMilestones) {
      bundle.profile.unlockedMilestones = remapIdList(bundle.profile.unlockedMilestones, resolve);
    } else if (domain === 'themes') {
      if (bundle.settings?.theme) bundle.settings.theme = resolve(bundle.settings.theme);
      if (bundle.settings?.palette) bundle.settings.palette = resolve(bundle.settings.palette);
      if (bundle.profile?.progress?.sets?.themesTried) {
        bundle.profile.progress.sets.themesTried = remapIdList(bundle.profile.progress.sets.themesTried, resolve);
      }
    } else if (domain === 'levelCategories') {
      if (bundle.profile?.progress?.catClears) bundle.profile.progress.catClears = remapCountMap(bundle.profile.progress.catClears, resolve);
      if (bundle.profile?.progress?.sets?.levelCategories) {
        bundle.profile.progress.sets.levelCategories = remapIdList(bundle.profile.progress.sets.levelCategories, resolve);
      }
      if (Array.isArray(bundle.customLevels)) {
        for (let i = 0; i < bundle.customLevels.length; i++) {
          if (bundle.customLevels[i]?.category) bundle.customLevels[i].category = resolve(bundle.customLevels[i].category);
        }
      }
    } else if (domain === 'upgradeCategories' && bundle.profile?.progress?.sets?.upgradeCategories) {
      bundle.profile.progress.sets.upgradeCategories = remapIdList(bundle.profile.progress.sets.upgradeCategories, resolve);
    }
  }

  const HELPERS = {
    buildAliasMap,
    makeResolver,
    remapCountMap,
    remapMaxMap,
    remapObjectKeys,
    remapIdList,
    remapUpgradeStats,
    remapStarterRecords,
    remapLevelStats,
    applyDomainRenames
  };

  function detectSaveVersion(rawVersion) {
    const v = Number(rawVersion);
    return Number.isInteger(v) && v >= 1 ? v : 1;
  }

  function migrateSaveBundle(bundle, rawVersion = 1) {
    const fromVersion = detectSaveVersion(rawVersion);
    const steps = [...LEGACY_MIGRATIONS].sort((a, b) => a.version - b.version);
    const appliedVersions = [];
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (step.version <= fromVersion) continue;
      if (step.renames && typeof step.renames === 'object') {
        for (const [domain, entries] of Object.entries(step.renames)) {
          applyDomainRenames(bundle, domain, buildAliasMap(entries));
        }
      }
      if (typeof step.migrate === 'function') step.migrate(bundle, HELPERS);
      appliedVersions.push(step.version);
    }
    return {
      bundle,
      fromVersion,
      version: Math.max(fromVersion, LEGACY_SCHEMA_VERSION),
      migrated: appliedVersions.length > 0,
      appliedVersions
    };
  }

  Object.assign(BZ, {
    CURRENT_SAVE_VERSION: LEGACY_SCHEMA_VERSION,
    LEGACY_HELPERS: HELPERS,
    detectSaveVersion,
    resolveLegacyId,
    migrateSaveBundle
  });
})();
