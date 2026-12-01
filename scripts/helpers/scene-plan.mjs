// Scene plan from the voice-over (editor request, 1 Dec 2026): split the timed transcript into scenes sized to the VO,
// tag each scene's story beat, and suggest a camera move, layer setup and 3D-type treatment from skills/scene-direction.
// Pure text in, plan out — nothing is built in After Effects.

const MIN_MS = 1500;   // shorter scenes merge into the next
const MAX_MS = 5000;   // longer sentences are flagged "hold" (slow move + mid-scene rack focus)
const GAP_MS = 600;    // a pause this long ends a sentence when only word timings exist

// Word-level transcripts become sentences; cue-level ones are used as they are.
export function sentences(entries, precise) {
  if (!precise) return entries.map(e => ({ startMs: e.startMs, endMs: e.endMs, text: String(e.text).trim() })).filter(s => s.text);
  const out = [];
  let cur = null;
  entries.forEach((w, i) => {
    const text = String(w.text ?? w.word ?? '').trim();
    if (!text) return;
    if (!cur) cur = { startMs: w.startMs, endMs: w.endMs, text };
    else { cur.text += ' ' + text; cur.endMs = w.endMs; }
    const next = entries[i + 1];
    if (/[.!?]$/u.test(text) || !next || next.startMs - w.endMs >= GAP_MS || cur.text.split(' ').length >= 14) { out.push(cur); cur = null; }
  });
  return out;
}

export function scenesFrom(units) {
  const scenes = [];
  for (const u of units) {
    const last = scenes.at(-1);
    // a short sentence joins the scene before it; a scene still too short absorbs the next sentence
    if (last && (u.endMs - u.startMs < MIN_MS || last.endMs - last.startMs < MIN_MS)) { last.text += ' ' + u.text; last.endMs = u.endMs; }
    else scenes.push({ ...u });
  }
  const tail = scenes.at(-1), prev = scenes.at(-2);
  if (prev && tail && tail.endMs - tail.startMs < MIN_MS) { prev.text += ' ' + tail.text; prev.endMs = tail.endMs; scenes.pop(); }
  return scenes;
}

export function beatOf(text, index, count) {
  if (index === 0) return 'hook';
  if (index === count - 1) return 'cta';
  if (/\d|%|₹|\$|\blakh|\bcrore|\bmillion|\bbillion/iu.test(text)) return 'stat';
  if (/\?\s*$/u.test(text)) return 'question';
  if (/\b(but|instead|vs\.?|versus|however|not|never|without)\b/iu.test(text)) return 'contrast';
  if (/\b(first|second|third|step|steps|tools?|ways?|tips?)\b/iu.test(text) || (text.match(/,/gu) ?? []).length >= 2) return 'list';
  return 'statement';
}

// Beat -> camera move (skills/scene-direction/references/camera-moves.md), layer setup (layer-setups.md), 3D type (typography-3d.md).
const RECIPES = {
  hook: { move: 'CM-06 Crash zoom in, then CM-03 drift', setup: 'LS-02 Hero word', type: 'T3-02 Z-cascade per character' },
  stat: { move: 'CM-01 Slow push-in on the number', setup: 'LS-03 Stat hero', type: 'T3-04 Counter on a 3D card' },
  question: { move: 'CM-02 Pull-out reveal', setup: 'LS-01 Three-plane parallax', type: 'T3-01 Camera-facing 3D title' },
  contrast: { move: 'CM-04 Truck left to right between two sides', setup: 'LS-04 Split world', type: 'T3-03 Two depths, two tones' },
  list: { move: 'CM-08 Z fly-through, one item per stop', setup: 'LS-05 Z-stacked list', type: 'T3-05 Items on Z planes' },
  statement: { move: 'CM-03 Parallax drift', setup: 'LS-01 Three-plane parallax', type: 'T3-01 Camera-facing 3D title' },
  cta: { move: 'CM-01 Slow push-in to the button', setup: 'LS-06 CTA end card', type: 'T3-01 Camera-facing 3D title' },
};

export function planScenes(entries, precise, fps = 30) {
  const scenes = scenesFrom(sentences(entries, precise));
  const f = ms => Math.round(ms / 1000 * fps);
  return {
    fps,
    totalSeconds: scenes.length ? +((scenes.at(-1).endMs - scenes[0].startMs) / 1000).toFixed(2) : 0,
    scenes: scenes.map((s, i) => {
      const beat = beatOf(s.text, i, scenes.length);
      const ms = s.endMs - s.startMs;
      const r = RECIPES[beat];
      return {
        scene: i + 1, beat, text: s.text,
        startMs: s.startMs, endMs: s.endMs, seconds: +(ms / 1000).toFixed(2),
        frames: { in: f(s.startMs), out: f(s.endMs), length: f(ms) },
        camera: ms > MAX_MS ? `${r.move}; hold: CM-09 rack focus at mid-scene` : r.move,
        layers: r.setup,
        typography: r.type,
      };
    }),
  };
}

export function planMarkdown(plan) {
  const rows = plan.scenes.map(s => `| ${s.scene} | ${(s.startMs / 1000).toFixed(1)}–${(s.endMs / 1000).toFixed(1)} s (${s.frames.length} f) | ${s.beat} | ${s.text.replace(/\|/gu, '/')} | ${s.camera} | ${s.layers} | ${s.typography} |`);
  return `# Scene plan (${plan.scenes.length} scenes, ${plan.totalSeconds} s at ${plan.fps} fps)\n\n` +
    '| # | Time | Beat | Voice-over | Camera | Layer setup | 3D type |\n| --- | --- | --- | --- | --- | --- | --- |\n' + rows.join('\n') + '\n';
}
