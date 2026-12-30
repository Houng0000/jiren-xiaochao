import type { PersonCard } from '../types/models';

export type TagMode = 'and' | 'or';

export interface FilterOptions {
  query: string;
  group: string | null;
  tags: string[];
  mode: TagMode;
}

export function matchPerson(p: PersonCard, f: FilterOptions): boolean {
  if (f.group && !p.groups.includes(f.group)) return false;
  if (f.tags.length) {
    const labels = new Set(p.tags.map((t) => t.label));
    const ok = f.mode === 'and' ? f.tags.every((t) => labels.has(t)) : f.tags.some((t) => labels.has(t));
    if (!ok) return false;
  }
  const q = f.query.trim().toLowerCase();
  if (q) {
    const hay = [
      p.name,
      p.subtitle,
      p.relationNote,
      ...p.groups,
      ...p.tags.map((t) => t.label),
      ...p.notes.map((n) => n.content),
    ]
      .join('\n')
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export function collectGroups(people: PersonCard[]): string[] {
  return Array.from(new Set(people.flatMap((p) => p.groups)));
}

export function collectTags(people: PersonCard[]) {
  const map = new Map<string, { label: string; category: 'alert' | 'prefer'; count: number }>();
  for (const p of people) {
    for (const t of p.tags) {
      const cur = map.get(t.label);
      if (cur) cur.count += 1;
      else map.set(t.label, { label: t.label, category: t.category, count: 1 });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => (a.category === b.category ? b.count - a.count : a.category === 'alert' ? -1 : 1),
  );
}

/** 輕量 PIN 雜湊（僅防旁人誤開，非加密） */
export function hashPin(pin: string): string {
  let h = 5381;
  const s = 'jx:' + pin;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(16);
}
