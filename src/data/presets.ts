import type { ActiveBackgroundConfig, BackgroundItem } from '../types/lifecraft';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

const alpineDawnSvg = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="#0b132b"/>
      <stop offset="45%" stop-color="#1c2541"/>
      <stop offset="78%" stop-color="#4e4b8a"/>
      <stop offset="100%" stop-color="#f28482"/>
    </linearGradient>
    <radialGradient id="sun" cx="68%" cy="58%" r="35%">
      <stop offset="0%" stop-color="#ffd166" stop-opacity="0.85"/>
      <stop offset="45%" stop-color="#f4978e" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#4e4b8a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#sky)"/>
  <rect width="1600" height="900" fill="url(#sun)"/>
  <circle cx="240" cy="140" r="2" fill="#fff" opacity="0.7"/>
  <circle cx="480" cy="95" r="1.5" fill="#fff" opacity="0.6"/>
  <circle cx="890" cy="160" r="2" fill="#fff" opacity="0.5"/>
  <circle cx="1230" cy="110" r="1.8" fill="#fff" opacity="0.8"/>
  <path d="M0 640 L260 440 L480 560 L780 350 L1080 540 L1340 390 L1600 570 L1600 900 L0 900 Z" fill="#1b263b" opacity="0.75"/>
  <path d="M0 710 L320 530 L610 660 L920 470 L1220 650 L1600 500 L1600 900 L0 900 Z" fill="#121a2b" opacity="0.9"/>
  <path d="M0 780 Q420 710 820 770 T1600 740 L1600 900 L0 900 Z" fill="#090d16"/>
</svg>
`);

const cosmicNebulaSvg = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="neb1" cx="25%" cy="30%" r="55%">
      <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.75"/>
      <stop offset="50%" stop-color="#2563eb" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#040714" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neb2" cx="78%" cy="68%" r="50%">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.65"/>
      <stop offset="45%" stop-color="#3b82f6" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#040714" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="#040714"/>
  <rect width="1600" height="900" fill="url(#neb1)"/>
  <rect width="1600" height="900" fill="url(#neb2)"/>
  <circle cx="150" cy="180" r="2.2" fill="#fff" opacity="0.85"/>
  <circle cx="380" cy="310" r="1.4" fill="#a5f3fc" opacity="0.7"/>
  <circle cx="670" cy="130" r="2" fill="#fff" opacity="0.9"/>
  <circle cx="940" cy="260" r="1.8" fill="#ddd6fe" opacity="0.75"/>
  <circle cx="1180" cy="140" r="2.4" fill="#fff" opacity="0.8"/>
  <circle cx="1410" cy="340" r="1.6" fill="#bae6fd" opacity="0.85"/>
  <circle cx="520" cy="680" r="2" fill="#fff" opacity="0.7"/>
  <circle cx="1090" cy="720" r="1.5" fill="#fff" opacity="0.6"/>
</svg>
`);

const mistyForestSvg = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f292f"/>
      <stop offset="50%" stop-color="#1d4e4f"/>
      <stop offset="100%" stop-color="#0a191e"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="22%" r="45%">
      <stop offset="0%" stop-color="#a7f3d0" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#1d4e4f" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#mist)"/>
  <rect width="1600" height="900" fill="url(#glow)"/>
  <path d="M0 590 Q400 500 800 560 T1600 530 L1600 900 L0 900 Z" fill="#133a3c" opacity="0.7"/>
  <path d="M0 680 Q380 610 780 660 T1600 630 L1600 900 L0 900 Z" fill="#0d2a2d" opacity="0.85"/>
  <path d="M0 770 Q450 710 900 760 T1600 730 L1600 900 L0 900 Z" fill="#061619"/>
