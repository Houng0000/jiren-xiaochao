import { useRef, useState } from 'react';
import type { PersonCard } from '../types/models';
import Sheet from './Sheet';

interface Props {
  people: PersonCard[];
  groups: string[];
  onClose: () => void;
  onAddNote: (personId: string, content: string) => void;
  onAddPerson: (input: { name: string; subtitle: string; groups: string[] }) => void;
}

const field =
  'w-full rounded-2xl border border-line bg-white px-4 outline-none placeholder:text-[#A9A8A0] focus:border-[#BDBCB3]';

export default function QuickAddSheet({ people, groups, onClose, onAddNote, onAddPerson }: Props) {
  const [tab, setTab] = useState<'note' | 'person'>(people.length ? 'note' : 'person');
  const [personId, setPersonId] = useState(people[0]?.id ?? '');
  const [content, setContent] = useState('');
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [custom, setCustom] = useState('');

  const busy = useRef(false); // 防止快速連點重複送出
  const toggle = (g: string) => setPicked((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]));

  const submitNote = () => {
    if (busy.current || !personId || !content.trim()) return;
    busy.current = true;
    onAddNote(personId, content);
  };
  const submitPerson = () => {
    if (busy.current || !name.trim()) return;
    busy.current = true;
    const extra = custom.trim() ? [custom.trim()] : [];
    onAddPerson({ name, subtitle, groups: Array.from(new Set([...picked, ...extra])) });
  };

  return (
    <Sheet title="快速記一下" onClose={onClose}>
      <div className="mb-4 flex rounded-2xl bg-[#EAE9E3] p-1 text-[15px]">
        {(
          [
            ['note', '幫現有的人補一句'],
            ['person', '新增人物'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`h-10 flex-1 rounded-xl font-medium ${tab === k ? 'bg-white text-ink shadow-card' : 'text-sub'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'note' ? (
        people.length === 0 ? (
          <p className="py-6 text-center text-[15px] text-sub">還沒有人可以補，先到「新增人物」記一個吧。</p>
        ) : (
          <div className="space-y-3">
            <select value={personId} onChange={(e) => setPersonId(e.target.value)} className={`${field} h-12`}>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.subtitle || p.groups.length ? `（${p.subtitle || p.groups.join('、')}）` : ''}
                </option>
              ))}
            </select>
            <textarea
              autoFocus
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="今天發生了什麼？一句話就好"
              rows={3}
              className={`${field} resize-none py-3`}
            />
            <button
              onClick={submitNote}
              disabled={!content.trim()}
              className="h-12 w-full rounded-2xl bg-ink text-[16px] font-medium text-white disabled:opacity-30"
            >
              記下來（自動帶入現在時間）
            </button>
          </div>
        )
      ) : (
        <div className="space-y-3">
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="暱稱／稱呼（必填）" className={`${field} h-12`} />
          <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="副標，例：週三晚上班、朋友介紹（選填）" className={`${field} h-12`} />
          <div>
            <div className="mb-1.5 text-[13px] text-sub">群組（選填）</div>
            <div className="flex flex-wrap gap-2">
              {groups.map((g) => (
                <button
                  key={g}
                  onClick={() => toggle(g)}
                  className={`h-10 rounded-full px-4 text-[14px] ${picked.includes(g) ? 'bg-ink text-white' : 'bg-white text-sub shadow-card'}`}
                >
                  {g}
                </button>
              ))}
            </div>
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="或輸入新的群組名稱" className={`${field} mt-2 h-11`} />
          </div>
          <button
            onClick={submitPerson}
            disabled={!name.trim()}
            className="h-12 w-full rounded-2xl bg-ink text-[16px] font-medium text-white disabled:opacity-30"
          >
            新增
          </button>
        </div>
      )}
    </Sheet>
  );
}
