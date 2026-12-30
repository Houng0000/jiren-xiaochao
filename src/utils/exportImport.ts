import type { AppState, PersonCard } from '../types/models';
import { isPlainObject, migrateState, sanitizePerson } from '../storage/migrations';
import { formatDateTW } from './dateUtils';

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}

/** 跳脫雙引號；開頭為 = + - @ 的字串加上單引號，避免 Excel 當成公式執行 */
const csvCell = (v: string) => {
  const safe = /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function buildCsv(people: PersonCard[]): string {
  const header = ['暱稱', '副標', '群組', '禁忌標籤', '偏好標籤', '關聯註記', '目前備註', '建立日期'];
  const rows = people.map((p) =>
    [
      p.name,
      p.subtitle,
      p.groups.join('、'),
      p.tags.filter((t) => t.category === 'alert').map((t) => t.label).join('、'),
      p.tags.filter((t) => t.category === 'prefer').map((t) => t.label).join('、'),
      p.relationNote,
      p.notes
        .filter((n) => !n.archived)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((n) => `[${formatDateTW(n.createdAt, false)}] ${n.content}`)
        .join('\n'),
      formatDateTW(p.createdAt, false),
    ]
      .map(csvCell)
      .join(','),
  );
  // UTF-8 BOM：讓 Excel 正確顯示繁體中文
  return '\uFEFF' + [header.map(csvCell).join(','), ...rows].join('\r\n');
}

export function exportCsv(people: PersonCard[]) {
  downloadFile(`記人小抄_${stamp()}.csv`, buildCsv(people), 'text/csv;charset=utf-8');
}

export function exportJson(state: AppState) {
  downloadFile(`記人小抄備份_${stamp()}.json`, JSON.stringify(state, null, 2), 'application/json');
}

export type ParseResult = { ok: true; state: AppState } | { ok: false; error: string };

export function parseBackup(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: '這不是有效的 JSON 檔案。' };
  }
  if (!isPlainObject(raw) || !Array.isArray(raw.people)) {
    return { ok: false, error: '這不像是記人小抄的備份檔（找不到人物名單）。' };
  }
  const bad = raw.people.findIndex((p: unknown) => sanitizePerson(p) === null);
  if (bad >= 0) return { ok: false, error: `備份檔第 ${bad + 1} 筆人物缺少必要欄位（id 或暱稱），已取消匯入，目前資料沒有任何變動。` };
  const s = migrateState(raw);
  if (!s) return { ok: false, error: '備份格式不符，或來自較新版本的 App，無法匯入。' };
  return { ok: true, state: s };
}

export function formatCheatSheet(p: PersonCard): string {
  const lines: string[] = [];
  lines.push(`【${p.name}】${p.subtitle ? ' ' + p.subtitle : ''}`);
  if (p.groups.length) lines.push(`群組：${p.groups.join('、')}`);
  const alerts = p.tags.filter((t) => t.category === 'alert');
  const prefers = p.tags.filter((t) => t.category === 'prefer');
  if (alerts.length) lines.push(`⚠ 注意：${alerts.map((t) => t.label).join('、')}`);
  if (prefers.length) lines.push(`偏好：${prefers.map((t) => t.label).join('、')}`);
  if (p.relationNote) lines.push(`關聯：${p.relationNote}`);
  const notes = p.notes
    .filter((n) => !n.archived)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (notes.length) {
    lines.push('近期：');
    notes.forEach((n) => lines.push(`・${formatDateTW(n.createdAt, false)}　${n.content}`));
  }
  return lines.join('\n');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
