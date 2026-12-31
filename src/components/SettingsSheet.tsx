import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, ShieldCheck, Upload } from 'lucide-react';
import { APP_NAME, BACKUP_REMIND_DAYS } from '../config/appConfig';
import type { Actions } from '../hooks/useAppStore';
import type { AppState } from '../types/models';
import { daysSince, formatDateTW } from '../utils/dateUtils';
import { exportCsv, exportJson, parseBackup } from '../utils/exportImport';
import { hashPin } from '../utils/filter';
import type { ConfirmAction } from './ConfirmDialog';
import Sheet from './Sheet';

export interface AskConfig {
  title: string;
  message: React.ReactNode;
  actions: ConfirmAction[];
}

interface Props {
  state: AppState;
  actions: Actions;
  onClose: () => void;
  notify: (msg: string) => void;
  ask: (c: AskConfig) => void;
}

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} role="switch" aria-checked={on} aria-label={label} className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${on ? 'bg-ink' : 'bg-[#D3D2CA]'}`}>
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-7' : 'left-1'}`} />
    </button>
  );
}

const card = 'rounded-3xl border border-line bg-white p-4 shadow-card';
const rowBtn = 'flex h-12 w-full items-center gap-3 rounded-2xl bg-[#F6F6F3] px-4 text-[15px] active:bg-[#EEEDE8]';

