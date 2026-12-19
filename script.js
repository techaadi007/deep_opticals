/* ============================================================
   DEEP OPTICALS — MASTER APPLICATION SCRIPT (script.js)
   Includes Tailwind Config, Multi-Brand Store Catalog,
   Photorealistic SVG Eyewear Engine, AI Face Auto-Fit Try-On,
   Shopping Bag Drawer, Quick View, Lens Lab & Three.js 3D Hero
   ============================================================ */

/* 0. Tailwind Theme Configuration */
if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    darkMode: 'class',
    theme: {
      extend: {
        fontFamily: {
          display: ['Outfit', 'sans-serif'],
          sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif']
        },
        colors: {
          obsidian: '#07090F',
          surface: '#0D121D',
          emeraldBrand: '#34D399'
        }
      }
    }
  };
}

/* ============================================================
   1. DATA STORE (Multi-Brand Catalog & Virtual Try-On Presets)
   ============================================================ */
/* Each listing is one model with a single-frame crop from the supplied catalog pages. */
const CATALOG_SOURCES = [
  { pages: 15, tab: 'GOGGLES', subcategory: 'Branded styles', brand: 'Mixed designer brands', brands: ['Maybach', 'Bend Side', 'Brand not stated', 'Louis Vuitton style', 'Miu Miu style', 'Maybach', 'Brand not stated', 'Cartier style', 'Cartier style', 'Ray-Ban style', 'BOSS style', 'Gucci style', 'Chopard style', 'Cartier style', 'Louis Vuitton style'], title: 'Goggle model', file: 1 },
  { pages: 2, tab: 'OPTICAL FRAMES', subcategory: 'First-copy branded frames', brand: 'Mixed brands (first copy)', title: 'Branded frame', file: 2 },
  { pages: 10, tab: 'OPTICAL FRAMES', subcategory: 'Rote Sonne Eyewear', brand: 'Rote Sonne Eyewear', title: 'Rote Sonne frame', file: 3 },
  { pages: 11, tab: 'OPTICAL FRAMES', subcategory: 'Gucci-style frames', brand: 'Gucci-style frame collection', title: 'Optical frame', file: 4 },
  { pages: 6, tab: 'DAY / NIGHT', subcategory: 'Day/Night', brand: 'Bend Side', title: 'Day/Night glasses', file: 5 },
  { pages: 10, tab: 'OPTICAL FRAMES', subcategory: 'Spaarkle Eyewear', brand: 'Spaarkle Eyewear', title: 'Spaarkle frame', file: 6 },
  { pages: 10, tab: 'SUNGLASSES', subcategory: 'Branded styles', brand: 'Mixed designer brands', brands: ['Tommy Hilfiger style', 'Prada style', 'Louis Vuitton style', 'Fendi style', 'Prada style', 'Prada style', 'Versace style', 'Cartier style', 'Maybach style', 'Maybach style'], title: 'Sunglasses model', file: 7 },
  { pages: 31, tab: 'BRANDED GOGGLES', subcategory: 'Branded styles', brand: 'Mixed designer brands', title: 'Goggle model', file: 8 }
];
const PRODUCTS = CATALOG_SOURCES.flatMap(source => Array.from({ length: source.pages }, (_, index) => ({
  id: source.file * 100 + index + 1,
  tab: index === 1 && source.file === 1 ? 'DAY / NIGHT' : source.tab,
  subcategory: index === 1 && source.file === 1 ? 'Day/Night' : source.subcategory,
  title: `${source.title} · Model ${String(index + 1).padStart(2, '0')}`,
  brand: source.brands?.[index] || source.brand,
  color: 'Other colour options on request',
  badge: source.subcategory,
  img: `catalog/items/item-${source.file * 100 + index + 1}.jpg`,
  sheet: index + 1,
  tryOn: source.tab === 'OPTICAL FRAMES'
    ? { frame: 'rectangle', color: 'black', tint: 'clear' }
    : source.tab === 'DAY / NIGHT'
      ? { frame: 'night', color: 'gunmetal', tint: 'night' }
      : source.tab === 'SUNGLASSES'
        ? { frame: 'aviator', color: 'black', tint: 'smoke' }
        : { frame: 'shield', color: 'black', tint: 'smoke' }
})));

/* The catalog and the lower try-on designs share one inventory source. */
const STORE_TRYON_ITEMS = PRODUCTS;

/* Calibrated auto-fit width/bridge multipliers per eyewear silhouette */
const FRAME_FIT_PRESETS = {
  aviator: { wMult: 1.07, yShift: 2.0 },
  round_metal: { wMult: 0.99, yShift: 1.1 },
  clubmaster: { wMult: 1.03, yShift: 0.4 },
  wayfarer: { wMult: 1.04, yShift: 0.7 },
  shield: { wMult: 1.14, yShift: 0.4 },
  cateye: { wMult: 1.06, yShift: -0.2 },
  round: { wMult: 0.96, yShift: 1.0 },
  rectangle: { wMult: 1.0, yShift: 0.5 },
  night: { wMult: 1.08, yShift: 1.3 }
};

const TRYON_COLORS = [
  { id: 'gold', name: '18K Gold', swatch: 'linear-gradient(135deg,#fef08a,#ca8a04,#713f12)', c0: '#FEF3C7', c1: '#D4AF37', c2: '#78580F', c3: '#FDE68A', hi: '#FFFBEB', edge: '#453008' },
  { id: 'black', name: 'Matte Black', swatch: 'linear-gradient(135deg,#475569,#181c24,#020617)', c0: '#4B5563', c1: '#181C24', c2: '#07090D', c3: '#2E3542', hi: '#9CA3AF', edge: '#000000' },
  { id: 'silver', name: 'Titanium', swatch: 'linear-gradient(135deg,#f8fafc,#94a3b8,#475569)', c0: '#FFFFFF', c1: '#CBD5E1', c2: '#475569', c3: '#E2E8F0', hi: '#FFFFFF', edge: '#1E293B' },
  { id: 'tortoise', name: 'Tortoise', swatch: 'linear-gradient(135deg,#d97706,#7c2d12,#1c1917)', c0: '#D97706', c1: '#7C2D12', c2: '#231208', c3: '#B45309', hi: '#FCD34D', edge: '#140903', isPattern: true },
  { id: 'rosegold', name: 'Rose Gold', swatch: 'linear-gradient(135deg,#fce7f3,#e2a2a8,#83434e)', c0: '#FCE7F3', c1: '#D9939B', c2: '#7A3D47', c3: '#F3C1C6', hi: '#FFF1F2', edge: '#4C2028' },
  { id: 'gunmetal', name: 'Gunmetal', swatch: 'linear-gradient(135deg,#94a3b8,#334155,#0f172a)', c0: '#CBD5E1', c1: '#475569', c2: '#0F172A', c3: '#64748B', hi: '#E2E8F0', edge: '#020617' }
];

const TRYON_TINTS = [
  { id: 'polarized', label: 'G-15 Green', swatch: 'linear-gradient(160deg,#122422,#3a5753)', top: '#132422', mid: '#2B4542', bot: '#46615E', oTop: 0.90, oMid: 0.82, oBot: 0.72, ar: '#94B5B0', mirror: false },
  { id: 'smoke', label: 'Smoke Grey', swatch: 'linear-gradient(160deg,#090a0d,#2f343d)', top: '#050608', mid: '#14171C', bot: '#2A2F37', oTop: 0.95, oMid: 0.88, oBot: 0.78, ar: '#E2E8F0', mirror: false },
  { id: 'blue_mirror', label: 'Blue Mirror', swatch: 'linear-gradient(160deg,#06b6d4,#1d4ed8,#0f172a)', top: '#0284C7', mid: '#1D4ED8', bot: '#22D3EE', oTop: 0.92, oMid: 0.86, oBot: 0.80, ar: '#E0F2FE', mirror: true },
  { id: 'fire_mirror', label: 'Fire Mirror', swatch: 'linear-gradient(160deg,#b91c1c,#f97316,#facc15)', top: '#991B1B', mid: '#EA580C', bot: '#FACC15', oTop: 0.92, oMid: 0.86, oBot: 0.80, ar: '#FEF3C7', mirror: true },
  { id: 'night', label: 'Night Yellow', swatch: 'linear-gradient(160deg,#ca8a04,#fde047)', top: '#CA8A04', mid: '#EAB308', bot: '#FEF08A', oTop: 0.52, oMid: 0.36, oBot: 0.25, ar: '#FEF9C3', mirror: false },
  { id: 'clear', label: 'Blue-Cut AR', swatch: 'linear-gradient(160deg,rgba(191,219,254,0.45),rgba(139,92,246,0.28))', top: '#DBEAFE', mid: '#E0E7FF', bot: '#F8FAFC', oTop: 0.22, oMid: 0.12, oBot: 0.14, ar: '#60A5FA', mirror: false }
];

const DEMO_FACES = [
  {
    name: 'Male Studio Portrait',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
    baseFit: { x: 50.2, y: 37.5, width: 37.5, angle: -1.5, yaw: 0 }
  },
  {
    name: 'Female Studio Portrait',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85',
    baseFit: { x: 49.5, y: 37.2, width: 34.5, angle: 0.8, yaw: 0 }
  },
  {
    name: 'Male Classic Portrait',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85',
    baseFit: { x: 50.0, y: 40.5, width: 35.0, angle: 0.5, yaw: 0 }
  }
];

/* ============================================================
   2. GLOBAL STATE & UTILITY HELPERS
   ============================================================ */
let activeTab = 'ALL';
let searchQuery = '';
let sortMode = 'featured';
let cart = [];
let promoApplied = false;
let currentSlide = 0;
let slideTimer = null;
let toastTimer = null;
let tryOnFilter = 'ALL';

let tryOnState = {
  productId: PRODUCTS[0]?.id || null,
  frameId: PRODUCTS[0]?.tryOn.frame || 'shield',
  color: PRODUCTS[0]?.tryOn.color || 'black',
  tintId: PRODUCTS[0]?.tryOn.tint || 'smoke',
  x: 50.2,
  y: 38.6,
  size: 37.1,
  offsetY: 0,
  angle: -1.5,
  yaw: 0,
  shadow: 75,
  baseFit: { ...DEMO_FACES[0].baseFit },
  activeDemoIdx: 0,
  isCustomUpload: false
};

/* Toast Notification (never uses alert() or confirm()) */
window.showToast = function(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('opacity-0', 'translate-y-4');
  el.classList.add('opacity-100', 'translate-y-0');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-4');
    el.classList.remove('opacity-100', 'translate-y-0');
  }, 2800);
};

/* Safe Clipboard Copy using execCommand (compatible with sandboxed iframes) */
window.copyCoupon = function(code) {
  try {
    const temp = document.createElement('textarea');
    temp.value = code;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    showToast(`Coupon "${code}" copied! Apply it in your bag.`);
  } catch (err) {
    showToast(`Use code "${code}" inside your bag for 10% off!`);
  }
};

/* Escape HTML safely for dynamic text insertion */
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ============================================================
   3. PHOTOREALISTIC SVG EYEWEAR ENGINE (Strict valid XML)
   ============================================================ */
