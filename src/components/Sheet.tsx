import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { bottomInset, useVisualViewport } from '../hooks/useVisualViewport';

/**
 * 底部彈出面板。鍵盤開啟時外層改綁 visualViewport（top / height），
 * 面板永遠貼在鍵盤正上方；footer 固定不捲動，確保送出按鈕一直看得到。
 */
export default function Sheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const vv = useVisualViewport();
  const pad = bottomInset(vv.isKeyboardOpen);

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end anim-fade" style={vv.frameStyle}>
      <div className="absolute inset-0 touch-none bg-black/30" onClick={onClose} />
      <div className="anim-sheet relative flex max-h-[calc(100%-16px)] flex-col rounded-t-[28px] bg-paper shadow-2xl">
        <div className="flex shrink-0 touch-none items-center justify-between px-5 pb-1 pt-3">
          <h2 className="text-[18px] font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="關閉" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sub shadow-card">
            <X size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1" style={footer ? { paddingBottom: 8 } : { paddingBottom: pad }}>
          {children}
        </div>
        {footer && (
          <div className="shrink-0 px-5 pt-2" style={{ paddingBottom: pad }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
