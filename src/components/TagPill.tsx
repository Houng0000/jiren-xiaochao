import { X } from 'lucide-react';
import type { TagCategory } from '../types/models';

interface Props {
  label: string;
  category: TagCategory;
  onRemove?: () => void;
  size?: 'sm' | 'md';
}

export default function TagPill({ label, category, onRemove, size = 'md' }: Props) {
  const alert = category === 'alert';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[12px]' : 'px-3 py-1 text-[14px]'
      } ${alert ? 'bg-alert-bg text-alert-fg' : 'bg-[#EEEDE8] text-sub'}`}
    >
      {label}
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label={`移除 ${label}`}
          className="-mr-1.5 flex h-6 w-6 items-center justify-center rounded-full opacity-60 active:opacity-100"
        >
          <X size={14} />
        </button>
      )}
    </span>
  );
}
