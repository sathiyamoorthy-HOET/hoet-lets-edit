import fs from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { childDirectory, existingFile, inside, newFile, newJson, readJson, replaceText } from './files.mjs';
import { run } from './setup.mjs';

const media = /\.(mp4|mov|m4v|webm|mkv|avi|jpe?g|png|webp|gif|tiff?|psd|bmp|mp3|wav|m4a|aac|aiff?|flac|ogg|opus)$/iu;
const audio = /\.(mp3|wav|m4a|aac|aiff?|flac|ogg|opus)$/iu;
const templates = /\.(mogrt|aep|prfpset|prproj)$/iu;
const ignored = name => name.startsWith('.') || /^_(?:drop here|deleted|higgsfield)/iu.test(name);
const words = value => value.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const keys = ['title', 'description', 'category', 'style', 'people', 'objects', 'setting', 'visible_text', 'logos_brands', 'actions', 'mood', 'colors', 'tags', 'suggested_uses', 'instruments'];
const categories = new Set(['broll', 'music', 'sfx', 'templates']);
const isMissing = error => error.code === 'ENOENT';
const fold = name => name.normalize('NFC').toLowerCase();

async function* walk(dir) {
  for await (const entry of await fs.promises.opendir(dir)) {
    if (ignored(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(file);
    else if (entry.isFile()) yield file;
  }
}

function metadataRoot(library) {
  const root = path.join(library, '.broll-meta');
  if (!fs.lstatSync(root).isDirectory()) throw new Error('MediaVault .broll-meta must be a real directory.');
  return root;
}

function tagPath(root, relative) {
  return path.join(root, relative + '.tags.json');
}

async function json(file) {
  try {
    return JSON.parse((await fs.promises.readFile(file, 'utf8')).replace(/^\uFEFF/u, ''));
  } catch (error) {
    if (isMissing(error) || error instanceof SyntaxError) return null;
    throw error;
  }
}

function usableVisual(editorTags, meta) {
  const tags = [...editorTags, ...(Array.isArray(meta.tags) ? meta.tags : [])].filter(tag => typeof tag === 'string').map(fold);
  if (tags.some(tag => /^(?:non[- ]indian|foreign faces?|foreign setting)/u.test(tag))) return 'excluded';
  if (editorTags.some(tag => typeof tag === 'string' && fold(tag) === 'indian footage verified')) return 'verified';
  // Editor request 3 Dec 2026: auto B-roll from MediaVault without hand-tagging. MediaVault's AI tags count when they
  // say Indian (tags/people/setting) or the shot has no people (screens, objects); the handoff lists these as
  // "AI-tagged" so the editor can swap any that look wrong.
  const people = Array.isArray(meta.people) ? meta.people : [];
  const described = [...tags, ...people, meta.setting].filter(v => typeof v === 'string').map(fold);
  return described.some(v => /\bindian?\b/u.test(v)) || !people.length ? 'ai-tagged' : 'needs-provenance';
}

function categoryMatches(category, relative, file, metadata, override) {
  if (category === 'templates') return templates.test(file) && /^Templates(?:[\\/]|$)/iu.test(relative);
  const first = relative.split(path.sep)[0].toLowerCase();
  const effective = String(override?.category ?? metadata?.category ?? '').toLowerCase();
  if (category === 'music' || category === 'sfx') {
    return audio.test(file) && (effective ? effective === category : first === category);
  }
  return media.test(file) && !audio.test(file) &&
    (/^(?:b.rolls?|stock)$/u.test(first) || /^(?:b.rolls?|stock)$/u.test(effective));
}

async function searchEntry(library, root, sidecar, requests) {
  const relative = path.relative(root, sidecar).slice(0, -5);
  const candidate = path.join(library, relative);
  if (!media.test(candidate)) return null;
  const [meta, editorTags, override, flags] = await Promise.all([
    json(sidecar), json(tagPath(root, relative)), json(path.join(root, relative + '.category.json')),
    json(path.join(root, relative + '.flags.json')),
  ]);
  if (!meta || (Array.isArray(flags) && flags.length)) return;
  const tags = Array.isArray(editorTags) ? editorTags : [];
  const haystack = new Set(words(JSON.stringify([path.basename(candidate), tags, ...keys.map(key => meta[key])])));
  let file;
  for (const request of requests) {
    if (!categoryMatches(request.category, relative, candidate, meta, override)) continue;
    const verification = request.category === 'broll' ? usableVisual(tags, meta) : 'not-required';
    if (verification === 'excluded') continue;
    const score = request.keywords.filter(keyword => haystack.has(keyword)).length;
    if (request.category !== 'music' && request.keywords.length && score === 0) continue;
    try {
      file ??= existingFile(library, relative);
    } catch (error) {
      if (!isMissing(error)) throw error;
      return;
    }
    request.candidates.push({ path: file, relative, title: meta.title ?? path.basename(candidate), score, verification });
  }
}

export async function pickLibrary(library, queries, limit = 8) {
  if (!queries.length || queries.some(request => !categories.has(request.category))) {
    throw new Error('Supply a broll, music, sfx or templates query. An empty query lists the category.');
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 30) throw new Error('Limit must be between 1 and 30.');
  const requests = queries.map(request => ({
    ...request, keywords: [...new Set(words(request.query))], candidates: [],
  }));
  const assets = requests.filter(request => request.category !== 'templates');
  const templateRequests = requests.filter(request => request.category === 'templates');
  if (templateRequests.length) {
    const root = path.join(library, 'Templates');
    if (!occupied(root)) {
      for (const request of templateRequests) request.status = 'Templates category is not available.';
    } else {
      if (!fs.lstatSync(root).isDirectory()) throw new Error('Templates must be a real library directory.');
      for await (const file of walk(root)) {
        const relative = path.relative(library, file);
        if (!categoryMatches('templates', relative, file)) continue;
        const tokens = new Set(words(relative));
        for (const request of templateRequests) {
          const score = request.keywords.filter(keyword => tokens.has(keyword)).length;
          if (!request.keywords.length || score) request.candidates.push({ path: file, relative, score });
        }
      }
    }
  }
  if (assets.length) {
    const root = metadataRoot(library);
    let batch = [];
    async function addBatch() {
      await Promise.all(batch.map(sidecar => searchEntry(library, root, sidecar, assets)));
      batch = [];
    }
    for await (const sidecar of walk(root)) {
      if (!/\.json$/iu.test(sidecar) || /\.(?:info|tags|flags|category)\.json$/iu.test(sidecar)) continue;
      batch.push(sidecar);
      if (batch.length === 24) await addBatch();
    }
    await addBatch();
  }
  return requests.map(({ category, query, candidates, status }) => {
    candidates.sort((a, b) => b.score - a.score || a.relative.localeCompare(b.relative, 'en'));
    const picks = candidates.filter(item => item.verification !== 'needs-provenance').slice(0, limit);
    const needsProvenance = candidates.filter(item => item.verification === 'needs-provenance').slice(0, limit);
    return {
      category, query, picks,
      ...(status && { status }),
      ...(needsProvenance.length && { needsProvenance }),
      ...(category === 'music' && { defaultTrack: picks[0]?.path ?? null }),
    };
  });
}

function occupied(file) {
  try {
    fs.lstatSync(file);
    return true;
  } catch (error) {
    if (isMissing(error)) return false;
    throw error;
  }
}

function moveFile(source, destination) {
  if (occupied(destination)) return false;
  let result;
  if (process.platform === 'darwin') {
    const script = [
      "ObjC.import('Foundation');",
      'function run(paths) {',
      '  const error = Ref();',
      '  if (!$.NSFileManager.defaultManager.moveItemAtPathToPathError(paths[0], paths[1], error)) {',
      '    throw new Error(ObjC.unwrap(error[0].localizedDescription));',
      '  }',
      '}',
    ].join('\n');
    result = run('/usr/bin/osascript', ['-l', 'JavaScript', '-e', script, source, destination], { timeout: 0 });
  } else if (process.platform === 'win32') {
    const script = '$ErrorActionPreference = "Stop"; [IO.File]::Move($env:HOET_MOVE_FROM, $env:HOET_MOVE_TO)';
    result = run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
      env: { ...process.env, HOET_MOVE_FROM: source, HOET_MOVE_TO: destination },
      timeout: 0,
    });
  } else throw new Error('Moves are supported on macOS and Windows.');
  if (!occupied(source)) return true; // The MediaVault watcher may already have filed the destination.
  if (result.error || (result.status !== 0 && !occupied(destination))) {
    throw new Error('Move failed. Original kept: ' + (result.error?.message ?? result.stderr?.trim()));
  }
  return false;
}

