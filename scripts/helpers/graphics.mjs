// Graphics style GFX-01…11: ONE design for every motion graphic in the video — charts, stats, callouts, labels, name tags, quote cards,
// progress bars (editor, 1 Dec 2026). Single choice, separate from icons.
// Charts are added in the edit only when the script has numbers. Each sample is a stat panel: title, big number, chart.
// Colours follow the shared palette (--c1 dark, --c2, --c3 / --a highlight).

const TITLE = 'Salary growth';
const VALUE = '+40%';
const BARS = [38, 55, 48, 72, 92];
const LINE = '0,80 25,62 50,68 75,38 100,12';
const bars = (cls = '') => `<div class="gb ${cls}">${BARS.map((v, i) => `<i style="--v:${v}%;animation-delay:${(0.2 + i * 0.1).toFixed(2)}s"></i>`).join('')}</div>`;
const line = (cls = '') => `<svg class="gl ${cls}" viewBox="0 0 100 90" preserveAspectRatio="none"><polyline points="${LINE}" pathLength="1"/>` +
  LINE.split(' ').map(pt => `<circle cx="${pt.split(',')[0]}" cy="${pt.split(',')[1]}" r="2.6"/>`).join('') + '</svg>';
const head = (cls = '') => `<div class="gh ${cls}"><span>${TITLE}</span><b>${VALUE}</b></div>`;
const progress = (segments = false) => `<div class="gpg"><div class="gpl"><span>Course progress</span><b>78%</b></div>` +
  (segments ? `<div class="gps">${Array.from({ length: 10 }, (_, i) => `<i class="${i < 8 ? 'on' : ''}" style="animation-delay:${(0.5 + i * 0.07).toFixed(2)}s"></i>`).join('')}</div>`
    : '<div class="gpt"><i></i></div>') + '</div>';
const panel = (cls, inner) => `<div class="gp ${cls}">${inner}${progress(cls === 'g-dots')}</div>`;

export const graphicStyles = [
  ['Minimal line', panel('g-min', head() + line())],
  ['Bold flat bars', panel('g-flat', head() + bars())],
  ['Glass card', panel('g-glass', head() + bars())],
  ['Neon line', panel('g-neon', head() + line('glow'))],
  ['Gradient bars', panel('g-grad', head() + bars())],
  ['3D bars', panel('g-3d', head() + bars())],
  ['Pictogram dots', panel('g-dots', head() + `<div class="gd">${Array.from({ length: 10 }, (_, i) => `<i class="${i < 4 ? 'on' : ''}" style="animation-delay:${(0.2 + i * 0.08).toFixed(2)}s"></i>`).join('')}</div><div class="gcap">4 in 10 got a hike</div>`)],
  ['Blueprint grid', panel('g-blue', head() + bars())],
  ['Paper card', panel('g-paper', head() + bars())],
  ['Horizontal pills', panel('g-pill', head() + `<div class="gh2">${[['2022', 45], ['2023', 70], ['2024', 92]].map(([y, v], i) => `<div><span>${y}</span><i style="--v:${v}%;animation-delay:${(0.2 + i * 0.15).toFixed(2)}s"></i></div>`).join('')}</div>`)],
  ['Donut rings', panel('g-ring', `<div class="gr">${[[72, 0], [48, 1], [30, 2]].map(([v, i]) => `<i style="--to:${v};--s:${100 - i * 24}%;animation-delay:${(0.2 + i * 0.15).toFixed(2)}s"></i>`).join('')}<b>${VALUE}</b></div><div class="gcap">${TITLE}</div>`)],
].map(([name, html]) => ({ name, html }));

