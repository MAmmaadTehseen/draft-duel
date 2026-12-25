import { TUNING } from '../core/heroes';
import type { Badge, Style } from '../core/types';

export const BADGE_DETAILS: Readonly<Record<Badge, { readonly combo: string; readonly effect: string }>> = {
  kettle: { combo: 'Full Boil', effect: `+${TUNING.kettleBonus} each` },
  kite: { combo: 'Tailwind', effect: `+${TUNING.kiteBonus} whole team` },
  drum: { combo: 'Drumroll', effect: `+${TUNING.drumBonus} last roof` },
  lantern: { combo: 'Dazzle', effect: 'No counters' },
};

export function styleIcon(style: Style): string {
  const shape = style === 'dash'
    ? '<path d="M5 24 28 7v12h15v10H28v12Z" />'
    : style === 'lob'
      ? '<path d="M6 38Q24 4 42 38" /><path d="M10 38h28" />'
      : '<path d="M8 8h32v18q0 12-16 20Q8 38 8 26Z" />';
  return `<svg class="style-icon style-icon--${style}" viewBox="0 0 48 48" aria-hidden="true">${shape}</svg>`;
}

export function badgeIcon(badge: Badge): string {
  const shape = badge === 'kettle'
    ? '<path d="M12 19h24l-3 18H15Z"/><path d="M17 16q7-10 14 0M36 23h5q5 8-4 10M19 11q-3-4 0-7M28 11q-3-4 0-7"/>'
    : badge === 'kite'
      ? '<path d="m24 4 17 20-17 20L7 24Z"/><path d="m24 4-2 20 2 20M9 26q7-3 13-2"/>'
      : badge === 'drum'
        ? '<ellipse cx="24" cy="13" rx="16" ry="7"/><path d="M8 13v20q16 12 32 0V13M8 23q16 10 32 0M8 32q16 10 32 0M17 8 12 4M31 8l5-4"/>'
        : '<path d="M14 18h20l-3 22H17Z"/><path d="M18 18q-1-12 6-12t6 12M11 24h26M20 31h8"/><path d="M24 1v-1M7 10 4 7M41 10l3-3"/>';
  return `<svg class="badge-icon badge-icon--${badge}" viewBox="0 0 48 48" aria-hidden="true">${shape}</svg>`;
}

export function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}