async function basenameMatches(library, basename) {
  const matches = [];
  for await (const file of walk(library)) {
    if (fold(path.basename(file)) === fold(basename)) matches.push(file);
  }
  return matches;
}

async function digest(file) {
  const hash = createHash('sha256');
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

export async function receiveStock(library, workflow, source, keywords) {
  if (!path.isAbsolute(source) || !fs.lstatSync(source).isFile() || !media.test(source)) {
    throw new Error('Select a finished stock media download at an absolute path.');
  }
  source = fs.realpathSync(source);
  if (inside(library, source) || workflow.intake.sources.includes(source)) {
    throw new Error('Select a stock download outside the library and separate from the intake sources.');
  }
  const basename = path.basename(source);
  const inbox = childDirectory(library, '_Drop Here');
  const destination = path.join(inbox, basename);
  const duplicate = occupied(destination) || (await basenameMatches(library, basename)).length > 0;
  if (duplicate) return { status: 'duplicate-kept', source };
  const tags = keywords.map(tag => tag.trim().normalize('NFC').toLowerCase()).filter(Boolean);
  if (!tags.length || tags.some(tag => tag.length > 40)) throw new Error('Supply project keywords of 1–40 characters with --tag.');
  const receipt = path.join(workflow.dir, 'stock-' + randomUUID() + '.json');
  const hash = await digest(source);
  newJson(receipt, { version: 1, library, basename, hash, tags: [...new Set(tags)] });
  if (!moveFile(source, destination)) return { status: 'source-kept', source, receipt };
  return { status: 'awaiting-filing', destination, receipt };
}

function appendTags(sidecar, tags) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let previous;
    let mode;
    if (occupied(sidecar)) {
      const stat = fs.lstatSync(sidecar);
      if (!stat.isFile()) throw new Error('MediaVault tags must be a regular sidecar file.');
      mode = stat.mode & 0o777;
      previous = fs.readFileSync(sidecar, 'utf8');
    }
    const existing = previous === undefined ? [] : JSON.parse(previous.replace(/^\uFEFF/u, ''));
    if (!Array.isArray(existing) || !existing.every(tag => typeof tag === 'string')) {
      throw new Error('Invalid editor tags sidecar. The existing tags were preserved.');
    }
    const normalized = new Set(existing.map(fold));
    const added = tags.filter(tag => !normalized.has(fold(tag)));
    if (!added.length) return existing;
    const content = JSON.stringify([...existing, ...added]) + '\n';
    if (previous === undefined) {
      try {
        newFile(sidecar, content, 0o666);
        return [...existing, ...added];
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        continue;
      }
    }
    if (replaceText(sidecar, content, { expected: previous, mode, suffix: '.tags.json' })) {
      return [...existing, ...added];
    }
  }
  throw new Error('Tags are changing in MediaVault. Retry the receipt after the current edit.');
}

