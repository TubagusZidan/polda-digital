/**
 * Menghasilkan preview SVG data-URI lokal yang tajam dan bebas ketergantungan internet
 * untuk arsip contoh pada Mode Simulasi Lokal (Demo).
 */
export function buildSampleVisualSvg(options: {
  title: string;
  subtitle: string;
  tag: string;
  theme: 'navy' | 'teal' | 'indigo' | 'amber' | 'slate';
  code: string;
  kind: 'photo' | 'video' | 'document';
}): string {
  const palettes = {
    navy: { bg1: '#0A1628', bg2: '#1B3A66', accent: '#D4AF37', glow: '#3B82F6' },
    teal: { bg1: '#082F2E', bg2: '#115E59', accent: '#5EEAD4', glow: '#14B8A6' },
    indigo: { bg1: '#141B3E', bg2: '#312E81', accent: '#C4B5FD', glow: '#6366F1' },
    amber: { bg1: '#291B07', bg2: '#78350F', accent: '#FCD34D', glow: '#F59E0B' },
    slate: { bg1: '#111827', bg2: '#334155', accent: '#E2E8F0', glow: '#64748B' },
  };
  const p = palettes[options.theme];
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const centerGraphic =
    options.kind === 'video'
      ? `
      <circle cx="400" cy="220" r="46" fill="rgba(255,255,255,0.12)" stroke="${p.accent}" stroke-width="2.5"/>
      <polygon points="389,200 426,220 389,240" fill="${p.accent}"/>
      <rect x="64" y="388" width="672" height="6" rx="3" fill="rgba(255,255,255,0.2)"/>
      <rect x="64" y="388" width="248" height="6" rx="3" fill="${p.accent}"/>
      <circle cx="312" cy="391" r="7" fill="${p.accent}"/>
      <text x="64" y="418" font-family="monospace" font-size="14" fill="rgba(255,255,255,0.8)">01:42 / 04:38  •  HD 1080p</text>
      `
      : options.kind === 'photo'
        ? `
      <rect x="190" y="138" width="420" height="190" rx="14" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
      <path d="M222 292 L315 212 L386 270 L452 204 L578 292 Z" fill="rgba(255,255,255,0.16)"/>
      <circle cx="515" cy="184" r="22" fill="${p.accent}" fill-opacity="0.85"/>
      <rect x="210" y="156" width="120" height="24" rx="6" fill="rgba(0,0,0,0.4)"/>
      <text x="224" y="172" font-family="monospace" font-size="11" fill="${p.accent}">DOK. LAPANGAN</text>
      `
        : `
      <rect x="290" y="110" width="220" height="236" rx="12" fill="rgba(255,255,255,0.94)" stroke="${p.accent}" stroke-width="2"/>
      <rect x="316" y="138" width="90" height="10" rx="4" fill="#0F1F38"/>
      <rect x="316" y="160" width="168" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="316" y="176" width="150" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="316" y="192" width="162" height="6" rx="3" fill="#CBD5E1"/>
      <line x1="316" y1="216" x2="484" y2="216" stroke="#E2E8F0" stroke-width="1.5"/>
      <rect x="316" y="232" width="136" height="6" rx="3" fill="#94A3B8"/>
      <rect x="316" y="248" width="164" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="316" y="264" width="118" height="6" rx="3" fill="#CBD5E1"/>
      <rect x="424" y="294" width="60" height="26" rx="6" fill="#0F1F38"/>
      <text x="454" y="311" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="10" fill="${p.accent}">ARSIP</text>
      `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="800" height="480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
      <radialGradient id="glow" cx="85%" cy="15%" r="55%">
        <stop offset="0%" stop-color="${p.glow}" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="480" fill="url(#g)"/>
    <rect width="800" height="480" fill="url(#glow)"/>
    <rect width="800" height="480" fill="url(#grid)"/>

    <rect x="40" y="34" width="190" height="30" rx="15" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.22)"/>
    <text x="58" y="54" font-family="sans-serif" font-weight="700" font-size="12" letter-spacing="1.2" fill="${p.accent}">${esc(options.tag)}</text>

    <text x="760" y="54" text-anchor="end" font-family="monospace" font-size="12" fill="rgba(255,255,255,0.65)">${esc(options.code)}</text>

    ${centerGraphic}

    <rect x="0" y="340" width="800" height="140" fill="rgba(6,14,26,0.52)"/>
    <text x="40" y="376" font-family="sans-serif" font-weight="700" font-size="22" fill="#FFFFFF">${esc(options.title)}</text>
    <text x="40" y="405" font-family="sans-serif" font-size="14" fill="rgba(255,255,255,0.75)">${esc(options.subtitle)}</text>
    <text x="40" y="448" font-family="monospace" font-size="11" letter-spacing="1" fill="${p.accent}">BINOPS • DITRESKRIMUM • POLDA BANTEN</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
