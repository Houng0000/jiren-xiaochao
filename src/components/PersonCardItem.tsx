import { sinceLabel } from '../utils/dateUtils';
import type { PersonCard } from '../types/models';
import Avatar from './Avatar';
import TagPill from './TagPill';
import Sensitive from './Sensitive';

export default function PersonCardItem({ person, blur, onOpen }: { person: PersonCard; blur: boolean; onOpen: () => void }) {
  const since = sinceLabel(person);
  const alerts = person.tags.filter((t) => t.category === 'alert');
  return (
    <button
      onClick={onOpen}
      className="flex w-full items-start gap-3 rounded-3xl border border-line bg-white p-3.5 text-left shadow-card active:scale-[0.99]"
    >
      <Avatar name={person.name} color={person.avatarColor} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="truncate text-[17px] font-semibold">{person.name}</span>
          {person.subtitle && <span className="truncate text-[13px] text-sub">{person.subtitle}</span>}
        </div>
        {person.groups.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {person.groups.map((g) => (
              <span key={g} className="rounded-md bg-[#F1F0EB] px-1.5 py-0.5 text-[11px] text-sub">
                {g}
              </span>
            ))}
          </div>
        )}
        {alerts.length > 0 && (
          <Sensitive blur={blur} className="mt-2 flex flex-wrap gap-1.5">
            {alerts.map((t) => (
              <TagPill key={t.id} label={t.label} category="alert" size="sm" />
            ))}
          </Sensitive>
        )}
      </div>
      <div className="shrink-0 pt-0.5 text-right">
        {since.small ? (
          <>
            <div className="text-[11px] leading-none text-sub">距離上次</div>
            <div className="mt-1 text-[22px] font-semibold leading-none tabular-nums">
              {since.big}
              <span className="ml-0.5 text-[12px] font-normal text-sub">{since.small}</span>
            </div>
          </>
        ) : (
          <div className="text-[12px] text-sub">{since.big === '今天' ? '今天剛記' : since.big}</div>
        )}
      </div>
    </button>
  );
}
