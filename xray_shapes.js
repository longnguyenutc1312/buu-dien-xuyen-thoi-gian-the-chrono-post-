// 10 SVG X-Ray Silhouettes matching vertical_slice_khu_mo.json shapeIds

const XRAY_SHAPES = {
  broken_blueprint: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <rect x="14" y="12" width="92" height="56" rx="3" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 4"/>
      <line x1="26" y1="26" x2="94" y2="26" stroke="currentColor" stroke-width="2"/>
      <line x1="26" y1="40" x2="70" y2="40" stroke="currentColor" stroke-width="2"/>
      <path d="M74 34 L94 54 M94 34 L74 54" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
  cash_envelope: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <rect x="18" y="18" width="84" height="44" rx="4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3"/>
      <circle cx="60" cy="40" r="11" fill="none" stroke="currentColor" stroke-width="3"/>
      <line x1="28" y1="28" x2="40" y2="28" stroke="currentColor" stroke-width="2.5"/>
      <line x1="80" y1="52" x2="92" y2="52" stroke="currentColor" stroke-width="2.5"/>
    </svg>`,
  dam_photo_torn: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <path d="M18 14 H58 L52 34 L62 50 L54 66 H18 Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="2.5"/>
      <path d="M68 14 H102 V66 H64 L72 50 L62 34 Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.5"/>
      <path d="M24 52 Q40 36 52 46" fill="none" stroke="currentColor" stroke-width="2.5"/>
    </svg>`,
  empty_bottle: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <rect x="48" y="12" width="24" height="10" rx="2" fill="currentColor" fill-opacity="0.35"/>
      <path d="M44 26 H76 L82 36 V66 A4 4 0 0 1 78 70 H42 A4 4 0 0 1 38 66 V36 Z" fill="none" stroke="currentColor" stroke-width="3"/>
      <line x1="46" y1="48" x2="74" y2="48" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>
    </svg>`,
  key_tag: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <circle cx="38" cy="40" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/>
      <line x1="52" y1="40" x2="96" y2="40" stroke="currentColor" stroke-width="4"/>
      <line x1="78" y1="40" x2="78" y2="53" stroke="currentColor" stroke-width="3.5"/>
      <line x1="90" y1="40" x2="90" y2="50" stroke="currentColor" stroke-width="3.5"/>
    </svg>`,
  ledger_page: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <rect x="26" y="10" width="68" height="60" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="3"/>
      <line x1="60" y1="10" x2="60" y2="70" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="34" y1="26" x2="54" y2="26" stroke="currentColor" stroke-width="2"/>
      <line x1="34" y1="38" x2="54" y2="38" stroke="currentColor" stroke-width="2"/>
      <line x1="66" y1="26" x2="86" y2="26" stroke="currentColor" stroke-width="2"/>
    </svg>`,
  medal_badge: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <polygon points="46,12 74,12 66,34 54,34" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="2"/>
      <circle cx="60" cy="49" r="18" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3"/>
      <polygon points="60,37 64,46 73,46 66,52 68,61 60,56 52,61 54,52 47,46 56,46" fill="currentColor"/>
    </svg>`,
  medicine_vial: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <rect x="34" y="18" width="18" height="46" rx="4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.5"/>
      <rect x="38" y="12" width="10" height="6" fill="currentColor"/>
      <rect x="68" y="18" width="18" height="46" rx="4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.5"/>
      <rect x="72" y="12" width="10" height="6" fill="currentColor"/>
    </svg>`,
  newspaper_clip: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <rect x="20" y="14" width="80" height="52" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2.5"/>
      <rect x="28" y="22" width="64" height="10" fill="currentColor" fill-opacity="0.45"/>
      <rect x="28" y="38" width="28" height="20" fill="currentColor" fill-opacity="0.3"/>
      <line x1="62" y1="40" x2="90" y2="40" stroke="currentColor" stroke-width="2.5"/>
      <line x1="62" y1="49" x2="90" y2="49" stroke="currentColor" stroke-width="2.5"/>
    </svg>`,
  receipt_stamp: `
    <svg viewBox="0 0 120 80" class="xray-svg">
      <rect x="22" y="14" width="52" height="52" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="56" cy="48" r="12" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 2"/>
      <circle cx="88" cy="30" r="8" fill="none" stroke="currentColor" stroke-width="2.5"/>
      <line x1="88" y1="38" x2="88" y2="58" stroke="currentColor" stroke-width="3"/>
    </svg>`
};
