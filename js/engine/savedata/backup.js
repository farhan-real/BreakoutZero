/* Save backup export and import with automatic legacy migration */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    DEFAULT_SETTINGS,
    createDefaultProfile,
    normalizeProgress,
    CURRENT_SAVE_VERSION = 1,
    migrateSaveBundle,
    saveSettings,
    saveProfile,
    saveCustomLevels,
    loadSandboxState,
    saveSandboxState,
    loadUiPrefs,
    saveUiPrefs,
    markSaveVersionCurrent
  } = BZ;

  function exportFullBackup(settings, profile, customLevels) {
    return JSON.stringify({
      format: 'breakout-zero-save-v1',
      schemaVersion: CURRENT_SAVE_VERSION,
      exportedAt: new Date().toISOString(),
      settings,
      profile,
      customLevels,
      sandbox: loadSandboxState(),
      uiPrefs: loadUiPrefs()
    }, null, 2);
  }

  function importFullBackup(jsonText) {
    const data = JSON.parse(jsonText);
    if (!data || data.format !== 'breakout-zero-save-v1') {
      throw new Error('Invalid Breakout Zero backup format.');
    }
    const rawBundle = {
      settings: data.settings ? { ...data.settings } : {},
      profile: data.profile ? { ...data.profile } : {},
      starterPerk: data.profile?.starterPerk || null,
      customLevels: Array.isArray(data.customLevels) ? data.customLevels : [],
      sandbox: data.sandbox ? { ...data.sandbox } : null,
      uiPrefs: data.uiPrefs ? { ...data.uiPrefs } : null
    };
    const res = migrateSaveBundle
      ? migrateSaveBundle(rawBundle, data.schemaVersion || 1)
      : { bundle: rawBundle, version: CURRENT_SAVE_VERSION };
    const out = res.bundle;
    const settings = { ...DEFAULT_SETTINGS, ...(out.settings || {}) };
    const profile = { ...createDefaultProfile(), ...(out.profile || {}) };
    profile.progress = normalizeProgress(out.profile?.progress);
    const customLevels = Array.isArray(out.customLevels) ? out.customLevels : [];
    saveSettings(settings);
    saveProfile(profile);
    saveCustomLevels(customLevels);
    if (out.sandbox) saveSandboxState(out.sandbox);
    if (out.uiPrefs) saveUiPrefs(out.uiPrefs);
    markSaveVersionCurrent?.(res.version);
    return { settings, profile, customLevels };
  }

  Object.assign(BZ, { exportFullBackup, importFullBackup });
})();
