// Supers with the rules the editor asked for (2 Dec 2026), from ONE After Effects .mogrt template:
// 1. the main key word (price, number, result) is set big on its own line in the highlight font + accent colour
//    ("Big key" arrangement from the style page, key ≈ 1.9× the other words);
// 2. the template's expressions fit every super inside the safe-zone width and its Max height band;
// 3. placement comes from the footage: faces are detected at each super's time and the super goes in the larger
//    free band of the safe zone above or below them, leaving room for the captions at the bottom of the zone.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { childDirectory, existingFile, readJson } from './files.mjs';
import { safeZone } from './safe-zones.mjs';
import { runInAfterEffects } from './ae.mjs';
import { run } from './setup.mjs';
import { parseSrt } from './captions.mjs';

const KEY_SCALE = 1.9;
const hex = value => {
  if (!/^#[0-9a-f]{6}$/iu.test(value ?? '')) throw new Error('Colours must be #RRGGBB.');
  return [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16) / 255);
};

// Face boxes (0–1, y down) at the given times. macOS Vision via swift; null elsewhere.
export function detectFaces(video, times) {
  if (process.platform !== 'darwin') return null;
  const result = run('swift', [fileURLToPath(new URL('faces.swift', import.meta.url)), video, ...times.map(String)], { timeout: 300000 });
  if (result.status !== 0) return null;
  return JSON.parse(result.stdout.trim().split('\n').at(-1));
}

// Free vertical bands of the safe zone around the faces; pick the taller one.
// ponytail: treats faces as full-width obstacles; side-by-side placement would need x bands too.
export function pickBand(zone, faces, { pad, captionRoom, height }) {
  const top = zone.y1 + pad, bottom = zone.y2 - captionRoom;
  if (!faces.length) return { band: [top, bottom], face: null };
  // Vision boxes run brow to chin: add hair above and a little neck below (text over the chest is fine).
  const y1 = Math.min(...faces.map(f => f[1] - 0.35 * (f[3] - f[1]))) * height - pad;
  const y2 = Math.max(...faces.map(f => f[3] + 0.05 * (f[3] - f[1]))) * height + pad;
  const above = [top, Math.min(bottom, y1)], below = [Math.max(top, y2), bottom];
  const band = above[1] - above[0] >= below[1] - below[0] ? above : below;
  return { band: band[1] > band[0] ? band : [bottom - 120, bottom], face: [Math.round(y1), Math.round(y2)] };
}

const words = text => text.toLowerCase().replace(/[^\p{L}\p{N}₹$%]+/gu, ' ').trim();

// intake.brand defaults to 'none' (workflow.mjs); never name files after that.
const brandName = w => (w.intake.brand && w.intake.brand !== 'none' ? w.intake.brand : 'HOET');

// ONE super template per project (editor request, 2 Dec 2026: no MOGRT per title). Built once in After Effects with
// the approved fonts, colours and look; reused for every super by setting its fields in Premiere.
export function superTemplate(project, workflow, spec = {}) {
  const zone = safeZone(workflow.intake);
  const colours = readJson(path.join(workflow.dir, 'approved-colours.json')).proposal.colours;
  const fonts = workflow.intake.picks?.fonts ?? {};
  const name = spec.template ?? brandName(workflow) + ' Super';
  const mogrts = childDirectory(project, 'Graphics', 'Templates');
  const file = path.join(mogrts, name + '.mogrt');
  if (fs.existsSync(file) && !spec.rebuild) return { file, zone, built: false };
  const settings = {
    name, width: zone.width, height: zone.height, fps: spec.fps ?? 30, zone, pad: spec.pad ?? 30,
    bodyFont: spec.bodyFont ?? fonts.primary, keyFont: spec.keyFont ?? fonts.highlight ?? fonts.primary,
    size: spec.size ?? 72, keyScale: spec.keyScale ?? KEY_SCALE,
    text: hex(spec.textColour ?? '#FFFFFF'), accent: hex(spec.accentColour ?? colours.at(-1)),
    glow: spec.glow !== false, sample: ['3 hours at just', '₹9', ' '],
    checks: childDirectory(workflow.dir, 'ae-template-' + Date.now()), mogrts,
  };
  const script = path.join(settings.checks, 'build-super-template.jsx');
  fs.writeFileSync(script, 'var S = ' + JSON.stringify(settings) + ';\n' +
    fs.readFileSync(new URL('../ae/super-template.jsx', import.meta.url), 'utf8'));
  runInAfterEffects(script);
  if (!fs.existsSync(file)) throw new Error('Super template export failed: ' + file);
  return { file, zone, built: true, check: path.join(settings.checks, 'template.png') };
}

