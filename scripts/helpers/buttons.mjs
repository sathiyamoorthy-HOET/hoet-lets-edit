// Button style BTN-01…11: ONE style for every button / CTA in the video (editor request, 1 Dec 2026), single choice like the icon style.
// The editor still writes the CTA text by hand; this only sets the look. Colours follow the shared palette (--a = highlight).

const ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const GLASS = 'background:rgba(255,255,255,.14);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.45)';
// name, button style, arrow style ('' = no arrow), extra class
export const buttonStyles = [
  ['Solid pill', 'background:var(--a);color:var(--c1);border-radius:99px', '', 'pulse'],
  ['Outline pill', 'border:.6cqw solid var(--a);color:#fff;border-radius:99px', '', 'pulse'],
  ['Glass pill', `${GLASS};color:#fff;border-radius:99px`, '', 'pulse'],
  ['Gradient pill', 'background:linear-gradient(90deg,var(--c2),var(--c3));color:#fff;border-radius:99px', '', 'pulse'],
  ['3D press', 'background:var(--a);color:var(--c1);border-radius:2cqw;box-shadow:0 1.6cqw 0 color-mix(in srgb,var(--a),#000 45%)', '', 'press'],
  ['Neon outline', 'border:.5cqw solid var(--a);color:var(--a);border-radius:99px;box-shadow:0 0 2cqw var(--a),inset 0 0 2cqw var(--a);text-shadow:0 0 1cqw var(--a)', '', 'pulse'],
  ['Arrow circle', 'background:var(--a);color:var(--c1);border-radius:99px;padding-right:1.4cqw', 'background:var(--c1);color:var(--a)', 'pulse'],
  ['White + arrow', 'background:#fff;color:#111;border-radius:99px;padding-right:1.4cqw', 'background:var(--a);color:var(--c1)', 'pulse'],
  ['Text link', 'color:#fff;border-bottom:.6cqw solid var(--a);border-radius:0;padding:0 0 1cqw', 'color:var(--a);background:none', 'nudge'],
  ['Shine sweep', 'background:var(--a);color:var(--c1);border-radius:2cqw', '', 'shine'],
  ['Sticker', 'background:#fff;color:#111;border-radius:2cqw;box-shadow:1cqw 1cqw 0 var(--a);transform:rotate(-3deg)', '', 'still'],
].map(([name, button, arrow, motion]) => ({ name, button, arrow, motion }));

export const buttonHtml = (style, label) =>
  `<div class="btnw"><div class="btn ${style.motion}" style="${style.button}"><span>${label}</span>` +
  (style.arrow ? `<i class="ba" style="${style.arrow}">${ARROW}</i>` : '') + `</div><i class="tap"></i></div>`;

export const BUTTON_CSS = `
/* .btnw, not .bw: .bw is the wave layer in backgrounds-extra.mjs (clash broke this section on the combined page). */
.btnw{position:absolute;left:0;right:0;bottom:24%;display:grid;place-items:center;animation:pop 3.2s infinite both}
.btn{position:relative;display:flex;align-items:center;gap:2.4cqw;padding:3cqw 6cqw;font-family:var(--hf);font-weight:800;font-size:6cqw;white-space:nowrap;overflow:hidden;box-sizing:border-box}
.ba{display:grid;place-items:center;width:9cqw;height:9cqw;border-radius:50%}.ba svg{width:62%;height:62%;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.btn.pulse{animation:bpulse 1.6s ease-in-out infinite}
.btn.press{animation:bpress 3.2s infinite}
.btn.nudge .ba{animation:bnudge 1.2s ease-in-out infinite}
.btn.shine::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.65) 50%,transparent 65%);transform:translateX(-120%);animation:bshine 2.4s ease-in-out infinite}
.tap{position:absolute;width:10cqw;height:10cqw;border-radius:50%;background:rgba(255,255,255,.5);opacity:0;animation:btap 3.2s infinite}
@keyframes bpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes bpress{0%,55%{transform:none}60%{transform:translateY(1.4cqw);box-shadow:0 .2cqw 0 color-mix(in srgb,var(--a),#000 45%)}66%,100%{transform:none}}
@keyframes bnudge{0%,100%{transform:none}50%{transform:translateX(1.5cqw)}}
@keyframes bshine{0%,30%{transform:translateX(-120%)}70%,100%{transform:translateX(120%)}}
@keyframes btap{0%,56%{opacity:0;transform:scale(.3)}60%{opacity:.8}75%,100%{opacity:0;transform:scale(1.8)}}`;
