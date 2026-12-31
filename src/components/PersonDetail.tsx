import { useState } from 'react';
import { ArrowLeft, Copy, Eye, EyeOff, Link2, Pencil, Plus, Send } from 'lucide-react';
import type { PersonCard, TagCategory } from '../types/models';
import { TEMPLATE_TAGS } from '../config/appConfig';
import type { Actions } from '../hooks/useAppStore';
import { copyText, formatCheatSheet } from '../utils/exportImport';
import Avatar from './Avatar';
import Sheet from './Sheet';
import TagPill from './TagPill';
import Sensitive from './Sensitive';
import Timeline from './Timeline';
import { bottomInset, useVisualViewport } from '../hooks/useVisualViewport';

interface Props {
  person: PersonCard;
  blur: boolean;
  actions: Actions;
  onBack: () => void;
  onEdit: () => void;
  onToggleBlur: () => void;
  notify: (msg: string) => void;
  overlayOpen?: boolean;
  confirmDeleteNote: (noteId: string) => void;
}

const iconBtn = 'flex h-11 w-11 items-center justify-center rounded-full active:bg-black/5';

export default function PersonDetail({ person, blur, actions, onBack, onEdit, onToggleBlur, notify, overlayOpen, confirmDeleteNote }: Props) {
  const [noteText, setNoteText] = useState('');
  const [tagText, setTagText] = useState('');
  const [tagCat, setTagCat] = useState<TagCategory>('alert');
  const [showArchived, setShowArchived] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [tagSheet, setTagSheet] = useState(false);
  const [relation, setRelation] = useState(person.relationNote);
  const vv = useVisualViewport();

  // alert 永遠排最前面
  const orderedTags = [...person.tags.filter((t) => t.category === 'alert'), ...person.tags.filter((t) => t.category === 'prefer')];
  const archivedCount = person.notes.filter((n) => n.archived).length;
  const visibleNotes = person.notes.filter((n) => showArchived || !n.archived);
  const missing = TEMPLATE_TAGS.filter((t) => !person.tags.some((x) => x.label === t.label));

  const submitNote = () => {
    if (!noteText.trim()) return;
    actions.addNote(person.id, noteText);
    setNoteText('');
  };
  const submitTag = () => {
    if (!tagText.trim()) return;
    actions.addTag(person.id, tagText, tagCat);
    setTagText('');
  };
  const copy = async () => {
    const ok = await copyText(formatCheatSheet(person));
    notify(ok ? '已複製' : '複製失敗，請手動選取');
  };
  const finishEdit = () => {
    if (relation.trim() !== person.relationNote) actions.updatePerson(person.id, { relationNote: relation.trim() });
    setEditMode(false);
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-paper anim-fade" style={vv.frameStyle}>
      <div className="pt-safe">
        <div className="flex h-14 items-center justify-between px-3">
          <button
            onClick={() => {
              if (editMode) finishEdit();
              onBack();
            }}
            aria-label="返回"
            className={iconBtn}
          >
            <ArrowLeft size={22} />
          </button>
          <div className="flex">
            <button onClick={copy} aria-label="複製純文字小抄" className={iconBtn}>
              <Copy size={20} />
            </button>
            <button onClick={onToggleBlur} aria-label="切換防偷瞄" className={iconBtn}>
              {blur ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
            <button onClick={onEdit} aria-label="編輯基本資料" className={iconBtn}>
              <Pencil size={19} />
            </button>
          </div>
        </div>
      </div>

      <div className={`flex-1 ${tagSheet || overlayOpen ? 'overflow-hidden' : 'overflow-y-auto'} overscroll-contain px-4 pb-6`}>
        <div className="flex items-center gap-3.5 px-1">
          <Avatar name={person.name} color={person.avatarColor} size={56} />
          <div className="min-w-0">
            <h1 className="truncate text-[26px] font-semibold leading-tight">{person.name}</h1>
            {person.subtitle && <div className="text-[15px] text-sub">{person.subtitle}</div>}
          </div>
        </div>
        {person.groups.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 px-1">
            {person.groups.map((g) => (
              <span key={g} className="rounded-md bg-[#ECEBE5] px-2 py-0.5 text-[12px] text-sub">
                {g}
              </span>
            ))}
          </div>
        )}

        {/* 永久區 */}
        <section className="mt-5 rounded-3xl border border-line bg-white p-4 shadow-card">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[13px] font-medium text-sub">永久資訊</h2>
            <button
              onClick={() => (editMode ? finishEdit() : setEditMode(true))}
              className="-mr-2 -mt-2 h-10 px-2 text-[14px] font-medium text-sub active:text-ink"
            >
              {editMode ? '完成' : '編輯'}
            </button>
          </div>

          <Sensitive blur={blur}>
            <div className="flex flex-wrap items-center gap-2">
              {orderedTags.map((t) => (
                <TagPill
                  key={t.id}
                  label={t.label}
                  category={t.category}
                  onRemove={editMode ? () => actions.removeTag(person.id, t.id) : undefined}
                />
              ))}
              <button
                onClick={() => setTagSheet(true)}
                className="flex h-8 items-center gap-1 rounded-full border border-dashed border-[#CFCEC6] px-3 text-[13px] text-[#9A9990] active:bg-[#F1F0EB]"
              >
                <Plus size={13} />
                新增標籤
              </button>
            </div>

            {editMode ? (
              <input
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                onFocus={(e) => {
                  const el = e.currentTarget;
                  setTimeout(() => el.scrollIntoView({ block: 'nearest' }), 120);
                }}
                placeholder="關聯註記，例：陳小姐介紹"
                className="mt-3 h-11 w-full rounded-xl bg-[#F6F6F3] px-3 outline-none placeholder:text-[#A9A8A0]"
              />
            ) : (
              person.relationNote && (
                <div className="mt-3 flex items-start gap-1.5 text-[14px] leading-relaxed text-sub">
                  <Link2 size={14} className="mt-[5px] shrink-0 opacity-70" />
                  <span>{person.relationNote}</span>
                </div>
              )
            )}
          </Sensitive>
        </section>

        {/* 時間軸 */}
        <section className="mt-4 rounded-3xl border border-line bg-white p-4 shadow-card">
          <h2 className="mb-3 text-[13px] font-medium text-sub">近期備註</h2>
          <Sensitive blur={blur}>
            {visibleNotes.length === 0 ? (
              <div className="py-3 text-center text-[14px] text-sub">還沒有備註，在下方補一句吧</div>
            ) : (
              <Timeline
                notes={visibleNotes}
                onEdit={(id, c) => actions.editNote(person.id, id, c)}
                onArchive={(id) => actions.toggleArchive(person.id, id)}
                onDelete={confirmDeleteNote}
              />
            )}
          </Sensitive>
          {archivedCount > 0 && (
            <button onClick={() => setShowArchived((v) => !v)} className="mt-4 h-10 text-[13px] text-sub underline underline-offset-2">
              {showArchived ? '隱藏已過期紀錄' : `顯示已過期紀錄（${archivedCount}）`}
            </button>
          )}
        </section>
      </div>

      {/* 底部常駐輸入列 */}
      <div className="shrink-0 border-t border-line bg-paper px-4 pt-2.5" style={{ paddingBottom: bottomInset(vv.isKeyboardOpen, 10) }}>
        <div className="flex gap-2">
          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitNote()}
            placeholder="補一句話…"
            enterKeyHint="send"
            className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 outline-none placeholder:text-[#A9A8A0]"
          />
          <button
            onClick={submitNote}
            disabled={!noteText.trim()}
            aria-label="送出備註"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-white disabled:opacity-30"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {tagSheet && (
        <Sheet
          title="新增標籤"
          onClose={() => setTagSheet(false)}
          footer={
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTagCat((c) => (c === 'alert' ? 'prefer' : 'alert'))}
                className={`h-11 shrink-0 rounded-2xl px-3 text-[14px] font-medium ${tagCat === 'alert' ? 'bg-alert-bg text-alert-fg' : 'bg-[#EEEDE8] text-sub'}`}
              >
                {tagCat === 'alert' ? '禁忌' : '偏好'}
              </button>
              <input
                value={tagText}
                onChange={(e) => setTagText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitTag()}
                placeholder="自訂標籤，例：無糖去冰"
                className="h-11 min-w-0 flex-1 rounded-2xl border border-line bg-white px-3 outline-none"
              />
              <button
                onClick={submitTag}
                disabled={!tagText.trim()}
                aria-label="加入標籤"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-white disabled:opacity-30"
              >
                <Plus size={18} />
              </button>
            </div>
          }
        >
          {missing.length === 0 && <div className="py-2 text-[14px] text-sub">範本都加過了，可以在下方輸入自訂標籤。</div>}
          {missing.length > 0 && (
            <div className="pb-2">
              <div className="mb-2 text-[13px] text-sub">常用範本，點一下加入</div>
              <div className="flex flex-wrap gap-2">
                {missing.map((t) => (
                  <button
                    key={t.label}
                    onClick={() => actions.addTag(person.id, t.label, t.category)}
                    className={`flex h-10 items-center gap-1 rounded-full px-3.5 text-[14px] ${
                      t.category === 'alert' ? 'bg-alert-bg text-alert-fg' : 'bg-[#EEEDE8] text-sub'
                    }`}
                  >
                    <Plus size={13} />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Sheet>
      )}
    </div>
  );
}