function buildFrameSVG(frameId, colorId, tintId, uid = 'main', forExport = false) {
  const col = TRYON_COLORS.find(c => c.id === colorId) || TRYON_COLORS[0];
  const tint = TRYON_TINTS.find(t => t.id === tintId) || TRYON_TINTS[0];
  const s = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');

  const gMetal = `gm_${s}`;
  const gMetalH = `gmh_${s}`;
  const gTort = `gt_${s}`;
  const gLens = `gl_${s}`;
  const gRefl = `gr_${s}`;
  const gPad = `gp_${s}`;
  const cpL = `cpl_${s}`;
  const cpR = `cpr_${s}`;
  const cpShield = `cps_${s}`;
  const fStroke = col.isPattern ? `url(#${gTort})` : `url(#${gMetal})`;
  const fFill = col.isPattern ? `url(#${gTort})` : `url(#${gMetalH})`;
  const dimAttrs = forExport ? 'width="560" height="200"' : '';

  const nosePads = `
    <g opacity="0.95">
      <path d="M 119 42 C 122 46, 126 50, 128 53" fill="none" stroke="${col.c1}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M 161 42 C 158 46, 154 50, 152 53" fill="none" stroke="${col.c1}" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="127" cy="54" rx="3.4" ry="6.2" transform="rotate(-18 127 54)" fill="url(#${gPad})" stroke="rgba(255,255,255,0.55)" stroke-width="0.6"/>
      <ellipse cx="153" cy="54" rx="3.4" ry="6.2" transform="rotate(18 153 54)" fill="url(#${gPad})" stroke="rgba(255,255,255,0.55)" stroke-width="0.6"/>
    </g>`;

  const lensOverlay = (clipId, x1, x2) => `
    <g clip-path="url(#${clipId})">
      <path d="M ${x1} 0 L ${x1 + 36} 0 L ${x1 - 4} 100 L ${x1 - 40} 100 Z" fill="url(#${gRefl})" opacity="${tint.mirror ? 0.55 : 0.36}"/>
      <path d="M ${x2} 0 L ${x2 + 12} 0 L ${x2 - 22} 100 L ${x2 - 34} 100 Z" fill="rgba(255,255,255,${tint.mirror ? 0.35 : 0.16})"/>
      ${tint.mirror
        ? `<path d="M 0 58 Q 70 48 140 57 Q 210 66 280 53 L 280 100 L 0 100 Z" fill="${tint.ar}" opacity="0.16"/>
           <path d="M 0 58 Q 70 48 140 57 Q 210 66 280 53" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>`
        : `<ellipse cx="${x1 + 10}" cy="24" rx="22" ry="9" transform="rotate(-18 ${x1 + 10} 24)" fill="rgba(255,255,255,0.12)"/>`
      }
      <ellipse cx="${x2 - 12}" cy="80" rx="30" ry="12" fill="${tint.ar}" opacity="${tint.id === 'clear' ? 0.24 : 0.12}"/>
    </g>`;

  const etch = (uid === 'main' || forExport)
    ? `<text x="234" y="34" font-family="Arial,sans-serif" font-size="6" font-weight="700" fill="rgba(255,255,255,0.45)" letter-spacing="0.4" text-anchor="end">DEEP</text>`
    : '';

  const defs = `
    <defs>
      <linearGradient id="${gMetal}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${col.c0}"/>
        <stop offset="28%" stop-color="${col.c1}"/>
        <stop offset="56%" stop-color="${col.c2}"/>
        <stop offset="82%" stop-color="${col.c3}"/>
        <stop offset="100%" stop-color="${col.c0}"/>
      </linearGradient>
      <linearGradient id="${gMetalH}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${col.hi}"/>
        <stop offset="22%" stop-color="${col.c1}"/>
        <stop offset="68%" stop-color="${col.c2}"/>
        <stop offset="100%" stop-color="${col.c3}"/>
      </linearGradient>
      <pattern id="${gTort}" width="36" height="36" patternUnits="userSpaceOnUse">
        <rect width="36" height="36" fill="#2A1508"/>
        <ellipse cx="9" cy="10" rx="9" ry="5" transform="rotate(-24 9 10)" fill="#7C3410" opacity="0.88"/>
        <ellipse cx="26" cy="24" rx="10" ry="5.5" transform="rotate(28 26 24)" fill="#B45309" opacity="0.72"/>
        <ellipse cx="29" cy="8" rx="6" ry="3.5" transform="rotate(-15 29 8)" fill="#D97706" opacity="0.65"/>
        <ellipse cx="12" cy="28" rx="7" ry="4" transform="rotate(14 12 28)" fill="#451A03" opacity="0.9"/>
        <ellipse cx="20" cy="16" rx="4" ry="2.2" fill="#F59E0B" opacity="0.4"/>
      </pattern>
      <linearGradient id="${gLens}" x1="0%" y1="0%" x2="10%" y2="100%">
        <stop offset="0%" stop-color="${tint.top}" stop-opacity="${tint.oTop}"/>
        <stop offset="52%" stop-color="${tint.mid}" stop-opacity="${tint.oMid}"/>
        <stop offset="100%" stop-color="${tint.bot}" stop-opacity="${tint.oBot}"/>
      </linearGradient>
      <linearGradient id="${gRefl}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
        <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${gPad}" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.72)"/>
        <stop offset="65%" stop-color="rgba(226,232,240,0.42)"/>
        <stop offset="100%" stop-color="rgba(148,163,184,0.22)"/>
      </radialGradient>
    </defs>`;

  // Aviator Classic & Night Drive Pilot
  if (frameId === 'aviator' || frameId === 'night') {
    const lPath = 'M 25 27 C 46 18, 92 17, 114 25 C 122 29, 121 48, 114 63 C 103 83, 73 91, 47 84 C 24 77, 17 51, 25 27 Z';
    const rPath = 'M 255 27 C 234 18, 188 17, 166 25 C 158 29, 159 48, 166 63 C 177 83, 207 91, 233 84 C 256 77, 263 51, 255 27 Z';
    return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
      ${defs}
      <clipPath id="${cpL}"><path d="${lPath}"/></clipPath>
      <clipPath id="${cpR}"><path d="${rPath}"/></clipPath>
      <path d="M 8 24 L 22 26" stroke="${col.edge}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M 272 24 L 258 26" stroke="${col.edge}" stroke-width="4.5" stroke-linecap="round"/>
      ${nosePads}
      <path d="M 103 21 Q 140 15 177 21" fill="none" stroke="${col.edge}" stroke-width="5" stroke-linecap="round"/>
      <path d="M 103 20 Q 140 14 177 20" fill="none" stroke="${fFill}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M 103 19 Q 140 13 177 19" fill="none" stroke="${col.hi}" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>
      <path d="M 118 35 Q 140 24 162 35" fill="none" stroke="${col.edge}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M 118 34 Q 140 23 162 34" fill="none" stroke="${fFill}" stroke-width="2.9" stroke-linecap="round"/>
      ${frameId === 'night' ? `<rect x="115" y="13" width="50" height="4.5" rx="2.2" fill="${fStroke}" stroke="${col.edge}" stroke-width="0.8"/>` : ''}
      <path d="${lPath}" fill="url(#${gLens})"/>
      <path d="${rPath}" fill="url(#${gLens})"/>
      ${lensOverlay(cpL, 48, 86)}
      ${lensOverlay(cpR, 184, 224)}
      ${etch}
      <path d="${lPath}" fill="none" stroke="${col.edge}" stroke-width="4.8"/>
      <path d="${rPath}" fill="none" stroke="${col.edge}" stroke-width="4.8"/>
      <path d="${lPath}" fill="none" stroke="${fStroke}" stroke-width="3.2"/>
      <path d="${rPath}" fill="none" stroke="${fStroke}" stroke-width="3.2"/>
      <path d="M 28 28 C 48 19, 91 18, 112 26" fill="none" stroke="${col.hi}" stroke-width="0.95" opacity="0.85"/>
      <path d="M 168 26 C 189 18, 232 19, 252 28" fill="none" stroke="${col.hi}" stroke-width="0.95" opacity="0.85"/>
      <rect x="10" y="21" width="14" height="6.2" rx="2.5" fill="${fFill}" stroke="${col.edge}" stroke-width="0.9"/>
      <circle cx="14" cy="24.1" r="1.2" fill="${col.hi}"/>
      <rect x="256" y="21" width="14" height="6.2" rx="2.5" fill="${fFill}" stroke="${col.edge}" stroke-width="0.9"/>
      <circle cx="266" cy="24.1" r="1.2" fill="${col.hi}"/>
    </svg>`;
  }

  // Clubmaster Browline
  if (frameId === 'clubmaster') {
    const lLens = 'M 28 30 C 52 21, 96 22, 117 31 C 122 46, 116 74, 93 78 C 68 82, 34 79, 27 56 Z';
    const rLens = 'M 252 30 C 228 21, 184 22, 163 31 C 158 46, 164 74, 187 78 C 212 82, 246 79, 253 56 Z';
    const lBrow = 'M 14 23 C 38 11, 94 11, 121 24 C 123 30, 120 35, 115 35 C 94 26, 52 25, 29 36 C 24 38, 17 36, 14 29 Z';
    const rBrow = 'M 266 23 C 242 11, 186 11, 159 24 C 157 30, 160 35, 165 35 C 186 26, 228 25, 251 36 C 256 38, 263 36, 266 29 Z';
    return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
      ${defs}
      <clipPath id="${cpL}"><path d="${lLens}"/></clipPath>
      <clipPath id="${cpR}"><path d="${rLens}"/></clipPath>
      ${nosePads}
      <path d="M 119 34 Q 140 24 161 34" fill="none" stroke="#926F1A" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M 119 33 Q 140 23 161 33" fill="none" stroke="#FDE68A" stroke-width="1.3" stroke-linecap="round"/>
      <path d="${lLens}" fill="url(#${gLens})"/>
      <path d="${rLens}" fill="url(#${gLens})"/>
      ${lensOverlay(cpL, 52, 92)}
      ${lensOverlay(cpR, 186, 228)}
      ${etch}
      <path d="${lLens}" fill="none" stroke="#78580F" stroke-width="3.2"/>
      <path d="${rLens}" fill="none" stroke="#78580F" stroke-width="3.2"/>
      <path d="${lLens}" fill="none" stroke="#FDE68A" stroke-width="1.6"/>
      <path d="${rLens}" fill="none" stroke="#FDE68A" stroke-width="1.6"/>
      <path d="${lBrow}" fill="${fStroke}" stroke="${col.edge}" stroke-width="1.4"/>
      <path d="${rBrow}" fill="${fStroke}" stroke="${col.edge}" stroke-width="1.4"/>
      <path d="M 18 23 C 42 13, 94 13, 118 24" fill="none" stroke="${col.hi}" stroke-width="1.2" opacity="0.52"/>
      <path d="M 262 23 C 238 13, 186 13, 162 24" fill="none" stroke="${col.hi}" stroke-width="1.2" opacity="0.52"/>
      <circle cx="24" cy="24" r="1.8" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.5"/>
      <circle cx="29" cy="23.4" r="1.4" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.45"/>
      <circle cx="256" cy="24" r="1.8" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.5"/>
      <circle cx="251" cy="23.4" r="1.4" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.45"/>
      <rect x="8" y="22" width="10" height="6" rx="2" fill="${fFill}" stroke="${col.edge}" stroke-width="0.8"/>
      <rect x="262" y="22" width="10" height="6" rx="2" fill="${fFill}" stroke="${col.edge}" stroke-width="0.8"/>
    </svg>`;
  }

  // Wayfarer Classic (Glossy Black Acetate Silhouette with Silver Oval Rivets)
  if (frameId === 'wayfarer') {
    const lLens = 'M 31 25 C 58 20, 96 22, 117 28 C 122 43, 114 70, 96 76 C 70 81, 38 77, 31 61 C 26 47, 27 32, 31 25 Z';
    const rLens = 'M 249 25 C 222 20, 184 22, 163 28 C 158 43, 166 70, 184 76 C 210 81, 242 77, 249 61 C 254 47, 253 32, 249 25 Z';
    const outer = 'M 10 17 C 38 11, 96 12, 124 20 Q 140 25 156 20 C 184 12, 242 11, 270 17 L 269 30 L 260 36 C 259 56, 251 78, 226 83 C 196 89, 165 82, 157 59 C 152 46, 146 37, 140 37 C 134 37, 128 46, 123 59 C 115 82, 84 89, 54 83 C 29 78, 21 56, 20 36 L 11 30 Z';
    const wayfarerMark = (uid === 'main' || forExport)
      ? `<text x="171" y="39" font-family="Georgia,serif" font-style="italic" font-size="6.2" font-weight="700" fill="rgba(255,255,255,0.62)" letter-spacing="0.3" transform="rotate(-7 171 39)">DEEP P</text>`
      : '';
    return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
      ${defs}
      <clipPath id="${cpL}"><path d="${lLens}"/></clipPath>
      <clipPath id="${cpR}"><path d="${rLens}"/></clipPath>
      <path d="M 4 19 L 19 20 L 21 36 L 7 32 Z" fill="${col.edge}" opacity="0.92"/>
      <path d="M 276 19 L 261 20 L 259 36 L 273 32 Z" fill="${col.edge}" opacity="0.92"/>
      <path d="${outer}" fill="${fStroke}" stroke="${col.edge}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M 13 18 C 40 12.5, 95 13, 123 21 Q 140 26 157 21 C 185 13, 240 12.5, 267 18" fill="none" stroke="${col.hi}" stroke-width="1.45" opacity="0.65" stroke-linecap="round"/>
      <path d="M 21 63 C 28 79, 52 86, 86 82" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="0.9"/>
      <path d="M 259 63 C 252 79, 228 86, 194 82" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="0.9"/>
      <path d="${lLens}" fill="url(#${gLens})" stroke="${col.edge}" stroke-width="1.7"/>
      <path d="${rLens}" fill="url(#${gLens})" stroke="${col.edge}" stroke-width="1.7"/>
      ${lensOverlay(cpL, 50, 88)}
      ${lensOverlay(cpR, 184, 224)}
      ${wayfarerMark}
      <ellipse cx="19.5" cy="22.8" rx="4.2" ry="1.6" transform="rotate(6 19.5 22.8)" fill="#F8FAFC" stroke="#334155" stroke-width="0.45"/>
      <ellipse cx="260.5" cy="22.8" rx="4.2" ry="1.6" transform="rotate(-6 260.5 22.8)" fill="#F8FAFC" stroke="#334155" stroke-width="0.45"/>
    </svg>`;
  }

  // Sports Wrap Shield
  if (frameId === 'shield') {
    const shieldLens = 'M 18 22 C 74 12, 206 12, 262 22 C 266 42, 256 72, 232 76 C 202 82, 174 79, 155 64 C 149 58, 145 48, 140 48 C 135 48, 131 58, 125 64 C 106 79, 78 82, 48 76 C 24 72, 14 42, 18 22 Z';
    return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
      ${defs}
      <clipPath id="${cpShield}"><path d="${shieldLens}"/></clipPath>
      <path d="M 4 22 L 24 19 L 20 38 L 6 33 Z" fill="${fStroke}" stroke="${col.edge}" stroke-width="1.2"/>
      <path d="M 276 22 L 256 19 L 260 38 L 274 33 Z" fill="${fStroke}" stroke="${col.edge}" stroke-width="1.2"/>
      <path d="${shieldLens}" fill="url(#${gLens})" stroke="${col.edge}" stroke-width="2"/>
      ${lensOverlay(cpShield, 75, 195)}
      ${etch}
      <path d="M 14 20 C 74 9, 206 9, 266 20 L 264 28 C 206 18, 74 18, 16 28 Z" fill="${fStroke}" stroke="${col.edge}" stroke-width="1.3"/>
      <path d="M 18 21 C 74 11, 206 11, 262 21" fill="none" stroke="${col.hi}" stroke-width="1.15" opacity="0.65" stroke-linecap="round"/>
      <path d="M 129 48 C 134 45, 146 45, 151 48 L 147 59 C 143 56, 137 56, 133 59 Z" fill="${fFill}" stroke="${col.edge}" stroke-width="0.9"/>
      <circle cx="14" cy="25" r="1.4" fill="${col.hi}"/>
      <circle cx="266" cy="25" r="1.4" fill="${col.hi}"/>
    </svg>`;
  }

  // Cat-Eye Luxe Oversized Silhouette
  if (frameId === 'cateye') {
    const lLens = 'M 24 23 C 52 21, 96 27, 118 35 C 122 50, 112 75, 90 79 C 62 82, 34 73, 27 52 C 23 39, 21 29, 24 23 Z';
    const rLens = 'M 256 23 C 228 21, 184 27, 162 35 C 158 50, 168 75, 190 79 C 218 82, 246 73, 253 52 C 257 39, 259 29, 256 23 Z';
    const outer = 'M 5 11 C 34 11, 94 18, 124 28 Q 140 34 156 28 C 186 18, 246 11, 275 11 L 270 25 L 260 36 C 258 58, 244 79, 214 84 C 182 88, 160 76, 155 57 C 150 45, 145 39, 140 39 C 135 39, 130 45, 125 57 C 120 76, 98 88, 66 84 C 36 79, 22 58, 20 36 L 10 25 Z';
    return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
      ${defs}
      <clipPath id="${cpL}"><path d="${lLens}"/></clipPath>
      <clipPath id="${cpR}"><path d="${rLens}"/></clipPath>
      <path d="${outer}" fill="${fStroke}" stroke="${col.edge}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M 8 13 C 36 13, 94 20, 124 29 Q 140 35 156 29 C 186 20, 244 13, 272 13" fill="none" stroke="${col.hi}" stroke-width="1.35" opacity="0.62" stroke-linecap="round"/>
      <path d="${lLens}" fill="url(#${gLens})" stroke="${col.edge}" stroke-width="1.6"/>
      <path d="${rLens}" fill="url(#${gLens})" stroke="${col.edge}" stroke-width="1.6"/>
      ${lensOverlay(cpL, 48, 86)}
      ${lensOverlay(cpR, 184, 222)}
      ${etch}
      <circle cx="17" cy="18" r="1.7" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.45"/>
      <circle cx="22.5" cy="19.5" r="1.2" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.4"/>
      <circle cx="263" cy="18" r="1.7" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.45"/>
      <circle cx="257.5" cy="19.5" r="1.2" fill="#FDE68A" stroke="${col.edge}" stroke-width="0.4"/>
    </svg>`;
  }

  // Round Metal Classic (Delicate Gold Wire Panto Silhouette with Slate G-15 Glass)
  if (frameId === 'round_metal') {
    const lLens = 'M 42 46 C 42 21, 114 19, 118 46 C 122 72, 102 88, 79 88 C 55 88, 41 72, 42 46 Z';
    const rLens = 'M 238 46 C 238 21, 166 19, 162 46 C 158 72, 178 88, 201 88 C 225 88, 239 72, 238 46 Z';
    return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
      ${defs}
      <clipPath id="${cpL}"><path d="${lLens}"/></clipPath>
      <clipPath id="${cpR}"><path d="${rLens}"/></clipPath>
      <path d="M 10 34 L 39 36" stroke="${col.edge}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 10 33.5 L 39 35.5" stroke="${fFill}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M 270 34 L 241 36" stroke="${col.edge}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 270 33.5 L 241 35.5" stroke="${fFill}" stroke-width="1.5" stroke-linecap="round"/>
      <g opacity="0.96">
        <path d="M 118 44 C 121 48, 125 53, 126 58" fill="none" stroke="${col.c1}" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M 162 44 C 159 48, 155 53, 154 58" fill="none" stroke="${col.c1}" stroke-width="1.2" stroke-linecap="round"/>
        <ellipse cx="126" cy="59" rx="3.2" ry="6.2" transform="rotate(-14 126 59)" fill="url(#${gPad})" stroke="rgba(255,255,255,0.65)" stroke-width="0.6"/>
        <ellipse cx="154" cy="59" rx="3.2" ry="6.2" transform="rotate(14 154 59)" fill="url(#${gPad})" stroke="rgba(255,255,255,0.65)" stroke-width="0.6"/>
      </g>
      <path d="M 116 37 Q 140 24 164 37" fill="none" stroke="${col.edge}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 116 36.4 Q 140 23.4 164 36.4" fill="none" stroke="${fFill}" stroke-width="1.95" stroke-linecap="round"/>
      <path d="M 118 35.5 Q 140 22.8 162 35.5" fill="none" stroke="${col.hi}" stroke-width="0.7" opacity="0.85"/>
      <path d="${lLens}" fill="url(#${gLens})"/>
      <path d="${rLens}" fill="url(#${gLens})"/>
      ${lensOverlay(cpL, 58, 92)}
      ${lensOverlay(cpR, 184, 218)}
      <path d="${lLens}" fill="none" stroke="${col.edge}" stroke-width="3.5"/>
      <path d="${rLens}" fill="none" stroke="${col.edge}" stroke-width="3.5"/>
      <path d="${lLens}" fill="none" stroke="${fStroke}" stroke-width="2.2"/>
      <path d="${rLens}" fill="none" stroke="${fStroke}" stroke-width="2.2"/>
      <path d="M 48 31 C 62 21, 96 21, 111 32" fill="none" stroke="${col.hi}" stroke-width="0.75" opacity="0.9"/>
      <path d="M 169 32 C 184 21, 218 21, 232 31" fill="none" stroke="${col.hi}" stroke-width="0.75" opacity="0.9"/>
      <rect x="33" y="34" width="10" height="3.8" rx="1.5" fill="${fFill}" stroke="${col.edge}" stroke-width="0.65"/>
      <rect x="237" y="34" width="10" height="3.8" rx="1.5" fill="${fFill}" stroke="${col.edge}" stroke-width="0.65"/>
    </svg>`;
  }

  // Round Titanium
  if (frameId === 'round') {
    return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
      ${defs}
      <clipPath id="${cpL}"><circle cx="78" cy="50" r="37"/></clipPath>
      <clipPath id="${cpR}"><circle cx="202" cy="50" r="37"/></clipPath>
      ${nosePads}
      <path d="M 115 44 Q 140 28 165 44" fill="none" stroke="${col.edge}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M 115 43 Q 140 27 165 43" fill="none" stroke="${fFill}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M 116 42 Q 140 26 164 42" fill="none" stroke="${col.hi}" stroke-width="0.9" opacity="0.85"/>
      <circle cx="78" cy="50" r="37" fill="url(#${gLens})"/>
      <circle cx="202" cy="50" r="37" fill="url(#${gLens})"/>
      ${lensOverlay(cpL, 58, 92)}
      ${lensOverlay(cpR, 184, 218)}
      ${etch}
      <circle cx="78" cy="50" r="37" fill="none" stroke="${col.edge}" stroke-width="4.6"/>
      <circle cx="202" cy="50" r="37" fill="none" stroke="${col.edge}" stroke-width="4.6"/>
      <circle cx="78" cy="50" r="37" fill="none" stroke="${fStroke}" stroke-width="3"/>
      <circle cx="202" cy="50" r="37" fill="none" stroke="${fStroke}" stroke-width="3"/>
      <path d="M 48 29 A 37 37 0 0 1 108 29" fill="none" stroke="${col.hi}" stroke-width="0.95" opacity="0.85"/>
      <path d="M 172 29 A 37 37 0 0 1 232 29" fill="none" stroke="${col.hi}" stroke-width="0.95" opacity="0.85"/>
      <rect x="26" y="42" width="15" height="5" rx="2" fill="${fFill}" stroke="${col.edge}" stroke-width="0.8"/>
      <rect x="239" y="42" width="15" height="5" rx="2" fill="${fFill}" stroke="${col.edge}" stroke-width="0.8"/>
    </svg>`;
  }

  // Executive Optical Rectangle
  return `<svg viewBox="0 0 280 100" ${dimAttrs} xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
    ${defs}
    <clipPath id="${cpL}"><rect x="24" y="21" width="94" height="54" rx="13"/></clipPath>
    <clipPath id="${cpR}"><rect x="162" y="21" width="94" height="54" rx="13"/></clipPath>
    ${nosePads}
    <path d="M 118 39 Q 140 28 162 39" fill="none" stroke="${col.edge}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 118 38 Q 140 27 162 38" fill="none" stroke="${fFill}" stroke-width="4.2" stroke-linecap="round"/>
    <rect x="24" y="21" width="94" height="54" rx="13" fill="url(#${gLens})"/>
    <rect x="162" y="21" width="94" height="54" rx="13" fill="url(#${gLens})"/>
    ${lensOverlay(cpL, 52, 92)}
    ${lensOverlay(cpR, 186, 228)}
    ${etch}
    <rect x="24" y="21" width="94" height="54" rx="13" fill="none" stroke="${col.edge}" stroke-width="6.4"/>
    <rect x="162" y="21" width="94" height="54" rx="13" fill="none" stroke="${col.edge}" stroke-width="6.4"/>
    <rect x="24" y="21" width="94" height="54" rx="13" fill="none" stroke="${fStroke}" stroke-width="4.4"/>
    <rect x="162" y="21" width="94" height="54" rx="13" fill="none" stroke="${fStroke}" stroke-width="4.4"/>
    <line x1="36" y1="21.5" x2="106" y2="21.5" stroke="${col.hi}" stroke-width="1" opacity="0.75"/>
    <line x1="174" y1="21.5" x2="244" y2="21.5" stroke="${col.hi}" stroke-width="1" opacity="0.75"/>
    <rect x="8" y="30" width="17" height="6.8" rx="2.5" fill="${fFill}" stroke="${col.edge}" stroke-width="0.9"/>
    <line x1="11" y1="33.4" x2="22" y2="33.4" stroke="${col.hi}" stroke-width="1"/>
    <rect x="255" y="30" width="17" height="6.8" rx="2.5" fill="${fFill}" stroke="${col.edge}" stroke-width="0.9"/>
    <line x1="258" y1="33.4" x2="269" y2="33.4" stroke="${col.hi}" stroke-width="1"/>
  </svg>`;
}

/* ============================================================
   4. AI FACE LANDMARK ENGINE (Error-Free ESM + Fallbacks)
   ============================================================ */
let mpLandmarker = null;
let mpLoadingPromise = null;
let mpRunningMode = 'IMAGE';
let liveCameraActive = false;
let liveStream = null;
let liveRafId = null;
let lastLiveVideoTime = -1;
let smoothLivePose = null;

const MEDIAPIPE_ESM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MEDIAPIPE_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

function setTryOnStatus(text, tone = 'emerald') {
  const badge = document.getElementById('tryon-status-badge');
  if (!badge) return;
  const cls = tone === 'amber'
    ? 'border-amber-400/40 text-amber-300'
    : tone === 'sky'
      ? 'border-sky-400/40 text-sky-300'
      : 'border-emerald-400/35 text-emerald-300';
  const dot = tone === 'amber' ? 'bg-amber-400' : tone === 'sky' ? 'bg-sky-400' : 'bg-emerald-400';
  badge.className = `pointer-events-none absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border text-[11px] font-bold flex items-center gap-1.5 shadow-lg ${cls}`;
  badge.innerHTML = `<span class="w-2 h-2 rounded-full ${dot}"></span><span>${esc(text)}</span>`;
}

function flashAutoFitRing() {
  const el = document.getElementById('tryon-glasses');
  if (!el) return;
  el.classList.remove('tryon-fit-flash');
  void el.offsetWidth;
  el.classList.add('tryon-fit-flash');
}

async function loadFaceLandmarker(targetMode = 'IMAGE') {
  try {
    if (!mpLandmarker) {
      if (!mpLoadingPromise) {
        mpLoadingPromise = (async () => {
          const visionPkg = await import(MEDIAPIPE_ESM_URL);
          const FilesetResolver = visionPkg.FilesetResolver || (visionPkg.default && visionPkg.default.FilesetResolver);
          const FaceLandmarker = visionPkg.FaceLandmarker || (visionPkg.default && visionPkg.default.FaceLandmarker);
          if (!FilesetResolver || !FaceLandmarker) return null;
          const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
          const landmarker = await FaceLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: MEDIAPIPE_MODEL_URL, delegate: 'GPU' },
            runningMode: targetMode,
            numFaces: 1
          });
          mpRunningMode = targetMode;
          return landmarker;
        })().catch(async () => {
          // Silent CPU delegate fallback if GPU WebGL isn't available
          try {
            const visionPkg = await import(MEDIAPIPE_ESM_URL);
            const FilesetResolver = visionPkg.FilesetResolver || (visionPkg.default && visionPkg.default.FilesetResolver);
            const FaceLandmarker = visionPkg.FaceLandmarker || (visionPkg.default && visionPkg.default.FaceLandmarker);
            if (!FilesetResolver || !FaceLandmarker) return null;
            const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
            const landmarker = await FaceLandmarker.createFromOptions(fileset, {
              baseOptions: { modelAssetPath: MEDIAPIPE_MODEL_URL, delegate: 'CPU' },
              runningMode: targetMode,
              numFaces: 1
            });
            mpRunningMode = targetMode;
            return landmarker;
          } catch (e) {
            return null;
          }
        });
      }
      mpLandmarker = await mpLoadingPromise;
      if (!mpLandmarker) {
        mpLoadingPromise = null;
        return null;
      }
    }
    if (mpRunningMode !== targetMode) {
      await mpLandmarker.setOptions({ runningMode: targetMode });
      mpRunningMode = targetMode;
    }
    return mpLandmarker;
  } catch (err) {
    mpLoadingPromise = null;
    return null;
  }
}

function computeFacePoseFromLandmarks(lm, sourceEl, stageEl, isMirrored = false, isCenterCrop = false) {
  const W = stageEl.clientWidth || 1;
  const H = stageEl.clientHeight || 1;
  const nw = sourceEl.naturalWidth || sourceEl.videoWidth || W;
  const nh = sourceEl.naturalHeight || sourceEl.videoHeight || H;
  const imgRatio = nw / nh;
  const stageRatio = W / H;

  let rw = W, rh = H, ox = 0, oy = 0;
  if (imgRatio > stageRatio) {
    rh = H;
    rw = H * imgRatio;
    ox = (W - rw) / 2;
    oy = 0;
  } else {
    rw = W;
    rh = W / imgRatio;
    ox = 0;
    oy = isCenterCrop ? (H - rh) / 2 : 0;
  }

  const toPx = (pt) => ({
    x: ox + (isMirrored ? (1 - pt.x) : pt.x) * rw,
    y: oy + pt.y * rh
  });

  const leftCheek = toPx(lm[234]);
  const rightCheek = toPx(lm[454]);
  const leftEyeOut = toPx(lm[33]);
  const rightEyeOut = toPx(lm[263]);
  const glabella = toPx(lm[168]);
  const midBridge = toPx(lm[6]);
  const noseTip = toPx(lm[1]);

  const leX = Math.min(leftEyeOut.x, rightEyeOut.x);
  const leY = leftEyeOut.x < rightEyeOut.x ? leftEyeOut.y : rightEyeOut.y;
  const reX = Math.max(leftEyeOut.x, rightEyeOut.x);
  const reY = leftEyeOut.x < rightEyeOut.x ? rightEyeOut.y : leftEyeOut.y;

  const cx = (glabella.x * 0.45 + midBridge.x * 0.55);
  const cy = (glabella.y * 0.4 + midBridge.y * 0.6);

  const cheekDist = Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y);
  const eyeDist = Math.hypot(reX - leX, reY - leY);
  const baseWidthPx = Math.max(cheekDist * 1.07, eyeDist * 1.66);

  const angleDeg = Math.atan2(reY - leY, reX - leX) * (180 / Math.PI);
  const cheekMidX = (leftCheek.x + rightCheek.x) / 2;
  const yawRaw = (noseTip.x - cheekMidX) / (cheekDist || 1);
  const yawDeg = Math.max(-24, Math.min(24, yawRaw * 68));

  return {
    x: Math.max(12, Math.min(88, (cx / W) * 100)),
    y: Math.max(12, Math.min(88, (cy / H) * 100)),
    width: Math.max(18, Math.min(82, (baseWidthPx / W) * 100)),
    angle: Math.max(-25, Math.min(25, Number(angleDeg.toFixed(1)))),
    yaw: Number(yawDeg.toFixed(1))
  };
}

function applyBaseFitWithFrame(notify = false) {
  const fit = FRAME_FIT_PRESETS[tryOnState.frameId] || { wMult: 1, yShift: 0 };
  const bf = tryOnState.baseFit || DEMO_FACES[0].baseFit;

  tryOnState.x = bf.x;
  tryOnState.y = Math.max(10, Math.min(90, bf.y + fit.yShift));
  tryOnState.size = Math.max(18, Math.min(85, Number((bf.width * fit.wMult).toFixed(1))));
  tryOnState.angle = bf.angle;
  tryOnState.yaw = bf.yaw || 0;
  tryOnState.offsetY = 0;

  const sizeEl = document.getElementById('tryon-size');
  const offYEl = document.getElementById('tryon-offset-y');
  const angleEl = document.getElementById('tryon-angle');
  const sizeVal = document.getElementById('tryon-size-val');
  const offYVal = document.getElementById('tryon-offset-y-val');
  const angleVal = document.getElementById('tryon-angle-val');

  if (sizeEl) sizeEl.value = tryOnState.size;
  if (offYEl) offYEl.value = 0;
  if (angleEl) angleEl.value = tryOnState.angle;
  if (sizeVal) sizeVal.textContent = `${tryOnState.size}%`;
  if (offYVal) offYVal.textContent = '0%';
  if (angleVal) angleVal.textContent = `${tryOnState.angle}°`;

  updateTryOnOverlay();
  if (notify) flashAutoFitRing();
}

window.runAutoFit = async function(showUserFeedback = false) {
  if (liveCameraActive) {
    setTryOnStatus('Live AI Tracking Active', 'sky');
    return;
  }
  const img = document.getElementById('tryon-photo');
  const stage = document.getElementById('tryon-stage');
  const scanner = document.getElementById('tryon-scanner');
  const scanText = document.getElementById('tryon-scan-text');
  if (!img || !stage) return;

  if (!img.complete) {
    await new Promise((res) => { img.onload = res; img.onerror = res; });
  }

  if (scanner) {
    scanner.classList.remove('hidden');
    if (scanText) scanText.textContent = 'AI scanning eyes & bridge landmarks...';
  }
  setTryOnStatus('Scanning Face...', 'sky');

  let detected = false;
  try {
    const landmarker = await loadFaceLandmarker('IMAGE');
    if (landmarker && img.naturalWidth > 0) {
      const result = landmarker.detect(img);
      if (result && result.faceLandmarks && result.faceLandmarks.length > 0) {
        tryOnState.baseFit = computeFacePoseFromLandmarks(result.faceLandmarks[0], img, stage, false, false);
        detected = true;
        setTryOnStatus('AI Auto-Fit Locked', 'emerald');
        if (showUserFeedback) showToast('Face detected! Frame auto-fitted to your eyes.');
      }
    }
  } catch (err) {
    detected = false;
  }

  // Secondary Chromium Native FaceDetector API Fallback
  if (!detected && 'FaceDetector' in window && img.naturalWidth > 0) {
    try {
      const fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await fd.detect(img);
      if (faces && faces.length > 0) {
        const box = faces[0].boundingBox;
        const W = stage.clientWidth || 1;
        const H = stage.clientHeight || 1;
        const nw = img.naturalWidth || W;
        const nh = img.naturalHeight || H;
        const r = Math.max(W / nw, H / nh);
        const ox = (W - nw * r) / 2;
        tryOnState.baseFit = {
          x: ((ox + (box.x + box.width / 2) * r) / W) * 100,
          y: (((box.y + box.height * 0.37) * r) / H) * 100,
          width: Math.max(22, Math.min(76, ((box.width * r * 0.96) / W) * 100)),
          angle: 0,
          yaw: 0
        };
        detected = true;
        setTryOnStatus('Auto-Fit Applied', 'emerald');
        if (showUserFeedback) showToast('Face detected & frame auto-fitted!');
      }
    } catch (fdErr) {}
  }

  if (!detected) {
    if (!tryOnState.isCustomUpload && DEMO_FACES[tryOnState.activeDemoIdx]) {
      tryOnState.baseFit = { ...DEMO_FACES[tryOnState.activeDemoIdx].baseFit };
      setTryOnStatus('Auto-Fit Calibrated', 'emerald');
      if (showUserFeedback) showToast('Calibrated fit applied cleanly to portrait!');
    } else {
      tryOnState.baseFit = { x: 50, y: 40, width: 42, angle: 0, yaw: 0 };
      setTryOnStatus('Drag To Fine-Tune', 'amber');
      if (showUserFeedback) showToast('Auto-centered! Drag frame slightly onto your eyes if needed.');
    }
  }

  setTimeout(() => {
    if (scanner) scanner.classList.add('hidden');
    applyBaseFitWithFrame(true);
  }, showUserFeedback ? 280 : 100);
};

/* Live Camera Auto-Fit Tracking */
function stopLiveCamera() {
  liveCameraActive = false;
  if (liveRafId) {
    cancelAnimationFrame(liveRafId);
    liveRafId = null;
  }
  if (liveStream) {
    liveStream.getTracks().forEach(t => t.stop());
    liveStream = null;
  }
  const video = document.getElementById('tryon-video');
  const photo = document.getElementById('tryon-photo');
  const glasses = document.getElementById('tryon-glasses');
  const label = document.getElementById('tryon-camera-label');
  if (video) { video.classList.add('hidden'); video.srcObject = null; }
  if (photo) photo.classList.remove('hidden');
  if (glasses) glasses.classList.remove('is-live');
  if (label) label.textContent = 'Live Camera';
  smoothLivePose = null;
  setTryOnStatus('Auto-Fit Ready', 'emerald');
}

window.toggleLiveCamera = async function() {
  if (liveCameraActive) {
    stopLiveCamera();
    applyBaseFitWithFrame(true);
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Live camera not supported here — please upload your photo!');
    return;
  }
  try {
    setTryOnStatus('Starting Camera...', 'sky');
    liveStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    const video = document.getElementById('tryon-video');
    const photo = document.getElementById('tryon-photo');
    const glasses = document.getElementById('tryon-glasses');
    const label = document.getElementById('tryon-camera-label');
    if (!video || !photo || !glasses) {
      stopLiveCamera();
      return;
    }

    video.srcObject = liveStream;
    await video.play();
    photo.classList.add('hidden');
    video.classList.remove('hidden');
    glasses.classList.add('is-live');
    if (label) label.textContent = 'Stop Camera';
    liveCameraActive = true;
    showToast('Live Camera on! Loading AI face tracking...');

    const landmarker = await loadFaceLandmarker('VIDEO');
    if (!landmarker) {
      setTryOnStatus('Manual Live Mode', 'amber');
      showToast('AI tracking unavailable offline — drag frame manually.');
      return;
    }
    setTryOnStatus('Live AI Tracking Locked', 'sky');
    const stage = document.getElementById('tryon-stage');

    const loop = () => {
      if (!liveCameraActive || !stage) return;
      if (video.readyState >= 2 && video.currentTime !== lastLiveVideoTime) {
        lastLiveVideoTime = video.currentTime;
        try {
          const res = landmarker.detectForVideo(video, performance.now());
          if (res && res.faceLandmarks && res.faceLandmarks.length > 0) {
            const rawPose = computeFacePoseFromLandmarks(res.faceLandmarks[0], video, stage, true, true);
            if (!smoothLivePose) {
              smoothLivePose = { ...rawPose };
            } else {
              smoothLivePose.x += (rawPose.x - smoothLivePose.x) * 0.35;
              smoothLivePose.y += (rawPose.y - smoothLivePose.y) * 0.35;
              smoothLivePose.width += (rawPose.width - smoothLivePose.width) * 0.32;
              smoothLivePose.angle += (rawPose.angle - smoothLivePose.angle) * 0.32;
              smoothLivePose.yaw += (rawPose.yaw - smoothLivePose.yaw) * 0.25;
            }
            const fit = FRAME_FIT_PRESETS[tryOnState.frameId] || { wMult: 1, yShift: 0 };
            tryOnState.x = smoothLivePose.x;
            tryOnState.y = smoothLivePose.y + fit.yShift;
            tryOnState.size = smoothLivePose.width * fit.wMult;
            tryOnState.angle = smoothLivePose.angle;
            tryOnState.yaw = smoothLivePose.yaw;
            updateTryOnOverlay();
          }
        } catch (e) {}
      }
      liveRafId = requestAnimationFrame(loop);
    };
    loop();
  } catch (err) {
    stopLiveCamera();
    showToast('Camera permission denied or unavailable. Upload a photo instead!');
  }
};

/* ============================================================
   5. VIRTUAL TRY-ON UI CONTROLS, DRAG & HD PNG EXPORT
   ============================================================ */
window.setTryOnFilter = function(tab) {
  tryOnFilter = tab;
  document.querySelectorAll('.tryon-filter-btn').forEach(btn => {
    const isActive = btn.dataset.tofilter === tab;
    btn.className = isActive
      ? 'tryon-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors bg-emerald-400 text-[#07090F] border-emerald-400'
      : 'tryon-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors bg-white/[0.03] text-slate-300 border-white/10 hover:border-white/30';
  });
  renderTryOnControls();
};

function renderTryOnControls() {
  const frameGrid = document.getElementById('tryon-frame-grid');
  const countEl = document.getElementById('tryon-design-count');
  const colorWrap = document.getElementById('tryon-color-swatches');
  const tintWrap = document.getElementById('tryon-lens-tints');
  if (!frameGrid || !colorWrap || !tintWrap) return;

  const visibleItems = tryOnFilter === 'ALL'
    ? STORE_TRYON_ITEMS
    : STORE_TRYON_ITEMS.filter(p => p.tab === tryOnFilter);

  if (countEl) {
    countEl.textContent = `${visibleItems.length} ${visibleItems.length === 1 ? 'Design' : 'Designs'} · Try Free`;
  }

  /* Render only actual store eyewear photo cards — zero prices shown */
  frameGrid.innerHTML = visibleItems.map(p => {
    const active = tryOnState.productId === p.id;
    const fbBrand = encodeURIComponent(p.brand);
    return `
      <button onclick="selectTryOnProduct(${p.id})" class="p-2 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${active ? 'tryon-thumb-active' : 'bg-white/[0.03] border-white/10 hover:border-white/30 hover:bg-white/[0.06]'}">
        <div class="w-20 h-14 shrink-0 rounded-xl bg-white overflow-hidden border border-white/15 shadow-sm relative">
          <img src="${p.img}" onerror="this.onerror=null;this.src='https://placehold.co/160x112/f8fafc/0f172a?text=${fbBrand}';" alt="${esc(p.title)}" class="w-full h-full object-cover object-center" loading="lazy" />
          ${active ? `<span class="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white shadow"></span>` : ''}
        </div>
        <div class="min-w-0">
          <p class="text-[11px] font-bold leading-tight line-clamp-2 ${active ? 'text-emerald-300' : 'text-white'}">${esc(p.title)}</p>
          <p class="text-[10px] text-slate-400 font-medium mt-0.5 truncate">${esc(p.brand)}</p>
        </div>
      </button>`;
  }).join('');

  colorWrap.innerHTML = TRYON_COLORS.map(c => {
    const active = tryOnState.color === c.id;
    return `
      <button onclick="selectTryOnColor('${c.id}')" class="flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition-all ${active ? 'border-emerald-400 bg-emerald-400/15 text-white shadow' : 'border-white/15 bg-white/[0.03] text-slate-300 hover:border-white/35'}">
        <span class="w-4 h-4 rounded-full border border-white/40 shrink-0" style="background:${c.swatch}"></span>
        <span class="truncate">${esc(c.name)}</span>
      </button>`;
  }).join('');

  tintWrap.innerHTML = TRYON_TINTS.map(t => {
    const active = tryOnState.tintId === t.id;
    return `
      <button onclick="selectTryOnTint('${t.id}')" class="flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] font-bold transition-all ${active ? 'bg-emerald-400 text-[#07090F] border-emerald-400' : 'bg-white/[0.03] text-slate-300 border-white/15 hover:border-white/35'}">
        <span class="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0" style="background:${t.swatch}"></span>
        <span class="truncate">${esc(t.label)}</span>
      </button>`;
  }).join('');

  updateTryOnOverlay();
}

function updateTryOnOverlay() {
  const holder = document.getElementById('tryon-svg-holder');
  const glassesEl = document.getElementById('tryon-glasses');
  const nameEl = document.getElementById('tryon-selected-name');
  const brandEl = document.getElementById('tryon-selected-brand');
  const thumbEl = document.getElementById('tryon-selected-thumb');
  if (!holder || !glassesEl) return;

  const activeItem = STORE_TRYON_ITEMS.find(p => p.id === tryOnState.productId) || STORE_TRYON_ITEMS[0];
  holder.innerHTML = buildFrameSVG(tryOnState.frameId, tryOnState.color, tryOnState.tintId, 'main');
  if (activeItem) {
    if (nameEl) nameEl.textContent = activeItem.title;
    if (brandEl) brandEl.textContent = `${activeItem.brand} · ${activeItem.tab}`;
    if (thumbEl) {
      thumbEl.onerror = () => {
        thumbEl.onerror = null;
        thumbEl.src = `https://placehold.co/160x110/ffffff/0f172a?text=${encodeURIComponent(activeItem.brand)}`;
      };
      thumbEl.src = activeItem.img;
      thumbEl.alt = activeItem.title;
    }
  }

  const shadowAlpha = tryOnState.shadow / 100;
  holder.style.filter = `drop-shadow(0px 6px 5px rgba(0,0,0,${(0.45 * shadowAlpha).toFixed(2)})) drop-shadow(0px 14px 16px rgba(0,0,0,${(0.32 * shadowAlpha).toFixed(2)}))`;

  const finalY = tryOnState.y + (tryOnState.offsetY || 0);
  glassesEl.style.left = `${tryOnState.x}%`;
  glassesEl.style.top = `${finalY}%`;
  glassesEl.style.width = `${tryOnState.size}%`;
  glassesEl.style.transform = `translate(-50%, -50%) perspective(700px) rotate(${tryOnState.angle}deg) rotateY(${tryOnState.yaw || 0}deg)`;
}

