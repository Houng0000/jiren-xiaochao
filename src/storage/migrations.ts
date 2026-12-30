import type { AppState, PersonCard } from '../types/models';
import { uid } from '../utils/dateUtils';

export const CURRENT_SCHEMA_VERSION = 1;

export const defaultState = (): AppState => ({
  schemaVersion: CURRENT_SCHEMA_VERSION,
  people: [],
  settings: {
    privacyBlur: false,
    autoBlurOnHide: true,
    hasSeenInstallHint: false,
  },
});

type Migration = (raw: any) => any;

/** 以 fromVersion 為 key，將資料升級到 fromVersion + 1。未來新增版本時在此補一個函式。 */
const migrations: Record<number, Migration> = {
  // 1: (s) => ({ ...s, schemaVersion: 2, ... }),
};

export function isPlainObject(v: unknown): v is Record<string, any> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const iso = (v: unknown) => (typeof v === 'string' && !isNaN(Date.parse(v)) ? v : new Date().toISOString());

/** 嚴格整理單一人物；缺必要欄位（id／name）回傳 null，其餘缺欄位補預設值 */
export function sanitizePerson(p: any): PersonCard | null {
  if (!isPlainObject(p) || typeof p.id !== 'string' || !p.id || typeof p.name !== 'string') return null;
  const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);
  return {
    id: p.id,
    name: p.name,
    subtitle: typeof p.subtitle === 'string' ? p.subtitle : '',
    avatarColor: typeof p.avatarColor === 'string' ? p.avatarColor : '0',
    groups: list(p.groups).filter((g) => typeof g === 'string'),
    relationNote: typeof p.relationNote === 'string' ? p.relationNote : '',
    tags: list(p.tags)
      .filter((t) => isPlainObject(t) && typeof t.label === 'string' && t.label)
      .map((t) => ({
        id: typeof t.id === 'string' ? t.id : uid(),
        label: t.label as string,
        category: t.category === 'alert' ? ('alert' as const) : ('prefer' as const),
      })),
    notes: list(p.notes)
      .filter((n) => isPlainObject(n) && typeof n.content === 'string')
      .map((n) => ({
        id: typeof n.id === 'string' ? n.id : uid(),
        content: n.content as string,
        createdAt: iso(n.createdAt),
        ...(n.archived === true ? { archived: true } : {}),
      })),
    createdAt: iso(p.createdAt),
    updatedAt: iso(p.updatedAt),
  };
}

/** 回傳安全的 AppState；若版本比 App 新則回傳 null（避免覆蓋未知資料） */
export function migrateState(raw: unknown): AppState | null {
  if (!isPlainObject(raw)) return null;
  let s: any = { ...raw };
  let v = typeof s.schemaVersion === 'number' ? s.schemaVersion : 1;
  if (v > CURRENT_SCHEMA_VERSION) return null;
  while (v < CURRENT_SCHEMA_VERSION) {
    const m = migrations[v];
    if (!m) return null;
    s = m(s);
    v = s.schemaVersion;
  }
  const base = defaultState();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    people: (Array.isArray(s.people) ? s.people : [])
      .map(sanitizePerson)
      .filter((p: PersonCard | null): p is PersonCard => p !== null),
    settings: { ...base.settings, ...(isPlainObject(s.settings) ? s.settings : {}) },
  };
}
