import { AVATAR_COLORS } from '../config/appConfig';

export default function Avatar({ name, color, size = 44 }: { name: string; color: string; size?: number }) {
  const c = AVATAR_COLORS[Number(color) % AVATAR_COLORS.length] ?? AVATAR_COLORS[0];
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-2xl font-semibold"
      style={{ width: size, height: size, background: c.bg, color: c.fg, fontSize: size * 0.42 }}
      aria-hidden
    >
      {Array.from(name.trim())[0] ?? '?'}
    </div>
  );
}
