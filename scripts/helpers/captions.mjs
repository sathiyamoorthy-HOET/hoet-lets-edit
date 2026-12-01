import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { childDirectory, existingFile, newFile, newOrSameFile, outputFile, readJson } from './files.mjs';
import { correctText, glossary } from './glossary.mjs';
import { run, whisperModelPath } from './setup.mjs';

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
export const visibleLength = value => Array.from(segmenter.segment(value)).length;
const cleanText = value => value.replace(/<\/?(?:b|i|u|font)(?:\s[^>]+)?>/giu, '').replace(/\s+/gu, ' ').trim();
const punctuation = /^[,.;!?।॥…:，。！？]+$/u;
const stop = /[,.!?।॥…，。！？](?:["'’”)\]]*)$/u;
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cueTime = '([0-9]+:[0-5][0-9]:[0-5][0-9][,.][0-9]{3})';
const cuePattern = new RegExp('^' + cueTime + '\\s+-->\\s+' + cueTime + '(?:\\s+.*)?$', 'u');
const nativeScripts = { Hindi: 'Devanagari', Tamil: 'Tamil', Telugu: 'Telugu', Malayalam: 'Malayalam', Kannada: 'Kannada' };
const nonRomanLetter = /(?!\p{Script_Extensions=Latin})\p{Letter}/u;

function milliseconds(value) {
  const [hours, minutes, seconds, ms] = value.split(/[:,.]/u).map(Number);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + ms;
}

export function parseSrt(input) {
  const content = input.replace(/^\uFEFF/u, '').replace(/\r\n?/gu, '\n').trim();
  if (!content) return [];
  return content.split(/\n[ \t]*\n+/u).map((cue, index) => {
    const lines = cue.split('\n');
    if (/^\d+$/u.test(lines[0].trim())) lines.shift();
    const times = lines.shift()?.trim().match(cuePattern);
    if (!times || !lines.length) throw new Error('Invalid SRT cue ' + (index + 1));
    return { startMs: milliseconds(times[1]), endMs: milliseconds(times[2]), text: lines.join(' ') };
  });
}

export function timedEntries(input) {
  if (Array.isArray(input.words)) return { entries: input.words, precise: true };
  if (Array.isArray(input.transcription)) {
    return {
      entries: input.transcription
        .filter(cue => typeof cue.text !== 'string' || !/^\s*(?:\[BLANK_AUDIO\]|\(silence\))?\s*$/iu.test(cue.text))
        .map(cue => ({ startMs: cue.offsets?.from, endMs: cue.offsets?.to, text: cue.text })),
      precise: false,
    };
  }
  if (Array.isArray(input.segments)) {
    return { entries: input.segments, precise: false };
  }
  throw new Error('Use SRT, whisper.cpp JSON, or JSON with words or segments containing startMs, endMs and text.');
}

function wordsWithTiming(entries, precise) {
  let prior = 0;
  let estimated = false;
  const words = [];
  for (const [index, item] of entries.entries()) {
    const { startMs, endMs, text } = item ?? {};
    if (!Number.isSafeInteger(startMs) || !Number.isSafeInteger(endMs) ||
        startMs < prior || endMs <= startMs || typeof text !== 'string') {
      throw new Error('Invalid or overlapping timing at transcript entry ' + (index + 1));
    }
    prior = endMs;
    const tokens = cleanText(text).split(/ +/u).filter(Boolean);
    if (precise && tokens.length > 1) throw new Error('A word-timed entry must contain one word.');
    const parts = tokens.flatMap(word => word.split(/(?<=[,!?।॥…，。！？])(?=\p{L})|(?<=\p{L}{3}\.)(?=\p{L})/u));
    const weights = parts.map(visibleLength);
    const total = weights.reduce((sum, count) => sum + count, 0);
    let consumed = 0;
    for (const [i, word] of parts.entries()) {
      const start = startMs + Math.round((endMs - startMs) * consumed / total);
      consumed += weights[i];
      const end = startMs + Math.round((endMs - startMs) * consumed / total);
      words.push({ word, start, end });
    }
    estimated ||= parts.length > 1;
  }
  return { words, estimated };
}

function timedText(words, dictionary) {
  let raw = '';
  const origins = [];
  for (const item of words) {
    if (raw && !punctuation.test(item.word)) {
      raw += ' ';
      origins.push(item);
    }
    raw += item.word;
    for (let i = 0; i < item.word.length; i++) origins.push(item);
  }

  let text = '';
  const anchors = [];
  let cursor = 0;
  for (const edit of dictionary.edits(raw)) {
    text += raw.slice(cursor, edit.start) + edit.text;
    for (let i = cursor; i < edit.start; i++) anchors.push(origins[i]);
    const range = { start: origins[edit.start].start, end: origins[edit.end - 1].end };
    for (let i = 0; i < edit.text.length; i++) anchors.push(range);
    cursor = edit.end;
  }
  text += raw.slice(cursor);
  for (let i = cursor; i < raw.length; i++) anchors.push(origins[i]);
  return { text, anchors };
}

function units(text, anchors, phrases) {
  const protectedText = [...new Set(phrases)].filter(value => typeof value === 'string' && value.trim())
    .sort((a, b) => b.length - a.length).map(value => escape(value.trim()).replace(/\s+/gu, '\\s+'));
  const units = '(?:fps|hz|khz|mhz|ghz|px|ms|secs?|s|min(?:ute)?s?|hrs?|hours?|days?|mm|cm|km/h|km|m|inches|kg|mg|g|ml|l|kb|mb|gb|tb|kwh|kw|watts?|percent|crores?|lakhs?|%)';
  const numberUnit = '(?:₹)?\\p{Nd}+(?:[.,]\\p{Nd}+)*\\s+' + units;
  const atomic = [...protectedText, numberUnit].join('|');
  const pattern = new RegExp('(?:' + atomic + ')(?![\\p{L}\\p{M}\\p{N}_])[,.;!?।॥…，。！？]?(?=\\s|$)|[^\\s]+', 'giu');
  return Array.from(text.matchAll(pattern), match => ({
    text: match[0],
    start: anchors[match.index].start,
    end: anchors[match.index + match[0].length - 1].end,
  }));
}

function formatCase(value, method, startsSentence, dictionary) {
  if (method === 'upper') value = value.toUpperCase();
  else if (method === 'lower') value = value.toLowerCase();
  else if (method === 'sentence' && startsSentence) value = value.replace(/\p{L}/u, char => char.toUpperCase());
  return correctText(value, dictionary);
}

export function createCaptions(entries, { precise, captionCase, phrases = [], offset = 0 }) {
  if (!Number.isSafeInteger(offset)) throw new Error('The caption offset must be an integer in milliseconds.');
  const dictionary = glossary();
  const { words, estimated } = wordsWithTiming(entries, precise);
  const { text, anchors } = timedText(words, dictionary);
  const groups = units(text, anchors, [...dictionary.names, ...phrases]);
  const captions = [];
  let caption = null;
  let startsSentence = true;

  function flush() {
    if (!caption) return;
    const { start, end } = caption;
    const startMs = start + offset;
    const endMs = end + offset;
    if (startMs < 0 || endMs <= startMs || startMs < (captions.at(-1)?.endMs ?? 0)) {
      throw new Error('Caption timing cannot be split safely around: ' + caption.text + '. Use word timings or adjust the offset.');
    }
    captions.push({ startMs, endMs, text: caption.text });
    startsSentence = /[.!?।॥。！？]["'’”)\]]*$/u.test(caption.text);
    caption = null;
  }

  for (const group of groups) {
    const text = value => formatCase(value, captionCase, startsSentence, dictionary);
    if (caption && (group.start - caption.end > 400 || visibleLength(text(caption.raw + ' ' + group.text)) > 20)) flush();
    const raw = caption ? caption.raw + ' ' + group.text : group.text;
    caption = { raw, text: text(raw), start: caption?.start ?? group.start, end: group.end };
    if (visibleLength(caption.text) > 20) {
      throw new Error('An indivisible caption phrase exceeds 20 characters: ' + caption.text);
    }
    if (stop.test(group.text)) flush();
  }
  flush();
  return { captions, estimated };
}

function timestamp(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor(ms / 60000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  return [h, m, s].map(value => String(value).padStart(2, '0')).join(':') + ',' + String(ms % 1000).padStart(3, '0');
}

function toSrt(captions) {
  return captions.map(({ startMs, endMs, text }, i) =>
    (i + 1) + '\r\n' + timestamp(startMs) + ' --> ' + timestamp(endMs) + '\r\n' + text + '\r\n').join('\r\n');
}

export function captionFile(project, workflow, input, out, offset, reuse = false) {
  const file = existingFile(project, input);
  const source = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/u, '');
  const { entries, precise } = /\.srt$/iu.test(file)
    ? { entries: parseSrt(source), precise: false }
    : timedEntries(JSON.parse(source));
  const result = createCaptions(entries, {
    precise,
    captionCase: workflow.intake.captions.case,
    phrases: workflow.intake.captions.protectedPhrases,
    offset,
  });
  if (!result.captions.length) throw new Error('The transcript contains no timed speech.');
  const { script, language } = workflow.intake;
  if (script === 'Roman') {
    const mismatch = result.captions.find(cue => nonRomanLetter.test(cue.text));
    if (mismatch) {
      throw new Error('The approved script is Roman, but the cue at ' + timestamp(mismatch.startMs) +
        ' still contains non-Roman letters. Correct the timed transcript and retry.');
    }
  }
  if (!/\.srt$/iu.test(out)) throw new Error('The caption output must end in .srt.');
  const write = reuse ? newOrSameFile : newFile;
  const output = write(outputFile(project, out), toSrt(result.captions));
  return {
    output,
    cues: result.captions.length,
    trackStyle: {
      name: 'HOET Captions - ' + (script === 'Roman' ? 'Roman' : nativeScripts[language]),
      approvedSample: workflow.styles.proposal.caption,
      fonts: workflow.intake.fonts,
      colours: workflow.palette.proposal.colours,
    },
    ...(result.estimated && { timingReview: 'Some timing within transcript cues is estimated. Review against the voice-over in Premiere.' }),
  };
}

const languageCodes = { English: 'en', Hindi: 'hi', Telugu: 'te', Kannada: 'kn', Malayalam: 'ml', Tamil: 'ta', Hinglish: 'hi', Tanglish: 'ta', Kanglish: 'kn', Tenglish: 'te' };

function external(program, args, label) {
  const result = run(program, args, { stdio: 'inherit', timeout: 90 * 60 * 1000 });
  if (result.error || result.status !== 0) throw new Error(label + ' failed: ' + (result.error?.message ?? result.status));
}

export function transcribe(project, workflow, input, model) {
  const media = existingFile(project, input);
  model = whisperModelPath(model);
  if (workflow.intake.language !== 'English' && /\.en(?:[.-]|$)/iu.test(path.basename(model))) {
    throw new Error('Select a multilingual Whisper model.');
  }
  const dir = childDirectory(workflow.dir, 'transcription-' + randomUUID());
  const audio = path.join(dir, 'voice-16k.wav');
  const output = path.join(dir, 'whisper');
  external('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-n', '-i', media, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', audio], 'Local audio preparation');
  external('whisper-cli', ['-m', model, '-f', audio, '-l', languageCodes[workflow.intake.language], '-ml', '1', '-sow', '-oj', '-of', output, '-np'], 'Local transcription');
  const transcript = output + '.json';
  if (!timedEntries(readJson(transcript)).entries.length) {
    throw new Error('Whisper produced no timed speech. Check the dialogue source. Files kept in ' + dir);
  }
  return { transcript, audio, timingReview: 'Whisper word timestamps are estimated. Use a timing review in Premiere.' };
}

// Read-only look at a clip the editor dropped in chat, used to pre-select intake answers.
// ponytail: samples only the first 30 s of speech; brand/CTA spoken later will be missed.
export function probeClip(input) {
  const media = fs.realpathSync(input);
  if (!fs.statSync(media).isFile()) throw new Error('Clip path must be a file.');
  const probe = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries',
    'stream=width,height,avg_frame_rate:stream_side_data=rotation:format=duration', '-of', 'json', media]);
  if (probe.status !== 0) throw new Error('ffprobe could not read the clip.');
  const info = JSON.parse(probe.stdout);
  const stream = info.streams?.[0] ?? {};
  const turned = Math.abs(stream.side_data_list?.find(item => 'rotation' in item)?.rotation ?? 0) % 180 === 90;
  const [width, height] = turned ? [stream.height, stream.width] : [stream.width, stream.height];
  const ratios = { '9:16': 9 / 16, '16:9': 16 / 9, '1:1': 1, '4:5': 4 / 5 };
  const ratio = width && height
    ? Object.entries(ratios).reduce((best, entry) => Math.abs(entry[1] - width / height) < Math.abs(best[1] - width / height) ? entry : best)[0]
    : null;
  const [num, den] = (stream.avg_frame_rate ?? '0/1').split('/').map(Number);
  const result = { file: media, durationSeconds: Math.round(Number(info.format?.duration ?? 0) * 10) / 10, width, height, ratio, fps: den ? Math.round(num / den * 100) / 100 : null };
  let model;
  try { model = whisperModelPath(); } catch { return { ...result, speech: null, note: 'No Whisper model saved; infer language from the editor.' }; }
  const audio = path.join(os.tmpdir(), 'hoet-probe-' + randomUUID() + '.wav');
  const extract = run('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-n', '-t', '30', '-i', media, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', audio], { timeout: 120000 });
  if (extract.status !== 0) return { ...result, speech: null, note: 'No readable audio track.' };
  const whisper = run('whisper-cli', ['-m', model, '-f', audio, '-l', 'auto', '-nt'], { timeout: 300000, maxBuffer: 4 * 1024 * 1024 });
  const language = (whisper.stderr ?? '').match(/auto-detected language: (\w+)/u)?.[1] ?? null;
  return { ...result, speech: { detectedLanguage: language, sample: (whisper.stdout ?? '').replace(/\s+/gu, ' ').trim() } };
}
