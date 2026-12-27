import type { ShopItem } from '../game/types';

export function ItemArtwork({ icon, size = 44 }: { icon: ShopItem['icon']; size?: number }) {
  const s = size;
  switch (icon) {
    case 'burnous':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M32 7C25 7 21 13 20 19L10 53C18 57 46 57 54 53L44 19C43 13 39 7 32 7Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
          <path d="M32 10C28 10 25 14 25 20L32 32L39 20C39 14 36 10 32 10Z" fill="#1e293b" />
          <path d="M32 32V55" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="3 2" />
          <path d="M21 21L32 33L43 21" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'falcon_cloak':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M32 8L17 18L7 51L24 56L32 45L40 56L57 51L47 18L32 8Z" fill="#78350f" stroke="#f59e0b" strokeWidth="2" />
          <path d="M18 22L32 14L46 22L38 38L32 30L26 38L18 22Z" fill="#f59e0b" />
          <path d="M32 14V45" stroke="#fef3c7" strokeWidth="2" />
          <circle cx="32" cy="23" r="3" fill="#1e293b" />
        </svg>
      );
    case 'guard_armor':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 14L32 8L46 14L52 25L45 30L42 54H22L19 30L12 25L18 14Z" fill="#0f766e" stroke="#2dd4bf" strokeWidth="2" />
          <path d="M24 24H40M23 34H41M25 44H39" stroke="#99f6e4" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="18" r="3.5" fill="#fbbf24" />
        </svg>
      );
    case 'arab_sword':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M17 47L23 41M13 51L17 47" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          <path d="M19 37L27 45" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M23 41C35 28 45 19 52 10C49 23 40 34 27 45Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M27 38C36 29 44 21 49 14" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'lightning_sword':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M13 51L23 41" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 36L28 46" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M23 41L51 11L44 27L52 24L27 45Z" fill="#7dd3fc" stroke="#38bdf8" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M32 16L36 22L31 24L35 30" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sharpen':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="10" y="38" width="44" height="14" rx="4" fill="#334155" stroke="#64748b" strokeWidth="2" />
          <path d="M18 38L44 12L50 18L24 44" fill="#e2e8f0" stroke="#f97316" strokeWidth="1.8" />
          <path d="M22 31L26 24M29 33L35 29M17 34L14 29" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'shield_skill':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M32 8L50 15V31C50 43 41 51 32 56C23 51 14 43 14 31V15L32 8Z" fill="#065f46" stroke="#34d399" strokeWidth="2.4" />
          <path d="M32 17L42 21V31C42 38 37 43 32 47C27 43 22 38 22 31V21L32 17Z" fill="#10b981" fillOpacity="0.45" />
          <path d="M32 24V38M25 31H39" stroke="#ecfdf5" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'speed_skill':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M10 26H38L32 16M16 36H48L40 48M8 46H28" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="48" cy="24" r="5" fill="#f59e0b" />
        </svg>
      );
    case 'strike_skill':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="21" stroke="#c084fc" strokeWidth="2.2" strokeDasharray="5 4" />
          <path d="M32 10L37 26L53 32L37 38L32 54L27 38L11 32L27 26L32 10Z" fill="#a855f7" stroke="#f3e8ff" strokeWidth="1.6" />
        </svg>
      );
    case 'mint_tea':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M22 48L18 24H46L42 48C41.5 51 39 53 36 53H28C25 53 22.5 51 22 48Z" fill="#f59e0b" fillOpacity="0.28" stroke="#fbbf24" strokeWidth="2.2" />
          <path d="M20 34H44L42 47C41.6 49.5 39.5 51 37 51H27C24.5 51 22.4 49.5 22 47L20 34Z" fill="#d97706" />
          <path d="M26 24C26 16 30 14 34 11" stroke="#4ade80" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M35 23C37 17 42 15 44 12" stroke="#22c55e" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 24H48" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function VehicleArtwork({ id, size = 64 }: { id: string; size?: number }) {
  if (id === 'sand_buggy') {
    return (
      <svg width={size * 1.4} height={size * 0.85} viewBox="0 0 112 68" fill="none" aria-hidden="true">
        <path d="M20 42L36 22H68L88 38L96 42V48H16V42H20Z" fill="#0f766e" stroke="#2dd4bf" strokeWidth="2.5" />
        <path d="M38 24L44 14H66L76 28" stroke="#99f6e4" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="32" cy="49" r="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
        <circle cx="32" cy="49" r="4" fill="#2dd4bf" />
        <circle cx="80" cy="49" r="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
        <circle cx="80" cy="49" r="4" fill="#2dd4bf" />
      </svg>
    );
  }
  if (id === 'golden_4x4') {
    return (
      <svg width={size * 1.4} height={size * 0.85} viewBox="0 0 112 68" fill="none" aria-hidden="true">
        <path d="M14 45V30L28 28L40 16H78L88 28L98 32V45H14Z" fill="#334155" stroke="#fbbf24" strokeWidth="2.2" />
        <rect x="42" y="20" width="16" height="10" rx="2" fill="#0f172a" />
        <rect x="62" y="20" width="16" height="10" rx="2" fill="#0f172a" />
        <circle cx="30" cy="48" r="12" fill="#0f172a" stroke="#fbbf24" strokeWidth="3" />
        <circle cx="82" cy="48" r="12" fill="#0f172a" stroke="#fbbf24" strokeWidth="3" />
      </svg>
    );
  }
  // desert_horse
  return (
    <svg width={size * 1.4} height={size * 0.85} viewBox="0 0 112 68" fill="none" aria-hidden="true">
      <path d="M26 42C28 30 40 24 58 24C68 24 72 16 78 12L86 18L80 26C84 32 82 40 76 44L78 58H70L68 46H44L40 58H32L35 44C28 46 20 48 16 42C20 42 23 42 26 42Z" fill="#92400e" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M50 24H64L62 34H48L50 24Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
    </svg>
  );
}
