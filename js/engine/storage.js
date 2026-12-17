/* Local persistence for settings, exclusions, custom levels, runs, and autosave */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { DEFAULT_SETTINGS } = BZ;

  const KEYS = {
    settings: 'bz_settings_v1',
    profile: 'bz_profile_v1',
    customLevels: 'bz_custom_levels_v1',
    autosave: 'bz_autosave_v1'
  };

  function createDefaultProfile() {
    return {
      highScore: 0,
      totalScore: 0,
      totalRuns: 0,
      totalBricks: 0,
      totalGoldMedals: 0,
      starterPerk: 'random',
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
      return parsed && typeof parsed === 'object' ? parsed : fallback;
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
    return { ...DEFAULT_SETTINGS, ...readJson(KEYS.settings, {}) };
  }

  function saveSettings(settings) {
    writeJson(KEYS.settings, settings);
  }

  function loadProfile() {
    const base = createDefaultProfile();
    const saved = readJson(KEYS.profile, {});
    return {
      ...base,
      ...saved,
      excludedUpgrades: Array.isArray(saved.excludedUpgrades) ? saved.excludedUpgrades : [],
      excludedLevels: Array.isArray(saved.excludedLevels) ? saved.excludedLevels : [],
      history: Array.isArray(saved.history) ? saved.history : []
    };
  }

  function saveProfile(profile) {
    writeJson(KEYS.profile, profile);
  }

  function loadCustomLevels() {
    const list = readJson(KEYS.customLevels, []);
    return Array.isArray(list) ? list : [];
  }

  function saveCustomLevels(levels) {
    writeJson(KEYS.customLevels, levels);
  }

  function loadAutosave() {
    return readJson(KEYS.autosave, null);
  }

  function saveAutosave(snapshot) {
    if (!snapshot) {
      try { localStorage.removeItem(KEYS.autosave); } catch (_) {}
      return;
    }
    writeJson(KEYS.autosave, snapshot);
  }

  function exportFullBackup(settings, profile, customLevels) {
    return JSON.stringify({
      format: 'breakout-zero-save-v1',
      exportedAt: new Date().toISOString(),
      settings,
      profile,
      customLevels
    }, null, 2);
  }

  function importFullBackup(jsonText) {
    const data = JSON.parse(jsonText);
    if (!data || data.format !== 'breakout-zero-save-v1') {
      throw new Error('Invalid Breakout Zero backup format.');
    }
    const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
    const profile = { ...createDefaultProfile(), ...(data.profile || {}) };
    const customLevels = Array.isArray(data.customLevels) ? data.customLevels : [];
    saveSettings(settings);
    saveProfile(profile);
    saveCustomLevels(customLevels);
    return { settings, profile, customLevels };
  }

  function wipeAllData() {
    try {
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    } catch (_) {}
  }

  Object.assign(BZ, { createDefaultProfile, loadSettings, saveSettings, loadProfile, saveProfile, loadCustomLevels, saveCustomLevels, loadAutosave, saveAutosave, exportFullBackup, importFullBackup, wipeAllData });
})();
