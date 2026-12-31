import { useState } from 'react';
import type { PersonCard } from '../types/models';
import Sheet from './Sheet';

const field = 'w-full rounded-2xl border border-line bg-white px-4 outline-none focus:border-[#BDBCB3]';

export default function EditPersonSheet({
  person,
  allGroups,
  onSave,
  onDelete,
  onClose,
}: {
  person: PersonCard;
  allGroups: string[];
  onSave: (patch: { name: string; subtitle: string; groups: string[] }) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(person.name);
  const [subtitle, setSubtitle] = useState(person.subtitle);
  const [groups, setGroups] = useState(person.groups);
  const [custom, setCustom] = useState('');

  const options = Array.from(new Set([...allGroups, ...groups]));
  const toggle = (g: string) => setGroups((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]));

  return (
    <Sheet
      title="編輯基本資料"
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <button onClick={onDelete} className="h-12 shrink-0 rounded-2xl bg-alert-bg px-5 text-[15px] font-medium text-alert-fg">
            刪除
          </button>
          <button
            disabled={!name.trim()}
            onClick={() => onSave({ name: name.trim(), subtitle: subtitle.trim(), groups })}
            className="h-12 flex-1 rounded-2xl bg-ink text-[16px] font-medium text-white disabled:opacity-30"
          >
            儲存
          </button>
        </div>
      }
    >
      <div className="space-y-2.5">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="暱稱／稱呼" className={`${field} h-12`} />
        <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="副標（防撞名）" className={`${field} h-12`} />
        <div>
          <div className="mb-1.5 text-[13px] text-sub">群組</div>
          <div className="flex flex-wrap gap-2">
            {options.map((g) => (
              <button
                key={g}
                onClick={() => toggle(g)}
                className={`h-10 rounded-full px-4 text-[14px] ${groups.includes(g) ? 'bg-ink text-white' : 'bg-white text-sub shadow-card'}`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="新增群組" className={`${field} h-11`} />
            <button
              onClick={() => {
                const g = custom.trim();
                if (g && !groups.includes(g)) setGroups([...groups, g]);
                setCustom('');
              }}
              className="h-11 shrink-0 rounded-2xl bg-white px-4 text-[15px] shadow-card"
            >
              加入
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
