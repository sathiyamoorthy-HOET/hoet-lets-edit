import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { childDirectory, existingFile, newFile, textValue } from './files.mjs';
import { showcase, SHOWCASE_CSS } from './showcase.mjs';
import { iconSet, iconStyles, ICON_CSS } from './icons.mjs';
import { buttonHtml, buttonStyles, BUTTON_CSS } from './buttons.mjs';
import { graphicStyles, GRAPHICS_CSS } from './graphics.mjs';
import { BACKGROUND_EXTRA_CSS, extraBackgrounds } from './backgrounds-extra.mjs';
import { COLLECTIONS_CSS, lists, stacks } from './collections.mjs';
import { FONT_NAME, localFonts } from './local-fonts.mjs';

// Sample pages the editor picks from (editor feedback, 1 Dec 2026):
//   captions  - one-line, simple, word-by-word (14)
//   supers    - premium highlight/super looks: glow, neon, glass, gradient, chrome (10 looks x 5 layouts = 50)
//   motion    - backgrounds with a colour picker (14), motion graphics without images (30) (editor dropped the with-images set)
// Style refs: Envato Elements After Effects "text", "neon glow text", "liquid glass titles" (1 Dec 2026).
// Everything animates and loops; heading font = key words / titles, body font = connector words / captions.
// Previous version (20 caption layouts): samples.backup-2026-12-01.mjs

