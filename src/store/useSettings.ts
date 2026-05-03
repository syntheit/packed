import { useSyncExternalStore } from 'react';
import type { AppSettings } from '../types';
import { getSettings, setSettings, storage, STORAGE_KEYS } from './storage';

let _settingsCache: { raw: string | undefined; data: AppSettings } | null = null;

function getSettingsSnapshot(): AppSettings {
  const raw = storage.getString(STORAGE_KEYS.settings);
  if (_settingsCache !== null && _settingsCache.raw === raw) {
    return _settingsCache.data;
  }
  const data = getSettings();
  _settingsCache = { raw, data };
  return data;
}

function subscribeToSettings(callback: () => void): () => void {
  const sub = storage.addOnValueChangedListener((key: string) => {
    if (key === STORAGE_KEYS.settings) callback();
  });
  return () => sub.remove();
}

export function useSettings() {
  const settings = useSyncExternalStore(subscribeToSettings, getSettingsSnapshot);

  function updateTheme(theme: AppSettings['theme']): void {
    setSettings({ ...settings, theme });
  }

  return { settings, updateTheme };
}
