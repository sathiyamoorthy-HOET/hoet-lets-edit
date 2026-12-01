// Icon style ICO-01…11: ONE style for every icon in the video (editor, 1 Dec 2026), single choice. Never emoji.
// Graphics (charts, stats) have their own separate choice in graphics.mjs. Colours follow the shared palette (--a = highlight).

const ICONS = [
  '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  '<path d="M6 4h12M6 9h12M6 4h3a5 5 0 0 1 0 10H6l9 7"/>',
  '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  '<path d="M12 2c4 3 6 7 5 12l-3 3h-4l-3-3c-1-5 1-9 5-12z"/><circle cx="12" cy="9" r="2"/><path d="M8.5 17.5 6 21M15.5 17.5 18 21"/>',
];

// Padding in cqw: a % padding is measured against the row, not the tile.
const TILE = 'padding:3.6cqw;border-radius:24%';
export const iconStyles = [
  ['Line', 'color:#fff', ''],
  ['Bold line', 'color:var(--a)', 'stroke-width:3'],
  ['Filled', 'color:var(--a)', 'fill:currentColor;stroke-width:1.2'],
  ['Duotone', 'color:#fff', 'fill:var(--a);fill-opacity:.4'],
  ['Glass tile', `color:#fff;${TILE};background:rgba(255,255,255,.13);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.4)`, ''],
  ['Neon line', 'color:var(--a);filter:drop-shadow(0 0 .1em var(--a)) drop-shadow(0 0 .35em var(--a))', ''],
  ['Circle badge', 'color:var(--c1);padding:4cqw;border-radius:50%;background:var(--a)', ''],
  ['Solid tile', `color:#111;${TILE};background:#fff`, ''],
  ['Gradient tile', `color:#fff;${TILE};background:linear-gradient(135deg,var(--c2),var(--c3))`, ''],
  ['Ring outline', 'color:#fff;padding:3.6cqw;border-radius:50%;border:.7cqw solid var(--a)', ''],
  ['Sticker', `color:#111;${TILE};background:#fff;box-shadow:.12em .12em 0 var(--a);transform:rotate(-4deg)`, 'stroke-width:2.4'],
].map(([name, wrap, svg]) => ({ name, wrap, svg }));

export const iconSet = style => `<div class="ig">${ICONS.map((paths, i) =>
  `<div class="ico" style="${style.wrap};animation-delay:${(i * 0.12).toFixed(2)}s"><svg viewBox="0 0 24 24" style="${style.svg}">${paths}</svg></div>`).join('')}</div>`;

export const ICON_CSS = `
.ig{position:absolute;left:6%;right:6%;top:46%;display:grid;grid-template-columns:repeat(3,1fr);gap:6cqw 3cqw;justify-items:center}
.ico{width:22cqw;height:22cqw;box-sizing:border-box;font-size:16cqw;display:block;animation:pop 3.2s infinite both}
.ico svg{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}`;
