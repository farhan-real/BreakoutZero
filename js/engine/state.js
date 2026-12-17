/* Reactive application state container */

import {
  loadSettings,
  saveSettings,
  loadProfile,
  saveProfile,
  loadCustomLevels,
  saveCustomLevels
} from './storage.js';

export function createAppState() {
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

export function notifyState(appState, eventName, payload) {
  for (const fn of appState.listeners) {
    fn(eventName, payload);
  }
}

export function updateSettings(appState, patch) {
  Object.assign(appState.settings, patch);
  saveSettings(appState.settings);
  notifyState(appState, 'settings', appState.settings);
}

export function updateProfile(appState, patch) {
  Object.assign(appState.profile, patch);
  saveProfile(appState.profile);
  notifyState(appState, 'profile', appState.profile);
}

export function updateCustomLevels(appState, list) {
  appState.customLevels = list;
  saveCustomLevels(list);
  notifyState(appState, 'customLevels', list);
}
