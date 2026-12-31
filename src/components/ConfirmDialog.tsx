import type { ReactNode } from 'react';
import { useVisualViewport } from '../hooks/useVisualViewport';

export interface ConfirmAction {
  label: string;
  onClick: () => void;
  tone?: 'primary' | 'danger' | 'plain';
}

export default function ConfirmDialog({
  title,
  message,
  actions,
  onCancel,
}: {
  title: string;
  message: ReactNode;
  actions: ConfirmAction[];
  onCancel: () => void;
}) {
  const vv = useVisualViewport();
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-6 anim-fade" style={vv.frameStyle}>
      <div className="absolute inset-0 touch-none bg-black/35" onClick={onCancel} />
      <div className="relative w-full rounded-3xl bg-white p-5 shadow-2xl">
        <h3 className="text-[18px] font-semibold">{title}</h3>
        <div className="mt-2 text-[15px] leading-relaxed text-sub">{message}</div>
        <div className="mt-5 flex flex-col gap-2">
          {actions.map((a) => (
            <button
              key={a.label}
              onClick={a.onClick}
              className={`h-12 rounded-2xl text-[16px] font-medium ${
                a.tone === 'danger'
                  ? 'bg-alert-fg text-white'
                  : a.tone === 'plain'
                    ? 'bg-[#EEEDE8] text-ink'
                    : 'bg-ink text-white'
              }`}
            >
              {a.label}
            </button>
          ))}
          <button onClick={onCancel} className="h-11 rounded-2xl text-[15px] text-sub">
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
