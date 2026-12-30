import { Share, X } from 'lucide-react';

export default function InstallHint({ onClose }: { onClose: () => void }) {
  return (
    <div className="mx-4 mb-2 flex items-start gap-3 rounded-2xl bg-white p-3 text-[14px] shadow-card anim-fade">
      <div className="mt-0.5 text-sub">
        <Share size={18} />
      </div>
      <div className="flex-1 leading-relaxed text-sub">
        想像 App 一樣使用？點 Safari 下方的「分享」，再選<b className="text-ink">「加入主畫面」</b>，離線也能開。
      </div>
      <button onClick={onClose} aria-label="關閉提示" className="flex h-8 w-8 items-center justify-center rounded-full text-sub">
        <X size={16} />
      </button>
    </div>
  );
}
