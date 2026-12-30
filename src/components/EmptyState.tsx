import { Users } from 'lucide-react';
import { APP_TAGLINE } from '../config/appConfig';

export default function EmptyState({ onSeed, onAdd }: { onSeed: () => void; onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center px-8 pb-10 pt-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-sub shadow-card">
        <Users size={26} />
      </div>
      <h2 className="text-[20px] font-semibold">還沒有任何人</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-sub">{APP_TAGLINE}。先記一個人，或載入範例看看長什麼樣子。</p>
      <div className="mt-6 flex w-full flex-col gap-2.5">
        <button onClick={onAdd} className="h-12 rounded-2xl bg-ink text-[16px] font-medium text-white">
          新增第一個人
        </button>
        <button onClick={onSeed} className="h-12 rounded-2xl bg-white text-[16px] font-medium text-ink shadow-card">
          一鍵載入範例名單
        </button>
      </div>
    </div>
  );
}