const escape = text => text.replace(/[&<>"']/gu, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fontName = FONT_NAME;
// Offered in the font pickers on the caption / super / motion pages (on top of the intake's two fonts).
export const pickerFonts = ['Montserrat', 'Poppins', 'Inter', 'Anton', 'Bebas Neue', 'Oswald', 'Archivo Black', 'Sora', 'Outfit',
  'Plus Jakarta Sans', 'Space Grotesk', 'DM Sans', 'Manrope', 'Urbanist', 'Raleway', 'Rubik', 'Kanit', 'Barlow', 'Lato', 'Roboto'];

const ratios = { '9:16': '9/16', '16:9': '16/9', '1:1': '1/1', '4:5': '4/5' };

function fonts(list, label) {
  for (const font of list) if (!fontName.test(font)) throw new Error(label + ' must be a Google Font family name: ' + font);
  return list;
}

function fontLinks(list) {
  // Two links per font: the bold request fails for single-weight fonts, the plain one still loads.
  return list.flatMap(font => {
    const family = encodeURIComponent(font).replace(/%20/gu, '+');
    return [`${family}:wght@400;600;700`, `${family}:wght@800`, family].map(spec =>
      `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${spec}&display=swap">`);
  }).join('\n');
}

// Shared look: glass recipe + looping animations (in ~20%, hold, out at 88-100%).
const GLASS = 'background:rgba(255,255,255,.13);backdrop-filter:blur(14px) saturate(1.5);-webkit-backdrop-filter:blur(14px) saturate(1.5);' +
  'border:1px solid rgba(255,255,255,.38);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 12px 32px rgba(0,0,0,.35)';
const KEYFRAMES = `
@keyframes pop{0%{transform:scale(.6);opacity:0}12%{transform:scale(1.08);opacity:1}18%,88%{transform:scale(1);opacity:1}100%{opacity:0}}
@keyframes blurin{0%{filter:blur(14px);opacity:0;transform:scale(1.15)}20%,88%{filter:blur(0);opacity:1;transform:none}100%{opacity:0;filter:blur(10px)}}
@keyframes flicker{0%{opacity:0}4%{opacity:1}6%{opacity:.15}9%{opacity:1}11%{opacity:.35}14%,88%{opacity:1}100%{opacity:0}}
@keyframes rise{0%{transform:translateY(.7em);opacity:0}18%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes scalein{0%{transform:scale(.85) translateY(.3em);opacity:0}18%,88%{transform:none;opacity:1}100%{opacity:0;transform:scale(.95)}}
@keyframes slide{0%{transform:translateX(-30%);opacity:0}16%,88%{transform:none;opacity:1}100%{opacity:0;transform:translateX(10%)}}
@keyframes sweep{0%,15%{background-position:120% 0}45%,100%{background-position:-20% 0}}
@keyframes fadeup{0%{transform:translateY(.4em);opacity:0}12%,88%{transform:none;opacity:1}100%{opacity:0}}
`;

// Click-to-copy codes. Clicking a card (or palette, or changing a font) selects it and copies the whole picks line,
// e.g. "HOET picks: CAP-04 · FONT-Anton+Inter", which the editor pastes into the terminal.
export const code = (prefix, n) => prefix + '-' + String(n).padStart(2, '0');
const PICK_JS = `<div id="toast"></div><script>
const picks={},line=()=>'HOET picks: '+Object.values(picks).map(v=>[...v].join(', ')).filter(Boolean).join(' · ');
const show=()=>{document.getElementById('picks').textContent=line()};
const copy=t=>{const done=()=>{const e=document.getElementById('toast');e.textContent='Copied: '+t;e.className='on';clearTimeout(e._t);e._t=setTimeout(()=>e.className='',1800)};
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(done,()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();done()})};
const pick=(c,el)=>{const k=c.split('-')[0],set=picks[k]??=new Set();
 // Colour theme is single-choice (editor request, 1 Dec 2026): a new palette or own colours replace the previous one.
 if(k==='PAL'||k==='ICO'||k==='GFX'||k==='BTN'){const on=el&&set.has(c);set.clear();document.querySelectorAll('[data-code^="'+k+'-"]').forEach(x=>{x.classList.toggle('sel',false);const b=x.querySelector('.tick input');if(b)b.checked=false});if(!on)set.add(c);if(el)el.classList.toggle('sel',!on)}
 else if(el){set.has(c)?set.delete(c):set.add(c);el.classList.toggle('sel',set.has(c))}else{set.add(c)}
 if(el){const box=el.querySelector('.tick input');if(box)box.checked=set.has(c)}show()};
const font=()=>{picks.FONT=new Set(['FONT-'+fb.value+'+'+fh.value]);show()};
document.querySelectorAll('[data-code]').forEach(el=>el.addEventListener('click',()=>pick(el.dataset.code,el)));
for(const el of [fh,fb])el.addEventListener('change',font);
document.querySelectorAll('.pal input[type=color]').forEach(i=>i.addEventListener('change',()=>pick('PAL-'+['c1','c2','c3'].map(k=>document.getElementById(k).value.toUpperCase()).join(','))));
document.getElementById('cp').onclick=()=>copy(line());font();
document.querySelectorAll('.more').forEach(b=>b.onclick=()=>{const g=b.previousElementSibling,lim=g.classList.toggle('lim');b.textContent=lim?b.dataset.more:'Show fewer'});
const fitRows=()=>document.querySelectorAll('.grid').forEach(g=>{const cards=[...g.children].filter(c=>c.classList.contains('card'));const cols=getComputedStyle(g).gridTemplateColumns.split(' ').length||1,show=Math.ceil(8/cols)*cols;cards.forEach((c,i)=>c.classList.toggle('hid',i>=show));const b=g.nextElementSibling;if(b&&b.classList.contains('more'))b.style.display=cards.length>show?'':'none'});
fitRows();addEventListener('resize',fitRows);document.querySelectorAll('.or button').forEach(b=>b.addEventListener('click',()=>setTimeout(fitRows)));
</script>`;

// Colour theme shared by captions, supers, backgrounds and motion graphics (editor request, 1 Dec 2026).
// Mono grey is the default theme (editor, 1 Dec 2026); keep page() :root colours in step with it.
const DEFAULT_PALETTE = 'G';
function paletteBar() {
  const pal = palettes.map(([id, name, c1, c2, c3], i) =>
    `<button class="${id === DEFAULT_PALETTE ? 'on' : ''}" data-code="PAL-${id}" data-c="${c1},${c2},${c3}"><i style="background:${c1}"></i><i style="background:${c2}"></i><i style="background:${c3}"></i><b>${id}</b> ${escape(name)}</button>`).join('');
  const [c1, c2, c3] = palettes.find(([id]) => id === DEFAULT_PALETTE).slice(2);
  return `<div class="pal">Colour theme: <button class="pscroll" data-d="-1" title="Scroll">‹</button><div class="pals">${pal}</div><button class="pscroll" data-d="1" title="Scroll">›</button><label>Own: <input type="color" id="c1" value="${c1}"><input type="color" id="c2" value="${c2}"><input type="color" id="c3" value="${c3}"></label></div>
<script>{const root=document.documentElement.style,set=c=>['c1','c2','c3'].forEach((k,i)=>{root.setProperty('--'+k,c[i]);document.getElementById(k).value=c[i]});
document.querySelectorAll('.pals button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.pals button').forEach(x=>x.classList.toggle('on',x===b));set(b.dataset.c.split(','))}));
const row=document.querySelector('.pals');document.querySelectorAll('.pscroll').forEach(b=>b.onclick=()=>row.scrollBy({left:b.dataset.d*row.clientWidth*.8,behavior:'smooth'}));
row.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){row.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
{const on=row.querySelector('.on');if(on)row.scrollLeft=on.offsetLeft-row.offsetLeft-row.clientWidth/2+on.clientWidth/2}
['c1','c2','c3'].forEach(k=>document.getElementById(k).oninput=e=>root.setProperty('--'+k,e.target.value));}</script>`;
}

// Font pickers offer the editor's installed English fonts (no trials); the Google list is only the fallback.
let installed = null;
const pickerList = () => (installed ??= localFonts()).length ? installed : pickerFonts;
// Photoshop-style font menus (editor, 1 Dec 2026): each font name with a "Sample" drawn in that font, plus a search box.
// A hidden <select> keeps the value, so the picks line and the page fonts work as before.
function fontPicker(heading, body, ratio) {
  const all = [...new Set([heading, body, ...pickerList()])];
  const menu = (id, current) => `<select id="${id}" hidden>${all.map(f => `<option${f === current ? ' selected' : ''}>${escape(f)}</option>`).join('')}</select>` +
    `<div class="fsel" data-for="${id}"><button type="button" class="fcur" style="font-family:'${escape(current)}'">${escape(current)}</button>` +
    `<div class="flist"><input class="fq" placeholder="Search ${all.length} fonts">` +
    all.map(f => `<div class="fopt${f === current ? ' on' : ''}" data-f="${escape(f)}"><span class="fn">${escape(f)}</span><span class="fs" style="font-family:'${escape(f)}'">Sample</span></div>`).join('') +
    `</div></div>`;
  const or = Object.keys(ORIENT).map(k => `<button class="${k === (ORIENT[ratio] ? ratio : '9:16') ? 'on' : ''}">${k}</button>`).join('');
  return `<div class="fp"><span class="or">View ${or}</span> Primary font ${menu('fb', body)} Highlight font ${menu('fh', heading)} <span class="pk">Tick the ones you like (several allowed) · <code id="picks"></code> <button id="cp">Copy picks</button> then paste in the terminal</span>${paletteBar()}</div>
<style>.fsel{position:relative;display:inline-block}.fp .fcur{background:#22252c;color:#fff;border:1px solid #444;border-radius:6px;padding:4px 28px 4px 10px;font-size:15px;min-width:170px;text-align:left;cursor:pointer;position:relative}
.fcur::after{content:'▾';position:absolute;right:9px;top:50%;transform:translateY(-50%);font:12px system-ui;color:#aaa}
.flist{display:none;position:absolute;z-index:60;top:calc(100% + 4px);left:0;width:360px;max-height:440px;overflow:auto;background:#1b1e24;border:1px solid #444;border-radius:8px;box-shadow:0 12px 32px rgba(0,0,0,.5)}
.fsel.open .flist{display:block}.fq{position:sticky;top:0;width:100%;box-sizing:border-box;margin:0;padding:8px 10px;border:0;border-bottom:1px solid #333;background:#22252c;color:#fff;font:13px system-ui;outline:none}
.fopt{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:6px 12px;cursor:pointer}.fopt:hover{background:#2b2f38}.fopt.on{background:#3a3f4b}
.fn{font:13px system-ui;color:#ddd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fs{font-size:20px;color:#fff;white-space:nowrap;flex:none}</style>
<script>{const r=document.documentElement.style;
for(const box of document.querySelectorAll('.fsel')){const sel=document.getElementById(box.dataset.for),cur=box.querySelector('.fcur'),q=box.querySelector('.fq'),v=box.dataset.for==='fh'?'--hf':'--bf';
 cur.onclick=e=>{e.stopPropagation();document.querySelectorAll('.fsel.open').forEach(x=>x!==box&&x.classList.remove('open'));box.classList.toggle('open');if(box.classList.contains('open')){q.value='';q.oninput();q.focus();box.querySelector('.fopt.on')?.scrollIntoView({block:'center'})}};
 q.onclick=e=>e.stopPropagation();q.oninput=()=>{const t=q.value.toLowerCase();box.querySelectorAll('.fopt').forEach(o=>o.style.display=o.dataset.f.toLowerCase().includes(t)?'':'none')};
 box.querySelectorAll('.fopt').forEach(o=>o.onclick=()=>{box.querySelectorAll('.fopt').forEach(x=>x.classList.toggle('on',x===o));sel.value=o.dataset.f;cur.textContent=o.dataset.f;cur.style.fontFamily="'"+o.dataset.f+"'";
  r.setProperty(v,"'"+o.dataset.f+"'");box.classList.remove('open');sel.dispatchEvent(new Event('change'))})}
document.addEventListener('click',()=>document.querySelectorAll('.fsel.open').forEach(x=>x.classList.remove('open')));}</script>`;
}

// Browsing orientation (buttons in the top bar); sizes are in % of card width, so bigger numbers for narrow cards.
// sy = super top: below the speaker's face, above the captions (editor: supers were over the face, 1 Dec 2026).
const ORIENT = {
  '16:9': { ar: '16/9', gw: '252px', fs: 5.2, cfs: 4.4, sy: '56%' },
  '9:16': { ar: '9/16', gw: '154px', fs: 9, cfs: 7.6, sy: '50%' },
  '1:1': { ar: '1/1', gw: '196px', fs: 7, cfs: 6, sy: '58%' },
  '4:5': { ar: '4/5', gw: '175px', fs: 7.8, cfs: 6.6, sy: '54%' },
};
const orientVars = ratio => { const o = ORIENT[ratio] ?? ORIENT['9:16']; return `--ar:${o.ar};--gw:${o.gw};--fs:${o.fs};--cfs:${o.cfs};--sy:${o.sy}`; };
const ORIENT_JS = `<script>const OR=${JSON.stringify(ORIENT)};document.querySelectorAll('.or button').forEach(b=>b.onclick=()=>{
const o=OR[b.textContent],r=document.documentElement.style;for(const[k,v]of Object.entries(o))r.setProperty('--'+k,v);
document.querySelectorAll('.or button').forEach(x=>x.classList.toggle('on',x===b))})</script>`;

// 9:16 is the default view everywhere (editor, 1 Dec 2026).
function stylePage(title, heading, body, html, extraCss = '', ratio = '9:16', part = false) {
  if (part) return { html, css: extraCss };
  fonts([heading, body], 'Font');
  // Installed fonts render locally; only fonts not on this computer load from Google Fonts.
  const mine = new Set(installed ?? []);
  return page(title, [...new Set([heading, body, ...(pickerList() === pickerFonts ? pickerFonts : [])])].filter(font => !mine.has(font)),
    `<style>:root{--hf:'${heading}';--bf:'${body}';${orientVars(ratio)}}</style>${fontPicker(heading, body, ratio)}${html}${PICK_JS}${ORIENT_JS}`, extraCss);
}

function page(title, list, body, extraCss = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escape(title)}</title>
${fontLinks(list)}
<style>
:root{--c1:#0E0F12;--c2:#3F444D;--c3:#E5E7EB;--a:var(--c3)}
body{margin:0;padding:24px;background:#16181d;color:#ddd;font-family:system-ui,sans-serif}
h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 10px;color:#fff}p{margin:0 0 16px;color:#999}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.card{background:#22252c;border-radius:10px;overflow:hidden}
.frame{height:200px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:26px;white-space:nowrap;
 background:linear-gradient(160deg,#5b6b7f,#2b3340 60%,#151a22)}
.shot{position:relative;overflow:hidden;container-type:inline-size}
.tag{padding:8px 12px;font-size:14px}.tag b{color:#fff}
.fp{position:sticky;top:0;z-index:9;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 0;margin-bottom:8px;background:#16181d;font-size:13px}
.fp select{background:#22252c;color:#fff;border:1px solid #444;border-radius:6px;padding:4px 8px}.fp span{color:#888}
.fp code{color:#fff;background:#22252c;padding:3px 8px;border-radius:6px}.fp button,.more{background:#FF2D2D;color:#fff;border:0;border-radius:6px;padding:5px 10px;cursor:pointer}
.or button{background:#22252c;border:1px solid #444;color:#ccc;margin-left:4px}.or button.on{background:#fff;color:#111}
.more{display:block;margin:12px auto 0;padding:8px 18px;font-size:14px}.grid.lim>.card.hid{display:none}
[data-code]{cursor:pointer}.card[data-code]:hover{outline:2px solid #666}.sel{outline:3px solid #FF2D2D!important}.tick{position:absolute;top:6px;right:6px;z-index:3;display:flex;padding:4px;border-radius:6px;background:rgba(0,0,0,.55);pointer-events:none}.tick input{width:17px;height:17px;accent-color:#FF2D2D;margin:0}.tag code{float:right;color:#aaa;font-size:12px}
#toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(80px);background:#fff;color:#111;padding:10px 16px;border-radius:8px;font:600 14px system-ui;transition:.25s;z-index:99;max-width:90vw}#toast.on{transform:translateX(-50%)}
${KEYFRAMES}.pals{display:flex;align-items:center;gap:8px;overflow-x:auto;scroll-behavior:smooth;flex:1;min-width:0;padding:0;scrollbar-width:none}.pals::-webkit-scrollbar{display:none}.pals button{flex:none}.pscroll{flex:none;justify-content:center;width:30px;font-size:18px!important;padding:4px 0!important}.pal{display:flex;flex-wrap:nowrap;gap:8px;flex-basis:100%;min-width:0;max-width:100%;box-sizing:border-box;align-items:center;margin:4px 0 0;color:#888;font-size:13px}.pal button{display:flex;align-items:center;gap:6px;background:#22252c;color:#ddd;border:1px solid #333;border-radius:8px;padding:6px 10px;cursor:pointer;font:13px system-ui}
.pal button.on{border-color:#fff;color:#fff}.pal i{width:14px;height:14px;border-radius:3px;display:inline-block}
.pal label{display:flex;align-items:center;gap:6px;font-size:13px}
${extraCss}
</style></head><body>${body}</body></html>`;
}

const cardsGrid = (min, cards) => {
  const n = cards.split('<div class="card"').length - 1, more = n > 8;
  return `<div class="grid${more ? ' lim' : ''}" style="grid-template-columns:repeat(auto-fill,minmax(var(--gw),1fr))">${cards}</div>` +
    (more ? `<button class="more" data-more="Show all ${n}">Show all ${n}</button>` : '');
};
const card = (id, name, ratio, bg, inner) =>
  `<div class="card" data-code="${id}"><div class="shot" style="aspect-ratio:var(--ar);${bg}">${inner}<label class="tick"><input type="checkbox" tabindex="-1"></label></div><div class="tag"><b>${id}</b> · ${escape(name)}</div></div>`;
const shotBg = frame => frame ? `background:#111 url('${escape(frame)}') center/cover` : 'background:linear-gradient(160deg,#5b6b7f,#151a22)';

export function fontSheet({ heading, body, text, accent }) {
  if (heading.length !== 5 || body.length !== 5) throw new Error('Give exactly 5 --heading and 5 --body fonts.');
  const all = [...fonts(heading, 'Heading font'), ...fonts(body, 'Body font')];
  const cards = (list, prefix, weight) => list.map((font, i) =>
    `<div class="card"><div class="frame" style="font-family:'${font}';font-weight:${weight};color:#fff">${escape(text)}</div>` +
    `<div class="tag"><b>${prefix}${i + 1}</b> · ${escape(font)}</div></div>`).join('');
  return page('Font samples', all,
    `<style>:root{--a:${accent}}</style><h1>Font samples</h1><p>Pick one primary font (P) for most text and one highlight font (H) for highlighted words and titles.</p>` +
    `<h2>Primary (most text)</h2><div class="grid">${cards(body, 'P', 600)}</div>` +
    `<h2>Highlight (key words, titles)</h2><div class="grid">${cards(heading, 'H', 700)}</div>`);
}

function split(text, key) {
  const at = text.lastIndexOf(key);
  if (!key || at < 0) throw new Error('--key must be a word from --text.');
  return [text.slice(0, at).trim(), key, text.slice(at + key.length).trim()].map(escape);
}

// ---------- captions: one line, simple ----------
// Every word is a span; the key word also gets the heading font. `act` = highlight that walks word by word
// (word i starts i * 0.35 s later), `line` = style on the whole line, `word` = style on every word.
const ACT = {
  colour: 'color:var(--a)',
  glow: 'color:#fff;text-shadow:0 0 .2em var(--a),0 0 .5em var(--a)',
  bright: 'color:#fff;text-shadow:0 0 .15em #fff,0 0 .4em var(--a),0 0 .9em var(--a)',
  spot: 'opacity:1;color:#fff',
};
// Editor review, 1 Dec 2026: at most ONE background per caption (no per-word pills/boxes/rings/markers), no scaling words,
// words may rise from the bottom into place. Dropped: active word pill, glass pill, glass lower bar, box, scale, lift, invert, ring,
// marker, soft lowercase. seq = entrance each word plays as it is spoken (and stays); dim = base opacity before the word is spoken.
export const captionStyles = [
  ['Clean', { line: 'animation:fadeup 3.2s infinite' }],
  ['Black box', { line: 'background:rgba(0,0,0,.78);padding:.12em .45em;border-radius:.2em;animation:fadeup 3.2s infinite' }],
  ['Liquid glass bar', { line: GLASS + ';padding:.15em .55em;border-radius:.6em;animation:scalein 3.2s infinite' }],
  ['Active word colour', { act: 'colour' }],
  // Editor, 1 Dec 2026: replaces Active word underline. Each word appears instantly at 100% opacity as spoken (no fade) and stays.
  ['Word by word, full opacity', { seq: 'wcut' }],
  ['Glow active word', { act: 'glow' }],
  ['Word-by-word pop', { word: 'display:inline-block', pop: 0.12 }],
  ['Rise word by word', { seq: 'wrise' }],
  ['Fade word by word', { seq: 'wfade' }],
  ['Slide word by word', { seq: 'wslide' }],
  ['Blur word by word', { seq: 'wblur' }],
  // Editor, 1 Dec 2026: replaces Bounce word by word (looked like Rise). Typed letter by letter on a centred line, so the
  // typed text slides left as each new letter appears, with a blinking cursor.
  ['Typewriter centred', { letters: true }],
  ['Outline', { word: '-webkit-text-stroke:.05em #000;paint-order:stroke fill', act: 'colour' }],
  ['Karaoke fill', { word: 'background:linear-gradient(90deg,var(--a) 50%,#fff 50%) 100% 0/200% 100% no-repeat;-webkit-background-clip:text;background-clip:text;color:transparent', fill: true }],
  ['Neon soft', { line: 'text-shadow:0 0 .1em #fff,0 0 .35em var(--a)', act: 'bright' }],
  ['Bold caps', { line: 'text-transform:uppercase;letter-spacing:.01em;font-size:.86em', act: 'colour', allHeading: true }],
  ['Shadow gradient bar', { line: 'background:linear-gradient(transparent,rgba(0,0,0,.7));padding:.35em .7em', act: 'colour' }],
  ['Dark bar active colour', { line: 'background:rgba(0,0,0,.72);padding:.15em .5em;border-radius:.15em', act: 'colour' }],
  ['Typewriter line', { line: 'animation:ltype 3.2s steps(22) infinite' }],
  ['Underline sweep', { line: 'background:linear-gradient(var(--a),var(--a)) no-repeat 0 100%/0% .12em;padding-bottom:.12em;animation:lsweep 3.2s infinite' }],
  ['Dim to bright', { seq: 'wdim' }],
  ['Spotlight word', { word: 'opacity:.4', act: 'spot' }],
].map(([name, style]) => ({ name, style }));

const captionCss = () =>
  Object.entries(ACT).map(([name, css]) => `@keyframes act-${name}{0%,11%{${css}}12%,100%{}}`).join('') +
  '@keyframes fill{0%{background-position:100% 0}10%,100%{background-position:0 0}}' +
  '@keyframes wrise{0%{opacity:0;transform:translateY(.7em)}9%,88%{opacity:1;transform:none}100%{opacity:0}}' +
  '@keyframes wfade{0%{opacity:0}9%,88%{opacity:1}100%{opacity:0}}' +
    '@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}' +
  '.ch{display:inline-block;overflow:hidden;vertical-align:bottom;white-space:pre;max-width:0;animation-duration:3.2s;animation-iteration-count:infinite;animation-timing-function:linear}' +
  '.caret{display:inline-block;width:.07em;height:1em;margin-left:.06em;vertical-align:-.1em;background:currentColor;animation:blink .8s infinite}' +
  '@keyframes wcut{0%{opacity:0}0.01%,95%{opacity:1}95.01%,100%{opacity:0}}' +
  '@keyframes wslide{0%{opacity:0;transform:translateX(-.6em)}9%,88%{opacity:1;transform:none}100%{opacity:0}}' +
  '@keyframes wblur{0%{opacity:0;filter:blur(.25em)}10%,88%{opacity:1;filter:none}100%{opacity:0}}' +
  '@keyframes wdim{0%{opacity:.35}8%,88%{opacity:1}100%{opacity:.35}}' +
  '@keyframes ltype{0%{clip-path:inset(0 100% 0 0)}45%,88%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 0);opacity:0}}' +
  '@keyframes lsweep{0%{background-size:0% .12em}50%,88%{background-size:100% .12em}100%{background-size:100% .12em;opacity:0}}' +
  '.line{display:inline-block;white-space:nowrap}.w{display:inline-block;padding:0 .12em;margin:0 -.04em}';

export function captionSheet({ heading, body, text, key, frame, ratio, part }) {
  fonts([heading, body], 'Font');
  const words = text.split(/\s+/u).filter(Boolean);
  if (!words.includes(key)) throw new Error('--key must be a whole word from --text.');
  const cards = captionStyles.map(({ name, style }, i) => {
    // Letter-by-letter on a centred line: each letter's width opens in turn, so the line grows from the centre.
    const letters = () => {
      let k = 0;
      const id = 'tw' + i;
      const ch = (c, extra = '') => `<span class="ch" style="${extra}animation-name:${id}_${k++}">${escape(c)}</span>`;
      const html = words.map((w, j) => (j ? ch(' ') : '') + [...w].map(c => ch(c, w === key ? 'font-family:var(--hf);font-weight:800;color:var(--a);' : '')).join('')).join('');
      const at = n => ((0.15 + n * 0.07) / 3.2 * 100).toFixed(2);
      const keys = Array.from({ length: k }, (_, n) => `@keyframes ${id}_${n}{0%,${at(n)}%{max-width:0}${(+at(n) + 0.01).toFixed(2)}%,92%{max-width:1.5em}92.01%,100%{max-width:0}}`).join('');
      return `<style>${keys}</style>${html}<span class="caret"></span>`;
    };
    const spans = style.letters ? letters() : words.map((w, j) => {
      const isKey = w === key;
      const font = isKey || style.allHeading ? `font-family:var(--hf);font-weight:800;${isKey ? 'color:var(--a);' : ''}` : '';
      const anims = [];
      if (style.act) anims.push(`act-${style.act} 3.2s ${(j * 0.35).toFixed(2)}s infinite`);
      if (style.fill) anims.push(`fill 3.2s ${(j * 0.3).toFixed(2)}s infinite`);
      if (style.pop) anims.push(`pop 3.2s ${(j * style.pop).toFixed(2)}s infinite`);
      if (style.seq) anims.push(`${style.seq} 3.2s ${(j * 0.3).toFixed(2)}s infinite both`);
      return `<span class="w" style="${font}${style.word ?? ''};${anims.length ? 'animation:' + anims.join(',') : ''}">${escape(w)}</span>`;
    }).join(' ');
    return card(code('CAP', i + 1), name, ratios[ratio] ?? '9/16', shotBg(frame),
      `<div class="ccap"><span class="line" style="${style.line ?? ''}">${spans}</span></div>`);
  }).join('');
  return stylePage('Caption styles', heading, body,
    `<style>${captionCss()}
.ccap{position:absolute;left:4%;right:4%;top:70%;text-align:center;font-family:var(--bf);font-weight:600;font-size:calc(var(--cfs) * 1cqw);color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.55)}</style>` +
    `<h1>Caption styles · one line</h1><p>On a frame from your clip. Key word “${escape(key)}” in ${escape(heading)}, the rest in ${escape(body)}. ` +
    `The highlight walks word by word, as it will with the speech. Colour is set at the colour approval.</p>` +
    cardsGrid(0, cards), '', ratio, part);
}

// ---------- supers: premium looks x layouts ----------
const S = t => t ? `<span class="s">${t}</span>` : '';
const K = t => `<span class="k">${t}</span>`;
const row = (html, align = 'center') => `<div class="r" style="justify-content:${align}">${html}</div>`;
export const superLayouts = [
  ['Stack centre', (b, k, a) => row(S(b)) + row(K(k)) + row(S(a))],
  ['Key first', (b, k, a) => row(K(k), 'flex-start') + row(S([b, a].filter(Boolean).join(' ')), 'flex-start')],
  ['Inline', (b, k, a) => row(S(b) + K(k) + S(a))],
  ['Left stack', (b, k, a) => row(S(b), 'flex-start') + row(K(k), 'flex-start') + row(S(a), 'flex-start')],
  ['Big key', (b, k, a) => row(S([b, a].filter(Boolean).join(' '))) + row(`<span class="k" style="font-size:1.9em;line-height:.95">${k}</span>`)],
].map(([name, render]) => ({ name, render }));

// box = style on the whole super, key = style on the key word, anim = entrance of the whole super
export const superLooks = [
  ['Clean', { anim: 'pop' }],
  ['Soft glow', { key: 'color:#fff;text-shadow:0 0 .2em var(--a),0 0 .55em var(--a),0 0 1.1em var(--a)', anim: 'blurin' }],
  ['Neon tube', { key: 'color:#fff;text-shadow:0 0 .04em #fff,0 0 .15em var(--a),0 0 .4em var(--a),0 0 .9em var(--a)', anim: 'flicker' }],
  ['Neon outline', { key: 'color:transparent;-webkit-text-stroke:.03em var(--a);filter:drop-shadow(0 0 .1em var(--a)) drop-shadow(0 0 .3em var(--a))', anim: 'flicker' }],
  ['Gradient fill', { key: 'background:linear-gradient(90deg,var(--a),#8B5CF6,#22D3EE);-webkit-background-clip:text;background-clip:text;color:transparent', anim: 'rise' }],
  ['Chromatic blur', { key: 'color:#fff;text-shadow:-.05em 0 rgba(0,240,255,.75),.05em 0 rgba(255,0,140,.75),0 0 .4em rgba(255,255,255,.4)', anim: 'blurin' }],
  ['Liquid glass card', { box: GLASS + ';padding:.25em .55em;border-radius:.5em', anim: 'scalein' }],
  ['Glass pill key', { key: GLASS + ';padding:0 .35em;border-radius:999px;color:#fff', anim: 'slide' }],
  ['Chrome', { key: 'background:linear-gradient(180deg,#fff 0%,#dfe5ec 42%,#6f7a87 50%,#eef2f6 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 .05em .08em rgba(0,0,0,.5))', anim: 'rise' }],
  ['Light sweep', { key: 'background:linear-gradient(110deg,var(--a) 40%,#fff 50%,var(--a) 60%) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sweep 3.2s infinite', anim: 'pop' }],
  // SUP-11…30 (editor asked for 20 more, 1 Dec 2026). s = style on the small words.
  ['Bold outline', { key: '-webkit-text-stroke:.045em #000;paint-order:stroke fill', s: '-webkit-text-stroke:.05em #000;paint-order:stroke fill', anim: 'pop' }],
  ['Marker highlight', { key: 'color:#fff;background:linear-gradient(transparent 55%,var(--a) 55%);padding:0 .08em', anim: 'rise' }],
  ['Solid box key', { key: 'color:#fff;background:var(--a);padding:0 .2em;border-radius:.12em', anim: 'scalein' }],
  ['Sticker', { box: 'background:#fff;padding:.2em .55em;transform:rotate(-3deg);box-shadow:.12em .12em 0 var(--a);text-shadow:none', s: 'color:#111;text-shadow:none', key: 'text-shadow:none', anim: 'pop' }],
  ['Underline swipe', { key: 'color:#fff;box-shadow:inset 0 -.13em 0 var(--a)', anim: 'slide' }],
  ['3D extrude', { key: 'color:#fff;text-shadow:.03em .03em 0 var(--a),.06em .06em 0 var(--a),.09em .09em 0 var(--a),.13em .14em .1em rgba(0,0,0,.5)', anim: 'rise' }],
  ['Retro offset', { key: 'text-shadow:.07em .07em 0 #fff', s: 'text-shadow:.08em .08em 0 var(--a)', anim: 'pop' }],
  ['Stamp', { key: 'border:.07em solid var(--a);padding:0 .15em;transform:rotate(-4deg);text-shadow:none', anim: 'stamp' }],
  ['Typewriter', { key: 'font-family:ui-monospace,Menlo,monospace!important;font-weight:700', s: 'font-family:ui-monospace,Menlo,monospace', anim: 'typein' }],
  ['RGB glitch', { key: 'color:#fff;text-shadow:.05em 0 rgba(0,240,255,.9),-.05em 0 rgba(255,0,150,.9)', anim: 'glitch' }],
  ['Gradient border card', { box: 'border:.08em solid transparent;border-radius:.45em;padding:.25em .6em;background:linear-gradient(rgba(10,12,16,.78),rgba(10,12,16,.78)) padding-box,linear-gradient(90deg,var(--c2),var(--c3)) border-box', anim: 'scalein' }],
  ['Dark card accent bar', { box: 'background:rgba(8,10,14,.82);border-left:.2em solid var(--a);padding:.2em .55em;border-radius:.15em', anim: 'slide' }],
  ['Word blocks', { s: 'background:rgba(0,0,0,.7);padding:0 .25em;text-shadow:none', key: 'background:var(--a);color:#fff;padding:0 .2em;text-shadow:none', anim: 'pop' }],
  ['Bounce', { anim: 'bouncein' }],
  ['Drop in', { key: 'color:#fff;text-shadow:0 .08em 0 var(--a)', anim: 'dropin' }],
  ['Spin in', { anim: 'spinin' }],
  ['Circled key', { key: 'border:.06em solid var(--a);border-radius:50%;padding:.02em .3em;color:#fff', anim: 'pop' }],
  ['Vertical gradient', { key: 'background:linear-gradient(180deg,#fff 10%,var(--a) 90%);-webkit-background-clip:text;background-clip:text;color:transparent', anim: 'rise' }],
  ['Soft italic', { key: 'font-weight:400!important;font-style:italic;color:#fff', s: 'font-weight:300;opacity:.9', anim: 'blurin' }],
  ['Split two-tone', { key: 'background:linear-gradient(180deg,#fff 52%,var(--a) 52%);-webkit-background-clip:text;background-clip:text;color:transparent', anim: 'fadeup' }],
  // Added so every collection is 11, 22 or 33 (full rows of 11; editor, 1 Dec 2026).
  ['Neon box', { box: 'border:.06em solid var(--a);box-shadow:0 0 .4em var(--a),inset 0 0 .4em var(--a);padding:.2em .55em;border-radius:.3em', anim: 'flicker' }],
  ['Brush stroke key', { key: 'background:var(--a);color:#fff;padding:0 .25em;border-radius:.45em .1em .5em .15em;transform:rotate(-2deg)', anim: 'scalein' }],
  ['Gold metallic', { key: 'background:linear-gradient(180deg,#fff6c9,#d4af37 48%,#8a6d1c 52%,#f5e08a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 .05em .08em rgba(0,0,0,.5))', anim: 'rise' }],
  // SUP-34…55 (editor asked for 22 more, 1 Dec 2026).
  ['Split reveal', { anim: 'splitin' }],
  ['Wipe up', { key: 'color:#fff', anim: 'wipeup' }],
  ['Elastic', { anim: 'elastic' }],
  ['3D flip-in', { anim: 'flipx' }],
  ['Skew slide', { key: 'font-style:italic', anim: 'skewin' }],
  ['Tracking in', { anim: 'trackin' }],
  ['Zoom-out blur', { anim: 'zoomout' }],
  ['Shake-in', { key: 'color:#fff;text-shadow:.04em .04em 0 var(--a)', anim: 'shakein' }],
  ['Wave-in', { anim: 'wavein' }],
  ['Highlighter grow', { key: 'color:#fff;background:linear-gradient(var(--a),var(--a)) no-repeat 0 85%/0% 45%;padding:0 .08em', anim: 'hlgrow' }],
  ['Outline to fill', { anim: 'outfill' }],
  ['Underline draw', { key: 'color:#fff;background:linear-gradient(var(--a),var(--a)) no-repeat 0 100%/0% .1em;padding-bottom:.08em', anim: 'ulgrow' }],
  ['Block wipe', { key: 'color:#fff;background:var(--a);padding:0 .2em', anim: 'blockwipe' }],
  ['Gradient-border pill', { key: 'color:#fff;border:.06em solid transparent;border-radius:99px;padding:0 .35em;background:linear-gradient(rgba(10,12,16,.85),rgba(10,12,16,.85)) padding-box,linear-gradient(90deg,var(--c2),var(--c3)) border-box', anim: 'scalein' }],
  ['Scribble ring', { key: 'color:#fff;border:.05em solid var(--a);border-radius:50% 42% 55% 40%;padding:.02em .32em;transform:rotate(-3deg)', anim: 'pop' }],
  ['Tape label', { key: 'color:#111;background:color-mix(in srgb,var(--a) 80%,#fff);padding:0 .25em;transform:rotate(-2deg);box-shadow:0 .06em .15em rgba(0,0,0,.35);text-shadow:none', anim: 'dropin' }],
  ['Gradient text', { key: 'background:linear-gradient(90deg,var(--c3),#fff 50%,var(--c3));-webkit-background-clip:text;background-clip:text;color:transparent', anim: 'rise' }],
  ['Long shadow', { key: 'color:#fff;text-shadow:.02em .02em 0 var(--a),.04em .04em 0 var(--a),.06em .06em 0 var(--a),.08em .08em 0 var(--a),.1em .1em 0 color-mix(in srgb,var(--a),#000 30%)', anim: 'pop' }],
  ['Echo', { key: 'text-shadow:0 .2em 0 color-mix(in srgb,var(--a) 45%,transparent),0 .4em 0 color-mix(in srgb,var(--a) 20%,transparent)', anim: 'rise' }],
  ['Spotlight', { key: 'color:#fff;text-shadow:0 0 .3em rgba(255,255,255,.7)', s: 'opacity:.45', anim: 'blurin' }],
  ['Stencil caps', { key: 'text-transform:uppercase;letter-spacing:.04em', s: 'text-transform:uppercase;letter-spacing:.12em', anim: 'slide' }],
  ['Spaced-caps label', { s: 'text-transform:uppercase;letter-spacing:.3em;font-size:.8em', anim: 'fadeup' }],
].map(([name, look]) => ({ name, look }));

// One option per look (editor, 1 Dec 2026: the 50 look x layout combinations looked alike). The arrangement is not a choice:
// Claude picks it per super from the words; each sample card cycles through all 5 arrangements (4 s each).
export const superStyles = superLooks.map(look => ({ name: look.name, look }));

export function superSheet({ heading, body, text, key, frame, ratio, part }) {
  fonts([heading, body], 'Font');
  // Words appear one by one in spoken order, synced to the voice-over (editor request, 1 Dec 2026).
  // Sample: an even 0.3 s step; the build times each word from the transcript.
  const [b0, k0, a0] = split(text, key);
  let n = 0;
  const words = str => str.split(/\s+/u).filter(Boolean).map(w => `<span class="wd" style="animation-delay:${(n++ * 0.3).toFixed(2)}s">${w}</span>`).join(' ');
  const b = words(b0), k = words(k0), a = words(a0);
  // Key / small-word styles go on each word, so a box or marker arrives with its word (looks with their own animation stay on the container).
  const on = (sel, css) => css?.includes('animation') ? `${sel}{${css}}` : `${sel} .wd{${css ?? ''}}`;
  const css = superLooks.map((look, i) => on(`.L${i} .k`, look.look.key) + on(`.L${i} .s`, look.look.s) + `.L${i} .wd{animation:${look.look.anim} 4s infinite both}`).join('\n');
  const cycle = superLayouts.length * 4;
  const cards = superStyles.map(({ name, look }, i) =>
    card(code('SUP', i + 1), name, ratios[ratio] ?? '9/16', shotBg(frame),
      `<div class="cap L${i}">${superLayouts.map((layout, j) =>
        `<div class="in" style="${look.look.box ?? ''};animation:lay ${cycle}s infinite ${j ? 4 * j - cycle : 0}s">${layout.render(b, k, a)}</div>`).join('')}</div>`)).join('');
  return stylePage('Super styles', heading, body,
    `<style>
.cap{position:absolute;left:5%;right:5%;top:var(--sy);display:grid;justify-items:center;font-size:calc(var(--fs) * 1cqw);line-height:1.02;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.5)}
.in{display:flex;flex-direction:column;grid-area:1/1}
@keyframes lay{0%,19.9%{visibility:visible}20%,100%{visibility:hidden}}
@keyframes splitin{0%{clip-path:inset(0 50% 0 50%);opacity:1}14%,88%{clip-path:inset(0 0 0 0);opacity:1}100%{opacity:0}}
@keyframes wipeup{0%{clip-path:inset(100% 0 0 0);transform:translateY(.3em)}14%,88%{clip-path:inset(0 0 0 0);transform:none;opacity:1}100%{opacity:0}}
@keyframes elastic{0%{transform:scale(0);opacity:0}7%{transform:scale(1.25);opacity:1}11%{transform:scale(.88)}15%{transform:scale(1.06)}19%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes flipx{0%{transform:perspective(400px) rotateX(90deg);opacity:0}14%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes skewin{0%{transform:translateX(-.8em) skewX(-25deg);opacity:0}12%{transform:translateX(.08em) skewX(6deg);opacity:1}17%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes trackin{0%{letter-spacing:.6em;opacity:0}16%,88%{letter-spacing:normal;opacity:1}100%{opacity:0}}
@keyframes zoomout{0%{transform:scale(1.8);filter:blur(.15em);opacity:0}15%,88%{transform:none;filter:none;opacity:1}100%{opacity:0}}
@keyframes shakein{0%{opacity:0}4%{opacity:1;transform:translateX(-.08em)}7%{transform:translateX(.08em)}10%{transform:translateX(-.05em)}13%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes wavein{0%{transform:translateY(.6em) rotate(8deg);opacity:0}10%{transform:translateY(-.12em) rotate(-3deg);opacity:1}16%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes hlgrow{0%{opacity:0;background-size:0% 45%}6%{opacity:1;background-size:0% 45%}24%,88%{background-size:100% 45%;opacity:1}100%{opacity:0}}
@keyframes outfill{0%{opacity:0;color:transparent;-webkit-text-stroke:.03em #fff}8%{opacity:1}30%,88%{color:#fff;-webkit-text-stroke:0 transparent;opacity:1}100%{opacity:0}}
@keyframes ulgrow{0%{opacity:0;background-size:0% .1em}6%{opacity:1;background-size:0% .1em}24%,88%{background-size:100% .1em;opacity:1}100%{opacity:0}}
@keyframes blockwipe{0%{clip-path:inset(0 100% 0 0)}12%,88%{clip-path:inset(0 0 0 0);opacity:1}100%{opacity:0}}
@keyframes stamp{0%{transform:scale(2.2);opacity:0}10%{transform:scale(.95);opacity:1}14%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes typein{0%{clip-path:inset(0 100% 0 0)}10%,88%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 0);opacity:0}}
@keyframes glitch{0%{opacity:0;transform:translateX(-.1em)}3%{opacity:1;transform:translateX(.08em)}6%{transform:translateX(-.05em)}9%,88%{opacity:1;transform:none}100%{opacity:0}}
@keyframes bouncein{0%{transform:translateY(.8em) scale(.8);opacity:0}8%{transform:translateY(-.25em) scale(1.05);opacity:1}13%{transform:translateY(.08em)}17%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes dropin{0%{transform:translateY(-1.2em);opacity:0}10%{transform:translateY(.06em);opacity:1}14%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes spinin{0%{transform:rotate(-90deg) scale(.4);opacity:0}14%,88%{transform:none;opacity:1}100%{opacity:0}}
.wd{display:inline-block}
.r{display:flex;align-items:baseline;flex-wrap:nowrap;white-space:nowrap;gap:.25em}
.s{font-family:var(--bf);font-weight:600;font-size:.62em}
.k{font-family:var(--hf);font-weight:800;font-size:1.35em;color:var(--a);letter-spacing:-.01em}
${css}</style>` +
    `<h1>Super styles · ${superStyles.length}</h1><p>Supers / highlights on a frame from your clip: one card per look; each card cycles through ${superLayouts.length} arrangements, and Claude picks the arrangement for each super from its words. ` +
    `Words appear one by one with the voice-over. Key word “${escape(key)}” in ${escape(heading)}, the rest in ${escape(body)}. Colour is set at the colour approval.</p>` +
    cardsGrid(0, cards), '', ratio, part);
}

// ---------- motion graphics: backgrounds + without images ----------
export const palettes = [
  ['A', 'Red on black', '#120607', '#FF8A3D', '#FF2D2D'], ['B', 'Deep blue + cyan', '#071A3D', '#2563EB', '#22D3EE'],
  ['C', 'Purple + pink', '#1A0B2E', '#7C3AED', '#EC4899'], ['D', 'Teal + green', '#042F2E', '#14B8A6', '#84CC16'],
  ['E', 'Orange + gold', '#2A1204', '#F97316', '#FACC15'], ['F', 'Navy + gold', '#0B1530', '#1E3A8A', '#D4AF37'],
  ['G', 'Mono grey', '#0E0F12', '#3F444D', '#E5E7EB'], ['H', 'Soft light', '#EEF2F7', '#C7D2FE', '#F9A8D4'],
  // 14 more (editor, 1 Dec 2026). [id, name, background, second, highlight]
  ['I', 'Crimson', '#14040A', '#9F1239', '#FB7185'], ['J', 'Emerald + mint', '#03201A', '#059669', '#6EE7B7'],
  ['K', 'Royal + gold', '#150A2E', '#5B21B6', '#FBBF24'], ['L', 'Sunset', '#1F0A12', '#F97316', '#F472B6'],
  ['M', 'Ocean', '#041726', '#0369A1', '#2DD4BF'], ['N', 'Forest', '#0A1A0E', '#166534', '#A3E635'],
  ['O', 'Coral + peach', '#1F0D0A', '#F97362', '#FDBA8C'], ['P', 'Electric', '#060B24', '#1D4ED8', '#FDE047'],
  ['Q', 'Neon lime', '#050805', '#1F2937', '#BEF264'], ['R', 'Burgundy + rose gold', '#1A0610', '#7F1D1D', '#F4B8A5'],
  ['S', 'Teal + coral', '#04201F', '#0F766E', '#FB7A6B'], ['T', 'Charcoal + amber', '#111214', '#374151', '#F59E0B'],
  ['U', 'Midnight magenta', '#0B0618', '#3B0764', '#E879F9'], ['V', 'Sand', '#F5EEE3', '#D6C3A5', '#8B5E34'],
];
export const backgrounds = [
  ['Solid', 'background:var(--c1)'],
  ['Linear gradient', 'background:linear-gradient(135deg,var(--c1),var(--c2))'],
  ['Radial glow', 'background:radial-gradient(circle at 50% 45%,var(--c2),var(--c1) 70%)'],
  ['Mesh gradient', 'background:radial-gradient(at 20% 20%,var(--c2),transparent 55%),radial-gradient(at 80% 30%,var(--c3),transparent 50%),radial-gradient(at 50% 90%,var(--c2),transparent 55%),var(--c1);background-size:160% 160%;animation:drift 8s ease-in-out infinite alternate'],
  ['Aurora', 'background:linear-gradient(120deg,var(--c1),var(--c2),var(--c3),var(--c1));background-size:300% 300%;animation:drift 6s ease-in-out infinite alternate'],
  ['Horizon arc', 'background:radial-gradient(120% 70% at 50% 120%,transparent 58%,var(--c3) 60%,var(--c2) 63%,transparent 70%),var(--c1)'],
  ['Grid', 'background:linear-gradient(rgba(255,255,255,.09) 1px,transparent 1px) 0 0/8% 14%,linear-gradient(90deg,rgba(255,255,255,.09) 1px,transparent 1px) 0 0/8% 14%,linear-gradient(160deg,var(--c1),var(--c2))'],
  ['Dot grid', 'background:radial-gradient(rgba(255,255,255,.22) 1.2px,transparent 1.5px) 0 0/22px 22px,radial-gradient(circle at 70% 30%,var(--c2),var(--c1) 70%)'],
  ['Perspective grid', 'background:linear-gradient(var(--c1),var(--c2))', '<div class="floor"></div>'],
  ['Blueprint', 'background:linear-gradient(rgba(255,255,255,.18) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,rgba(255,255,255,.18) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px) 0 0/8px 8px,linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px) 0 0/8px 8px,var(--c2)'],
  ['Liquid glass panels', 'background:radial-gradient(circle at 25% 35%,var(--c2),transparent 40%),radial-gradient(circle at 75% 70%,var(--c3),transparent 40%),var(--c1)', '<div class="pane" style="left:12%;top:18%;width:36%;height:64%"></div><div class="pane" style="left:54%;top:28%;width:34%;height:48%;animation-delay:-2s"></div>'],
  ['Grain gradient', 'background:linear-gradient(160deg,var(--c2),var(--c1) 70%)', '<div class="grain"></div>'],
  // Editor, 1 Dec 2026: 10 removed (stripes, bokeh, conic, spotlight, split, ripple, rays, checker, vignette, bands); 10 animated ones added.
  ...extraBackgrounds,
].map(([name, css, html = '']) => ({ name, css, html }));

// Without images: type, shapes and data on the chosen background.
// Alpha MG collection removed (editor, 1 Dec 2026: looked basic, mostly one chart eight ways). Motion graphics now follow the
// chosen icon & graphics style (icons.mjs) and are added in the edit only when the script needs them.
// ponytail: MOTION_CSS still carries the old MG classes; prune when MOTION_CSS is next reworked.

const MOTION_CSS = `
@keyframes drift{0%{background-position:0% 50%}100%{background-position:100% 50%}}
@keyframes floor{to{background-position:0 40px,0 0}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6%)}}
@keyframes bk{0%,100%{transform:scale(1);opacity:.35}50%{transform:scale(1.4);opacity:.7}}
@property --n{syntax:'<integer>';inherits:false;initial-value:0}
@keyframes count{0%{--n:0}40%,100%{--n:8500}}
@keyframes grow{0%{height:0}35%,88%{height:var(--v)}100%{height:0}}
@keyframes draw{0%{stroke-dashoffset:1}40%,88%{stroke-dashoffset:0}100%{stroke-dashoffset:1}}
@keyframes morph{0%,100%{border-radius:50%;transform:rotate(0)}33%{border-radius:12%;transform:rotate(90deg)}66%{border-radius:50% 0;transform:rotate(180deg)}}
@keyframes splitt{0%{clip-path:inset(0 50% 0 50%)}25%,88%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 50% 0 50%)}}
.mid{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center}
.big{font-family:var(--hf);font-weight:800;font-size:9cqw;color:#fff;text-shadow:0 0 .4em rgba(0,0,0,.35)}
.sub{position:absolute;left:0;right:0;bottom:10%;text-align:center;font-family:var(--bf);font-weight:600;font-size:3.6cqw;color:#fff}
.count{animation:count 3.2s infinite;counter-reset:n var(--n)}.count::after{content:'₹' counter(n) ' Cr'}
.list{position:absolute;left:12%;top:18%;font-family:var(--bf);font-weight:600;font-size:5.4cqw;color:#fff;line-height:1.6}.list b{color:var(--c3)}
.bars{position:absolute;left:20%;right:20%;bottom:26%;height:50%;display:flex;align-items:flex-end;gap:6%}
.bars i{flex:1;background:linear-gradient(var(--c3),var(--c2));border-radius:.3em .3em 0 0;animation:grow 3.2s infinite}
.chart{position:absolute;left:12%;top:14%;width:76%;height:58%;fill:none;stroke:var(--c3);stroke-width:3;vector-effect:non-scaling-stroke;stroke-dasharray:1;filter:drop-shadow(0 0 4px var(--c3));animation:draw 3.2s infinite}
.morph{position:absolute;left:40%;top:18%;width:20%;aspect-ratio:1;background:linear-gradient(135deg,var(--c3),var(--c2));animation:morph 3.2s infinite}
.splitt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}.splitt span{font-family:var(--hf);font-weight:800;font-size:8cqw;color:#fff;animation:splitt 3.2s infinite}
.tl{position:absolute;left:10%;right:10%;top:45%;display:flex;justify-content:space-between;border-top:2px solid rgba(255,255,255,.4);font-family:var(--bf);color:#fff;font-size:4cqw}
.tl div{padding-top:.4em}.tl i{display:block;width:.6em;height:.6em;border-radius:50%;background:var(--c3);margin:-.75em auto .3em;box-shadow:0 0 .5em var(--c3)}
@property --p{syntax:'<number>';inherits:false;initial-value:0}
@keyframes fillp{0%{--p:0}40%,88%{--p:72}100%{--p:0}}
@keyframes prog{0%{width:0}45%,88%{width:78%}100%{width:0}}
@keyframes tw{0%{width:0}45%,88%{width:var(--tw)}100%{width:0}}
@keyframes mark{0%,10%{background-size:0% 40%}40%,88%{background-size:100% 40%}100%{background-size:0 40%}}
@keyframes ripple{0%{transform:scale(.1);opacity:1}100%{transform:scale(1);opacity:0}}
@keyframes wipe{0%{clip-path:inset(0 100% 0 0)}40%,88%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 100% 0 0)}}
@keyframes pindrop{0%{transform:translateY(-200%) rotate(-45deg);opacity:0}15%{transform:translateY(8%) rotate(-45deg);opacity:1}22%,88%{transform:rotate(-45deg);opacity:1}100%{transform:rotate(-45deg);opacity:0}}
@keyframes flipin{0%{transform:rotateX(90deg);opacity:0}18%,88%{transform:none;opacity:1}100%{opacity:0}}
@keyframes carousel{0%{transform:translateX(-120%) rotateY(35deg) scale(.8);opacity:.3}50%{transform:none;opacity:1}100%{transform:translateX(120%) rotateY(-35deg) scale(.8);opacity:.3}}
@keyframes linew{0%{width:0}25%,88%{width:60cqw}100%{width:0}}
@keyframes linew2{0%,15%{width:0}50%,88%{width:100%}100%{width:0}}
@keyframes hgrow{0%{width:0}35%,88%{width:var(--v)}100%{width:0}}
.donut,.dval{position:absolute;left:38%;top:12%;width:24%;aspect-ratio:1;border-radius:50%}
.donut{background:conic-gradient(var(--c3) calc(var(--p) * 1%),rgba(255,255,255,.12) 0);animation:fillp 3.2s infinite;-webkit-mask:radial-gradient(circle,transparent 56%,#000 57%);mask:radial-gradient(circle,transparent 56%,#000 57%);filter:drop-shadow(0 0 .6em var(--c3))}
.dval{display:grid;place-items:center;font-family:var(--hf);font-weight:800;color:#fff;font-size:5cqw}
.prog{position:absolute;left:15%;right:15%;top:42%;height:6%;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden}.prog i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--c2),var(--c3));box-shadow:0 0 1em var(--c3);animation:prog 3.2s infinite}
.stats{position:absolute;inset:22% 6%;display:flex;gap:4%}.gstat{flex:1;border-radius:.8em;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#fff;font-family:var(--bf);font-size:2.8cqw}.gstat b{font-family:var(--hf);font-size:2.2em}
.vs{position:absolute;inset:0;display:flex;font-family:var(--hf);font-weight:800;color:#fff;font-size:5cqw}.vs div{flex:1;display:grid;place-items:center;animation:rise 3.2s infinite}.vs div:first-child{background:rgba(0,0,0,.35)}
.vs b{position:absolute;inset:0;margin:auto;width:14cqw;height:14cqw;border-radius:50%;background:var(--c3);display:grid;place-items:center;font-size:.8em;box-shadow:0 0 1.5em var(--c3);animation:pop 3.2s .3s infinite}
.tw{font-family:var(--hf);font-weight:800;font-size:6cqw;color:#fff;overflow:hidden;white-space:nowrap;border-right:.08em solid var(--c3);animation:tw 3.2s infinite}
.wstack{position:absolute;left:10%;top:10%;font-family:var(--hf);font-weight:800;font-size:7cqw;line-height:1.05;color:#fff;text-transform:uppercase}.wstack div:nth-child(even){color:var(--c3)}
.mark{font-family:var(--hf);font-weight:800;font-size:6cqw;color:#fff;padding:0 .2em;background:linear-gradient(var(--c3),var(--c3)) no-repeat 0 85%/0% 40%;animation:mark 3.2s infinite}
.rip{position:absolute;left:50%;top:40%}.rip i{position:absolute;width:30cqw;height:30cqw;margin:-15cqw;border-radius:50%;border:2px solid var(--c3);animation:ripple 1.8s ease-out infinite}.rip b{position:absolute;width:6cqw;height:6cqw;margin:-3cqw;border-radius:50%;background:var(--c3);box-shadow:0 0 2em var(--c3)}
.area{position:absolute;left:10%;top:12%;width:80%;height:62%;filter:drop-shadow(0 0 4px var(--c3));animation:wipe 3.2s infinite}
.chk b{display:inline-grid;place-items:center;width:1.2em;height:1.2em;border-radius:.3em;background:var(--c3);color:#111;font-size:.8em;margin-right:.3em}
.pin{position:absolute;left:50%;top:16%;width:12cqw;height:12cqw;margin-left:-6cqw;background:var(--c3);border-radius:50% 50% 50% 0;box-shadow:0 0 2em var(--c3);animation:pindrop 3.2s infinite}.pin i{position:absolute;inset:30%;border-radius:50%;background:var(--c1)}
.flip{position:absolute;inset:0;display:grid;place-items:center;perspective:400px}.flip div{width:24cqw;padding-top:2cqw;border-radius:.6em;overflow:hidden;background:#fff;color:#111;text-align:center;font-family:var(--hf);font-weight:800;box-shadow:0 1em 2em rgba(0,0,0,.4);animation:flipin 3.2s infinite}
.flip b{display:block;font-size:10cqw;line-height:1.1}.flip span{display:block;background:var(--c3);color:#fff;font-size:3cqw;padding:.4em 0}
.gsweep{font-family:var(--hf);font-weight:800;font-size:7cqw;background:linear-gradient(110deg,#fff 30%,var(--c3) 45%,#fff 60%) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sweep 3.2s infinite}
.neon{font-family:var(--hf);font-weight:800;font-size:7cqw;color:transparent;-webkit-text-stroke:.025em #fff;filter:drop-shadow(0 0 .08em var(--c3)) drop-shadow(0 0 .3em var(--c3))}
.car{position:absolute;inset:0;perspective:600px}.car div{position:absolute;left:35%;top:18%;width:30%;height:58%;border-radius:.8em;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#fff;font-family:var(--bf);font-size:3.6cqw;animation:carousel 3.2s linear infinite}.car b{font-family:var(--hf);font-size:2em;color:var(--c3)}
.lt2{position:absolute;left:8%;bottom:14%;color:#fff;font-family:var(--bf);font-size:3.4cqw}.lt2 i{display:block;height:3px;background:var(--c3);box-shadow:0 0 .6em var(--c3);margin-bottom:.4em;animation:linew 3.2s infinite}.lt2 b{display:block;font-family:var(--hf);font-size:1.8em;animation:rise 3.2s .15s infinite}.lt2 span{display:block;animation:rise 3.2s .3s infinite}
.qt{position:absolute;left:12%;right:12%;top:22%;font-family:var(--hf);font-weight:800;font-size:5.6cqw;color:#fff}.qt b{display:block;font-size:2.5em;line-height:.5;color:var(--c3)}.qt i{display:block;height:.12em;background:var(--c3);margin-top:.3em;animation:linew2 3.2s infinite}
.igrid{position:absolute;inset:14% 22%;display:grid;grid-template-columns:repeat(3,1fr);gap:6%}.igrid i{display:grid;place-items:center;border-radius:.6em;font-style:normal;font-size:6cqw;color:var(--c3);text-shadow:0 0 .4em var(--c3)}
.fun{position:absolute;inset:10% 10%;display:flex;flex-direction:column;align-items:center;gap:4%}.fun i{flex:1;display:grid;place-items:center;font-style:normal;font-family:var(--bf);font-weight:600;color:#fff;font-size:3cqw;background:linear-gradient(90deg,var(--c2),var(--c3));border-radius:.3em;animation:scalein 3.2s infinite}
.hbars{position:absolute;inset:18% 10%;display:flex;flex-direction:column;justify-content:space-around;font-family:var(--bf);font-weight:600;color:#fff;font-size:3.4cqw}.hbars div{display:flex;align-items:center;gap:3%}.hbars span{width:16%}.hbars i{height:1.3em;border-radius:.3em;background:linear-gradient(90deg,var(--c2),var(--c3));box-shadow:0 0 .8em var(--c3);animation:hgrow 3.2s infinite}
.gcard,.glt,.pane,.gstat,.car div,.igrid i{${GLASS}}
.gcard{position:absolute;left:15%;right:15%;top:20%;padding:5% 6%;border-radius:1em;font-family:var(--bf);font-weight:600;font-size:5cqw;color:#fff}.q{font-family:var(--hf);font-size:2.4em;line-height:.6;color:var(--c3)}
.glt{position:absolute;left:6%;bottom:12%;padding:.6em 1em;border-radius:.4em;border-left:.25em solid var(--c3);font-family:var(--bf);color:#fff;font-size:3.6cqw;display:flex;flex-direction:column}.glt b{font-family:var(--hf);font-size:1.5em}
.pane{position:absolute;border-radius:1em;animation:float 5s ease-in-out infinite}
.grain{position:absolute;inset:0;opacity:.35;mix-blend-mode:overlay;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E")}
.floor{position:absolute;left:-50%;right:-50%;bottom:-10%;height:70%;transform:perspective(300px) rotateX(60deg);background:linear-gradient(var(--c3) 2px,transparent 2px) 0 0/100% 40px,linear-gradient(90deg,var(--c3) 2px,transparent 2px) 0 0/40px 100%;opacity:.6;animation:floor 1.2s linear infinite;-webkit-mask:linear-gradient(transparent,#000 60%);mask:linear-gradient(transparent,#000 60%)}
.bk{position:absolute;width:14%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,var(--c3),transparent 70%);animation:bk 4s ease-in-out infinite}`;

export function motionSheet({ heading, body, text, frame, ratio, part, items }) {
  fonts([heading, body], 'Font');
  const r = ratios[ratio] ?? '9/16';
  const t = escape(text);
  const bgCards = backgrounds.map((bg, i) => card(code('BG', i + 1), bg.name, r, bg.css, bg.html)).join('');
  // Showcase motions SH-01…30 (orbit, showreel, blur; style ref Jitter templates). Cards show the clip frame via --img.
  const img = frame ? `;--img:url('${escape(frame)}') center/cover` : '';
  // Lists and stacked cards (Jitter-style refs, editor 1 Dec 2026; colour blocks and slideshows dropped).
  const section = (prefix, list, bg) => list.map((m, i) => card(code(prefix, i + 1), m.name, r, bg, m.html)).join('');
  const extra = [
    ['LI', 'Lists', 'One row per item the script mentions (style ref: Jitter Bold Color List).', lists(t, items), backgrounds[2].css],
    ['ST', 'Stacked cards', 'Cards build up one by one, one per item the script mentions, like the showcase cards (style ref: Jitter Stacked Cards).', stacks(items), backgrounds[2].css + img],
  ];
  const extraHtml = extra.map(([prefix, title, note, list, bg], i) =>
    `<h2>${i + 3} · ${title} (${prefix}-01 – ${prefix}-${String(list.length).padStart(2, '0')})</h2><p>${note}</p>${cardsGrid(260, section(prefix, list, bg))}`).join('');
  const shows = showcase(t, items).map((m, i) => card(code('SH', i + 1), m.name, r, (m.overFootage ? shotBg(frame) : backgrounds[2].css) + img, m.html)).join('');
  return stylePage('Motion graphics styles', heading, body,
    `<h1>Backgrounds and motion</h1><p>Everything loops. The colour theme at the top recolours everything together. Callouts, labels and other graphics follow the chosen graphics style. Final colours are set at the colour approval.</p>` +
    `<h2>1 · Background (BG-01 – BG-${backgrounds.length})</h2>${cardsGrid(260, bgCards)}` +
    `<h2>2 · Showcase motions (SH-01 – SH-${showcase('').length})</h2><p>Flip cards first, then orbits and showreel carousels (style ref: Jitter Orbit templates). Flip cards show one card per item the script mentions, as images, icons or logos.</p>${cardsGrid(260, shows)}` + extraHtml, MOTION_CSS + BACKGROUND_EXTRA_CSS + SHOWCASE_CSS + COLLECTIONS_CSS, ratio, part);
}

function openFile(file) {
  const [command, args] = process.platform === 'win32' ? ['explorer', [file]]
    : process.platform === 'darwin' ? ['open', [file]] : ['xdg-open', [file]];
  try {
    spawn(command, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
    return true;
  } catch {
    return false;
  }
}

function grabFrame(project, clip, dir, share = 0.35, tag = '') {
  // ponytail: one frame at 35% of the clip; a bad frame (eyes shut, cutaway) means re-run, add --at later if needed.
  const source = existingFile(project, clip);
  const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', source], { encoding: 'utf8' });
  const at = (Number(probe.stdout) || 10) * share;
  const name = 'frame-' + Date.now() + tag + '.jpg';
  const result = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-ss', String(at), '-i', source, '-frames:v', '1', '-vf', 'scale=720:-2', path.join(dir, name)]);
  return result.status === 0 ? name : null;
}

// Everything on one page (editor request, 1 Dec 2026): captions, supers, backgrounds + motion graphics, one font picker and one picks line.
// Icon style: one for the whole video (editor, 1 Dec 2026), single choice like the colour theme.
export function iconSheet({ heading, body, frame, ratio, part }) {
  const cards = iconStyles.map((style, i) => card(code('ICO', i + 1), style.name, ratios[ratio] ?? '9/16', shotBg(frame), iconSet(style))).join('');
  return stylePage('Icon styles', heading, body,
    `<h1>Icon style · one for the whole video</h1><p>Pick one (single choice). Every icon in the video uses it. Colours follow the colour theme.</p>` +
    cardsGrid(0, cards), ICON_CSS, ratio, part);
}

// Graphics style: one design for every motion graphic — charts, stats, callouts, labels, name tags, quote cards, progress (editor, 1 Dec 2026). Single choice, separate from icons.
export function graphicsSheet({ heading, body, frame, ratio, part }) {
  const cards = graphicStyles.map((style, i) => card(code('GFX', i + 1), style.name, ratios[ratio] ?? '9/16', shotBg(frame), style.html)).join('');
  return stylePage('Graphics styles', heading, body,
    `<h1>Graphics style · one for the whole video</h1><p>Pick one (single choice). Every motion graphic in the video uses it: charts, stats, callouts, labels, name tags, quote cards and progress bars (icons have their own choice). Charts are added only when the script has numbers to show. Colours follow the colour theme.</p>` +
    cardsGrid(0, cards), GRAPHICS_CSS, ratio, part);
}

// Button style: one for every button / CTA in the video (editor, 1 Dec 2026), single choice. The editor writes the CTA text.
export function buttonSheet({ heading, body, frame, ratio, part }) {
  const cards = buttonStyles.map((style, i) => card(code('BTN', i + 1), style.name, ratios[ratio] ?? '9/16', shotBg(frame), buttonHtml(style, 'Enroll now'))).join('');
  return stylePage('Button styles', heading, body,
    `<h1>Button style · one for the whole video</h1><p>Pick one (single choice). Every button or call-to-action in the video uses it; you still write the CTA text.</p>` +
    cardsGrid(0, cards), BUTTON_CSS, ratio, part);
}

export function allSheet(options) {
  const parts = [captionSheet, superSheet, iconSheet, graphicsSheet, buttonSheet, motionSheet].map(sheet => sheet({ ...options, part: true }));
  const nav = ['Captions', 'Supers', 'Icons', 'Graphics', 'Buttons', 'Backgrounds and motion'].map((name, i) => `<a href="#s${i}" style="color:#fff;margin-right:14px">${name}</a>`).join('');
  return stylePage('HOET style samples', options.heading, options.body,
    `<p>Jump to: ${nav}</p>` + parts.map((part, i) => `<section id="s${i}" style="margin-bottom:48px">${part.html}</section>`).join(''),
    parts.map(part => part.css).join('\n'), options.ratio);
}

const MAX_TEXT = { fonts: 20, captions: 42, supers: 20, motion: 24, icons: 42, graphics: 42, buttons: 42, all: 20 };
const SHEETS = { captions: captionSheet, supers: superSheet, icons: iconSheet, graphics: graphicsSheet, buttons: buttonSheet, motion: motionSheet, all: allSheet };
const STYLE_LISTS = {
  captions: () => captionStyles.map((s, i) => code('CAP', i + 1) + ' ' + s.name),
  supers: () => superStyles.map((s, i) => code('SUP', i + 1) + ' ' + s.name),
  motion: () => [...backgrounds.map((b, i) => code('BG', i + 1) + ' ' + b.name),
    ...showcase('').map((m, i) => code('SH', i + 1) + ' ' + m.name),
    ...[['LI', lists('')], ['ST', stacks()]].flatMap(([prefix, list]) => list.map((m, i) => code(prefix, i + 1) + ' ' + m.name)),
    ...palettes.map(([id, name, ...colours]) => 'PAL-' + id + ' ' + name + ' ' + colours.join(','))],
};
STYLE_LISTS.icons = () => iconStyles.map((s, i) => code('ICO', i + 1) + ' ' + s.name);
STYLE_LISTS.graphics = () => graphicStyles.map((s, i) => code('GFX', i + 1) + ' ' + s.name);
STYLE_LISTS.buttons = () => buttonStyles.map((s, i) => code('BTN', i + 1) + ' ' + s.name);
STYLE_LISTS.all = () => [...STYLE_LISTS.captions(), ...STYLE_LISTS.supers(), ...STYLE_LISTS.icons(), ...STYLE_LISTS.graphics(), ...STYLE_LISTS.buttons(), ...STYLE_LISTS.motion()];

export function writeSamples(project, values) {
  const kind = values.kind;
  if (values['refresh-fonts']) installed = localFonts({ refresh: true });
  if (!(kind in MAX_TEXT)) throw new Error('--kind must be fonts, captions, supers, icons, graphics, buttons, motion or all.');
  const text = textValue(values.text, '--text');
  if ([...text].length > MAX_TEXT[kind]) throw new Error(`Keep --text to ${MAX_TEXT[kind]} characters for ${kind}.`);
  const dir = childDirectory(project, '.hoet', 'samples');
  let html, frame = null;
  if (kind === 'fonts') html = fontSheet({ heading: values.heading ?? [], body: values.body ?? [], text, accent: '#FFD400' });
  else {
    if (values.clip) frame = grabFrame(project, values.clip, dir);
    html = SHEETS[kind]({ heading: textValue(values.heading?.[0], '--heading'), body: textValue(values.body?.[0], '--body'),
      items: values.items ? values.items.split(',').map(item => item.trim()).filter(Boolean) : undefined,
      text, key: ['motion', 'icons', 'graphics', 'buttons'].includes(kind) ? undefined : textValue(values.key, '--key'), frame,
      ratio: values.ratio ?? '9:16' });
  }
  const file = newFile(path.join(dir, kind + '-' + Date.now() + '.html'), html, 0o644);
  return { file, opened: openFile(file), ...(kind !== 'fonts' && { frame: Boolean(frame), styles: STYLE_LISTS[kind]() }) };
}