export const GRAPHICS_CSS = `
.gp{position:absolute;left:9%;right:9%;top:44%;box-sizing:border-box;padding:4cqw;border-radius:3cqw;color:#fff;font-family:var(--bf);animation:pop 3.2s infinite both}
.gh{display:flex;flex-direction:column;gap:.5cqw;margin-bottom:3cqw}.gh span{font-size:4cqw;font-weight:600;opacity:.85}.gh b{font-family:var(--hf);font-weight:800;font-size:11cqw;line-height:1}
.gb{display:flex;align-items:flex-end;gap:2.4cqw;height:26cqw}
.gb i{flex:1;height:var(--v);background:currentColor;border-radius:1cqw 1cqw 0 0;transform-origin:bottom;animation:gup 3.2s infinite both}
.gl{display:block;width:100%;height:26cqw;overflow:visible}.gl polyline{fill:none;stroke:currentColor;stroke-width:1.6;vector-effect:non-scaling-stroke;stroke-dasharray:1;animation:gdraw 3.2s infinite both}
.gl circle{fill:currentColor;animation:pop 3.2s infinite both;animation-delay:.9s}
.gd{display:grid;grid-template-columns:repeat(5,1fr);gap:2.4cqw;margin-bottom:2cqw}.gd i{aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.22);animation:pop 3.2s infinite both}.gd i.on{background:var(--a)}
.gcap{font-size:4cqw;font-weight:600;opacity:.9}
.gh2{display:flex;flex-direction:column;gap:2.6cqw}.gh2 div{display:flex;align-items:center;gap:2cqw;font-size:3.8cqw;font-weight:600}.gh2 span{width:11cqw}
.gh2 i{height:4.6cqw;width:var(--v);border-radius:99px;background:var(--a);transform-origin:left;animation:gright 3.2s infinite both}
@property --gp{syntax:'<number>';inherits:false;initial-value:0}
.gr{position:relative;display:grid;place-items:center;width:46cqw;aspect-ratio:1;margin:0 auto 2cqw}
.gr i{position:absolute;width:var(--s);aspect-ratio:1;border-radius:50%;background:conic-gradient(var(--a) calc(var(--gp) * 1%),rgba(255,255,255,.15) 0);
 -webkit-mask:radial-gradient(circle,transparent 60%,#000 61%);mask:radial-gradient(circle,transparent 60%,#000 61%);animation:gring 3.2s infinite both}
.gr i:nth-child(2){filter:brightness(.8)}.gr i:nth-child(3){filter:brightness(.6)}
.gr b{font-family:var(--hf);font-weight:800;font-size:8cqw}
/* progress bar (shared), then per-design looks below */
.gpg{margin-top:4cqw}.gpl{display:flex;justify-content:space-between;font-size:3.6cqw;font-weight:600;margin-bottom:1.6cqw;color:#fff}.gpl b{font-family:var(--hf)}
.gpt{height:3.4cqw;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}.gpt i{display:block;height:100%;width:78%;border-radius:inherit;background:currentColor;transform-origin:left;animation:gright 3.2s infinite both;animation-delay:.5s}
.gps{display:grid;grid-template-columns:repeat(10,1fr);gap:1.2cqw}.gps i{height:3.4cqw;border-radius:.8cqw;background:rgba(255,255,255,.22);animation:pop 3.2s infinite both}.gps i.on{background:var(--a)}
@keyframes gup{0%,6%{transform:scaleY(0)}30%,88%{transform:scaleY(1)}100%{transform:scaleY(0)}}
@keyframes gright{0%,6%{transform:scaleX(0)}30%,88%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@keyframes gdraw{0%,6%{stroke-dashoffset:1}40%,88%{stroke-dashoffset:0}100%{stroke-dashoffset:1}}
@keyframes gring{0%,6%{--gp:0}40%,88%{--gp:var(--to)}100%{--gp:0}}
/* the 11 designs */
.g-min{padding:0;color:#fff}.g-min .gh b{font-weight:500}.g-min .gpt{height:.6cqw;border-radius:0}
.g-flat{padding:0;color:var(--a)}.g-flat .gh{color:#fff}.g-flat .gb i{border-radius:0}.g-flat .gpt{height:4.4cqw;border-radius:0}
.g-glass{background:rgba(255,255,255,.13);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.4);color:rgba(255,255,255,.9)}.g-glass .gpt{background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.g-neon{background:rgba(5,6,10,.7);color:var(--a);border:1px solid color-mix(in srgb,var(--a) 50%,transparent)}.g-neon .gh{color:#fff}.g-neon .glow{filter:drop-shadow(0 0 1cqw var(--a)) drop-shadow(0 0 3cqw var(--a))}.g-neon .gpt{background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 .3cqw color-mix(in srgb,var(--a) 50%,transparent)}.g-neon .gpt i{box-shadow:0 0 2cqw var(--a),0 0 5cqw var(--a)}
.g-grad{padding:0}.g-grad .gb i{background:linear-gradient(0deg,var(--c2),var(--c3));border-radius:99px 99px 1cqw 1cqw}
.g-grad .gh b{background:linear-gradient(90deg,var(--c2),var(--c3));-webkit-background-clip:text;background-clip:text;color:transparent}.g-grad .gpt i{background:linear-gradient(90deg,var(--c2),var(--c3))}
.g-3d{padding:0;color:var(--a)}.g-3d .gh{color:#fff}.g-3d .gb{gap:4cqw}.g-3d .gb i{border-radius:0;box-shadow:1.6cqw -1.6cqw 0 color-mix(in srgb,var(--a),#000 40%)}.g-3d .gpt{border-radius:0;overflow:visible;height:3.6cqw}.g-3d .gpt i{border-radius:0;box-shadow:1.2cqw -1.2cqw 0 color-mix(in srgb,var(--a),#000 40%)}
.g-dots{background:rgba(0,0,0,.55)}
.g-blue{background:color-mix(in srgb,var(--c1) 85%,transparent);border:1px solid rgba(255,255,255,.35);color:#fff;
 background-image:linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px);background-size:4cqw 4cqw}
.g-blue .gb i{background:transparent;border:.4cqw dashed #fff;border-bottom:0}.g-blue .gpt{background:transparent;border:.4cqw dashed rgba(255,255,255,.6);border-radius:0}.g-blue .gpt i{background:repeating-linear-gradient(135deg,#fff 0 1cqw,transparent 1cqw 2cqw);border-radius:0}
.g-paper{background:#fff;color:var(--a);box-shadow:1.4cqw 1.4cqw 0 var(--a);transform:rotate(-2deg)}.g-paper .gh,.g-paper .gpl{color:#111}.g-paper .gpt{background:#e5e7eb;border-radius:.6cqw}.g-paper .gpt i{background:#111;border-radius:.6cqw;box-shadow:.6cqw .6cqw 0 var(--a)}
.g-pill{background:rgba(0,0,0,.55);color:var(--a)}.g-pill .gpt{height:4.6cqw}
.g-ring{background:rgba(0,0,0,.5);text-align:center;color:var(--a)}.g-ring .gpl{text-align:left}.g-ring .gpt{height:2.4cqw}`;