window.selectTryOnProduct = function(productId) {
  const p = STORE_TRYON_ITEMS.find(x => x.id === productId);
  if (!p || !p.tryOn) return;
  tryOnState.productId = p.id;
  tryOnState.frameId = p.tryOn.frame;
  tryOnState.color = p.tryOn.color;
  tryOnState.tintId = p.tryOn.tint;
  renderTryOnControls();
  if (!liveCameraActive) applyBaseFitWithFrame(true);
};

window.selectTryOnFrame = function(frameId) {
  const match = STORE_TRYON_ITEMS.find(x => x.tryOn && x.tryOn.frame === frameId);
  if (match) window.selectTryOnProduct(match.id);
};

window.selectTryOnColor = function(colorId) {
  tryOnState.color = colorId;
  renderTryOnControls();
  flashAutoFitRing();
};

window.selectTryOnTint = function(tintId) {
  tryOnState.tintId = tintId;
  renderTryOnControls();
};

window.tryOnProduct = function(productId) {
  const p = STORE_TRYON_ITEMS.find(x => x.id === productId);
  if (!p || !p.tryOn) return;
  tryOnState.productId = p.id;
  tryOnState.frameId = p.tryOn.frame;
  tryOnState.color = p.tryOn.color;
  tryOnState.tintId = p.tryOn.tint;
  tryOnFilter = 'ALL';
  document.querySelectorAll('.tryon-filter-btn').forEach(btn => {
    const isActive = btn.dataset.tofilter === 'ALL';
    btn.className = isActive
      ? 'tryon-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors bg-emerald-400 text-[#07090F] border-emerald-400'
      : 'tryon-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors bg-white/[0.03] text-slate-300 border-white/10 hover:border-white/30';
  });
  renderTryOnControls();
  const el = document.getElementById('try-on');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => {
    if (!liveCameraActive) applyBaseFitWithFrame(true);
  }, 360);
  showToast(`Auto-fitted "${p.title}" in Virtual Try-On!`);
};

