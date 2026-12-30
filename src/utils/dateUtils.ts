import type { PersonCard } from '../types/models';

const DAY = 86400000;

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function daysSince(iso: string, now = new Date()): number {
  return Math.max(0, Math.round((startOfDay(now) - startOfDay(new Date(iso))) / DAY));
}

/** 最新一筆未歸檔備註的日期 */
export function latestNoteDate(p: PersonCard): string | null {
  const live = p.notes.filter((n) => !n.archived);
  if (!live.length) return null;
  return live.reduce((a, b) => (a.createdAt > b.createdAt ? a : b)).createdAt;
}

export function sinceLabel(p: PersonCard): { big: string; small: string } {
  const d = latestNoteDate(p);
  if (!d) return { big: '尚未記錄', small: '' };
  const n = daysSince(d);
  if (n === 0) return { big: '今天', small: '' };
  return { big: String(n), small: '天前' };
}

export function formatDateTW(iso: string, withTime = true): string {
  const d = new Date(iso);
  const date = `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
  if (!withTime) return date;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${date} ${hh}:${mm}`;
}

export function daysAgoIso(days: number, hour = 14): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}
