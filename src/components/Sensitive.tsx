import { useEffect, useState, type ReactNode } from 'react';

/** 防偷瞄遮蔽：全域遮蔽開啟時模糊，點擊暫時顯露／再次點擊恢復 */
export default function Sensitive({ blur, children, className = '' }: { blur: boolean; children: ReactNode; className?: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!blur) setShown(false);
  }, [blur]);
  const hidden = blur && !shown;
  return (
    <div
      className={`${hidden ? 'privacy-blur' : ''} ${className}`}
      onClick={blur ? () => setShown((v) => !v) : undefined}
      aria-hidden={hidden}
    >
      {children}
    </div>
  );
}
