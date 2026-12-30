import { Lock } from 'lucide-react';
import { useState } from 'react';
import { APP_NAME } from '../config/appConfig';
import { hashPin } from '../utils/filter';

export default function LockScreen({ pinHash, onUnlock }: { pinHash: string; onUnlock: () => void }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);

  const press = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setErr(false);
    if (next.length === 4) {
      if (hashPin(next) === pinHash) onUnlock();
      else {
        setErr(true);
        setTimeout(() => setPin(''), 350);
      }
    }
  };

  return (
    <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-paper px-8 pt-safe pb-safe">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-sub shadow-card">
        <Lock size={22} />
      </div>
      <div className="text-[18px] font-semibold">{APP_NAME}</div>
      <div className="mt-1 text-[14px] text-sub">{err ? '解鎖碼不對，再試一次' : '輸入 4 位數解鎖碼'}</div>
      <div className="my-6 flex gap-4">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-3.5 w-3.5 rounded-full ${i < pin.length ? (err ? 'bg-alert-fg' : 'bg-ink') : 'bg-[#D9D8D1]'}`} />
        ))}
      </div>
      <div className="grid w-64 grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, i) =>
          k === '' ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              onClick={() => (k === '⌫' ? setPin((p) => p.slice(0, -1)) : press(k))}
              className="h-16 rounded-2xl bg-white text-[22px] shadow-card active:bg-[#EEEDE8]"
            >
              {k}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
