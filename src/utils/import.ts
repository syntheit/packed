import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { setChecklistData } from '../store/storage';
import type { ChecklistItem, ExportPayload } from '../types';

type ImportResult =
  | { success: true }
  | { success: false; canceled: true }
  | { success: false; error: string };

function isValidItem(item: unknown): item is ChecklistItem {
  if (!item || typeof item !== 'object') return false;
  const i = item as Record<string, unknown>;
  return (
    typeof i.id === 'string' &&
    typeof i.text === 'string' &&
    typeof i.emoji === 'string' &&
    typeof i.checked === 'boolean'
  );
}

function isValidPayload(parsed: unknown): parsed is ExportPayload {
  if (!parsed || typeof parsed !== 'object') return false;
  const p = parsed as Record<string, unknown>;

  if (!p.data || typeof p.data !== 'object') return false;
  const d = p.data as Record<string, unknown>;

  if (!Array.isArray(d.toPack) || !Array.isArray(d.toDo)) return false;
  if (!d.toPack.every(isValidItem) || !d.toDo.every(isValidItem)) return false;

  return true;
}

export async function importChecklist(): Promise<ImportResult> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return { success: false, canceled: true };
    }

    const uri = result.assets[0].uri;
    const raw = await new File(uri).text();

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { success: false, error: 'Invalid file format' };
    }

    if (!isValidPayload(parsed)) {
      return { success: false, error: 'Invalid file format' };
    }

    setChecklistData({
      toPack: parsed.data.toPack,
      toDo: parsed.data.toDo,
      version: typeof parsed.data.version === 'number' ? parsed.data.version : 1,
    });

    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return { success: false, error: message };
  }
}
