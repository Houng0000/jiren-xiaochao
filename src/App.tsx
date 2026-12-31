import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Plus, Settings } from 'lucide-react';
import { APP_NAME, ENABLE_PAYWALL_MOCK, FREE_LIMIT } from './config/appConfig';
import { useAppStore } from './hooks/useAppStore';
import { useVisualViewport } from './hooks/useVisualViewport';
import { collectGroups, collectTags, matchPerson, type TagMode } from './utils/filter';
import ConfirmDialog from './components/ConfirmDialog';
import EditPersonSheet from './components/EditPersonSheet';
import EmptyState from './components/EmptyState';
import FilterBar from './components/FilterBar';
import InstallHint from './components/InstallHint';
import LockScreen from './components/LockScreen';
import PaywallModal from './components/PaywallModal';
import PersonCardItem from './components/PersonCardItem';
import PersonDetail from './components/PersonDetail';
import QuickAddSheet from './components/QuickAddSheet';
import SettingsSheet, { type AskConfig } from './components/SettingsSheet';

function shouldShowInstallHint(): boolean {
  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const standalone =
    (navigator as unknown as { standalone?: boolean }).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches;
  return isIOS && !standalone;
}

export default function App() {
  const { state, actions } = useAppStore();
  const { people, settings } = state;
  const vv = useVisualViewport();

  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string | null>(null);
  const [tagSel, setTagSel] = useState<string[]>([]);
  const [mode, setMode] = useState<TagMode>('and');

  const [detailId, setDetailId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editing, setEditing] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const [mockUnlocked, setMockUnlocked] = useState(false);
  const [ask, setAsk] = useState<AskConfig | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [locked, setLocked] = useState(() => !!state.settings.pinHash);
  const toastTimer = useRef<number>(0);

  const notify = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  };

  // 背景自動遮蔽／鎖定
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'hidden') return;
      const s = settingsRef.current;
      if (s.autoBlurOnHide && !s.privacyBlur) actions.updateSettings({ privacyBlur: true });
      if (s.pinHash) setLocked(true);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [actions]);

  const groups = useMemo(() => collectGroups(people), [people]);
  const tags = useMemo(() => collectTags(people), [people]);
  const filtered = useMemo(
    () => people.filter((p) => matchPerson(p, { query, group, tags: tagSel, mode })),
    [people, query, group, tagSel, mode],
  );

  // 若選取的標籤／群組已不存在則自動移除
  useEffect(() => {
    setTagSel((sel) => sel.filter((l) => tags.some((t) => t.label === l)));
    setGroup((g) => (g && !groups.includes(g) ? null : g));
  }, [tags, groups]);

  // 名單清空時重置搜尋（篩選列此時被隱藏，避免残留看不見的搜尋条件）
  useEffect(() => {
    if (people.length === 0) {
      setQuery('');
      setGroup(null);
      setTagSel([]);
    }
  }, [people.length]);

  const detail = people.find((p) => p.id === detailId) ?? null;
  const overlayOpen = showAdd || showSettings || editing || paywall || !!ask;
  useEffect(() => {
    if (detailId && !detail) {
      setDetailId(null);
      setEditing(false);
    }
  }, [detailId, detail]);
  const blur = settings.privacyBlur;

  const canAddPerson = () => {
    if (ENABLE_PAYWALL_MOCK && !mockUnlocked && people.length >= FREE_LIMIT) {
      setPaywall(true);
      return false;
    }
    return true;
  };

  const openAdd = () => setShowAdd(true);

  const askWrapped: AskConfig | null = ask && {
    ...ask,
    actions: ask.actions.map((a) => ({
      ...a,
      onClick: () => {
        setAsk(null);
        a.onClick();
      },
    })),
  };

  return (
    <div className="flex min-h-full items-center justify-center md:py-6">
      <div
        className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-paper md:h-[min(880px,calc(100dvh-48px))] md:rounded-[36px] md:shadow-[0_20px_60px_rgba(40,40,30,0.18)] md:ring-1 md:ring-black/5"
        style={vv.isKeyboardOpen ? vv.frameStyle : undefined}
      >
        {/* Home */}
        <header className="pt-safe">
          <div className="flex h-16 items-center justify-between px-5">
            <h1 className="text-[24px] font-bold tracking-tight">{APP_NAME}</h1>
            <div className="flex gap-1">
              <button
                onClick={() => actions.updateSettings({ privacyBlur: !blur })}
                aria-label={blur ? '關閉防偷瞄' : '開啟防偷瞄'}
                aria-pressed={blur}
                className={`flex h-11 w-11 items-center justify-center rounded-full ${blur ? 'bg-ink text-white' : 'bg-white text-ink shadow-card'}`}
              >
                {blur ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              <button onClick={() => setShowSettings(true)} aria-label="設定" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-card">
                <Settings size={20} />
              </button>
            </div>
          </div>
        </header>

        {people.length > 0 && (
          <FilterBar
            query={query}
            onQuery={setQuery}
            groups={groups}
            group={group}
            onGroup={setGroup}
            tags={tags}
            selectedTags={tagSel}
            onToggleTag={(l) => setTagSel((s) => (s.includes(l) ? s.filter((x) => x !== l) : [...s, l]))}
            mode={mode}
            onMode={setMode}
            resultCount={filtered.length}
            onClearTags={() => setTagSel([])}
            blur={blur}
          />
        )}

        <main className={`flex-1 ${overlayOpen || detail ? 'overflow-hidden' : 'overflow-y-auto'} ${vv.isKeyboardOpen ? 'pb-4' : 'pb-28'}`}>
          {shouldShowInstallHint() && !settings.hasSeenInstallHint && (
            <InstallHint onClose={() => actions.updateSettings({ hasSeenInstallHint: true })} />
          )}
          {people.length === 0 ? (
            <EmptyState
              onSeed={() => {
                actions.loadSeed();
                notify('已載入範例名單');
              }}
              onAdd={openAdd}
            />
          ) : filtered.length === 0 ? (
            <div className="px-8 py-16 text-center text-[15px] text-sub">找不到符合的人，換個關鍵字或標籤試試。</div>
          ) : (
            <div className="space-y-2.5 px-4 pt-1">
              {filtered.map((p) => (
                <PersonCardItem key={p.id} person={p} blur={blur} onOpen={() => setDetailId(p.id)} />
              ))}
            </div>
          )}
        </main>

        {!vv.isKeyboardOpen && (
          <button
            onClick={openAdd}
            aria-label="快速新增"
            className="absolute right-5 z-10 flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white shadow-[0_8px_24px_rgba(40,40,30,0.3)] active:scale-95"
            style={{ bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}
          >
            <Plus size={26} />
          </button>
        )}

        {/* Detail */}
        {detail && (
          <PersonDetail
            key={detail.id}
            person={detail}
            blur={blur}
            actions={actions}
            onBack={() => setDetailId(null)}
            onEdit={() => setEditing(true)}
            onToggleBlur={() => actions.updateSettings({ privacyBlur: !blur })}
            notify={notify}
            overlayOpen={editing || !!ask}
            confirmDeleteNote={(noteId) =>
              setAsk({
                title: '刪除這則備註？',
                message: '刪除後無法復原。若只是過期了，可以改用「標記過期」。',
                actions: [{ label: '刪除', tone: 'danger', onClick: () => actions.deleteNote(detail.id, noteId) }],
              })
            }
          />
        )}

        {/* Overlays */}
        {editing && detail && (
          <EditPersonSheet
            person={detail}
            allGroups={groups}
            onClose={() => setEditing(false)}
            onSave={(patch) => {
              actions.updatePerson(detail.id, patch);
              setEditing(false);
              notify('已儲存');
            }}
            onDelete={() =>
              setAsk({
                title: `刪除「${detail.name}」？`,
                message: '這個人的標籤與所有備註都會一起刪除，無法復原。',
                actions: [
                  {
                    label: '刪除',
                    tone: 'danger',
                    onClick: () => {
                      actions.deletePerson(detail.id);
                      setEditing(false);
                      setDetailId(null);
                      notify('已刪除');
                    },
                  },
                ],
              })
            }
          />
        )}

        {showAdd && (
          <QuickAddSheet
            people={people}
            groups={groups}
            onClose={() => setShowAdd(false)}
            onAddNote={(id, content) => {
              actions.addNote(id, content);
              setShowAdd(false);
              notify('已記下');
            }}
            onAddPerson={(input) => {
              if (!canAddPerson()) {
                setShowAdd(false);
                return;
              }
              const id = actions.addPerson(input);
              setShowAdd(false);
              setDetailId(id);
              notify('已新增');
            }}
          />
        )}

        {showSettings && (
          <SettingsSheet state={state} actions={actions} onClose={() => setShowSettings(false)} notify={notify} ask={setAsk} />
        )}

        {paywall && (
          <PaywallModal
            onClose={() => setPaywall(false)}
            onMockUnlock={() => {
              setMockUnlocked(true);
              setPaywall(false);
              notify('已模擬解鎖，請再新增一次');
            }}
          />
        )}

        {askWrapped && (
          <ConfirmDialog title={askWrapped.title} message={askWrapped.message} actions={askWrapped.actions} onCancel={() => setAsk(null)} />
        )}

        {toast && (
          <div className="pointer-events-none absolute inset-x-0 z-[70] flex justify-center anim-fade" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 72px)' }}>
            <div className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-white shadow-lg">{toast}</div>
          </div>
        )}

        {locked && settings.pinHash && <LockScreen pinHash={settings.pinHash} onUnlock={() => setLocked(false)} />}
      </div>
    </div>
  );
}