export async function finishStock(library, workflow, receiptFile) {
  const receipt = readJson(existingFile(workflow.dir, receiptFile));
  if (receipt.version !== 1 || receipt.library !== library ||
      !Array.isArray(receipt.tags) || !receipt.tags.every(tag => typeof tag === 'string') ||
      typeof receipt.basename !== 'string' || path.basename(receipt.basename) !== receipt.basename ||
      !media.test(receipt.basename) || !/^[a-f0-9]{64}$/u.test(receipt.hash)) {
    throw new Error('Invalid stock receipt for this MediaVault library.');
  }
  const root = metadataRoot(library);
  const matched = [];
  for (const file of await basenameMatches(library, receipt.basename)) {
    if (await digest(file) === receipt.hash) matched.push(file);
  }
  if (!matched.length) return { status: 'awaiting-filing', basename: receipt.basename };
  if (matched.length > 1) throw new Error('Multiple filed copies match the receipt. Keep them and select a single library path.');
  const asset = matched[0];
  const relative = path.relative(library, asset);
  if (!occupied(path.join(root, relative + '.json'))) return { status: 'awaiting-metadata', asset };
  const sidecar = path.join(root, relative + '.tags.json');
  if (!inside(root, fs.realpathSync(path.dirname(sidecar)))) throw new Error('Tags must be in the MediaVault metadata directory.');
  const tags = appendTags(sidecar, receipt.tags);
  return { status: 'filed', asset, tags };
}

export function moveAi(project, library, workflow, source, kind) {
  if (!path.isAbsolute(source) || !fs.lstatSync(source).isFile() || !media.test(source)) {
    throw new Error('Select a finished AI media file at an absolute path.');
  }
  source = fs.realpathSync(source);
  if (inside(library, source) || workflow.intake.sources.includes(source)) {
    throw new Error('Keep linked library media and intake sources in place.');
  }
  if (kind === 'stray') {
    const inKnownFolder = ['Desktop', 'Downloads'].some(name => {
      const folder = path.join(os.homedir(), name);
      return fs.existsSync(folder) && inside(fs.realpathSync(folder), source);
    });
    if (!inKnownFolder) throw new Error('A stray AI download must come from Desktop or Downloads.');
  } else if (kind !== 'draftdeck') throw new Error('Choose draftdeck or stray.');
  const dir = kind === 'stray' ? childDirectory(project, 'AI Prompts') : project;
  const destination = path.join(dir, path.basename(source));
  if (source === destination) return { status: 'already-in-project', destination };
  return moveFile(source, destination) ? { status: 'moved', destination } : { status: 'duplicate-kept', source };
}

export function savePrompt(project, workflow, clip, input) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(clip)) throw new Error('Use a lowercase, hyphenated clip name.');
  const prompt = fs.readFileSync(existingFile(project, input), 'utf8').trim();
  if (!prompt) throw new Error('Write a shot-specific prompt.');
  const resolution = fold(workflow.intake.brand) === 'aditya kachave' ? '1080p' : '720p';
  const brief = 'Use the lowest-credit generation model at ' + resolution +
    '. Show an authentic Indian setting and Indian people when the shot includes people.\n\n';
  const file = newFile(path.join(childDirectory(project, 'AI Prompts'), clip + '.txt'), brief + prompt + '\n');
  return { file, resolution };
}
