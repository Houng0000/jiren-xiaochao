import { Sparkles } from 'lucide-react';
import { FREE_LIMIT, PAYWALL_PRICE_TEXT } from '../config/appConfig';
import ConfirmDialog from './ConfirmDialog';

export default function PaywallModal({ onClose, onMockUnlock }: { onClose: () => void; onMockUnlock: () => void }) {
  return (
    <ConfirmDialog
      title="解鎖無限人數"
      onCancel={onClose}
      message={
        <div>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEEDE8] text-ink">
            <Sparkles size={20} />
          </div>
          名單已達 {FREE_LIMIT} 人。一次買斷 <b className="text-ink">{PAYWALL_PRICE_TEXT}</b>，之後想記多少人都可以，不用訂閱。
          <div className="mt-2 text-[13px]">（模擬預覽：目前不會真的扣款）</div>
        </div>
      }
      actions={[{ label: `一次買斷 ${PAYWALL_PRICE_TEXT}（模擬）`, onClick: onMockUnlock }]}
    />
  );
}