export default function SettingsSheet({ state, actions, onClose, notify, ask }: Props) {
  const { settings, people } = state;
  const fileRef = useRef<HTMLInputElement>(null);
  const [pinStep, setPinStep] = useState<'idle' | 'setting'>('idle');
  const [pinInput, setPinInput] = useState('');

  const needBackup =
    people.length > 0 &&
    (!settings.lastBackupAt || daysSince(settings.lastBackupAt) > BACKUP_REMIND_DAYS);

  const doExportJson = () => {
    exportJson(state);
    actions.updateSettings({ lastBackupAt: new Date().toISOString() });
    notify('已匯出備份檔');
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    let text = '';
    try {
      text = await file.text();
    } catch {
      ask({ title: '無法匯入', message: '讀不到這個檔案，請再試一次。', actions: [] });
      return;
    }
    const r = parseBackup(text);
    if (!r.ok) {
      ask({ title: '無法匯入', message: r.error, actions: [] });
      return;
    }
    const incoming = r.state;
    ask({
      title: `匯入 ${incoming.people.length} 位人物`,
      message: '要把備份合併進目前名單（略過重複 ID），還是整個覆蓋？覆蓋會取代目前所有資料。',
      actions: [
        {
          label: '合併（跳過重複）',
          onClick: () => notify(`已合併，新增 ${actions.importState(incoming, 'merge')} 人`),
        },
        {
          label: '覆蓋全部',
          tone: 'danger',
          onClick: () => {
            actions.importState(incoming, 'replace');
            notify('已覆蓋為備份內容');
          },
        },
      ],
    });
  };

  const savePin = () => {
    if (!/^\d{4}$/.test(pinInput)) return;
    actions.updateSettings({ pinHash: hashPin(pinInput) });
    setPinInput('');
    setPinStep('idle');
    notify('已設定解鎖碼');
  };

  const seed = () => {
    const doLoad = () => {
      actions.loadSeed();
      notify('已載入範例名單');
    };
    if (people.length > 0) {
      ask({
        title: '載入範例名單？',
        message: '目前已有資料，範例會再加到名單最後面；重複載入會出現重複的範例人物。',
        actions: [{ label: '仍要載入', onClick: doLoad }],
      });
    } else doLoad();
  };

  const clearAll = () =>
    ask({
      title: '清除全部資料？',
      message: '所有人物、標籤與備註都會從這台裝置刪除，無法復原。建議先匯出 JSON 備份。',
      actions: [
        {
          label: '先匯出備份再清除',
          tone: 'plain',
          onClick: () => {
            exportJson(state);
            ask({
              title: '確定清除？',
              message: '備份已下載。按下確定後會刪除全部資料。',
              actions: [{ label: '確定清除', tone: 'danger', onClick: () => { actions.clearAll(); notify('已清除全部資料'); onClose(); } }],
            });
          },
        },
        { label: '直接清除', tone: 'danger', onClick: () => { actions.clearAll(); notify('已清除全部資料'); onClose(); } },
      ],
    });

  return (
    <Sheet title="設定" onClose={onClose}>
      <div className="space-y-4">
        <section className={card}>
          <h3 className="mb-3 text-[15px] font-semibold">防偷瞄</h3>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[15px]">切到背景時自動遮蔽</div>
              <div className="text-[12px] text-sub">切換 App 或縮小時，內容會先模糊</div>
            </div>
            <Toggle on={settings.autoBlurOnHide} label="自動遮蔽" onClick={() => actions.updateSettings({ autoBlurOnHide: !settings.autoBlurOnHide })} />
          </div>
          <div className="mt-4 border-t border-line pt-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[15px]">4 位數解鎖碼</div>
                <div className="text-[12px] text-sub">{settings.pinHash ? '已啟用' : '未啟用'}</div>
              </div>
              {settings.pinHash ? (
                <button onClick={() => { actions.updateSettings({ pinHash: undefined }); notify('已關閉解鎖碼'); }} className="h-10 rounded-xl bg-[#EEEDE8] px-4 text-[14px]">
                  關閉
                </button>
              ) : (
                <button onClick={() => setPinStep('setting')} className="h-10 rounded-xl bg-[#EEEDE8] px-4 text-[14px]">
                  設定
                </button>
              )}
            </div>
            {pinStep === 'setting' && (
              <div className="mt-3 flex gap-2">
                <input
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  onFocus={(e) => {
                    const el = e.currentTarget;
                    setTimeout(() => el.scrollIntoView({ block: 'nearest' }), 120);
                  }}
                  inputMode="numeric"
                  placeholder="輸入 4 位數字"
                  className="h-11 min-w-0 flex-1 rounded-2xl border border-line px-4 outline-none"
                />
                <button onClick={savePin} disabled={pinInput.length !== 4} className="h-11 rounded-2xl bg-ink px-5 text-[15px] text-white disabled:opacity-30">
                  確定
                </button>
              </div>
            )}
            <p className="mt-3 text-[12px] leading-relaxed text-sub">
              這只是防止旁人誤開偷瞄的輕量畫面遮罩，並非高強度加密；資料仍以明文存在本機瀏覽器。
            </p>
          </div>
        </section>

        <section className={card}>
          <h3 className="mb-1 text-[15px] font-semibold">備份與匯出</h3>
          <p className="mb-3 text-[12px] text-sub">
            {settings.lastBackupAt ? `上次備份：${formatDateTW(settings.lastBackupAt)}` : '尚未備份過'}
          </p>
          {needBackup && <p className="mb-3 text-[13px] text-[#9A9990]">小提醒：已超過 {BACKUP_REMIND_DAYS} 天沒備份了，換機或清除網站資料前記得先匯出喔。</p>}
          <div className="space-y-2">
            <button onClick={doExportJson} className={rowBtn}><Download size={18} />匯出完整備份（JSON）</button>
            <button onClick={() => fileRef.current?.click()} className={rowBtn}><Upload size={18} />匯入備份（JSON）</button>
            <button onClick={() => { exportCsv(people); notify('已匯出 CSV'); }} disabled={!people.length} className={`${rowBtn} disabled:opacity-40`}>
              <FileSpreadsheet size={18} />匯出 CSV（Excel 可開）
            </button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
        </section>

        <section className={card}>
          <h3 className="mb-3 text-[15px] font-semibold">資料管理</h3>
          <div className="space-y-2">
            <button onClick={seed} className={rowBtn}>載入範例名單</button>
            <button onClick={clearAll} disabled={!people.length} className={`${rowBtn} text-alert-fg disabled:opacity-40`}>清除全部資料</button>
          </div>
        </section>

        <section className={card}>
          <h3 className="mb-2 flex items-center gap-2 text-[15px] font-semibold"><ShieldCheck size={18} />隱私承諾</h3>
          <ul className="space-y-1.5 text-[13px] leading-relaxed text-sub">
            <li>・資料只存在這台裝置的瀏覽器裡。</li>
            <li>・{APP_NAME}不需要帳號，不會連線上傳，也沒有任何分析或追蹤。</li>
            <li>・換手機或清除網站資料前，請先匯出 JSON 備份，否則資料無法找回。</li>
          </ul>
        </section>
      </div>
    </Sheet>
  );
}