window.openTryOnProductDetails = function() {
  if (!tryOnState.productId) return;
  const product = STORE_TRYON_ITEMS.find(item => item.id === tryOnState.productId);
  if (!product) return;
  const message = `Namaste Deep Optical! I tried the ${product.brand} ${product.title} style in the virtual try-on. Please help me find a matching available frame and share its price.`;
  window.open(`https://wa.me/917340996524?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
};

window.addTryOnPairToCart = function() {
  window.openTryOnProductDetails();
};

window.updateTryOnTransform = function() {
  const sizeEl = document.getElementById('tryon-size');
  const offEl = document.getElementById('tryon-offset-y');
  const angleEl = document.getElementById('tryon-angle');
  const shadowEl = document.getElementById('tryon-shadow');
  if (!sizeEl || !offEl || !angleEl || !shadowEl) return;

  tryOnState.size = Number(sizeEl.value);
  tryOnState.offsetY = Number(offEl.value);
  tryOnState.angle = Number(angleEl.value);
  tryOnState.shadow = Number(shadowEl.value);

  const sv = document.getElementById('tryon-size-val');
  const ov = document.getElementById('tryon-offset-y-val');
  const av = document.getElementById('tryon-angle-val');
  const shv = document.getElementById('tryon-shadow-val');
  if (sv) sv.textContent = `${tryOnState.size}%`;
  if (ov) ov.textContent = `${tryOnState.offsetY > 0 ? '+' : ''}${tryOnState.offsetY}%`;
  if (av) av.textContent = `${tryOnState.angle}°`;
  if (shv) shv.textContent = `${tryOnState.shadow}%`;
  updateTryOnOverlay();
};

window.resetTryOnPosition = function() {
  if (liveCameraActive) return;
  tryOnState.offsetY = 0;
  tryOnState.shadow = 75;
  const shEl = document.getElementById('tryon-shadow');
  const shVal = document.getElementById('tryon-shadow-val');
  if (shEl) shEl.value = 75;
  if (shVal) shVal.textContent = '75%';
  applyBaseFitWithFrame(true);
  showToast('Re-centered with Auto-Fit!');
};

window.handleTryOnUpload = function(e) {
  const file = e.target && e.target.files ? e.target.files[0] : null;
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Please upload a valid image file.');
    e.target.value = '';
    return;
  }
  if (liveCameraActive) stopLiveCamera();

  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = document.getElementById('tryon-photo');
    if (!img) return;
    tryOnState.isCustomUpload = true;
    img.setAttribute('crossorigin', 'anonymous');
    img.onload = () => runAutoFit(true);
    img.src = ev.target.result;
  };
  reader.onerror = () => showToast('Could not read that image. Please try another photo.');
  reader.readAsDataURL(file);
  e.target.value = '';
};

window.setDemoPhoto = function(idx) {
  const face = DEMO_FACES[idx];
  if (!face) return;
  if (liveCameraActive) stopLiveCamera();
  tryOnState.activeDemoIdx = idx;
  tryOnState.isCustomUpload = false;
  tryOnState.baseFit = { ...face.baseFit };

  document.querySelectorAll('.demo-face-btn').forEach((btn, i) => {
    btn.classList.toggle('border-emerald-400', i === idx);
    btn.classList.toggle('border-white/20', i !== idx);
  });

  const img = document.getElementById('tryon-photo');
  if (!img) return;
  img.onload = () => {
    applyBaseFitWithFrame(true);
    setTryOnStatus('Auto-Fit Calibrated', 'emerald');
  };
  img.src = face.url;
};

window.downloadTryOnSnapshot = function() {
  const stage = document.getElementById('tryon-stage');
  const photo = document.getElementById('tryon-photo');
  const video = document.getElementById('tryon-video');
  if (!stage || !photo || !video) return;

  const usingLive = liveCameraActive && video.readyState >= 2;
  const sourceEl = usingLive ? video : photo;
  const nw = sourceEl.naturalWidth || sourceEl.videoWidth || 0;
  const nh = sourceEl.naturalHeight || sourceEl.videoHeight || 0;
  if (!nw || !nh) {
    showToast('Image is still loading — please try again in a moment.');
    return;
  }

  const canvas = document.createElement('canvas');
  const w = Math.max(640, stage.clientWidth * 2);
  const h = Math.max(480, stage.clientHeight * 2);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    showToast('Export unavailable on this browser.');
    return;
  }

  const imgRatio = nw / nh;
  const stageRatio = w / h;
  let dw = w, dh = h, dx = 0, dy = 0;
  if (imgRatio > stageRatio) {
    dw = h * imgRatio;
    dx = (w - dw) / 2;
  } else {
    dh = w / imgRatio;
    dy = usingLive ? (h - dh) / 2 : 0;
  }

  try {
    ctx.save();
    if (usingLive) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(sourceEl, dx, dy, dw, dh);
    ctx.restore();
  } catch (drawErr) {
    showToast('Upload your own photo first to save your look!');
    return;
  }

  const svgStr = buildFrameSVG(tryOnState.frameId, tryOnState.color, tryOnState.tintId, 'export', true);
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const frameImg = new Image();

  frameImg.onload = () => {
    try {
      const fw = (tryOnState.size / 100) * w;
      const fh = fw * (100 / 280);
      const cx = (tryOnState.x / 100) * w;
      const cy = ((tryOnState.y + (tryOnState.offsetY || 0)) / 100) * h;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((tryOnState.angle * Math.PI) / 180);
      ctx.shadowColor = `rgba(0,0,0,${(0.45 * (tryOnState.shadow / 100)).toFixed(2)})`;
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 10;
      ctx.drawImage(frameImg, -fw / 2, -fh / 2, fw, fh);
      ctx.restore();

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `deep-opticals-${tryOnState.frameId}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Saved your fitted look in HD PNG!');
    } catch (taintErr) {
      showToast('Upload your own photo to download a clean PNG look!');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  frameImg.onerror = () => {
    URL.revokeObjectURL(url);
    showToast('Could not render frame export. Please try again.');
  };

  frameImg.src = url;
};

/* Drag & Drop Frame Interaction (Mouse + Touch) */
(function initTryOnDrag() {
  const stage = document.getElementById('tryon-stage');
  const glasses = document.getElementById('tryon-glasses');
  if (!stage || !glasses) return;

  let dragging = false;
  const moveFromEvent = (clientX, clientY) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = ((clientX - rect.left) / rect.width) * 100;
    const py = ((clientY - rect.top) / rect.height) * 100;
    tryOnState.x = Math.max(8, Math.min(92, px));
    tryOnState.y = Math.max(8, Math.min(92, py)) - (tryOnState.offsetY || 0);
    updateTryOnOverlay();
  };

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    glasses.classList.remove('is-dragging');
  };

  glasses.addEventListener('mousedown', (e) => {
    dragging = true;
    glasses.classList.add('is-dragging');
    e.preventDefault();
  });
  window.addEventListener('mousemove', (e) => {
    if (dragging) moveFromEvent(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', endDrag);

  glasses.addEventListener('touchstart', (e) => {
    dragging = true;
    glasses.classList.add('is-dragging');
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('touchmove', (e) => {
    if (!dragging || !e.touches || !e.touches[0]) return;
    moveFromEvent(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });
  window.addEventListener('touchend', endDrag);

  glasses.addEventListener('dblclick', () => runAutoFit(true));
})();

/* ============================================================
   6. HERO SLIDER
   ============================================================ */
function renderSlide() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  slides.forEach((s, idx) => s.classList.toggle('active', idx === currentSlide));
  dots.forEach((d, idx) => {
    d.classList.toggle('w-8', idx === currentSlide);
    d.classList.toggle('bg-emerald-400', idx === currentSlide);
    d.classList.toggle('w-2.5', idx !== currentSlide);
    d.classList.toggle('bg-white/25', idx !== currentSlide);
  });
}

window.goToSlide = function(i) {
  const slides = document.querySelectorAll('.hero-slide');
  if (!slides.length) return;
  currentSlide = (i + slides.length) % slides.length;
  renderSlide();
  restartSlideTimer();
};
window.nextSlide = function() { window.goToSlide(currentSlide + 1); };
window.prevSlide = function() { window.goToSlide(currentSlide - 1); };

function restartSlideTimer() {
  if (slideTimer) clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length > 1) {
      currentSlide = (currentSlide + 1) % slides.length;
      renderSlide();
    }
  }, 6500);
}

/* ============================================================
   7. MULTI-BRAND PRODUCT CATALOG, FILTER, SORT & SEARCH
   ============================================================ */
window.renderProducts = function() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const q = searchQuery.trim().toLowerCase();
  const brandSelect = document.getElementById('brand-select');
  const subcategorySelect = document.getElementById('subcategory-select');
  const currentBrand = brandSelect ? brandSelect.value : '';
  const currentSubcategory = subcategorySelect ? subcategorySelect.value : '';
  const brands = [...new Set(PRODUCTS.filter(p => activeTab === 'ALL' || p.tab === activeTab).map(p => p.brand))].sort();
  const subcategories = [...new Set(PRODUCTS.filter(p => activeTab === 'ALL' || p.tab === activeTab).map(p => p.subcategory))].sort();
  if (brandSelect) {
    brandSelect.innerHTML = '<option value="">All brands</option>' + brands.map(brand => `<option value="${esc(brand)}">${esc(brand)}</option>`).join('');
    brandSelect.value = brands.includes(currentBrand) ? currentBrand : '';
  }
  if (subcategorySelect) {
    subcategorySelect.innerHTML = '<option value="">All styles</option>' + subcategories.map(category => `<option value="${esc(category)}">${esc(category)}</option>`).join('');
    subcategorySelect.value = subcategories.includes(currentSubcategory) ? currentSubcategory : '';
  }
  let list = PRODUCTS.filter(p => {
    const matchTab = activeTab === 'ALL' || p.tab === activeTab;
    const matchBrand = !brandSelect || !brandSelect.value || p.brand === brandSelect.value;
    const matchSubcategory = !subcategorySelect || !subcategorySelect.value || p.subcategory === subcategorySelect.value;
    const matchSearch = !q ||
      p.title.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.color.toLowerCase().includes(q) ||
      p.tab.toLowerCase().includes(q) ||
      p.badge.toLowerCase().includes(q);
    return matchTab && matchBrand && matchSubcategory && matchSearch;
  });

  if (!list.length) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center rounded-3xl bg-white/[0.03] border border-white/10">
        <p class="font-display font-bold text-lg text-white">No eyewear found</p>
        <p class="text-xs text-slate-400 mt-1">Try a different brand or clear your search filter.</p>
        <button onclick="resetCatalogFilters()" class="mt-4 px-5 py-2.5 rounded-xl bg-emerald-400 text-[#07090F] text-xs font-extrabold">Show All Frames</button>
      </div>`;
    return;
  }

  grid.innerHTML = list.map(p => `
      <article class="product-card group rounded-3xl bg-white/[0.04] border border-white/10 overflow-hidden flex flex-col justify-between">
        <div class="card-sheen relative aspect-[4/3] bg-gradient-to-br from-stone-100 via-white to-slate-200 p-3 overflow-hidden">
          <img src="${p.img}" alt="${esc(p.title)} — ${esc(p.brand)}" class="w-full h-full object-contain rounded-2xl group-hover:scale-[1.02] transition-transform duration-500" loading="lazy" />
          <div class="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            <span class="px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-emerald-400/35 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wide">${esc(p.badge)}</span>
          </div>
        </div>

        <div class="p-4 flex-1 flex flex-col justify-between">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-widest text-emerald-400">${esc(p.brand)}</p>
            <h3 class="font-display font-bold text-sm text-white mt-0.5 leading-snug">${esc(p.title)}</h3>
            <p class="text-[11px] text-slate-400 mt-0.5">${esc(p.color)}</p>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="font-display font-extrabold text-sm text-white">${p.price != null ? `₹${Number(p.price).toLocaleString('en-IN')}` : 'Price on request'}</span>
            <span class="text-[10px] font-bold ${Number.isInteger(p.stock) ? (p.stock > 0 ? 'text-emerald-300' : 'text-rose-300') : 'text-amber-300'}">${Number.isInteger(p.stock) ? (p.stock > 0 ? `${p.stock} in stock` : 'Out of stock') : 'Check availability'}</span>
          </div>
        </div>

        <div class="px-4 pb-4 flex gap-2">
          <button onclick="requestCatalogProduct(${p.id})" ${Number.isInteger(p.stock) && p.stock < 1 ? 'disabled' : ''} class="flex-1 py-2.5 rounded-xl ${Number.isInteger(p.stock) && p.stock < 1 ? 'bg-slate-700 text-slate-300 cursor-not-allowed' : 'bg-emerald-400 hover:bg-emerald-300 text-[#07090F]'} text-xs font-extrabold transition-colors">${Number.isInteger(p.stock) && p.stock < 1 ? 'Out of stock' : 'Order / Ask on WhatsApp'}</button>
        </div>
      </article>`).join('');
};

window.requestCatalogProduct = function(productId) {
  const product = PRODUCTS.find(item => item.id === productId);
  if (!product) return;
  pendingOrderFromCart = false;
  openOrderForm([{ productId: product.id, quantity: 1 }]);
};

let pendingOrderItems = [];
let pendingOrderFromCart = false;
window.openOrderForm = function(items) {
  pendingOrderItems = items;
  const modal = document.getElementById('customer-order-modal');
  const summary = document.getElementById('customer-order-summary');
  const error = document.getElementById('customer-order-error');
  if (!modal || !summary) return;
  summary.textContent = items.map(i => { const p = PRODUCTS.find(x => x.id === Number(i.productId)); return `${p?.title || 'Product'} × ${i.quantity}`; }).join(' · ');
  if (error) error.textContent = '';
  modal.classList.remove('hidden');
};
window.closeOrderForm = function() { document.getElementById('customer-order-modal')?.classList.add('hidden'); pendingOrderFromCart = false; };

document.getElementById('customer-order-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = new FormData(form);
  const submittedCartOrder = pendingOrderFromCart;
  const submit = form.querySelector('[type="submit"]');
  const error = document.getElementById('customer-order-error');
  submit.disabled = true; submit.textContent = 'Submitting…'; error.textContent = '';
  const whatsappTab = window.open('about:blank', '_blank');
  try {
    const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customer: { name: fields.get('name'), phone: fields.get('phone'), address: fields.get('address') }, items: pendingOrderItems }) });
    const data = await response.json();
    if (!response.ok) { const error = new Error(data.error || 'Could not submit order.'); error.status = response.status; throw error; }
    const itemLines = pendingOrderItems.map(i => { const p = PRODUCTS.find(x => x.id === Number(i.productId)); return `${p?.brand || ''} ${p?.title || ''} x${i.quantity}`; });
    const message = `Namaste Deep Optical! Order request ${data.orderId}\nCustomer: ${fields.get('name')}\nPhone: ${fields.get('phone')}\n${fields.get('address') ? `Address: ${fields.get('address')}\n` : ''}${itemLines.join('\n')}\nPlease confirm price and delivery.`;
    if (whatsappTab) whatsappTab.location.href = `https://wa.me/917340996524?text=${encodeURIComponent(message)}`;
    closeOrderForm(); form.reset();
    if (submittedCartOrder) { cart = []; promoApplied = false; updateCartUI(); }
    if (Array.isArray(data.products)) { /* server may include refreshed stock in future */ }
    showToast(`Order request saved: ${data.orderId}`);
  } catch (err) {
    if (err.status === 503) {
      const lines = pendingOrderItems.map(i => { const p = PRODUCTS.find(x => x.id === Number(i.productId)); return `${p?.brand || ''} ${p?.title || ''} x${i.quantity}`; });
      const message = `Namaste Deep Optical! I want to order:\nCustomer: ${fields.get('name')}\nPhone: ${fields.get('phone')}\n${fields.get('address') ? `Address: ${fields.get('address')}\n` : ''}${lines.join('\n')}\nPlease confirm price and availability.`;
      if (whatsappTab) whatsappTab.location.href = `https://wa.me/917340996524?text=${encodeURIComponent(message)}`;
      else window.open(`https://wa.me/917340996524?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      closeOrderForm(); form.reset();
      if (submittedCartOrder) { cart = []; promoApplied = false; updateCartUI(); }
      showToast('Cloud order log is not connected yet; order details opened in WhatsApp.');
    } else {
      if (whatsappTab) whatsappTab.close();
      error.textContent = err.message;
    }
  }
  finally { submit.disabled = false; submit.textContent = 'Submit order request'; }
});

window.loadBackendCatalog = async function() {
  try {
    const response = await fetch('/api/products', { cache: 'no-store' });
    if (!response.ok) return;
    const saved = await response.json();
    if (!Array.isArray(saved)) return;
    const merged = saved.map(p => {
      const previous = PRODUCTS.find(x => Number(x.id) === Number(p.id));
      const tab = p.category || p.tab || previous?.tab || 'GOGGLES';
      const tryOn = tab === 'OPTICAL FRAMES' ? { frame: 'rectangle', color: 'black', tint: 'clear' }
        : tab === 'DAY / NIGHT' ? { frame: 'night', color: 'gunmetal', tint: 'night' }
        : tab === 'SUNGLASSES' ? { frame: 'aviator', color: 'black', tint: 'smoke' }
        : { frame: 'shield', color: 'black', tint: 'smoke' };
      return { ...previous, ...p, tab, img: p.image || p.img || previous?.img, badge: p.badge || p.subcategory, tryOn, price: p.price ?? undefined };
    });
    PRODUCTS.splice(0, PRODUCTS.length, ...merged);
    renderProducts(); renderTryOnControls();
  } catch (error) { console.info('Backend is offline; using the bundled catalog.', error); }
};

window.handleBrandFilter = function() { renderProducts(); };

window.switchTab = function(tab, shouldScroll = false) {
  activeTab = tab;
  document.querySelectorAll('.cat-tab').forEach(btn => {
    const isActive = btn.dataset.tab === tab;
    btn.className = isActive
      ? 'cat-tab px-4 py-2.5 rounded-xl text-xs font-extrabold border transition-all bg-emerald-400 text-[#07090F] border-emerald-400'
      : 'cat-tab px-4 py-2.5 rounded-xl text-xs font-bold border transition-all bg-white/[0.04] text-slate-300 border-white/10 hover:border-white/30';
  });
  renderProducts();
  if (shouldScroll) {
    const sec = document.getElementById('bestsellers');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

window.handleSort = function(mode) {
  sortMode = mode;
  renderProducts();
};

window.toggleSearch = function() {
  const bar = document.getElementById('search-bar');
  const input = document.getElementById('search-input');
  if (!bar) return;
  bar.classList.toggle('hidden');
  if (!bar.classList.contains('hidden') && input) input.focus();
};

window.handleSearch = function(val) {
  searchQuery = val || '';
  activeTab = 'ALL';
  document.querySelectorAll('.cat-tab').forEach(btn => {
    const isActive = btn.dataset.tab === 'ALL';
    btn.className = isActive
      ? 'cat-tab px-4 py-2.5 rounded-xl text-xs font-extrabold border transition-all bg-emerald-400 text-[#07090F] border-emerald-400'
      : 'cat-tab px-4 py-2.5 rounded-xl text-xs font-bold border transition-all bg-white/[0.04] text-slate-300 border-white/10 hover:border-white/30';
  });
  renderProducts();
};

window.quickSearch = function(term) {
  const bar = document.getElementById('search-bar');
  const input = document.getElementById('search-input');
  if (bar) bar.classList.remove('hidden');
  if (input) input.value = term;
  handleSearch(term);
  const sec = document.getElementById('bestsellers');
  if (sec) sec.scrollIntoView({ behavior: 'smooth' });
};

window.clearSearchAndClose = function() {
  const bar = document.getElementById('search-bar');
  const input = document.getElementById('search-input');
  if (input) input.value = '';
  if (bar) bar.classList.add('hidden');
  searchQuery = '';
  renderProducts();
};

window.resetCatalogFilters = function() {
  searchQuery = '';
  sortMode = 'featured';
  const input = document.getElementById('search-input');
  const sortEl = document.getElementById('sort-select');
  const brandSelect = document.getElementById('brand-select');
  const subcategorySelect = document.getElementById('subcategory-select');
  if (input) input.value = '';
  if (sortEl) sortEl.value = 'featured';
  if (brandSelect) brandSelect.value = '';
  if (subcategorySelect) subcategorySelect.value = '';
  switchTab('ALL');
};

window.toggleMobileMenu = function() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('hidden');
};

/* ============================================================
   8. SHOPPING BAG / CART DRAWER & PROMO CODE
   ============================================================ */
window.toggleCart = function() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (!drawer || !backdrop) return;
  const isClosed = drawer.classList.contains('translate-x-full');
  drawer.classList.toggle('translate-x-full', !isClosed);
  backdrop.classList.toggle('hidden', !isClosed);
};

window.addToCart = function(productId) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ ...p, qty: 1 });

  updateCartUI();
  const badge = document.getElementById('cart-count');
  if (badge) {
    badge.classList.add('scale-125');
    setTimeout(() => badge.classList.remove('scale-125'), 220);
  }
  showToast(`Added "${p.title}" to your bag!`);
};

window.changeQty = function(productId, delta) {
  const idx = cart.findIndex(item => item.id === productId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartUI();
};

window.applyPromo = function() {
  const input = document.getElementById('promo-input');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (code === 'DEEP10') {
    promoApplied = true;
    updateCartUI();
    showToast('DEEP10 applied! Extra 10% discount unlocked.');
  } else {
    promoApplied = false;
    updateCartUI();
    showToast('Invalid code. Try "DEEP10" for 10% off!');
  }
};

function updateCartUI() {
  const itemsEl = document.getElementById('cart-items');
  const countEl = document.getElementById('cart-count');
  const subEl = document.getElementById('cart-subtotal');
  const discRow = document.getElementById('cart-discount-row');
  const discEl = document.getElementById('cart-discount');
  const totalEl = document.getElementById('cart-total');

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const grandTotal = subtotal - discount;

  if (countEl) countEl.textContent = String(totalItems);
  if (subEl) subEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  if (discRow) discRow.classList.toggle('hidden', !promoApplied || subtotal === 0);
  if (discEl) discEl.textContent = `-₹${discount.toLocaleString('en-IN')}`;
  if (totalEl) totalEl.textContent = `₹${grandTotal.toLocaleString('en-IN')}`;

  if (!itemsEl) return;
  if (!cart.length) {
    itemsEl.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-14 px-4">
        <div class="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mb-3">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </div>
        <p class="font-display font-bold text-base text-white">Your bag is empty</p>
        <p class="text-xs text-slate-400 mt-1">Explore frames or try them on live before adding!</p>
      </div>`;
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-3">
      <img src="${item.img}" onerror="this.onerror=null;this.src='https://placehold.co/120x120/0d121d/34d399?text=DO';" alt="${esc(item.title)}" class="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#07090F]" />
      <div class="min-w-0 flex-1">
        <p class="text-[10px] font-bold uppercase tracking-wider text-emerald-400 truncate">${esc(item.brand)}</p>
        <p class="font-display font-bold text-xs text-white truncate">${esc(item.title)}</p>
        <p class="text-xs font-extrabold text-slate-200 mt-0.5">₹${(item.price * item.qty).toLocaleString('en-IN')}</p>
      </div>
      <div class="flex items-center gap-1.5 bg-[#07090F] rounded-xl border border-white/10 p-1">
        <button onclick="changeQty(${item.id}, -1)" class="w-6 h-6 rounded-lg hover:bg-white/10 text-slate-200 text-xs font-bold">−</button>
        <span class="w-5 text-center text-xs font-bold text-white">${item.qty}</span>
        <button onclick="changeQty(${item.id}, 1)" class="w-6 h-6 rounded-lg hover:bg-white/10 text-slate-200 text-xs font-bold">+</button>
      </div>
    </div>`).join('');
}

window.checkoutWhatsApp = function() {
  if (!cart.length) {
    showToast('Add eyewear to your bag first!');
    return;
  }
  pendingOrderFromCart = true;
  openOrderForm(cart.map(item => ({ productId: item.id, quantity: item.qty })));
};

window.completeCheckout = function() {
  if (!cart.length) {
    showToast('Your bag is empty — pick a frame first!');
    return;
  }
  pendingOrderFromCart = true;
  openOrderForm(cart.map(item => ({ productId: item.id, quantity: item.qty })));
};

/* ============================================================
   9. QUICK-VIEW & STORE LOCATOR MODALS
   ============================================================ */
window.openQuickView = function(productId) {
  const p = PRODUCTS.find(x => x.id === productId);
  const modal = document.getElementById('quickview-modal');
  if (!p || !modal) return;

  const qvImg = document.getElementById('qv-img');
  if (qvImg) {
    qvImg.src = p.img;
    qvImg.alt = p.title;
  }
  const qvBadge = document.getElementById('qv-badge');
  const qvBrand = document.getElementById('qv-brand');
  const qvTitle = document.getElementById('qv-title');
  const qvColor = document.getElementById('qv-color');
  const qvPrice = document.getElementById('qv-price');
  const qvOld = document.getElementById('qv-old-price');
  const addBtn = document.getElementById('qv-add-btn');
  const tryBtn = document.getElementById('qv-try-btn');

  if (qvBadge) qvBadge.textContent = p.badge;
  if (qvBrand) qvBrand.textContent = p.brand;
  if (qvTitle) qvTitle.textContent = p.title;
  if (qvColor) qvColor.textContent = `Finish: ${p.color}`;
  if (qvPrice) qvPrice.textContent = `₹${p.price.toLocaleString('en-IN')}`;
  if (qvOld) qvOld.textContent = p.oldPrice ? `₹${p.oldPrice.toLocaleString('en-IN')}` : '';

  if (addBtn) addBtn.onclick = () => { addToCart(p.id); closeQuickView(); };
  if (tryBtn) {
    if (p.tryOn) {
      tryBtn.classList.remove('hidden');
      tryBtn.onclick = () => { closeQuickView(); tryOnProduct(p.id); };
    } else {
      tryBtn.classList.add('hidden');
    }
  }
  modal.classList.remove('hidden');
};

window.closeQuickView = function() {
  const modal = document.getElementById('quickview-modal');
  if (modal) modal.classList.add('hidden');
};

window.openStoreModal = function() {
  const modal = document.getElementById('store-modal');
  if (modal) modal.classList.remove('hidden');
};

window.closeStoreModal = function() {
  const modal = document.getElementById('store-modal');
  if (modal) modal.classList.add('hidden');
};

window.handleNewsletter = function(e) {
  e.preventDefault();
  const input = document.getElementById('newsletter-email');
  if (input) input.value = '';
  showToast('Welcome to Deep Opticals VIP! Use code DEEP10 for 10% off.');
};

/* ============================================================
   10. LENS COMPARISON SLIDER
   ============================================================ */
window.updateLensSlider = function(val) {
  const pct = Math.max(0, Math.min(100, Number(val)));
  const overlay = document.getElementById('lens-overlay');
  const handle = document.getElementById('lens-handle');
  if (overlay) overlay.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
  if (handle) handle.style.left = `${pct}%`;
};

/* ============================================================
   11. SCROLL PROGRESS, REVEAL & COUNT-UP STATS
   ============================================================ */
function initScrollFX() {
  const progressBar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? window.scrollY / max : 0;
    progressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, pct))})`;
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

    let counted = false;
    const statsEl = document.getElementById('stats-section');
    if (statsEl) {
      const statsObs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !counted) {
          counted = true;
          document.querySelectorAll('.counter').forEach(counter => {
            const target = Number(counter.dataset.target || 0);
            const start = performance.now();
            const duration = 1400;
            const tick = (now) => {
              const p = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - p, 3);
              counter.textContent = Math.round(target * eased).toLocaleString('en-IN');
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
          statsObs.disconnect();
        }
      }, { threshold: 0.25 });
      statsObs.observe(statsEl);
    }
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }
}

