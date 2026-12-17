/* Reactive application state container */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { loadSettings, saveSettings, loadProfile, saveProfile, loadCustomLevels, saveCustomLevels } = BZ;

  function createAppState() {
    return {
      settings: loadSettings(),
      profile: loadProfile(),
      customLevels: loadCustomLevels(),
      run: null,
      paused: true,
      activeDialog: null,
      editorReturn: false,
      listeners: new Set()
    };
  }

  function notifyState(appState, eventName, payload) {
    for (const fn of appState.listeners) {
      fn(eventName, payload);
    }
  }

  function updateSettings(appState, patch) {
    Object.assign(appState.settings, patch);
    saveSettings(appState.settings);
    notifyState(appState, 'settings', appState.settings);
  }

  function updateProfile(appState, patch) {
    Object.assign(appState.profile, patch);
    saveProfile(appState.profile);
    notifyState(appState, 'profile', appState.profile);
  }

  function updateCustomLevels(appState, list) {
    appState.customLevels = list;
    saveCustomLevels(list);
    notifyState(appState, 'customLevels', list);
  }

  Object.assign(BZ, { createAppState, notifyState, updateSettings, updateProfile, updateCustomLevels });
})();
