import { useSyncExternalStore } from 'react';
import type { ChecklistData, ChecklistItem, ListType, Template } from '../types';
import {
  getChecklistData,
  getTemplates,
  setChecklistData,
  setTemplates,
  storage,
  STORAGE_KEYS,
} from './storage';

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Module-level caches so useSyncExternalStore gets stable references
// when the underlying data hasn't changed.
let _checklistCache: { raw: string | undefined; data: ChecklistData } | null = null;
let _templatesCache: { raw: string | undefined; data: Template[] } | null = null;

function getChecklistSnapshot(): ChecklistData {
  const raw = storage.getString(STORAGE_KEYS.checklistData);
  if (_checklistCache !== null && _checklistCache.raw === raw) {
    return _checklistCache.data;
  }
  const data = getChecklistData();
  _checklistCache = { raw, data };
  return data;
}

function getTemplatesSnapshot(): Template[] {
  const raw = storage.getString(STORAGE_KEYS.templates);
  if (_templatesCache !== null && _templatesCache.raw === raw) {
    return _templatesCache.data;
  }
  const data = getTemplates();
  _templatesCache = { raw, data };
  return data;
}

function subscribeToChecklistData(callback: () => void): () => void {
  const sub = storage.addOnValueChangedListener((key: string) => {
    if (key === STORAGE_KEYS.checklistData) callback();
  });
  return () => sub.remove();
}

function subscribeToTemplates(callback: () => void): () => void {
  const sub = storage.addOnValueChangedListener((key: string) => {
    if (key === STORAGE_KEYS.templates) callback();
  });
  return () => sub.remove();
}

export function useChecklist() {
  const checklistData = useSyncExternalStore(
    subscribeToChecklistData,
    getChecklistSnapshot,
  );
  const templates = useSyncExternalStore(subscribeToTemplates, getTemplatesSnapshot);

  function addItem(listType: ListType, text: string, emoji: string, group?: string): void {
    const data = getChecklistData();
    const list = data[listType];
    const newItem: ChecklistItem = {
      id: generateId(),
      text,
      emoji,
      checked: false,
      group,
      sortOrder: list.length,
      createdAt: new Date().toISOString(),
    };
    setChecklistData({ ...data, [listType]: [...list, newItem] });
  }

  function updateItem(
    listType: ListType,
    itemId: string,
    updates: Partial<ChecklistItem>,
  ): void {
    const data = getChecklistData();
    setChecklistData({
      ...data,
      [listType]: data[listType].map((item) =>
        item.id === itemId ? { ...item, ...updates } : item,
      ),
    });
  }

  function deleteItem(listType: ListType, itemId: string): void {
    const data = getChecklistData();
    setChecklistData({
      ...data,
      [listType]: data[listType].filter((item) => item.id !== itemId),
    });
  }

  function toggleItem(listType: ListType, itemId: string): void {
    const data = getChecklistData();
    setChecklistData({
      ...data,
      [listType]: data[listType].map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item,
      ),
    });
  }

  function uncheckAll(listType: ListType): void {
    const data = getChecklistData();
    setChecklistData({
      ...data,
      [listType]: data[listType].map((item) => ({ ...item, checked: false })),
    });
  }

  function reorderItems(listType: ListType, items: ChecklistItem[]): void {
    const data = getChecklistData();
    setChecklistData({ ...data, [listType]: items });
  }

  function saveAsTemplate(name: string): void {
    const data = getChecklistData();
    const now = new Date().toISOString();
    const newTemplate: Template = {
      id: generateId(),
      name,
      data,
      createdAt: now,
      updatedAt: now,
    };
    setTemplates([...getTemplates(), newTemplate]);
  }

  function loadTemplate(templateId: string): void {
    const tmpl = getTemplates().find((t) => t.id === templateId);
    if (!tmpl) return;

    const freshenItems = (items: ChecklistItem[]): ChecklistItem[] =>
      items.map((item) => ({ ...item, id: generateId(), checked: false }));

    setChecklistData({
      ...tmpl.data,
      toPack: freshenItems(tmpl.data.toPack),
      toDo: freshenItems(tmpl.data.toDo),
    });
  }

  function deleteTemplate(templateId: string): void {
    setTemplates(getTemplates().filter((t) => t.id !== templateId));
  }

  return {
    toPack: checklistData.toPack,
    toDo: checklistData.toDo,
    addItem,
    updateItem,
    deleteItem,
    toggleItem,
    uncheckAll,
    reorderItems,
    templates,
    saveAsTemplate,
    loadTemplate,
    deleteTemplate,
  };
}
