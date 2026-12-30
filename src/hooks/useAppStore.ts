import { useCallback, useEffect, useMemo, useState } from 'react';
import { storageService } from '../storage/storageService';
import type { AppSettings, AppState, PermanentTag, PersonCard, TagCategory } from '../types/models';
import { uid } from '../utils/dateUtils';
import { buildSeedPeople } from '../data/seedData';
import { defaultState } from '../storage/migrations';

export type NewPersonInput = {
  name: string;
  subtitle?: string;
  groups?: string[];
};

const now = () => new Date().toISOString();

export function useAppStore() {
  const [state, setState] = useState<AppState>(() => storageService.load());

  useEffect(() => {
    storageService.save(state);
  }, [state]);

  const patchPerson = useCallback((id: string, fn: (p: PersonCard) => PersonCard) => {
    setState((s) => ({
      ...s,
      people: s.people.map((p) => (p.id === id ? { ...fn(p), updatedAt: now() } : p)),
    }));
  }, []);

  const actions = useMemo(
    () => ({
      addPerson(input: NewPersonInput): string {
        const id = uid();
        const person: PersonCard = {
          id,
          name: input.name.trim(),
          subtitle: (input.subtitle ?? '').trim(),
          avatarColor: String(Math.floor(Math.random() * 6)),
          groups: input.groups ?? [],
          tags: [],
          relationNote: '',
          notes: [],
          createdAt: now(),
          updatedAt: now(),
        };
        setState((s) => ({ ...s, people: [person, ...s.people] }));
        return id;
      },
      updatePerson(id: string, patch: Partial<Pick<PersonCard, 'name' | 'subtitle' | 'groups' | 'relationNote'>>) {
        patchPerson(id, (p) => ({ ...p, ...patch }));
      },
      deletePerson(id: string) {
        setState((s) => ({ ...s, people: s.people.filter((p) => p.id !== id) }));
      },
      addNote(id: string, content: string) {
        const c = content.trim();
        if (!c) return;
        patchPerson(id, (p) => ({
          ...p,
          notes: [...p.notes, { id: uid(), content: c, createdAt: now() }],
        }));
      },
      editNote(id: string, noteId: string, content: string) {
        patchPerson(id, (p) => ({
          ...p,
          notes: p.notes.map((n) => (n.id === noteId ? { ...n, content: content.trim() || n.content } : n)),
        }));
      },
      toggleArchive(id: string, noteId: string) {
        patchPerson(id, (p) => ({
          ...p,
          notes: p.notes.map((n) => (n.id === noteId ? { ...n, archived: !n.archived } : n)),
        }));
      },
      deleteNote(id: string, noteId: string) {
        patchPerson(id, (p) => ({ ...p, notes: p.notes.filter((n) => n.id !== noteId) }));
      },
      addTag(id: string, label: string, category: TagCategory) {
        const l = label.trim();
        if (!l) return;
        patchPerson(id, (p) => {
          if (p.tags.some((t) => t.label === l)) return p;
          const tag: PermanentTag = { id: uid(), label: l, category };
          return { ...p, tags: [...p.tags, tag] };
        });
      },
      removeTag(id: string, tagId: string) {
        patchPerson(id, (p) => ({ ...p, tags: p.tags.filter((t) => t.id !== tagId) }));
      },
      updateSettings(patch: Partial<AppSettings>) {
        setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
      },
      loadSeed() {
        setState((s) => ({ ...s, people: [...s.people, ...buildSeedPeople()] }));
      },
      clearAll() {
        setState((s) => ({ ...defaultState(), settings: { ...s.settings, pinHash: s.settings.pinHash } }));
      },
      /** 匯入備份；回傳新增筆數 */
      importState(incoming: AppState, mode: 'merge' | 'replace'): number {
        let added = 0;
        setState((s) => {
          if (mode === 'replace') {
            added = incoming.people.length;
            return {
              ...s,
              people: incoming.people,
              settings: { ...s.settings, lastBackupAt: now() },
            };
          }
          const ids = new Set(s.people.map((p) => p.id));
          const fresh = incoming.people.filter((p) => !ids.has(p.id));
          added = fresh.length;
          return { ...s, people: [...s.people, ...fresh], settings: { ...s.settings, lastBackupAt: now() } };
        });
        return added;
      },
    }),
    [patchPerson],
  );

  return { state, actions };
}

export type Actions = ReturnType<typeof useAppStore>['actions'];
