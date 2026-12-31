import { useEffect, useRef, useState } from 'react';
import { Archive, ArchiveRestore, Check, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import type { TimelineNote } from '../types/models';
import { formatDateTW } from '../utils/dateUtils';

interface Props {
  notes: TimelineNote[];
  onEdit: (id: string, content: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function Timeline({ notes, onEdit, onArchive, onDelete }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [menu, setMenu] = useState<string | null>(null);
  const editRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editing) return;
    editRef.current?.focus({ preventScroll: true });
    const t = window.setTimeout(() => editRef.current?.scrollIntoView({ block: 'nearest' }), 120);
    return () => window.clearTimeout(t);
  }, [editing]);

  const sorted = [...notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <ol className="relative ml-1">
      {sorted.map((n, i) => (
        <li key={n.id} className="relative pb-6 pl-5 last:pb-0">
          {i < sorted.length - 1 && <span className="absolute left-[3px] top-3 h-full w-px bg-line" />}
          <span className={`absolute left-0 top-[9px] h-[7px] w-[7px] rounded-full ${n.archived ? 'bg-[#D3D2CA]' : 'bg-ink'}`} />
          <div className={`relative ${n.archived ? 'opacity-50' : ''}`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#A3A29A]">
                {formatDateTW(n.createdAt)}
                {n.archived && '・已過期'}
              </span>
              {editing !== n.id && (
                <button
                  onClick={() => setMenu(menu === n.id ? null : n.id)}
                  aria-label="更多操作"
                  className="-mr-2 -mt-2 flex h-9 w-9 items-center justify-center rounded-full text-[#A3A29A] active:bg-[#EEEDE8]"
                >
                  <MoreHorizontal size={18} />
                </button>
              )}
            </div>
            {editing === n.id ? (
              <div className="mt-1 flex gap-2">
                <textarea
                  ref={editRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={2}
                  className="w-full resize-none rounded-xl border border-line bg-white px-3 py-2 outline-none"
                />
                <button
                  onClick={() => {
                    onEdit(n.id, draft);
                    setEditing(null);
                  }}
                  aria-label="完成編輯"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white"
                >
                  <Check size={18} />
                </button>
              </div>
            ) : (
              <div className="-mt-1 whitespace-pre-wrap text-[17px] leading-relaxed">{n.content}</div>
            )}

            {menu === n.id && (
              <>
                <button aria-label="關閉選單" className="fixed inset-0 z-30 cursor-default" onClick={() => setMenu(null)} />
                <div className="absolute right-0 top-7 z-40 w-36 overflow-hidden rounded-2xl border border-line bg-white py-1 shadow-[0_8px_24px_rgba(40,40,30,0.15)]">
                  <MenuItem
                    icon={<Pencil size={15} />}
                    label="編輯"
                    onClick={() => {
                      setEditing(n.id);
                      setDraft(n.content);
                      setMenu(null);
                    }}
                  />
                  <MenuItem
                    icon={n.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                    label={n.archived ? '恢復' : '標記過期'}
                    onClick={() => {
                      onArchive(n.id);
                      setMenu(null);
                    }}
                  />
                  <MenuItem
                    icon={<Trash2 size={15} />}
                    label="刪除"
                    danger
                    onClick={() => {
                      setMenu(null);
                      onDelete(n.id);
                    }}
                  />
                </div>
              </>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function MenuItem({ icon, label, onClick, danger }: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={`flex h-11 w-full items-center gap-2.5 px-4 text-[14px] active:bg-[#F6F6F3] ${danger ? 'text-alert-fg' : 'text-ink'}`}>
      {icon}
      {label}
    </button>
  );
}
