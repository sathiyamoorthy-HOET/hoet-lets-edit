// Lists LI and stacked cards ST — 11 each (editor request, 1 Dec 2026; colour blocks and slideshows dropped).
// Style refs (recreated from their one-line descriptions, no assets copied): Jitter "Bold Color List", "Stacked Cards". Stacked cards use numbered placeholders (editor, 1 Dec 2026); colours follow the shared palette.

const times = n => Array.from({ length: n }, (_, i) => i);
const esc = text => String(text).replace(/[&<>"']/gu, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const DEFAULT_ITEMS = ['Research', 'Shortlist', 'Apply', 'Interview', 'Offer'];

// ---------- lists: one row per item the script mentions ----------
export function lists(t, items) {
  const L = (items?.length ? items.slice(0, 6) : DEFAULT_ITEMS).map(esc);
  const rows = (fn, cls = 'ls') => `<div class="${cls}">${L.map((x, i) => fn(x, i)).join('')}</div>`;
  const colour = i => ['var(--c2)', 'var(--c3)', 'color-mix(in srgb,var(--c2),var(--c3))', '#fff'][i % 4];
  const d = i => `animation-delay:${(i * 0.18).toFixed(2)}s`;
  return [
    ['Bold colour bars', rows((x, i) => `<div class="lb" style="background:${colour(i)};color:${i % 4 === 3 ? '#111' : '#fff'};${d(i)}">${x}</div>`, 'ls tight')],
    ['Swatch row', rows((x, i) => `<div class="sw" style="${d(i)}"><i style="background:${colour(i)}"></i><span>${x}</span></div>`, 'swr')],
    ['Numbered list', rows((x, i) => `<div class="ln" style="${d(i)}"><b>${String(i + 1).padStart(2, '0')}</b>${x}</div>`)],
    ['Pill list', rows((x, i) => `<div class="lp" style="${d(i)}">${x}</div>`)],
    ['Check blocks', rows((x, i) => `<div class="lc" style="${d(i)}"><i>✓</i>${x}</div>`)],
    ['Side tabs', rows((x, i) => `<div class="lt" style="${d(i)}"><i></i>${x}</div>`)],
    ['Ranked bars', rows((x, i) => `<div class="lr" style="${d(i)}"><i style="width:${90 - i * 14}%"></i><span>${x}</span></div>`)],
    ['Tag cloud', rows((x, i) => `<div class="lg" style="${d(i)};background:${colour(i)};color:${i % 4 === 3 ? '#111' : '#fff'}">${x}</div>`, 'tags')],
    ['Timeline list', rows((x, i) => `<div class="lv" style="${d(i)}"><i></i>${x}</div>`, 'ls tl2')],
    ['Overlap cards', rows((x, i) => `<div class="lo" style="${d(i)};background:${colour(i)};color:${i % 4 === 3 ? '#111' : '#fff'};margin-left:${i * 4}cqw">${x}</div>`, 'ls tight')],
    // Editor, 1 Dec 2026: replaces Marker sweep list. Glass rows, each with an accent arrow chip, sliding in one by one.
    ['Glass arrow rows', rows((x, i) => `<div class="lgr" style="${d(i)}"><i>→</i>${x}</div>`)],
  ].map(([name, html]) => ({ name, html: `<div class="stage">${html}</div>` }));
}

// ---------- stacked cards: build up one card at a time (1, then 2 on top, then 3, 4), hold, clear ----------
// Editor, 1 Dec 2026: cards must arrive one by one ("one to multiple"), never all at once. Numbered placeholders 1–4 here;
// the video uses real pictures, one per item the script mentions. 6 s loop: card i arrives at 0.3 + i s.
const LOOP = 6;
const ROT = [-4, 3, -2, 5];
const at = i => (0.3 + i) / LOOP * 100;
const p = x => x.toFixed(2) + '%';
// [name, card style, stage style, (i) => [from, to]] — from = off-screen start, to = resting place in the stack.
const BUILDS = [
  ['Drop stack', '', '', i => [`translateY(-110cqw) rotate(${ROT[i] * 3}deg)`, `translate(${i * 1.5}cqw,${-i * 1.5}cqw) rotate(${ROT[i]}deg)`]],
  ['Slide stack', '', '', i => ['translateX(110cqw)', `translate(${(i - 1.5) * 3}cqw,${(i - 1.5) * 3}cqw)`]],
  ['Cascade build', 'width:40cqw', '', i => ['translateY(110cqw)', `translate(${(i - 1.5) * 7}cqw,${(i - 1.5) * 9}cqw)`]],
  ['Fan build', 'width:40cqw;transform-origin:50% 120%', '', i => ['rotate(0deg) scale(.7)', `rotate(${(i - 1.5) * 13}deg)`]],
  ['Row build', 'width:21cqw', '', i => [`translate(${(i - 1.5) * 23}cqw,30cqw)`, `translateX(${(i - 1.5) * 23}cqw)`]],
  ['Polaroid drop', 'border:1.4cqw solid #fff;border-bottom-width:7cqw', '', i => [`translateY(-110cqw) rotate(${ROT[i] * 4}deg)`, `translate(${(i - 1.5) * 2}cqw,0) rotate(${ROT[i] * 1.6}deg)`]],
  ['Flip onto pile', '', 'perspective:120cqw', i => [`rotateY(95deg) translate(${i * 1.5}cqw,${-i * 1.5}cqw)`, `rotateY(0deg) translate(${i * 1.5}cqw,${-i * 1.5}cqw) rotate(${ROT[i] / 2}deg)`]],
  ['Zoom pop', '', '', i => ['scale(2.4)', `translate(${i * 2}cqw,${-i * 2}cqw) scale(1)`]],
  ['3D depth build', '', 'perspective:110cqw', i => [`rotateY(-24deg) rotateX(10deg) translate3d(${i * 4}cqw,${-i * 4}cqw,60cqw)`, `rotateY(-24deg) rotateX(10deg) translate3d(${i * 4}cqw,${-i * 4}cqw,0)`]],
  ['Grid build', 'width:30cqw', '', i => [`translate(${i % 2 ? 16 : -16}cqw,${i < 2 ? -21 : 21}cqw) scale(0)`, `translate(${i % 2 ? 16 : -16}cqw,${i < 2 ? -21 : 21}cqw) scale(1)`]],
];

// Arrive, settle, hold together, clear together.
const buildKeys = (b, i, [from, to]) => `@keyframes skb${b}_${i}{0%,${p(at(i))}{transform:${from};opacity:0}` +
  `${p(at(i) + 3)}{opacity:1}${p(at(i) + 8)},88%{transform:${to};opacity:1}96%,100%{transform:${to};opacity:0}}`;
// One at a time: each card swipes in, and leaves to the left when the next arrives (the last one holds).
const swipeKeys = i => {
  const enter = `0%,${p(at(i))}{transform:translateX(110cqw) rotate(10deg);opacity:1}${p(at(i) + 8)}{transform:none}`;
  const leave = i < 3 ? `${p(at(i + 1))}{transform:none;opacity:1}${p(at(i + 1) + 8)},100%{transform:translateX(-110cqw) rotate(-12deg);opacity:1}`
    : '88%{transform:none;opacity:1}96%,100%{transform:none;opacity:0}';
  return `@keyframes skswipe_${i}{${enter}${leave}}`;
};

const STACK_KEYS = BUILDS.flatMap(([, , , pos], b) => [0, 1, 2, 3].map(i => buildKeys(b, i, pos(i)))).join('\n') + '\n' +
  [0, 1, 2, 3].map(swipeKeys).join('\n');

export function stacks(items) {
  const L = (items?.length ? items : DEFAULT_ITEMS).map(esc);
  const card = (i, style) => `<div class="sk" style="${style}"><b>${L[i % L.length]}</b></div>`;
  const built = BUILDS.map(([name, cardStyle, stageStyle], b) =>
    [name, `<div class="skst" style="${stageStyle}">${[0, 1, 2, 3].map(i => card(i, `${cardStyle};animation:skb${b}_${i} ${LOOP}s cubic-bezier(.65,0,.35,1) infinite both`)).join('')}</div>`]);
  const swipe = ['Swipe one by one', `<div class="skst">${[0, 1, 2, 3].map(i => card(i, `animation:skswipe_${i} ${LOOP}s cubic-bezier(.65,0,.35,1) infinite both`)).join('')}</div>`];
  return [...built, swipe].map(([name, html]) => ({ name, html: `<div class="stage">${html}</div>` }));
}

export const COLLECTIONS_CSS = `
.stage{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;perspective:110cqw}.stage>*{grid-area:1/1}
.ls{display:flex;flex-direction:column;gap:3cqw;width:84%;font-family:var(--bf);font-weight:700;font-size:7.5cqw;color:#fff}.ls.tight{gap:0}
.ls>div,.swr>div,.tags>div{animation:lsIn 4s infinite both}
.lgr{display:flex;align-items:center;gap:3cqw;padding:2.4cqw 3cqw;border-radius:2.4cqw;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(8px)}.lgr i{display:grid;place-items:center;width:1.5em;height:1.5em;border-radius:50%;background:var(--c3);color:var(--c1);font-style:normal;font-weight:800;flex:none}
.lb{padding:3.4cqw 4cqw;font-family:var(--hf);font-weight:800;font-size:8cqw}
.swr{display:flex;gap:2cqw;width:88%}.sw{flex:1;display:flex;flex-direction:column;gap:2cqw;font-family:var(--bf);font-weight:700;font-size:4.2cqw;color:#fff;text-align:center}.sw i{display:block;aspect-ratio:1/2.2;border-radius:1.5cqw}
.ln b{font-family:var(--hf);font-weight:800;color:var(--c3);margin-right:3cqw;font-size:1.3em}
.lp{align-self:flex-start;padding:1.6cqw 4cqw;border-radius:99px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.35)}
.lc i{display:inline-grid;place-items:center;width:1.4em;height:1.4em;margin-right:2.5cqw;border-radius:.25em;background:var(--c3);color:var(--c1);font-style:normal}
.lt{display:flex;align-items:center}.lt i{width:1.5cqw;height:1.4em;background:var(--c3);margin-right:3cqw;border-radius:1cqw}
.lr{position:relative;height:1.8em;display:flex;align-items:center}.lr i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,var(--c2),var(--c3));border-radius:1cqw;transform-origin:left;animation:lsGrow 4s infinite both}.lr span{position:relative;padding-left:3cqw}
.tags{display:flex;flex-wrap:wrap;gap:2cqw;width:84%;justify-content:center}.lg{padding:2cqw 4cqw;border-radius:99px;font-family:var(--hf);font-weight:800;font-size:6.5cqw}
.tl2{border-left:.5cqw solid rgba(255,255,255,.35);padding-left:5cqw}.lv{position:relative}.lv i{position:absolute;left:-6.6cqw;top:.35em;width:2.6cqw;height:2.6cqw;border-radius:50%;background:var(--c3);box-shadow:0 0 1em var(--c3)}
.lo{padding:3cqw 4cqw;border-radius:2cqw;margin-top:-1cqw;box-shadow:0 1cqw 3cqw rgba(0,0,0,.4);font-family:var(--hf);font-weight:800}
.sk{position:relative;width:46cqw;aspect-ratio:3/4;border-radius:2cqw;background-size:cover!important;background-position:center!important;box-shadow:0 2cqw 5cqw rgba(0,0,0,.5);overflow:hidden}
.sk{background:var(--img,linear-gradient(135deg,var(--c2),var(--c3)))}.sk b{position:absolute;left:0;right:0;bottom:0;padding:2.4cqw;font-family:var(--hf);font-weight:800;font-size:4.4cqw;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.75))}
@keyframes lsIn{0%{opacity:0;transform:translateX(-12%)}10%,85%{opacity:1;transform:none}100%{opacity:0}}
@keyframes lsGrow{0%{transform:scaleX(0)}20%,85%{transform:scaleX(1)}100%{transform:scaleX(0)}}
/* Smooth ease-in-out everywhere (editor, 1 Dec 2026): cards glide in over ~0.5 s, the drift eases too. */
.skst{display:grid;place-items:center;animation:skDrift 6s cubic-bezier(.45,0,.55,1) infinite}.skst>.sk{grid-area:1/1}
/* Never static (editor, 1 Dec 2026): the whole stack keeps a slow push-in, lift and turn from start to end of the loop. */
@keyframes skDrift{0%{transform:scale(.95) translateY(1.5cqw) rotate(-1.5deg)}50%{transform:scale(1) translateY(-1cqw) rotate(.5deg)}100%{transform:scale(1.05) translateY(-2.5cqw) rotate(2deg)}}
${STACK_KEYS}
`;
