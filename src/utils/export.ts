import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getChecklistData } from '../store/storage';
import type { ExportPayload } from '../types';

export async function exportChecklist(): Promise<{ success: boolean; error?: string }> {
  try {
    const checklistData = getChecklistData();

    const payload: ExportPayload = {
      appName: 'packed',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: checklistData,
    };

    const json = JSON.stringify(payload, null, 2);
    const file = new File(Paths.cache, 'packed-export.json');
    file.write(json);

    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Packed Checklist',
    });

    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return { success: false, error: message };
  }
}
