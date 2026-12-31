import { useEffect, useRef, useState, type CSSProperties } from 'react';

const KEYBOARD_THRESHOLD = 120;

interface Metrics {
  height: number;
  offsetTop: number;
  layoutHeight: number;
  width: number;
}

function read(): Metrics {
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  const layoutHeight = window.innerHeight;
  const width = window.innerWidth;
  return {
    height: vv ? vv.height : layoutHeight,
    offsetTop: vv ? vv.offsetTop : 0,
    layoutHeight,
    width,
  };
}

function isEditableFocused(): boolean {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/**
 * 追蹤 iOS 虛擬鍵盤：layout viewport 不會縮小，但 visualViewport 會。
 * 不支援 visualViewport 時降級為 window.innerHeight（永遠視為鍵盤未開啟）。
 */
export function useVisualViewport() {
  const [m, setM] = useState<Metrics>(read);
  const baseHeightRef = useRef<{ width: number; height: number }>({
    width: m.width,
    height: Math.max(m.layoutHeight, m.height),
  });

  useEffect(() => {
    const vv = window.visualViewport;
    const update = () => {
      const next = read();
      const base = baseHeightRef.current;
      if (Math.abs(next.width - base.width) > 40) {
        baseHeightRef.current = { width: next.width, height: Math.max(next.layoutHeight, next.height) };
      } else if (
        next.layoutHeight > base.height ||
        (!isEditableFocused() && Math.abs(next.layoutHeight - next.height) < 4)
      ) {
        baseHeightRef.current.height = next.layoutHeight;
      }
      setM(next);
    };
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

  const fullHeight = Math.max(baseHeightRef.current.height, m.layoutHeight);
  const keyboardHeight = Math.max(0, Math.round(fullHeight - m.height));
  const isKeyboardOpen = keyboardHeight > KEYBOARD_THRESHOLD;
  const isMobile = m.width < 768;

  // 鍵盤收起後，確保頁面沒有卡在偏移位置
  useEffect(() => {
    if (!isKeyboardOpen && (window.scrollY !== 0 || window.scrollX !== 0)) {
      window.scrollTo(0, 0);
    }
  }, [isKeyboardOpen, m.offsetTop]);

  /**
   * 行動端或鍵盤開啟／視窗偏移時，把容器釘在「實際可視區域」（貼齊鍵盤上緣），
   * 避免 iOS focus 期間從 absolute 切換成 fixed 導致游標與捲動位置跳動。
   */
  const frameStyle: CSSProperties | undefined =
    isMobile || isKeyboardOpen || m.offsetTop > 0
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
