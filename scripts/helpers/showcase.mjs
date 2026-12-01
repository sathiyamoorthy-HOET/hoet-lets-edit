// Showcase motions SH-01…30 for the style-sample page (editor request, 1 Dec 2026).
// Style refs (recreated from their descriptions, no assets copied): Jitter "Orbit: Cards", "Orbit: Social Media Showreel", "Blur: Swirl".
// Pure CSS, sized in cqw (the card's width), coloured by the shared palette (--c1..--c3), cards show the editor's clip frame (--img).

// Card labels = the things the script mentions (tools, brands, features), passed as --items; these are the fallback.
let WORDS = ['Plan', 'Build', 'Grow', 'Launch', 'Scale', 'Win', 'Learn', 'Earn', 'Hire', 'Lead'];
const sc = (i, style = '') => `<i class="sc" style="${style}"><b>${WORDS[i % WORDS.length]}</b></i>`;
const times = n => Array.from({ length: n }, (_, i) => i);
const ICONS = ['★', '◆', '●', '▲', '✦', '■', '⬢', '✚'];
const esc = text => String(text).replace(/[&<>"']/gu, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Flip cards (editor favourite, kept first): one card per item the script mentions. Faces: image (clip frame), icon or logo (wordmark tile;
// the build uses the real logo file). layout row | grid | col, axis Y (side flip) or X (top flip), reveal = start face-down.
function flip(n, { face = 'image', layout = 'row', axis = 'Y', stagger = 0.25, reveal = false } = {}) {
  const per = layout === 'grid' ? Math.ceil(Math.sqrt(n)) : layout === 'col' ? 1 : n;
  const cw = Math.min(26, Math.floor(92 / per) - 3);
  const front = i => face === 'icon' ? `<i class="sc fa ic" style="--cw:${cw}cqw"><span>${ICONS[i % ICONS.length]}</span></i>`
    : face === 'logo' ? `<i class="sc fa lg" style="--cw:${cw}cqw"><span>${WORDS[i % WORDS.length]}</span></i>`
    : `<i class="sc fa" style="--cw:${cw}cqw"></i>`;
  const back = i => `<i class="sc fb" style="--cw:${cw}cqw;transform:rotate${axis}(180deg)"><b>${WORDS[i % WORDS.length]}</b></i>`;
  const cards = times(n).map(i => `<div class="flp" style="--cw:${cw}cqw;animation:flip${axis} 3.6s ease-in-out infinite ${(i * stagger).toFixed(2)}s${reveal ? ';animation-direction:reverse' : ''}">${front(i)}${back(i)}</div>`).join('');
  const grid = layout === 'grid' ? `display:grid;grid-template-columns:repeat(${per},auto)` : layout === 'col' ? 'display:flex;flex-direction:column' : 'display:flex';
  return `<div class="tz" style="${grid};gap:3cqw">${cards}</div>`;
}

// Orbit with every card facing the camera: the plane is tilted, the ring spins in it, each card spins back.
function orbit(n, { tilt = 70, axis = 'X', r = 30, dur = 10, rev = false, cw = 20, pill = false } = {}) {
  const dir = rev ? -1 : 1;
  const cards = times(n).map(i => {
    const a = i * 360 / n;
    const inner = pill ? `<i class="pl">${WORDS[i % WORDS.length]}</i>` : sc(i, `--cw:${cw}cqw`);
    return `<div class="ow" style="transform:rotate(${a}deg) translateY(-${r}cqw) rotate(${-a}deg)">` +
      `<div class="ow" style="--t:rotate${axis}(${-tilt}deg);--d:${-dir};animation:oin ${dur}s linear infinite">${inner}</div></div>`;
  }).join('');
  return `<div class="orb" style="--t:rotate${axis}(${tilt}deg);--d:${dir};animation:oring ${dur}s linear infinite">${cards}</div>`;
}

const ring = (n, { r = 34, tilt = -10, dur = 12, cw = 20, step = false } = {}) =>
  `<div class="orb" style="transform:rotateX(${tilt}deg)"><div class="ow" style="animation:${step ? 'cstep' : 'cspin'} ${dur}s ${step ? 'ease-in-out' : 'linear'} infinite">` +
  times(n).map(i => `<div class="ow" style="transform:rotateY(${i * 360 / n}deg) translateZ(${r}cqw)">${sc(i, `--cw:${cw}cqw`)}</div>`).join('') + '</div></div>';

const strip = (n, anim, cw, dur, vertical = false) =>
  `<div class="mqi${vertical ? ' v' : ''}" style="animation:${anim} ${dur}s linear infinite">` +
  times(n * 2).map(i => sc(i, `--cw:${cw}cqw;position:relative;left:0;top:0;flex:none`)).join('') + '</div>';

const title = t => `<div class="ttl">${t}</div>`;

// [name, html, overFootage] — overFootage: true = plays on the clip frame, false = on the palette background.
// Blur options (swirl, distortion, zoom, whip, focus, glass wipe, blob) were dropped by the editor, 1 Dec 2026.
export function showcase(t, items) {
  if (items?.length) WORDS = items.slice(0, 8).map(esc);
  const n = items?.length ? WORDS.length : 3;
  return [
  ['Flip cards', flip(n), false],
  ['Flip icons', flip(n, { face: 'icon' }), false],
  ['Flip logos', flip(n, { face: 'logo' }), false],
  ['Flip grid', flip(Math.max(n, 4), { layout: 'grid' }), false],
  ['Flip vertical', flip(n, { axis: 'X' }), false],
  ['Flip column', flip(n, { face: 'icon', layout: 'col', axis: 'X' }), false],
  ['Flip cascade', flip(n, { face: 'logo', stagger: 0.6 }), false],
  ['Flip reveal', flip(n, { reveal: true }), false],
  ['Flip icon grid', flip(Math.max(n, 4), { face: 'icon', layout: 'grid' }), false],
  ['Flip logo column', flip(n, { face: 'logo', layout: 'col', axis: 'X' }), false],
  ['Flip logo reveal', flip(n, { face: 'logo', reveal: true }), false],
  ['Orbit cards', orbit(6), false],
  ['Orbit around title', title(t) + orbit(6, { tilt: 74, r: 34, cw: 16 }), false],
  ['Wheel', orbit(6, { tilt: 0, r: 28, dur: 14, cw: 16 }), false],
  ['Steep orbit', orbit(6, { tilt: 82, r: 34 }), false],
  ['Mini orbit', orbit(10, { r: 34, cw: 12, dur: 16 }), false],
  ['Double orbit', orbit(5, { r: 20, cw: 13 }) + orbit(7, { r: 38, cw: 12, rev: true, tilt: 64, dur: 14 }), false],
  ['Phone orbit', `<div class="ph"></div>` + orbit(6, { tilt: 74, r: 32, pill: true }), false],
  ['Slow reverse orbit', orbit(5, { rev: true, dur: 16, r: 32 }), false],
  ['Vertical orbit', orbit(6, { axis: 'Y', tilt: 70, r: 34, cw: 18 }), false],
  ['Label orbit', title(t) + orbit(8, { tilt: 72, r: 36, pill: true, dur: 14 }), false],
  ['Cylinder ring', ring(8, { r: 40, cw: 18 }), false],
  ['Tilted cylinder', `<div class="tz" style="transform:rotate(-12deg)">${ring(8, { r: 40, cw: 18, tilt: -18 })}</div>`, false],
  ['Step carousel', ring(6, { r: 34, cw: 22, step: true, tilt: 0, dur: 9 }), false],
  ['Card deck shuffle', times(4).map(i => sc(i, `--cw:30cqw;animation:deck 6s ease-in-out infinite ${-i * 1.5}s`)).join(''), false],
  ['Fan spread', times(5).map(i => sc(i, `--cw:24cqw;transform-origin:50% 120%;animation:fan${i} 4s ease-in-out infinite`)).join(''), false],
  ['Spiral in', `<div class="tz" style="animation:spiral 5s ease-in infinite">${orbit(6, { tilt: 0, r: 30, cw: 16, dur: 5 })}</div>`, false],
  ['Tilted marquee', `<div class="tz" style="transform:rotateX(24deg) rotate(-10deg)">${strip(6, 'mqL', 22, 12)}</div>`, false],
  ['Double marquee', `<div class="tz col" style="transform:rotate(-14deg)">${strip(6, 'mqL', 20, 12)}${strip(6, 'mqR', 20, 12)}</div>`, false],
  ['Showreel columns', `<div class="tz row" style="transform:rotateX(18deg) rotate(12deg) scale(1.2)">${strip(5, 'mqU', 24, 10, true)}${strip(5, 'mqD', 24, 10, true)}${strip(5, 'mqU', 24, 12, true)}</div>`, false],
  ['Grid wave', `<div class="tz grid4" style="transform:rotateX(32deg) rotate(-16deg)">${times(12).map(i => sc(i, `--cw:16cqw;position:relative;left:0;top:0;animation:wave 3s ease-in-out infinite ${((i % 4) + Math.floor(i / 4)) * 0.15}s`)).join('')}</div>`, false],
  ['Tunnel zoom', times(8).map(i => sc(i, `--cw:22cqw;--x:${[-30, 26, -12, 34, -36, 8, 30, -22][i]}cqw;--y:${[-24, -30, 28, 16, 8, -40, 36, 34][i]}cqw;animation:tunnel 4.8s linear infinite ${-i * 0.6}s`)).join(''), false],
  ['Photo drop', times(5).map(i => sc(i, `--cw:26cqw;--r:${[-8, 6, -3, 10, -5][i]}deg;--x:${[-14, 12, -4, 16, 0][i]}cqw;border:1.2cqw solid #fff;border-bottom-width:5cqw;animation:drop 5s cubic-bezier(.2,.8,.3,1.2) infinite ${i * 0.3}s`)).join(''), false],
  ].map(([name, html, overFootage]) => ({ name, html: `<div class="st">${html}</div>`, overFootage }));
}

const fanKeys = times(5).map(i => `@keyframes fan${i}{0%,12%{transform:none}45%,80%{transform:translateX(${(i - 2) * 6}cqw) rotate(${(i - 2) * 14}deg)}100%{transform:none}}`).join('\n');
const stepKeys = '@keyframes cstep{' + times(6).map(i => `${(i / 6 * 100).toFixed(2)}%,${((i + 0.7) / 6 * 100).toFixed(2)}%{transform:rotateY(${-i * 60}deg)}`).join('') + '100%{transform:rotateY(-360deg)}}';

export const SHOWCASE_CSS = `
.st{position:absolute;inset:0;overflow:hidden;perspective:110cqw;display:grid;place-items:center}
.st>*{grid-area:1/1}
.orb,.tz{position:relative;transform-style:preserve-3d}.orb{width:0;height:0}.ow{position:absolute;transform-style:preserve-3d}
.tz.col{display:flex;flex-direction:column;gap:3cqw}.tz.row{display:flex;gap:3cqw}
.sc{position:absolute;display:block;width:var(--cw,20cqw);aspect-ratio:3/4;left:calc(var(--cw,20cqw)/-2);top:calc(var(--cw,20cqw)*-2/3);border-radius:1.6cqw;overflow:hidden;
 background:var(--img,linear-gradient(135deg,var(--c2),var(--c3)));box-shadow:0 2cqw 4cqw rgba(0,0,0,.45);font-style:normal}
.st>.sc{left:auto;top:auto;position:relative}
.sc b{position:absolute;left:0;right:0;bottom:0;padding:1.4cqw;font-family:var(--hf);font-weight:800;font-size:3cqw;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.75))}
.pl{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-style:normal;font-family:var(--bf);font-weight:600;font-size:3.4cqw;color:#fff;padding:.4em .9em;border-radius:99px;
 background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.4);backdrop-filter:blur(8px);box-shadow:0 0 1em var(--c3)}
.ttl{position:relative;z-index:2;font-family:var(--hf);font-weight:800;font-size:6.5cqw;color:#fff;text-align:center;text-shadow:0 .1em .5em rgba(0,0,0,.5);max-width:80%}
.ph{width:26cqw;aspect-ratio:9/19;border-radius:4cqw;border:1.2cqw solid #111;background:var(--img,var(--c2));box-shadow:0 0 0 .3cqw #444,0 3cqw 6cqw rgba(0,0,0,.6)}
.mqi{display:flex;gap:2cqw;width:max-content}.mqi.v{flex-direction:column;width:auto;height:max-content}
.grid4{display:grid;grid-template-columns:repeat(4,16cqw);gap:2cqw;transform-style:preserve-3d}
.flp{position:relative;width:var(--cw,24cqw);aspect-ratio:3/4;transform-style:preserve-3d}
.flp .sc{left:0;top:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.flp .fb{background:linear-gradient(135deg,var(--c2),var(--c3))}
.flp .fb b{background:none;top:0;display:grid;place-items:center;text-align:center;font-size:calc(var(--cw) * .17)}
.sc.ic,.sc.lg{display:grid;place-items:center}.sc.ic{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.4);backdrop-filter:blur(8px)}
.sc.ic span{font-size:calc(var(--cw) * .45);color:var(--c3);text-shadow:0 0 .3em var(--c3)}
.sc.lg{background:#fff}.sc.lg span{font-family:var(--hf);font-weight:800;font-size:calc(var(--cw) * .16);color:#111;text-align:center;padding:0 8%}
@keyframes oring{from{transform:var(--t) rotate(0deg)}to{transform:var(--t) rotate(calc(var(--d) * 360deg))}}
@keyframes oin{from{transform:rotate(0deg) var(--t)}to{transform:rotate(calc(var(--d) * 360deg)) var(--t)}}
@keyframes cspin{to{transform:rotateY(-360deg)}}
${stepKeys}
${fanKeys}
@keyframes deck{0%,18%{transform:translate3d(0,0,0);opacity:1}25%{transform:translate3d(70cqw,-6cqw,0) rotate(14deg);opacity:0}26%{transform:translate3d(0,-12cqw,-36cqw);opacity:0}
 32%{opacity:1;transform:translate3d(0,-12cqw,-36cqw)}50%{transform:translate3d(0,-8cqw,-24cqw)}75%{transform:translate3d(0,-4cqw,-12cqw)}100%{transform:translate3d(0,0,0)}}
@keyframes spiral{0%{transform:scale(1.25);opacity:0}10%{opacity:1}85%{opacity:1}100%{transform:scale(.15) rotate(200deg);opacity:0}}
@keyframes mqL{to{transform:translateX(-50%)}}@keyframes mqR{from{transform:translateX(-50%)}to{transform:none}}
@keyframes mqU{to{transform:translateY(-50%)}}@keyframes mqD{from{transform:translateY(-50%)}to{transform:none}}
@keyframes wave{0%,100%{transform:translateZ(0) scale(.92)}50%{transform:translateZ(10cqw) scale(1.04)}}
@keyframes tunnel{0%{transform:translate3d(var(--x),var(--y),-280cqw);opacity:0}15%{opacity:1}100%{transform:translate3d(var(--x),var(--y),90cqw);opacity:0}}
@keyframes drop{0%{transform:translate(var(--x),-130cqw) rotate(calc(var(--r) * 3));opacity:1}20%,85%{transform:translate(var(--x),0) rotate(var(--r));opacity:1}100%{transform:translate(var(--x),0) rotate(var(--r));opacity:0}}
@keyframes flipY{0%,30%{transform:none}50%,80%{transform:rotateY(180deg)}100%{transform:rotateY(360deg)}}
@keyframes flipX{0%,30%{transform:none}50%,80%{transform:rotateX(180deg)}100%{transform:rotateX(360deg)}}
`;