// Per super: the template's field values. Text from the key-word split, Centre Y / Max height from the footage.
export function buildSupers(project, workflow, input) {
  const spec = readJson(existingFile(project, input));
  const { file, zone, built, check } = superTemplate(project, workflow, spec);
  const pad = spec.pad ?? 30, captionRoom = spec.captionRoom ?? 110;
  const supers = spec.supers.map(item => {
    if (!(item.out > item.in)) throw new Error('Super "' + item.text + '" needs out > in.');
    const at = item.text.indexOf(item.key);
    if (!item.key || at < 0) throw new Error('Each super needs a "key" that appears in its text: ' + item.text);
    return { ...item, before: item.text.slice(0, at).trim(), after: item.text.slice(at + item.key.length).trim() };
  });
  const footage = spec.footage ?? workflow.intake.sources?.[0];
  const offset = spec.footageOffset ?? 0;  // sequence time − source time
  const faces = footage ? detectFaces(footage, supers.flatMap(s => [s.in, (s.in + s.out) / 2, s.out - 0.05].map(t => Math.max(0, t - offset)))) : null;
  const warnings = [];
  if (!faces) warnings.push('No face detection on this machine: check every super frame by eye and set "band": [top, bottom] in px where needed.');
  const srt = path.join(workflow.dir, 'captions.srt');
  const cues = fs.existsSync(srt) ? parseSrt(fs.readFileSync(srt, 'utf8')) : [];
  const placements = supers.map((s, i) => {
    const seen = faces ? faces.slice(i * 3, i * 3 + 3).flatMap(f => f.faces) : [];
    const { band, face } = s.band ? { band: s.band, face: null } : pickBand(zone, seen, { pad, captionRoom, height: zone.height });
    if (band[1] - band[0] < 110) warnings.push('Little room beside the face for "' + s.text + '" (' + Math.round(band[1] - band[0]) + ' px): shorten it.');
    if (cues.some(c => c.startMs / 1000 < s.out && c.endMs / 1000 > s.in && words(c.text) === words(s.text))) {
      warnings.push('Super "' + s.text + '" repeats the caption at the same time: reword it (key word + a short label).');
    }
    // Template fields; " " leaves a line empty.
    return { in: s.in, out: s.out, 'Line 1': s.before || ' ', Key: s.key, 'Line 2': s.after || ' ',
      'Centre Y': Math.round((band[0] + band[1]) / 2), 'Max height': Math.round(band[1] - band[0]), face };
  });
  // Next in Premiere: per placement, add_text_overlay(mogrtPath = template, text/text2/text3 = Line 1/Key/Line 2,
  // startTime = in, duration = out − in, trackIndex 1), then set Centre Y and Max height on the clip's graphic.
  return { template: file, templateBuilt: built, templateCheck: check, zone, placements, warnings };
}

// Captions as one After Effects .mogrt (editor choice, 2 Dec 2026): Premiere's bridge can't position a native caption
// track, so cues are built in AE inside the caption band at the bottom of the safe zone (below the supers' band).
export function buildCaptions(project, workflow, input, spec = {}) {
  const zone = safeZone(workflow.intake);
  const fonts = workflow.intake.picks?.fonts ?? {};
  const captionRoom = spec.captionRoom ?? 110, pad = spec.pad ?? 30;
  const cues = parseSrt(fs.readFileSync(existingFile(project, input), 'utf8'))
    .map(c => ({ text: c.text, in: c.startMs / 1000, out: c.endMs / 1000 }));
  if (!cues.length) throw new Error('The caption SRT has no cues.');
  const settings = {
    comp: spec.comp ?? brandName(workflow) + ' Captions',
    width: zone.width, height: zone.height, fps: spec.fps ?? 30, duration: workflow.intake.durationSeconds,
    zone, pad, band: [zone.y2 - captionRoom, zone.y2 - pad / 2],
    font: spec.font ?? fonts.primary, size: spec.size ?? 58,
    text: hex(spec.textColour ?? '#FFFFFF'), stroke: hex(spec.strokeColour ?? '#000000'),
    typewriter: spec.typewriter ?? /typewriter/iu.test(workflow.intake.captions?.style ?? ''),
    checks: childDirectory(workflow.dir, 'ae-captions-' + Date.now()),
    mogrts: childDirectory(project, 'Graphics', 'Captions'),
    checkAt: cues[0].out - 0.05, cues,
  };
  const script = path.join(settings.checks, 'build-captions.jsx');
  fs.writeFileSync(script, 'var S = ' + JSON.stringify(settings) + ';\n' +
    fs.readFileSync(new URL('../ae/captions.jsx', import.meta.url), 'utf8'));
  const placed = JSON.parse(runInAfterEffects(script).result);
  if (placed.left < zone.x1 || placed.right > zone.x2 || placed.top < zone.y1 || placed.bottom > zone.y2) {
    throw new Error('Captions fall outside the safe zone.');
  }
  if (!fs.existsSync(placed.mogrt)) throw new Error('Caption MOGRT export failed.');
  // Next: Premiere `import_mogrt` at 0 on the track above the supers. No native caption track.
  return { ...placed, cues: cues.length, check: path.join(settings.checks, 'captions.png') };
}
