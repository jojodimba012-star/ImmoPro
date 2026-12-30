import type { ImmoDataState } from '../types';

const SHEETS_STORAGE_KEY = 'immopro-congo-subscription-sheets-v1';

/**
 * Exports all local ImmoPro Congo records into a downloadable JSON backup file.
 */
export function downloadBackupJson(data: ImmoDataState) {
  let subscriptionSheets: unknown[] = [];
  try {
    const raw = window.localStorage.getItem(SHEETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) subscriptionSheets = parsed;
    }
  } catch {
    // ignore storage read error
  }

  const backupPayload = {
    application: 'ImmoPro Congo',
    exportedAt: new Date().toISOString(),
    data,
    subscriptionSheets,
  };

  const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `immopro-congo-sauvegarde-${dateStamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
