import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { childDirectory, directory, optionalJson, replaceText } from './files.mjs';

const configPath = () => path.join(os.homedir(), '.hoet', 'config.json');
const darwin = process.platform === 'darwin';
const windows = process.platform === 'win32';
const premiereSettings = ['automaticTranscription', 'southAsianTextEngine'];
const defaultLibrary = darwin ? '/Volumes/storage2/AI Videos Backup' : String.raw`\\WIN-L6922MBS0EL\storage2\AI Videos Backup`;

export function config() {
  const value = optionalJson(configPath());
  if (value === null) return {};
  if (value.version !== 1 || value.os !== process.platform) throw new Error('Unsupported HOET configuration. Review ' + configPath());
  return value;
}

export function libraryPath() {
  const value = config().mediaVault;
  if (!value) throw new Error('Set the MediaVault library path with /hoet:setup.');
  return mediaVaultDirectory(value);
}

// Whisper is the only transcript route (editor request, 2 Dec 2026): with no saved model, fetch the free
// multilingual ggml "small" model once into ~/.hoet/models.
// ponytail: small is weak on Tamil/Telugu/Kannada/Malayalam; save a medium model with setup-save --whisper-model if needed.
const defaultModelUrl = 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin';
function defaultWhisperModel() {
  const file = path.join(os.homedir(), '.hoet', 'models', 'ggml-small.bin');
  if (fs.existsSync(file)) return file;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const partial = file + '.part';
  const result = run('curl', ['-fL', '--retry', '3', '-o', partial, defaultModelUrl], { stdio: 'inherit', timeout: 60 * 60 * 1000 });
  if (result.error || result.status !== 0) throw new Error('Whisper model download failed. Check the internet connection and retry, or save a local model with setup-save --whisper-model.');
  fs.renameSync(partial, file);
  return file;
}

export function whisperModelPath(value = config().whisperModel ?? defaultWhisperModel()) {
  if (typeof value !== 'string' || !path.isAbsolute(value)) {
    throw new Error('Specify the absolute local Whisper model path with --model or save it with setup-save --whisper-model.');
  }
  const file = fs.realpathSync(value);
  if (!fs.statSync(file).isFile()) throw new Error('The Whisper model path must point to a local file.');
  return file;
}

function mediaVaultDirectory(value) {
  const root = directory(value, 'MediaVault');
  const metadata = path.join(root, '.broll-meta');
  if (!fs.existsSync(metadata) || !fs.lstatSync(metadata).isDirectory()) {
    throw new Error('Choose the MediaVault library folder containing .broll-meta.');
  }
  return root;
}

export function run(program, args, options = {}) {
  return spawnSync(program, args, { encoding: 'utf8', timeout: 30000, windowsHide: true, ...options });
}

function probeGit() {
  const result = run('git', ['--version'], { timeout: 5000 });
  const version = result.stdout?.trim();
  return /^git version /u.test(version ?? '') && result.status === 0
    ? { ok: true, version }
    : { ok: false, optional: true, note: 'Only needed to install or update the plugin from the GitHub marketplace; local-folder installs work without it.', action: darwin ? 'Run xcode-select --install in Terminal, then verify that git --version works.' : 'Install or repair Git for Windows and restart Claude Code.' };
}

function probeProgram(program, args) {
  const result = run(program, args, { timeout: 8000, maxBuffer: 1024 * 1024 });
  const available = result.status === 0 && !result.error;
  return {
    available,
    ...(available && { version: (result.stdout || result.stderr || '').trim().split(/\r?\n/u)[0].slice(0, 200) }),
    ...(!available && { action: `Install ${program} and make sure it is available on PATH, then restart the editor session.` }),
  };
}

export function checkFonts(families) {
  if (!families.length) throw new Error('Supply at least one font family.');
  let installed = [];
  let error;
  if (darwin) {
    const result = run('/usr/sbin/system_profiler', ['SPFontsDataType', '-json'], { maxBuffer: 20 * 1024 * 1024 });
    if (result.status === 0) {
      const fonts = JSON.parse(result.stdout).SPFontsDataType ?? [];
      installed = fonts.filter(font => font.enabled !== 'no' && font.valid !== 'no')
        .flatMap(font => (font.typefaces ?? []).filter(face => face.enabled !== 'no').map(face => face.family));
    } else error = 'macOS font inventory unavailable. Check the requested families in Premiere.';
  } else if (windows) {
    const script = "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Add-Type -AssemblyName System.Drawing; (New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name }";
    const result = run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script]);
    if (result.status === 0) installed = result.stdout.split(/\r?\n/u);
    else error = 'Windows font inventory unavailable. Check the requested families in Premiere.';
  } else error = 'Font inventory is supported on macOS and Windows.';
  const key = name => name?.trim().normalize('NFC').toLowerCase();
  const available = new Set(installed.map(key));
  return { checked: !error, missing: error ? [] : families.filter(name => !available.has(key(name))), ...(error && { warning: error }) };
}

