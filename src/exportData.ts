import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { AppData } from './types';
import { journalAsReadableText } from './exportCore';

export async function exportJournal(data: AppData, format: 'text' | 'json') {
  const content = format === 'json' ? JSON.stringify(data, null, 2) : journalAsReadableText(data);
  const type = format === 'json' ? 'application/json' : 'text/markdown';
  const extension = format === 'json' ? 'json' : 'md';
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a'); link.href = url; link.download = `yohaku-export.${extension}`; link.click(); URL.revokeObjectURL(url); return;
  }
  const path = `${FileSystem.cacheDirectory}yohaku-export-${Date.now()}.${extension}`;
  await FileSystem.writeAsStringAsync(path, content, { encoding: FileSystem.EncodingType.UTF8 });
  try { await Sharing.shareAsync(path, { mimeType: type, dialogTitle: 'Export Yohaku Journal' }); }
  finally { await FileSystem.deleteAsync(path, { idempotent: true }).catch(() => {}); }
}
