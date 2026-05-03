import { createMMKV } from 'react-native-mmkv';
import type { AppSettings, ChecklistData, Template } from '../types';

export const storage = createMMKV({ id: 'packed-storage' });

export const STORAGE_KEYS = {
  checklistData: 'checklist-data',
  templates: 'templates',
  settings: 'settings',
} as const;

const DEFAULT_CHECKLIST_DATA: ChecklistData = {
  toPack: [],
  toDo: [],
  version: 1,
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
};

export function getChecklistData(): ChecklistData {
  try {
    const raw = storage.getString(STORAGE_KEYS.checklistData);
    if (!raw) return DEFAULT_CHECKLIST_DATA;
    return JSON.parse(raw) as ChecklistData;
  } catch {
    return DEFAULT_CHECKLIST_DATA;
  }
}

export function setChecklistData(data: ChecklistData): void {
  storage.set(STORAGE_KEYS.checklistData, JSON.stringify(data));
}

export function getTemplates(): Template[] {
  try {
    const raw = storage.getString(STORAGE_KEYS.templates);
    if (!raw) return [];
    return JSON.parse(raw) as Template[];
  } catch {
    return [];
  }
}

export function setTemplates(templates: Template[]): void {
  storage.set(STORAGE_KEYS.templates, JSON.stringify(templates));
}

export function getSettings(): AppSettings {
  try {
    const raw = storage.getString(STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    return JSON.parse(raw) as AppSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function setSettings(settings: AppSettings): void {
  storage.set(STORAGE_KEYS.settings, JSON.stringify(settings));
}
