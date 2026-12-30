import { Search, X } from 'lucide-react';
import type { TagMode } from '../utils/filter';
import Sensitive from './Sensitive';

interface Props {
  query: string;
  onQuery: (q: string) => void;
  groups: string[];
  group: string | null;
  onGroup: (g: string | null) => void;
  tags: { label: string; category: 'alert' | 'prefer'; count: number }[];
  selectedTags: string[];
  onToggleTag: (label: string) => void;
  mode: TagMode;
  onMode: (m: TagMode) => void;
  resultCount: number;
  onClearTags: () => void;
  blur: boolean;
}

const chip = (on: boolean) =>
  `h-10 shrink-0 rounded-full px-4 text-[14px] font-medium transition-colors ${
    on ? 'bg-ink text-white' : 'bg-white text-sub shadow-card'
  }`;

export default function FilterBar(p: Props) {
  return (
    <div className="space-y-2.5 px-4 pb-2">
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sub" />
        <input
          value={p.query}
          onChange={(e) => p.onQuery(e.target.value)}
          placeholder="搜尋暱稱、標籤、備註…"
          className="h-12 w-full rounded-2xl border border-line bg-white pl-10 pr-10 outline-none placeholder:text-[#A9A8A0] focus:border-[#BDBCB3]"
        />
        {p.query && (
          <button onClick={() => p.onQuery('')} aria-label="清除搜尋" className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-sub">
            <X size={16} />
          </button>
        )}
      </div>

      {p.groups.length > 0 && (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <button className={chip(p.group === null)} onClick={() => p.onGroup(null)}>
            全部
          </button>
          {p.groups.map((g) => (
            <button key={g} className={chip(p.group === g)} onClick={() => p.onGroup(p.group === g ? null : g)}>
              {g}
            </button>
          ))}
        </div>
      )}

      {p.tags.length > 0 && (
        <div>
          <div className="mb-1.5 flex items-center justify-between px-0.5 text-[12px] text-sub">
            <span>反查標籤・點一下看有誰</span>
            {p.selectedTags.length > 0 && (
              <button onClick={p.onClearTags} className="h-8 px-1 text-sub underline underline-offset-2">
                清除
              </button>
            )}
          </div>
          <Sensitive blur={p.blur} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {p.tags.map((t) => {
              const on = p.selectedTags.includes(t.label);
              const alert = t.category === 'alert';
              return (
                <button
                  key={t.label}
                  onClick={() => p.onToggleTag(t.label)}
                  className={`h-10 shrink-0 rounded-full px-3.5 text-[14px] font-medium ${
                    on
                      ? alert
                        ? 'bg-alert-fg text-white'
                        : 'bg-ink text-white'
                      : alert
                        ? 'bg-alert-bg text-alert-fg'
                        : 'bg-[#EAE9E3] text-sub'
                  }`}
                >
                  {t.label}
                  <span className="ml-1 text-[12px] opacity-70">{t.count}</span>
                </button>
              );
            })}
          </Sensitive>
        </div>
      )}

      {p.selectedTags.length > 0 && (
        <div className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-2 shadow-card">
          <span className="text-[15px] font-semibold">共 {p.resultCount} 人</span>
          {p.selectedTags.length > 1 ? (
            <div className="flex rounded-full bg-[#EEEDE8] p-0.5 text-[13px]">
              {(['and', 'or'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => p.onMode(m)}
                  className={`h-8 rounded-full px-3 ${p.mode === m ? 'bg-white font-medium text-ink shadow-card' : 'text-sub'}`}
                >
                  {m === 'and' ? '全部符合' : '符合任一'}
                </button>
              ))}
            </div>
          ) : (
            <Sensitive blur={p.blur}><span className="text-[13px] text-sub">{p.selectedTags[0]}</span></Sensitive>
          )}
        </div>
      )}
    </div>
  );
}