// Installs missing families from the official Google Fonts repo (github.com/google/fonts) into the user font folder.
// A family not found there is not a Google Font and is reported, never installed.
export async function installFonts(families) {
  const { missing, checked, warning } = checkFonts(families);
  if (!checked) return { installed: [], notGoogleFonts: [], failed: [], warning };
  const target = darwin ? path.join(os.homedir(), 'Library', 'Fonts')
    : windows ? path.join(process.env.LOCALAPPDATA ?? '', 'Microsoft', 'Windows', 'Fonts') : null;
  if (!target) return { installed: [], notGoogleFonts: [], failed: missing, warning: 'Font install supports macOS and Windows.' };
  fs.mkdirSync(target, { recursive: true });
  const result = { installed: [], notGoogleFonts: [], failed: [] };
  for (const family of missing) {
    try {
      const slug = family.toLowerCase().replace(/[^a-z0-9]/gu, '');
      let files;
      for (const licence of ['ofl', 'apache', 'ufl']) {
        const response = await fetch(`https://api.github.com/repos/google/fonts/contents/${licence}/${slug}`, { headers: { 'User-Agent': 'hoet-setup' } });
        if (response.ok) { files = await response.json(); break; }
        if (response.status !== 404) throw new Error('GitHub returned ' + response.status);
      }
      if (!files) { result.notGoogleFonts.push(family); continue; }
      const fonts = files.filter(file => file.type === 'file' && /\.(ttf|otf)$/iu.test(file.name));
      if (!fonts.length) throw new Error('no font files in the Google Fonts entry');
      for (const font of fonts) {
        const response = await fetch(font.download_url);
        if (!response.ok) throw new Error(`download of ${font.name} returned ${response.status}`);
        const name = path.basename(font.name);
        fs.writeFileSync(path.join(target, name), Buffer.from(await response.arrayBuffer()));
        // Per-user Windows fonts only load once registered under HKCU.
        if (windows) run('reg.exe', ['add', String.raw`HKCU\Software\Microsoft\Windows NT\CurrentVersion\Fonts`,
          '/v', name.replace(/\.\w+$/u, '') + ' (TrueType)', '/t', 'REG_SZ', '/d', path.join(target, name), '/f']);
      }
      result.installed.push(family);
    } catch (error) {
      result.failed.push({ family, error: error.message });
    }
  }
  if (result.installed.length) result.note = 'Restart your editing app (and After Effects or Photoshop if open) so it picks up the new fonts.';
  return result;
}

export function inspectSetup() {
  const saved = config();
  const warnings = [];
  if (!darwin && !windows) warnings.push('HOET supports macOS and Windows.');
  let mediaVault;
  if (saved.mediaVault) {
    try {
      mediaVault = mediaVaultDirectory(saved.mediaVault);
    } catch (error) {
      warnings.push('MediaVault cannot be opened: ' + error.message);
    }
  }
  return {
    config: configPath(),
    os: process.platform,
    runtime: { node: process.versions.node, supported: Number(process.versions.node.split('.')[0]) >= 22 },
    git: probeGit(),
    mediaVault: mediaVault ?? null,
    suggestedMediaVault: defaultLibrary,
    whisperModel: saved.whisperModel ?? null,
    transcription: {
      ffmpeg: probeProgram('ffmpeg', ['-version']),
      whisperCli: probeProgram('whisper-cli', ['--help']),
      model: saved.whisperModel
        ? (fs.existsSync(saved.whisperModel) && fs.statSync(saved.whisperModel).isFile()
          ? { available: true, path: saved.whisperModel }
          : { available: false, path: saved.whisperModel, action: 'Choose a readable local ggml model file or use an existing transcript.' })
        : { available: true, path: null, note: 'Default ggml-small model downloads to ~/.hoet/models on first transcription.' },
    },
    fonts: saved.fonts?.length ? checkFonts(saved.fonts) : null,
    premiere: {
      confirmed2027: saved.premiere?.confirmed2027 === true,
      automaticTranscription: saved.premiere?.automaticTranscription === true,
      southAsianTextEngine: saved.premiere?.southAsianTextEngine === true,
      checkIngestPerProject: true,
    },
    warnings,
  };
}

export async function saveSetup(values) {
  const saved = config();
  if (values.library) saved.mediaVault = mediaVaultDirectory(values.library);
  const fontInstall = values.font?.length ? await installFonts(values.font) : undefined;
  if (values.font?.length) saved.fonts = values.font;
  if (values['whisper-model']) saved.whisperModel = whisperModelPath(values['whisper-model']);
  const premiere = saved.premiere ?? {};
  if (values['premiere-2027']) premiere.confirmed2027 = true;
  for (const setting of premiereSettings) {
    const key = setting === 'automaticTranscription' ? 'auto-transcribe' : 'south-asian-text';
    if (values[key]) premiere[setting] = true;
  }
  saved.premiere = premiere;
  saved.version = 1;
  saved.os = process.platform;
  childDirectory(os.homedir(), '.hoet');
  replaceText(configPath(), JSON.stringify(saved, null, 2) + '\n');
  return { ...inspectSetup(), ...(fontInstall && { fontInstall }) };
}
