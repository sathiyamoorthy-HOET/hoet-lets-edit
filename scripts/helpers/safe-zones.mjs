import { deflateSync } from 'node:zlib';
import { newFile, newOrSameFile, outputFile } from './files.mjs';
import { correctText, glossary } from './glossary.mjs';
import { visibleLength } from './captions.mjs';

const canvases = { '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350] };
const supported = new Set(['caption', 'super', 'logo', 'graphic']);

export function safeZone(intake, options = {}) {
  const [baseWidth, baseHeight] = canvases[intake.ratio] ?? [];
  const width = options.width ?? baseWidth;
  const height = options.height ?? baseHeight;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > 8192 || height > 8192 || width * height > 20000000 || Math.abs(width * baseHeight / baseWidth - height) > 1) {
    throw new Error('Frame dimensions must match the approved aspect ratio and fit within 20 megapixels.');
  }
  let name = 'HOET title-safe fallback (10%)';
  let margins = [0.1, 0.1, 0.1, 0.1];
  if (intake.ratio === '9:16' || intake.ratio === '4:5') {
    // HOET's Meta safe-zone overlays (editor, 3 Dec 2026): inner edge of the green box measured from
    // Signal Mint/Safezone/META_SAFEZONE_OVERLAY_9x16_1080x1920.png (x 64–1016, y 252–1589) and
    // META_SAFEZONE_OVERLAY_4x5_1080x1350.png (x 74–1006, y 82–1139). Logo, headline, price, CTA and specs stay inside.
    name = 'HOET Meta safe zone ' + intake.ratio;
    margins = intake.ratio === '9:16'
      ? [64 / 1080, 252 / 1920, 64 / 1080, 331 / 1920]
      : [74 / 1080, 82 / 1350, 74 / 1080, 211 / 1350];
  } else if (intake.ratio === '16:9') {
    name = 'Google horizontal overlay, conservative rectangle';
    margins = [38 / 1920, 183 / 1080, 162 / 1920, 387 / 1080];
  }
  const [left, top, right, bottom] = margins;
  return {
    name, width, height,
    x1: Math.ceil(width * left), y1: Math.ceil(height * top),
    x2: width - Math.ceil(width * right), y2: height - Math.ceil(height * bottom),
  };
}

const crcTable = Array.from({ length: 256 }, (_, i) => {
  let crc = i;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  return crc;
});

function pngChunk(name, data) {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(data.length);
  header.write(name, 4, 'ascii');
  let crc = 0xffffffff;
  for (const byte of header.subarray(4)) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  for (const byte of data) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  const footer = Buffer.alloc(4);
  footer.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([header, data, footer]);
}

export function guidePng(zone) {
  const { width, height, x1, y1, x2, y2 } = zone;
  const stride = width * 4 + 1;
  const pixels = Buffer.alloc(stride * height);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const line = Math.max(1, Math.round(Math.min(width, height) / 500));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x >= x1 && x < x2 && y >= y1 && y < y2) continue;
      const offset = y * stride + 1 + x * 4;
      pixels[offset] = 255;
      pixels[offset + 1] = 58;
      pixels[offset + 2] = 71;
      const border = x >= x1 - line && x < x2 + line && y >= y1 - line && y < y2 + line;
      pixels[offset + 3] = border ? 240 : 78;
    }
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', header), pngChunk('IDAT', deflateSync(pixels)), pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

export function writeGuide(project, intake, destination, dimensions, reuse = false) {
  if (!/\.png$/iu.test(destination)) throw new Error('Guide output must end in .png.');
  const zone = safeZone(intake, dimensions);
  const write = reuse ? newOrSameFile : newFile;
  const file = write(outputFile(project, destination), guidePng(zone));
  return { file, ...zone };
}

const intersects = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

const wordSegmenter = new Intl.Segmenter(undefined, { granularity: 'word' });
const words = (text, dictionary) => new Set(Array.from(wordSegmenter.segment(correctText(text, dictionary).toLowerCase().normalize('NFC')))
  .filter(token => token.isWordLike).map(token => token.segment));

