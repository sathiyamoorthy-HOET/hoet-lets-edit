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
  if (!value) throw new Error('Set the MediaVault library path with /hoet-lets-edit:hoet-setup.');
  return mediaVaultDirectory(value);
}

export function whisperModelPath(value = config().whisperModel) {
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
    : { ok: false, action: darwin ? 'Run xcode-select --install in Terminal, then verify that git --version works.' : 'Install or repair Git for Windows and restart Claude Code.' };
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
    git: probeGit(),
    mediaVault: mediaVault ?? null,
    suggestedMediaVault: defaultLibrary,
    whisperModel: saved.whisperModel ?? null,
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

export function saveSetup(values) {
  const saved = config();
  if (values.library) saved.mediaVault = mediaVaultDirectory(values.library);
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
  return inspectSetup();
}
