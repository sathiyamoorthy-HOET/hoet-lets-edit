import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { childDirectory, existingFile, newJson, readJson } from './files.mjs';

// Remotion hook templates (skills/hook-templates). Source ships in the plugin; installs and renders
// happen in ~/.hoet/hook-templates so the plugin folder stays read-only.
const source = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'skills', 'hook-templates', 'remotion');

export const templates = {
  IntroHook: 'Intro: kicker + headline popping in word by word, one highlighted word',
  TextHook: 'Teaser: 1–5 punch lines slamming in one at a time',
  Flowchart2Step: 'Flowchart: box → labelled arrow → box',
  MetricChart: 'Data: number counts up, bars grow',
  CtaOutro: 'Outro/CTA: logo or name, message, pulsing button',
  CutoutCollage: 'Character collage: torn-paper strip, then huge word behind a cut-out person, floating photo cards',
  SearchBarPromo: 'UI promo: purple sky offer, search bar types + click, logo end card',
};

const canvases = { '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350] };

function workspace() {
  const dir = childDirectory(os.homedir(), '.hoet', 'hook-templates');
  // The workspace is a cache of the plugin's template source: refresh it from the plugin every time.
  fs.cpSync(source, dir, { recursive: true, force: true, filter: file => !file.includes(path.sep + 'node_modules') });
  const lock = fs.readFileSync(path.join(dir, 'package-lock.json'), 'utf8');
  const stamp = path.join(dir, 'node_modules', '.hoet-lock');
  if (!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== lock) {
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    execFileSync(npm, ['ci', '--no-audit', '--no-fund'], { cwd: dir, stdio: 'ignore', shell: process.platform === 'win32' });
    fs.writeFileSync(stamp, lock);
  }
  return dir;
}

// Approved palette = [main, accent, text]; fonts = [primary, highlight]. Editor props override.
export function brandProps(template, run) {
  const [main, accent, text] = run.palette?.proposal?.colours ?? [];
  const font = run.intake.fonts?.[1] ?? run.intake.fonts?.[0];
  const props = {
    ...(accent && { accent }),
    ...(font && { font: `"${font}", Inter, Arial, sans-serif` }),
  };
  if (['IntroHook', 'TextHook', 'Flowchart2Step', 'MetricChart', 'CtaOutro'].includes(template)) {
    if (main) props.bg = main;
    if (text) props.fg = text;
  }
  return props;
}

export function renderHook(project, run, values) {
  const template = values.template;
  if (!templates[template]) throw new Error('Unknown template. Pick one of: ' + Object.keys(templates).join(', '));
  const ratio = values.ratio ?? run.intake.ratio ?? '9:16';
  const size = canvases[ratio];
  if (!size) throw new Error('Unsupported ratio: ' + ratio);
  const composition = `${template}-${size[0] > size[1] ? 'Landscape' : 'Portrait'}`;
  const editorProps = values.input ? readJson(existingFile(project, values.input)) : {};
  const props = { ...brandProps(template, run), ...editorProps };

  // Never overwrite: each render gets the next free number.
  const outDir = childDirectory(run.dir, 'hooks');
  let n = 1;
  while (fs.existsSync(path.join(outDir, `${template}-${n}-props.json`))) n += 1;
  const base = path.join(outDir, `${template}-${n}`);
  newJson(base + '-props.json', props);

  const still = values.still !== undefined;
  const file = base + (still ? '.png' : '.mp4');
  const dir = workspace();
  execFileSync(process.execPath, [
    path.join(dir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js'),
    still ? 'still' : 'render', composition, file,
    '--props=' + base + '-props.json',
    '--public-dir=' + project, // person/cards/logo paths are relative to the project folder
    '--width=' + size[0], '--height=' + size[1],
    ...(still ? ['--frame=' + Number(values.still)] : []),
  ], { cwd: dir, stdio: 'ignore' });
  return { template, composition, ratio, file, props: base + '-props.json' };
}
