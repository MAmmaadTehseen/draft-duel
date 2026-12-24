import { hero } from '../core/heroes';
import type { HeroId } from '../core/types';

const PORTRAITS: Readonly<Record<HeroId, string>> = {
  'chai-comet': `
    <path class="portrait-outline portrait-warm" d="M22 37Q8 25 17 13 27 3 37 15q6 8-2 15" />
    <path class="portrait-outline portrait-primary" d="m29 37 43-6-6 39q-1 8-9 8H42q-8 0-9-8Z" />
    <path class="portrait-line" d="M34 46q15 7 34 0M36 58q13 5 30 0" />
    <path class="portrait-detail" d="M38 44q13 7 27 0v12q-15 6-29 0Z" />
    <path class="portrait-outline portrait-cream" d="M42 77h22l7 8H36Z" />`,
  'patang-pip': `
    <path class="portrait-outline portrait-warm" d="m61 7 29 26-28 30L34 34Z" />
    <path class="portrait-line" d="m61 7 1 56M36 36l25-3 27 1" />
    <path class="portrait-line" d="M62 63q-11 8 0 12t-1 12q-7 5-11 1" />
    <path class="portrait-outline portrait-primary" d="M18 48q11-12 22 0l-2 20H19Z" />
    <circle class="portrait-outline portrait-cream" cx="29" cy="39" r="9" />
    <path class="portrait-line" d="m20 55-9 8m28-8 9 5M24 69l-4 9m15-9 5 9" />`,
  'tukka-tuk': `
    <path class="portrait-outline portrait-primary" d="M13 46h72v24H13Z" />
    <path class="portrait-outline portrait-warm" d="M20 45V31q0-5 6-5h32q7 0 11 8l7 12Z" />
    <path class="portrait-outline portrait-cream" d="M29 32h19v13H25v-8q0-5 4-5Zm25 0q7 0 11 8l2 5H53V32Z" />
    <circle class="portrait-outline portrait-ink" cx="26" cy="72" r="8" />
    <circle class="portrait-outline portrait-ink" cx="50" cy="72" r="8" />
    <circle class="portrait-outline portrait-ink" cx="74" cy="72" r="8" />
    <circle class="portrait-light" cx="14" cy="58" r="4" />
    <path class="portrait-line" d="M14 51h71M39 46V27m-6 0h12" />`,
  'moth-marjan': `
    <path class="portrait-outline portrait-primary" d="M48 43Q29 7 13 21q-8 9 6 24Q7 51 18 67q12 11 30-7Z" />
    <path class="portrait-outline portrait-warm" d="M52 43Q71 7 87 21q8 9-6 24 12 6 1 22-12 11-30-7Z" />
    <path class="portrait-outline portrait-cream" d="M43 40q7-10 14 0l4 32q-10 13-21 0Z" />
    <circle class="portrait-outline portrait-ink" cx="50" cy="34" r="9" />
    <path class="portrait-line" d="M47 27q-9-12-13-7m19 7q9-12 13-7M47 48 30 37m23 11 17-11M47 57 29 55m24 2 18-2" />`,
  'samovar-sid': `
    <path class="portrait-outline portrait-warm" d="M42 20q-4-10 8-10t8 10" />
    <path class="portrait-outline portrait-primary" d="M32 25q-13 9-13 30t13 26h36q13-9 13-26T68 25Z" />
    <path class="portrait-outline portrait-primary" d="M20 39H9v22h11m60-16 12-7v20l-12-5" />
    <path class="portrait-line" d="M34 37q16-10 32 0m-32 31q16 10 32 0" />
    <path class="portrait-outline portrait-cream" d="M39 80h26l5 8H34Z" />
    <path class="portrait-light" d="M45 47q5-6 10 0v10q-5 6-10 0Z" />`,
  'gusty-gul': `
    <path class="portrait-outline portrait-primary" d="M31 45q0-15 19-16 18 1 19 16l8 34H23Z" />
    <circle class="portrait-outline portrait-cream" cx="49" cy="27" r="12" />
    <path class="portrait-outline portrait-warm" d="M24 50q15-13 29 0t28 0v12q-15 14-29 1T24 65Zm-8 7q-8 4-5 14t13 9l8-8q-8-4-8-12Z" />
    <path class="portrait-line" d="M27 56q13-10 25 1t24 1M30 64q12-9 24 1t24 1" />
    <path class="portrait-line" d="M61 18q10-11 18-4t-4 13" />`,
  boomla: `
    <path class="portrait-outline portrait-primary" d="M20 34q30-18 60 0v35q-30 20-60 0Z" />
    <ellipse class="portrait-outline portrait-warm" cx="50" cy="34" rx="30" ry="12" />
    <path class="portrait-line" d="M20 46q30 16 60 0M20 58q30 16 60 0" />
    <path class="portrait-outline portrait-cream" d="M29 72 24 88h11l8-13m20-3 5 16H57l-8-13Z" />
    <path class="portrait-outline portrait-ink" d="m27 17 19 18m27-18L54 35" />
    <path class="portrait-light" d="m26 13 3-5m43 5-3-5" />`,
  'firefly-fizz': `
    <path class="portrait-outline portrait-warm" d="M38 14h24v10H38Z" />
    <path class="portrait-outline portrait-primary" d="M32 24h36l7 10v43q0 7-7 7H32q-7 0-7-7V34Z" />
    <path class="portrait-line" d="M26 36h48M32 72h36" />
    <path class="portrait-detail" d="M31 52q19-7 38 0v17q-19-7-38 0Z" />
    <path class="portrait-light" d="m43 43 2-7 3 7 6 2-6 2-3 7-2-7-6-2Zm17 14 1-4 2 4 4 2-4 1-2 5-1-5-4-1Zm-18 9 1-4 2 4 4 1-4 2-2 4-1-4-4-2Z" />
    <path class="portrait-outline portrait-cream" d="M42 14q-4-8 2-11m12 11q5-8 1-11" />`,
  'auntie-ironlid': `
    <path class="portrait-outline portrait-primary" d="M36 43q1-18 15-18t15 18l8 40H28Z" />
    <circle class="portrait-outline portrait-cream" cx="51" cy="25" r="12" />
    <path class="portrait-outline portrait-warm" d="M17 33q18-17 36 0v40q-18 17-36 0Z" />
    <path class="portrait-line" d="M25 35q10-7 20 0m-10-8v-7m-6 0h12" />
    <circle class="portrait-outline portrait-ink" cx="27" cy="51" r="3" />
    <path class="portrait-line" d="M39 80h26m-27-6h24" />`,
  'chacha-chhatri': `
    <path class="portrait-outline portrait-warm" d="M9 39Q13 8 50 8t41 31q-9-7-18 0-10-8-23 0-13-8-23 0-9-7-18 0Z" />
    <path class="portrait-line" d="M50 9v31q0 10 10 10" />
    <path class="portrait-outline portrait-primary" d="M34 48q16-15 32 0l7 35H29Z" />
    <path class="portrait-outline portrait-cream" d="M39 49q11-13 22 0v15H39Z" />
    <circle class="portrait-outline portrait-ink" cx="45" cy="55" r="2" />
    <circle class="portrait-outline portrait-ink" cx="56" cy="55" r="2" />
    <path class="portrait-line" d="M43 62q7 5 14 0" />`,
  'tabla-tortoise': `
    <path class="portrait-outline portrait-primary" d="M20 56q0-25 30-25t30 25q0 20-30 20T20 56Z" />
    <path class="portrait-outline portrait-warm" d="M23 51q5-17 27-17t27 17q-4 19-27 19T23 51Z" />
    <path class="portrait-line" d="M50 35v35M25 48q25 12 50 0M27 62q23-10 46 0" />
    <path class="portrait-outline portrait-primary" d="M24 69q-8 7-4 14h12l5-9m35-5q8 7 4 14H64l-5-9" />
    <path class="portrait-outline portrait-cream" d="M72 48q16-3 19 8l-8 10-12-5Z" />
    <circle class="portrait-outline portrait-ink" cx="85" cy="54" r="2" />`,
  'wick-warden': `
    <path class="portrait-outline portrait-warm" d="M35 9h30l8 13-8 17H35l-8-17Z" />
    <path class="portrait-light" d="M43 16q7-10 14 0l5 16H38Z" />
    <path class="portrait-line" d="M50 9V3m-23 19H17m66 0H73" />
    <path class="portrait-outline portrait-primary" d="M39 39h22v16l10 28H28l10-28Z" />
    <path class="portrait-outline portrait-cream" d="M42 43h16v16H42Z" />
    <path class="portrait-line" d="M50 39v-7m0 53v5m-9-2h18" />
    <path class="portrait-outline portrait-ink" d="M30 59 22 86h12l9-21m14 0 9 21h12l-8-27" />`,
};

export function heroPortrait(id: HeroId): string {
  const character = hero(id);
  return `<svg class="hero-portrait" data-hero="${id}" viewBox="0 0 100 100" role="img" aria-label="${character.name} portrait">
    <ellipse class="portrait-shadow" cx="50" cy="91" rx="39" ry="5" />
    ${PORTRAITS[id]}
  </svg>`;
}