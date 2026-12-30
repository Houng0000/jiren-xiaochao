import { X } from 'lucide-react';
import type { ReactNode } from 'react';

/** 底部彈出面板（限制在手機畫布內） */
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end anim-fade">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="anim-sheet relative flex max-h-[88%] flex-col rounded-t-[28px] bg-paper shadow-2xl">
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <h2 className="text-[18px] font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="關閉" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sub shadow-card">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-safe">
          <div className="pb-6 pt-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
