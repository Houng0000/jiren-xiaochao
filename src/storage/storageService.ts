import { STORAGE_KEY } from '../config/appConfig';
import type { AppState } from '../types/models';
import { defaultState, migrateState } from './migrations';

/** 資料讀寫抽象層：目前用 localStorage，日後可替換為 IndexedDB（介面維持不變） */
export const storageService = {
  load(): AppState {
    try {
      const text = localStorage.getItem(STORAGE_KEY);
      if (!text) return defaultState();
      let migrated = null;
      try {
        migrated = migrateState(JSON.parse(text));
      } catch {
        migrated = null;
      }
      if (!migrated) {
        // 資料損毀或來自較新版本：先另存一份，避免之後的自動存檔把它覆蓋掉
        try {
          localStorage.setItem(STORAGE_KEY + ':unreadable-backup', text);
        } catch {
          /* ignore */
        }
        return defaultState();
      }
      return migrated;
    } catch (e) {
      console.warn('讀取本機資料失敗，改用空白資料', e);
      return defaultState();
    }
  },
  save(state: AppState): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn('寫入本機資料失敗', e);
      return false;
    }
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  },
};