function checkCaptionInventory(expected, actual, fps) {
  if (fps !== undefined && (!Number.isFinite(fps) || fps < 1 || fps > 240)) {
    throw new Error('Supply the sequence frame rate as a number, such as 29.97.');
  }
  const tolerance = fps === undefined ? 1 : Math.ceil(1000 / fps);
  const comparable = value => typeof value === 'string' ? value.trim().normalize('NFC') : '';
  const ordered = [...actual].sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);
  const failures = [];
  let index = 0;

  for (const cue of expected) {
    while (ordered[index]?.startMs < cue.startMs - tolerance) {
      failures.push(ordered[index++].label + ' has no matching cue in the SRT.');
    }
    const item = ordered[index];
    if (item && Math.abs(item.startMs - cue.startMs) <= tolerance &&
        Math.abs(item.endMs - cue.endMs) <= tolerance &&
        comparable(item.text) === comparable(cue.text)) {
      index++;
    } else {
      failures.push('Caption missing or changed at ' + cue.startMs + ' ms: ' + cue.text);
    }
  }
  for (const item of ordered.slice(index)) failures.push(item.label + ' has no matching cue in the SRT.');
  return failures;
}

export function checkSafeZones(intake, manifest, expectedCaptions) {
  const { elements, durationMs = Math.round(intake.durationSeconds * 1000), complete, endScreenSeconds = 5 } = manifest;
  const zone = safeZone(intake, manifest);
  if (!Array.isArray(elements) || !Number.isSafeInteger(durationMs) || durationMs <= 0) {
    throw new Error('Supply a list of elements and a positive durationMs.');
  }
  if (intake.type === 'long-form' && durationMs >= 25000 && !(endScreenSeconds >= 5 && endScreenSeconds <= 20)) {
    throw new Error('Reserve 5 to 20 seconds for a YouTube end screen.');
  }
  const reserve = intake.type === 'long-form' && durationMs >= 25000 ? durationMs - endScreenSeconds * 1000 : null;
  const failures = [];
  const dictionary = glossary();
  if (complete !== true) failures.push('Timeline inventory is incomplete.');
  const valid = [];
  for (const [index, element] of elements.entries()) {
    const { kind, x, y, width, height, text, startMs, endMs, endScreen } = element ?? {};
    const label = element?.id || (kind ?? 'element') + ' #' + (index + 1);
    if (!supported.has(kind) || ![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0 ||
        !Number.isSafeInteger(startMs) || !Number.isSafeInteger(endMs) || startMs < 0 || endMs > durationMs || startMs >= endMs) {
      failures.push(label + ' has invalid bounds or timing.');
      continue;
    }
    if (x < zone.x1 || y < zone.y1 || x + width > zone.x2 || y + height > zone.y2) {
      failures.push(label + ' leaves the safe zone.');
    }
    if (reserve !== null && endMs > reserve && !(endScreen === true && kind === 'graphic' && startMs >= reserve)) {
      failures.push(label + ' enters the YouTube end-screen interval.');
    }
    if (kind === 'caption' || kind === 'super') {
      if (typeof text !== 'string' || !text.trim()) failures.push(label + ' is missing its visible text.');
      else if (kind === 'caption' && (/\r|\n/u.test(text) || visibleLength(text) > 20)) {
        failures.push(label + ' must fit one line and 20 visible characters.');
      } else if (kind === 'super' && text.split(/\r\n?|\n/u).length > 2) failures.push(label + ' exceeds two lines.');
      valid.push({ ...element, label, words: typeof text === 'string' ? words(text, dictionary) : new Set() });
    }
  }

  const captions = valid.filter(element => element.kind === 'caption');
  if (expectedCaptions) failures.push(...checkCaptionInventory(expectedCaptions, captions, manifest.fps));
  for (const item of valid.filter(element => element.kind === 'super')) {
    for (const caption of captions) {
      if (caption.startMs >= item.endMs || item.startMs >= caption.endMs) continue;
      if (intersects(item, caption)) failures.push(item.label + ' overlaps ' + caption.label + '.');
      const repeated = [...item.words].filter(word => caption.words.has(word));
      if (repeated.length) failures.push(item.label + ' repeats caption text in ' + caption.label + ': ' + repeated.join(', '));
    }
  }
  return { pass: failures.length === 0, zone, checked: elements.length, endScreenStartMs: reserve, failures };
}