/* ============================================================
   12. LIVE THREE.JS 3D GOLD-RIM AVIATOR HERO BACKGROUND
   ============================================================ */
function initHero3D() {
  const canvas = document.getElementById('hero-3d-canvas');
  const heroSection = document.getElementById('hero');
  if (!canvas || !heroSection || typeof THREE === 'undefined') return;

  try {
    const scene = new THREE.Scene();
    const width = heroSection.clientWidth || window.innerWidth;
    const height = heroSection.clientHeight || 620;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 8.2);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const goldLight = new THREE.DirectionalLight(0xfde68a, 1.8);
    goldLight.position.set(5, 6, 7);
    scene.add(goldLight);

    const emeraldLight = new THREE.PointLight(0x34d399, 2.2, 24);
    emeraldLight.position.set(-5, -2, 5);
    scene.add(emeraldLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.4, 22);
    rimLight.position.set(4, -3, -4);
    scene.add(rimLight);

    // Procedural 3D Branded Aviator Sunglasses Model
    const shadesGroup = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.92, roughness: 0.18 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x064e3b,
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide
    });

    // Build Left & Right Metallic Rims + Polarized Lenses
    [-1.38, 1.38].forEach((xPos) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 16, 48), goldMat);
      rim.scale.set(1.08, 0.9, 1);
      rim.position.set(xPos, 0, 0);
      shadesGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.93, 40), lensMat);
      lens.scale.set(1.08, 0.9, 1);
      lens.position.set(xPos, 0, 0);
      shadesGroup.add(lens);
    });

    // Double Aviator Brow Bar + Curved Lower Bridge
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.25, 16), goldMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, 0.72, 0.05);
    shadesGroup.add(topBar);

    const midBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 16), goldMat);
    midBar.rotation.z = Math.PI / 2;
    midBar.position.set(0, 0.34, 0.07);
    shadesGroup.add(midBar);

    // Side Temple Arms extending backward
    [-2.38, 2.38].forEach((xPos) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.8, 12), goldMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(xPos, 0.32, -1.35);
      shadesGroup.add(arm);
    });

    shadesGroup.position.set(2.1, -0.1, 0);
    shadesGroup.scale.setScalar(1.05);
    scene.add(shadesGroup);

    // Subtle Depth Particle Field
    const particleCount = 130;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x34d399, size: 0.045, transparent: true, opacity: 0.55 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Mouse Parallax
    let targetRx = 0, targetRy = -0.35;
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRy = nx * 0.65 - 0.25;
      targetRx = ny * 0.35;
    });

    const resizeHandler = () => {
      const w = heroSection.clientWidth || window.innerWidth;
      const h = heroSection.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      shadesGroup.position.x = w < 1024 ? 0 : 2.1;
      shadesGroup.scale.setScalar(w < 640 ? 0.72 : (w < 1024 ? 0.9 : 1.05));
    };
    window.addEventListener('resize', resizeHandler);
    resizeHandler();

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      shadesGroup.position.y = Math.sin(t * 0.9) * 0.18;
      shadesGroup.rotation.y += (targetRy + Math.sin(t * 0.5) * 0.18 - shadesGroup.rotation.y) * 0.05;
      shadesGroup.rotation.x += (targetRx - shadesGroup.rotation.x) * 0.05;
      particles.rotation.y = t * 0.03;
      renderer.render(scene, camera);
    };
    animate();
  } catch (err) {
    // Silently degrade if WebGL is unavailable on device
  }
}

/* Escape Key Handler to Close Overlays Cleanly */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const drawer = document.getElementById('cart-drawer');
  if (drawer && !drawer.classList.contains('translate-x-full')) toggleCart();
  closeQuickView();
  closeStoreModal();
  const mobile = document.getElementById('mobile-menu');
  if (mobile) mobile.classList.add('hidden');
  const sbar = document.getElementById('search-bar');
  if (sbar) sbar.classList.add('hidden');
});

/* Safe Startup Sequence */
function initAppUI() {
  // Render the catalog first so a try-on or animation setup issue cannot leave products blank.
  renderProducts();
  loadBackendCatalog();
  renderTryOnControls();
  applyBaseFitWithFrame(false);
  updateCartUI();
  initScrollFX();
  restartSlideTimer();
}

// The catalog markup is already in the document because this script loads at the end of the page.
renderProducts();
loadBackendCatalog();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAppUI);
} else {
  initAppUI();
}

window.addEventListener('load', () => {
  initHero3D();
});