</svg>
`);

const desertHorizonSvg = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="dsky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="55%" stop-color="#be185d"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#dsky)"/>
  <circle cx="1140" cy="360" r="120" fill="#fde68a" opacity="0.45"/>
  <path d="M0 610 Q360 490 760 590 T1600 540 L1600 900 L0 900 Z" fill="#4c1d4b" opacity="0.75"/>
  <path d="M0 720 Q480 630 980 720 T1600 670 L1600 900 L0 900 Z" fill="#271033" opacity="0.92"/>
</svg>
`);

const minimalistFrostSvg = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="mf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e0e7ff"/>
      <stop offset="50%" stop-color="#dbeafe"/>
      <stop offset="100%" stop-color="#fce7f3"/>
    </linearGradient>
    <radialGradient id="orb1" cx="22%" cy="25%" r="35%">
      <stop offset="0%" stop-color="#818cf8" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#818cf8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orb2" cx="80%" cy="75%" r="40%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#mf)"/>
  <rect width="1600" height="900" fill="url(#orb1)"/>
  <rect width="1600" height="900" fill="url(#orb2)"/>
</svg>
`);

export const PRELOADED_BACKGROUNDS: BackgroundItem[] = [
  {
    id: 'bg-animated-aurora',
    name: 'Vision Aurora (Animated)',
    category: 'animated',
    kind: 'animated',
    value: 'aurora-mesh',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-animated-cosmic',
    name: 'Deep Space Drift (Animated)',
    category: 'animated',
    kind: 'animated',
    value: 'cosmic-drift',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-animated-ocean',
    name: 'Ocean Pulse (Animated)',
    category: 'animated',
    kind: 'animated',
    value: 'ocean-pulse',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-mountains-alpine',
    name: 'Alpine Twilight Peaks',
    category: 'mountains',
    kind: 'preset',
    value: alpineDawnSvg,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-space-nebula',
    name: 'Cosmic Nebula',
    category: 'space',
    kind: 'preset',
    value: cosmicNebulaSvg,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-nature-forest',
    name: 'Emerald Misty Pines',
    category: 'nature',
    kind: 'preset',
    value: mistyForestSvg,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-landscape-dusk',
    name: 'Amber Desert Horizon',
    category: 'landscape',
    kind: 'preset',
    value: desertHorizonSvg,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-minimal-frost',
    name: 'Minimalist Pearl Frost',
    category: 'minimalist',
    kind: 'preset',
    value: minimalistFrostSvg,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-grad-obsidian',
    name: 'Obsidian Sapphire',
    category: 'gradient',
    kind: 'gradient',
    value: 'linear-gradient(135deg, #090d16 0%, #172554 50%, #312e81 100%)',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-grad-sunset',
    name: 'Solaris Velvet',
    category: 'gradient',
    kind: 'gradient',
    value: 'linear-gradient(135deg, #1f103f 0%, #6d28d9 48%, #db2777 100%)',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'bg-grad-emerald',
    name: 'Nordic Pine Mist',
    category: 'gradient',
    kind: 'gradient',
    value: 'linear-gradient(135deg, #042f2e 0%, #0f766e 52%, #1d4ed8 100%)',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export const DEFAULT_ACTIVE_BACKGROUND: ActiveBackgroundConfig = {
  id: 'bg-animated-aurora',
  kind: 'animated',
  value: 'aurora-mesh',
  blur: 6,
  brightness: 100,
  overlayOpacity: 24,
  overlayColor: '#050816',
};

export const MOTIVATIONAL_QUOTES: string[] = [
  'Become 1% better every day.',
  'Discipline is choosing between what you want now and what you want most.',
  'Small daily improvements over time lead to stunning results.',
  'We are what we repeatedly do. Excellence is not an act, but a habit.',
  'Focus on systems over goals, and consistency will carry you forward.',
  'Every completed rep is a vote for the person you are becoming.',
  'A missed day is just data, never defeat. Restart gently today.',
];

export function getDailyQuote(dateKey: string): string {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return MOTIVATIONAL_QUOTES[hash % MOTIVATIONAL_QUOTES.length];
}
