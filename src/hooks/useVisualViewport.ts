import { useEffect, useState, type CSSProperties } from 'react';

const KEYBOARD_THRESHOLD = 120;

interface Metrics {
  height: number;
  offsetTop: number;
  layoutHeight: number;
}

function read(): Metrics {
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  const layoutHeight = window.innerHeight;
  return {
    height: vv ? vv.height : layoutHeight,
    offsetTop: vv ? vv.offsetTop : 0,
    layoutHeight,
  };
}

/**
 * 追蹤 iOS 虛擬鍵盤：layout viewport 不會縮小，但 visualViewport 會。
 * 不支援 visualViewport 時降級為 window.innerHeight（永遠視為鍵盤未開啟）。
 */
export function useVisualViewport() {
  const [m, setM] = useState<Metrics>(read);

  useEffect(() => {
    const vv = window.visualViewport;
    const update = () => setM(read());
    update();
    window.addEventListener('resize', update);
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    return () => {
      window.removeEventListener('resize', update);
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
    };
  }, []);

  const keyboardHeight = Math.max(0, Math.round(m.layoutHeight - m.height - m.offsetTop));
  const isKeyboardOpen = m.layoutHeight - m.height > KEYBOARD_THRESHOLD;

  // 鍵盤收起後，確保頁面沒有卡在偏移位置
  useEffect(() => {
    if (!isKeyboardOpen && (window.scrollY !== 0 || m.offsetTop !== 0)) {
      window.scrollTo(0, 0);
    }
  }, [isKeyboardOpen, m.offsetTop]);

  /** 鍵盤開啟時，把容器釘在「實際可視區域」（貼齊鍵盤上緣）；關閉時回傳 undefined 沿用原版面 */
  const frameStyle: CSSProperties | undefined = isKeyboardOpen
    ? {
        position: 'fixed',
        top: m.offsetTop,
        height: m.height,
        left: 0,
        right: 0,
        bottom: 'auto',
        marginInline: 'auto',
        maxWidth: 430,
      }
    : undefined;

  return { height: m.height, offsetTop: m.offsetTop, keyboardHeight, isKeyboardOpen, frameStyle };
}

/** 底部留白：鍵盤開啟時不需要 home indicator 安全區 */
export function bottomInset(isKeyboardOpen: boolean, extra = 12): string {
  return isKeyboardOpen ? `${extra}px` : `calc(env(safe-area-inset-bottom, 0px) + ${extra}px)`;
}
