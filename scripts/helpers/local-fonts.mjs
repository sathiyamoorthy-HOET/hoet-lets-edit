import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// The editor's own installed English fonts for the sample-page font pickers (editor, 1 Dec 2026): no trial/demo/personal-use
// fonts, no non-Latin script or symbol fonts. Listing takes ~15 s on macOS, so the result is cached in ~/.hoet/local-fonts.json;
// pass --refresh-fonts to style-samples after installing new fonts.
const cacheFile = () => path.join(os.homedir(), '.hoet', 'local-fonts.json');
const TRIAL = /trial|demo|personal|non.?commercial|\bfree\b/iu;
const NOT_ENGLISH = /tamil|devanagari|hindi|bengali|bangla|gujarati|gurmukhi|kannada|malayalam|telugu|oriya|odia|sinhala|arabic|hebrew|thai|\blao\b|khmer|myanmar|cjk|japanese|korean|chinese|\b(jp|kr|sc|tc|hk)\b|emoji|symbol|dingbat|wingding|webding|ornament|^tau-|pavanam|nirmala|harukaze|awesome|\bicons?\b/iu;
export const FONT_NAME = /^[A-Za-z0-9 &.-]{2,60}$/u;

function scan() {
  if (process.platform === 'darwin') {
    const result = spawnSync('system_profiler', ['SPFontsDataType', '-json'], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
    // The editor's fonts: anything installed under their home folder (Fonts folder and Adobe Fonts, which Chrome also renders) plus /Library/Fonts.
    const mine = [os.homedir(), '/Library/Fonts'];
    let items = [];
    try { items = JSON.parse(result.stdout || '{}').SPFontsDataType ?? []; } catch { return []; }
    return items.filter(item => mine.some(dir => (item.path ?? '').startsWith(dir + path.sep)) && !TRIAL.test(item.path))
      .flatMap(item => (item.typefaces ?? []).filter(face => face.enabled !== 'no').map(face => [face.family, face.style]));
  }
  if (process.platform === 'win32') {
    // ponytail: lists every installed family (Windows + user); the filters below drop scripts, symbols and trials.
    const result = spawnSync('powershell', ['-NoProfile', '-Command',
      'Add-Type -AssemblyName System.Drawing; (New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object Name'], { encoding: 'utf8' });
    return (result.stdout || '').split(/\r?\n/u).map(name => [name, null]);
  }
  return [];
}

// Installed families, plus their styles (e.g. "Bold Italic") for the style pickers. Cached; refresh after installing fonts.
let memo = null;
function load(refresh) {
  if (!refresh && memo) return memo;
  if (!refresh) {
    try {
      const cached = JSON.parse(fs.readFileSync(cacheFile(), 'utf8'));
      if (Array.isArray(cached.families) && cached.families.length && cached.styles) return (memo = cached);
    } catch { /* no cache yet */ }
  }
  const styles = {};
  for (const [raw, style] of scan()) {
    const name = String(raw ?? '').trim();
    if (!name || name.startsWith('.') || TRIAL.test(name) || NOT_ENGLISH.test(name) || !FONT_NAME.test(name)) continue;
    styles[name] ??= [];
    if (style && !styles[name].includes(style)) styles[name].push(style);
  }
  const families = Object.keys(styles).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
  memo = { at: new Date().toISOString(), families, styles };
  if (families.length) {
    fs.mkdirSync(path.dirname(cacheFile()), { recursive: true });
    fs.writeFileSync(cacheFile(), JSON.stringify(memo, null, 2) + '\n');
  }
  return memo;
}

export const localFonts = ({ refresh = false } = {}) => load(refresh).families;
export const localFontStyles = () => load(false).styles;
