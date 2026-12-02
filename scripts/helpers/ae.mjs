// Drive After Effects directly with ExtendScript, no bridge panel (editor request, 2 Dec 2026: the Higgsfield
// AE link kept failing). macOS: AppleScript DoScriptFile. Windows: AfterFX.exe -r into the running instance.
// Needs Settings > Scripting & Expressions > "Allow Scripts to Write Files and Access Network".
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { run } from './setup.mjs';

function afterEffects() {
  const root = process.platform === 'win32' ? path.join(process.env.ProgramFiles ?? 'C:\\Program Files', 'Adobe') : '/Applications';
  const name = fs.existsSync(root) && fs.readdirSync(root).filter(item => /^Adobe After Effects 20\d\d$/u.test(item)).sort().at(-1);
  if (!name) throw new Error('After Effects is not installed in ' + root + '.');
  return process.platform === 'win32' ? path.join(root, name, 'Support Files', 'AfterFX.exe') : name;
}

// Runs the script; whatever its last expression evaluates to comes back as `result`.
export function runInAfterEffects(script, timeoutSeconds = 600) {
  const source = fs.realpathSync(script);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hoet-ae-'));
  const out = path.join(dir, 'result.txt');
  const wrapper = path.join(dir, 'run-' + randomUUID() + '.jsx');
  fs.writeFileSync(wrapper, [
    'var __out = new File(' + JSON.stringify(out) + '); var __value;',
    'try { __value = "ok:" + String($.evalFile(new File(' + JSON.stringify(source) + '))); }',
    'catch (e) { __value = "error:" + e.toString() + (e.line ? " (line " + e.line + ")" : ""); }',
    '__out.encoding = "UTF-8"; __out.open("w"); __out.write(__value); __out.close();',
  ].join('\n'));
  const app = afterEffects();
  const launch = process.platform === 'win32'
    ? run(app, ['-r', wrapper], { timeout: 60000 })
    : run('osascript', ['-e', 'tell application ' + JSON.stringify(app) + ' to DoScriptFile ' + JSON.stringify(wrapper)], { timeout: timeoutSeconds * 1000 });
  if (launch.error) throw new Error('Could not reach After Effects: ' + launch.error.message);
  const until = Date.now() + timeoutSeconds * 1000;
  while (!fs.existsSync(out) && Date.now() < until) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
  if (!fs.existsSync(out)) {
    throw new Error('After Effects did not answer. Open it, close any dialog, and turn on "Allow Scripts to Write Files and Access Network".');
  }
  const text = fs.readFileSync(out, 'utf8');
  if (text.startsWith('error:')) throw new Error('After Effects script error: ' + text.slice(6));
  return { app, result: text.slice(3) };
}
