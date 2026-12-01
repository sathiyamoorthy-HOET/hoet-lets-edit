// 10 animated backgrounds added 1 Dec 2026 (editor removed diagonal stripes, bokeh, conic, spotlight, split diagonal, ripple waves,
// light rays, checker, vignette, horizontal bands). Coloured by the shared palette (--c1 dark, --c2, --c3 highlight). Everything loops.

const times = n => Array.from({ length: n }, (_, i) => i);
const wave = (y, amp, op, dur, colour) =>
  `<svg class="bw" viewBox="0 0 200 100" preserveAspectRatio="none" style="opacity:${op};animation-duration:${dur}s"><path fill="${colour}" d="M0 ${y} Q25 ${y - amp} 50 ${y} T100 ${y} T150 ${y} T200 ${y} V100 H0Z"/></svg>`;
const DARK = 'background:linear-gradient(180deg,var(--c1),color-mix(in srgb,var(--c1),var(--c2) 35%))';

export const extraBackgrounds = [
  ['Flowing waves', DARK, wave(55, 8, .35, 9, 'var(--c2)') + wave(65, 10, .5, 7, 'var(--c3)') + wave(75, 7, .8, 5, 'var(--c2)')],
  ['Soft blobs', 'background:var(--c1)', ['var(--c2)', 'var(--c3)', 'var(--c2)'].map((c, i) =>
    `<i class="bblob" style="background:${c};left:${[10, 45, 20][i]}%;top:${[15, 35, 60][i]}%;animation-duration:${[11, 14, 9][i]}s;animation-delay:${-i * 3}s"></i>`).join('')],
  ['Rising particles', DARK, times(16).map(i =>
    `<i class="bpart" style="left:${(i * 37) % 100}%;width:${1 + (i % 3)}cqw;animation-duration:${5 + (i % 5)}s;animation-delay:${-(i * 0.7)}s"></i>`).join('')],
  ['Pulse rings', 'background:radial-gradient(circle,color-mix(in srgb,var(--c1),var(--c2) 30%),var(--c1) 70%)', times(3).map(i =>
    `<i class="bring" style="animation-delay:${i * 1.2}s"></i>`).join('')],
  ['Light beam', 'background:var(--c1)', '<i class="bbeam"></i>' + times(10).map(i =>
    `<i class="bdust" style="left:${40 + (i * 7) % 20}%;top:${(i * 23) % 90}%;animation-delay:${-i * .5}s"></i>`).join('')],
  ['Starfield', 'background:radial-gradient(ellipse at 50% 120%,color-mix(in srgb,var(--c1),var(--c2) 45%),var(--c1) 60%)', times(40).map(i =>
    `<i class="bstar" style="left:${(i * 53) % 100}%;top:${(i * 31) % 100}%;animation-delay:${-(i % 7) * .4}s;animation-duration:${2 + (i % 4)}s"></i>`).join('')],
  // Replacements for orbs, streaks, topographic and wavy lines (editor, 1 Dec 2026).
  ['Light sweep', DARK, '<i class="bsweep"></i>'],
  ['Dot wave', 'background:var(--c1)', `<div class="bdotg">${times(96).map(i =>
    `<i style="animation-delay:${(((i % 8) + Math.floor(i / 8)) * 0.09).toFixed(2)}s"></i>`).join('')}</div>`],
  ['Glow corners', 'background:var(--c1)', [['0 0', 'var(--c2)'], ['100% 0', 'var(--c3)'], ['0 100%', 'var(--c3)'], ['100% 100%', 'var(--c2)']].map(([at, c], i) =>
    `<i class="bcorner" style="background:radial-gradient(circle at ${at},${c},transparent 55%);animation-delay:${-i * 1}s"></i>`).join('')],
  ['Orbiting glows', 'background:var(--c1)', '<div class="borbit"><i style="background:var(--c2);left:5%;top:20%"></i><i style="background:var(--c3);right:5%;bottom:20%"></i></div>'],
];

export const BACKGROUND_EXTRA_CSS = `
.bw{position:absolute;left:0;bottom:0;width:200%;height:100%;animation:bwave linear infinite}
@keyframes bwave{to{transform:translateX(-50%)}}
.bblob{position:absolute;width:70cqw;height:70cqw;border-radius:50%;filter:blur(12cqw);opacity:.85;animation:bblob ease-in-out infinite alternate}
@keyframes bblob{0%{transform:translate(0,0) scale(1)}50%{transform:translate(18cqw,-12cqw) scale(1.2)}100%{transform:translate(-14cqw,14cqw) scale(.9)}}
.bpart{position:absolute;bottom:-4%;aspect-ratio:1;border-radius:50%;background:var(--c3);box-shadow:0 0 2cqw var(--c3);animation:bpart linear infinite}
@keyframes bpart{0%{transform:translateY(0);opacity:0}10%{opacity:.9}100%{transform:translateY(-200cqw);opacity:0}}
.bring{position:absolute;left:50%;top:50%;width:90cqw;aspect-ratio:1;margin:-45cqw 0 0 -45cqw;border-radius:50%;border:.5cqw solid var(--c3);opacity:0;animation:bring 3.6s ease-out infinite}
@keyframes bring{0%{transform:scale(.1);opacity:.9}100%{transform:scale(1.4);opacity:0}}
.bbeam{position:absolute;left:20%;right:20%;top:-10%;bottom:0;background:radial-gradient(ellipse 50% 90% at 50% 0%,color-mix(in srgb,var(--c3) 70%,transparent),transparent 70%);filter:blur(3cqw);animation:bbeam 4s ease-in-out infinite}
@keyframes bbeam{0%,100%{opacity:.7;transform:scaleX(.9)}50%{opacity:1;transform:scaleX(1.1)}}
.bdust{position:absolute;width:.8cqw;aspect-ratio:1;border-radius:50%;background:#fff;opacity:.6;animation:bdust 5s ease-in-out infinite}
@keyframes bdust{0%,100%{transform:translate(0,0);opacity:.2}50%{transform:translate(2cqw,-4cqw);opacity:.8}}
.bstar{position:absolute;width:.7cqw;aspect-ratio:1;border-radius:50%;background:#fff;animation:bstar ease-in-out infinite}
.bsweep{position:absolute;inset:-20% -80%;background:linear-gradient(105deg,transparent 42%,color-mix(in srgb,var(--c3) 55%,transparent) 50%,transparent 58%);animation:bsweep 4s ease-in-out infinite}
@keyframes bsweep{0%{transform:translateX(-35%)}100%{transform:translateX(35%)}}
.bdotg{position:absolute;inset:6% 8%;display:grid;grid-template-columns:repeat(8,1fr);align-content:space-between;justify-items:center}
.bdotg i{width:2cqw;aspect-ratio:1;border-radius:50%;background:var(--c3);animation:bdw 2.6s ease-in-out infinite}
@keyframes bdw{0%,100%{transform:scale(.4);opacity:.25}50%{transform:scale(1.3);opacity:1}}
.bcorner{position:absolute;inset:0;animation:bcorner 4s ease-in-out infinite}
@keyframes bcorner{0%,100%{opacity:.35}50%{opacity:1}}
.borbit{position:absolute;inset:0;animation:borbit 10s linear infinite}.borbit i{position:absolute;width:60cqw;height:60cqw;border-radius:50%;filter:blur(12cqw);opacity:.9}
@keyframes borbit{to{transform:rotate(360deg)}}
@keyframes bstar{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.2)}}
`;
