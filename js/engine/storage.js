/* Saves stats, unlocks, starter choice, and settings to localStorage */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    DEFAULT_SETTINGS,
    createDefaultProgress,
    normalizeProgress,
    CURRENT_SAVE_VERSION = 1,
    detectSaveVersion,
    migrateSaveBundle
  } = BZ;

  const KEYS = {
    saveVersion: 'bz_save_version_v1',
    settings: 'bz_settings_v1',
    profile: 'bz_profile_v1',
    starterPerk: 'bz_starter_perk_v1',
    customLevels: 'bz_custom_levels_v1',
    autosave: 'bz_autosave_v1',
    sandbox: 'bz_sandbox_v1',
    uiPrefs: 'bz_uiprefs_v1'
  };

  let saveMigrated = false;

  function ensureSaveMigrated() {
    if (saveMigrated) return;
    saveMigrated = true;
    if (!migrateSaveBundle) return;
    try {
      const rawVer = localStorage.getItem(KEYS.saveVersion);
      const fromVer = detectSaveVersion ? detectSaveVersion(rawVer) : (Number(rawVer) || 1);
      if (fromVer >= CURRENT_SAVE_VERSION) return;

      const hasAny = [KEYS.settings, KEYS.profile, KEYS.starterPerk, KEYS.customLevels, KEYS.autosave, KEYS.sandbox, KEYS.uiPrefs]
        .some((k) => localStorage.getItem(k) !== null);
      if (!hasAny) {
        localStorage.setItem(KEYS.saveVersion, String(CURRENT_SAVE_VERSION));
        return;
      }

      const bundle = {
        settings: readJson(KEYS.settings, null),
        profile: readJson(KEYS.profile, null),
        starterPerk: localStorage.getItem(KEYS.starterPerk),
        customLevels: readJson(KEYS.customLevels, null),
        autosave: readJson(KEYS.autosave, null),
        sandbox: readJson(KEYS.sandbox, null),
        uiPrefs: readJson(KEYS.uiPrefs, null)
      };
      const res = migrateSaveBundle(bundle, fromVer);
      const out = res.bundle;
      if (out.settings) writeJson(KEYS.settings, out.settings);
      if (out.profile) writeJson(KEYS.profile, out.profile);
      if (out.starterPerk !== null) localStorage.setItem(KEYS.starterPerk, out.starterPerk);
      if (out.customLevels) writeJson(KEYS.customLevels, out.customLevels);
      if (out.autosave) writeJson(KEYS.autosave, out.autosave);
      if (out.sandbox) writeJson(KEYS.sandbox, out.sandbox);
      if (out.uiPrefs) writeJson(KEYS.uiPrefs, out.uiPrefs);
      localStorage.setItem(KEYS.saveVersion, String(res.version));
    } catch (_) {}
  }

  function createDefaultProfile() {
    return {
      highScore: 0,
      totalScore: 0,
      totalRuns: 0,
      totalWins: 0,
      totalBricks: 0,
      totalPlayTimeMs: 0,
      maxLevelReached: 0,
      bestCombo: 1,
      totalGoldMedals: 0,
      totalSilverMedals: 0,
      totalCoinsCaught: 0,
      totalCoinsSpawned: 0,
      totalMisses: 0,
      totalPaddleBounces: 0,
      totalWallBounces: 0,
      totalBallsLost: 0,
      starterPerk: 'random',
      starterRecords: {},
      upgradeStats: {},
      levelStats: {},
      unlockedMilestones: [],
      progress: createDefaultProgress(),
      excludedUpgrades: [],
      excludedLevels: [],
      history: []
    };
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && typeof parsed === 'object' ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadSettings() {
    ensureSaveMigrated();
    return { ...DEFAULT_SETTINGS, ...readJson(KEYS.settings, {}) };
  }

  function saveSettings(settings) {
    writeJson(KEYS.settings, settings);
  }

  function loadStarterPerk() {
    ensureSaveMigrated();
    try {
      return localStorage.getItem(KEYS.starterPerk) || '';
    } catch (_) {
      return '';
    }
  }

  function saveStarterPerk(id) {
    try {
      localStorage.setItem(KEYS.starterPerk, id || 'random');
    } catch (_) {}
  }

  function loadProfile() {
    ensureSaveMigrated();
    const base = createDefaultProfile();
    const saved = readJson(KEYS.profile, {});
    const storedStarter = loadStarterPerk();
    return {
      ...base,
      ...saved,
      starterPerk: storedStarter || saved.starterPerk || 'random',
      starterRecords: saved.starterRecords && typeof saved.starterRecords === 'object' ? saved.starterRecords : {},
      upgradeStats: saved.upgradeStats && typeof saved.upgradeStats === 'object' ? saved.upgradeStats : {},
      levelStats: saved.levelStats && typeof saved.levelStats === 'object' ? saved.levelStats : {},
      unlockedMilestones: Array.isArray(saved.unlockedMilestones) ? saved.unlockedMilestones : [],
      progress: normalizeProgress(saved.progress),
      excludedUpgrades: Array.isArray(saved.excludedUpgrades) ? saved.excludedUpgrades : [],
      excludedLevels: Array.isArray(saved.excludedLevels) ? saved.excludedLevels : [],
      history: Array.isArray(saved.history) ? saved.history : []
    };
  }

  function saveProfile(profile) {
    if (profile?.starterPerk) saveStarterPerk(profile.starterPerk);
    writeJson(KEYS.profile, profile);
  }

  function loadCustomLevels() {
    ensureSaveMigrated();
    const list = readJson(KEYS.customLevels, []);
    return Array.isArray(list) ? list : [];
  }

  function saveCustomLevels(levels) {
    writeJson(KEYS.customLevels, levels);
  }

  function loadAutosave() {
    ensureSaveMigrated();
    return readJson(KEYS.autosave, null);
  }

  function saveAutosave(snapshot) {
    if (!snapshot) {
      try { localStorage.removeItem(KEYS.autosave); } catch (_) {}
      return;
    }
    writeJson(KEYS.autosave, snapshot);
  }

  function loadSandboxState() {
    ensureSaveMigrated();
    return readJson(KEYS.sandbox, { levelId: '', perks: {} });
  }

  function saveSandboxState(data) {
    writeJson(KEYS.sandbox, data);
  }

  function loadUiPrefs() {
    ensureSaveMigrated();
    return readJson(KEYS.uiPrefs, { historySort: 'score' });
  }

  function saveUiPrefs(patch) {
    const next = { ...loadUiPrefs(), ...patch };
    writeJson(KEYS.uiPrefs, next);
    return next;
  }

  function recordUpgradeShown(state, ids) {
    if (!state?.profile || !Array.isArray(ids)) return;
    const stats = { ...(state.profile.upgradeStats || {}) };
    for (const id of ids) {
      const cur = stats[id] || { shown: 0, picked: 0 };
      stats[id] = { shown: cur.shown + 1, picked: cur.picked };
    }
    state.profile.upgradeStats = stats;
    saveProfile(state.profile);
  }

  function recordUpgradePicked(state, id) {
    if (!state?.profile || !id) return;
    const stats = { ...(state.profile.upgradeStats || {}) };
    const cur = stats[id] || { shown: 0, picked: 0 };
    stats[id] = { shown: cur.shown, picked: cur.picked + 1 };
    state.profile.upgradeStats = stats;
    saveProfile(state.profile);
  }

  function recordLevelClearStats(state, levelId, timeMs, catchRate) {
    if (!state?.profile || !levelId) return;
    const map = { ...(state.profile.levelStats || {}) };
    const prev = map[levelId] || { clears: 0, bestTimeMs: Infinity, bestCatchRate: 0 };
    map[levelId] = {
      clears: prev.clears + 1,
      bestTimeMs: Math.min(prev.bestTimeMs || Infinity, Math.round(timeMs)),
      bestCatchRate: Math.max(prev.bestCatchRate || 0, Math.round(catchRate * 100))
    };
    state.profile.levelStats = map;
    saveProfile(state.profile);
  }

  function markSaveVersionCurrent(version = CURRENT_SAVE_VERSION) {
    try { localStorage.setItem(KEYS.saveVersion, String(version)); } catch (_) {}
    saveMigrated = true;
  }

  let persistRequested = false;
  function requestPersistentStorage() {
    if (persistRequested) return;
    persistRequested = true;
    try {
      if (navigator.storage?.persisted && navigator.storage?.persist) {
        navigator.storage.persisted().then((granted) => {
          if (!granted) navigator.storage.persist().catch(() => {});
        }).catch(() => {});
      }
    } catch (_) {}
  }

  function wipeAllData() {
    saveMigrated = false;
    try {
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    } catch (_) {}
  }

  Object.assign(BZ, {
    createDefaultProfile,
    loadSettings,
    saveSettings,
    loadStarterPerk,
    saveStarterPerk,
    loadProfile,
    saveProfile,
    loadCustomLevels,
    saveCustomLevels,
    loadAutosave,
    saveAutosave,
    loadSandboxState,
    saveSandboxState,
    loadUiPrefs,
    saveUiPrefs,
    recordUpgradeShown,
    recordUpgradePicked,
    recordLevelClearStats,
    markSaveVersionCurrent,
    requestPersistentStorage,
    wipeAllData
  });
})();
