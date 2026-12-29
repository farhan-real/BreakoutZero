/* Autosave, creative build, UI prefs, and run stat helpers in localStorage */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function loadAutosave() {
    BZ.ensureSaveMigrated();
    return BZ.readSavedJson(BZ.SAVE_KEYS.autosave, null);
  }

  function saveAutosave(snapshot) {
    if (!snapshot) {
      try { localStorage.removeItem(BZ.SAVE_KEYS.autosave); } catch (_) {}
      return;
    }
    BZ.writeSavedJson(BZ.SAVE_KEYS.autosave, snapshot);
  }

  function loadSandboxState() {
    BZ.ensureSaveMigrated();
    return BZ.readSavedJson(BZ.SAVE_KEYS.sandbox, { levelId: '', perks: {} });
  }

  function saveSandboxState(data) {
    BZ.writeSavedJson(BZ.SAVE_KEYS.sandbox, data);
  }

  function loadUiPrefs() {
    BZ.ensureSaveMigrated();
    return BZ.readSavedJson(BZ.SAVE_KEYS.uiPrefs, { historySort: 'score' });
  }

  function saveUiPrefs(patch) {
    const next = { ...loadUiPrefs(), ...patch };
    BZ.writeSavedJson(BZ.SAVE_KEYS.uiPrefs, next);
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
    BZ.saveProfile(state.profile);
  }

  function recordUpgradePicked(state, id) {
    if (!state?.profile || !id) return;
    const stats = { ...(state.profile.upgradeStats || {}) };
    const cur = stats[id] || { shown: 0, picked: 0 };
    stats[id] = { shown: cur.shown, picked: cur.picked + 1 };
    state.profile.upgradeStats = stats;
    BZ.saveProfile(state.profile);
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
    BZ.saveProfile(state.profile);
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

  Object.assign(BZ, {
    loadAutosave,
    saveAutosave,
    loadSandboxState,
    saveSandboxState,
    loadUiPrefs,
    saveUiPrefs,
    recordUpgradeShown,
    recordUpgradePicked,
    recordLevelClearStats,
    requestPersistentStorage
  });
})();
