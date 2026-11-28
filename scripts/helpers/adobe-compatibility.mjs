import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'adobe-uxp');

export function checkAdobeCompatibility() {
  const matrix = JSON.parse(fs.readFileSync(path.join(root, 'compatibility.json'), 'utf8'));
  const results = [];
  for (const [key, folder] of [['premiere', 'premiere'], ['afterEffects', 'after-effects']]) {
    const policy = matrix[key];
    const directory = path.join(root, folder);
    const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'manifest.json'), 'utf8'));
    const source = fs.readFileSync(path.join(directory, 'main.js'), 'utf8');
    const runtime = source.match(/const policy = \{ supportedMajor: (\d+), supportedMinorThrough: (\d+) \};/u);
    if (!runtime) throw new Error('No runtime compatibility guard found in ' + folder + '/main.js.');
    if (manifest.host.minVersion !== policy.manifestMinVersion || manifest.host.maxVersion !== policy.manifestMaxVersion) {
      throw new Error('Manifest host range differs from compatibility.json for ' + folder + '.');
    }
    if (Number(runtime[1]) !== matrix.supportedMajor || Number(runtime[2]) !== matrix.supportedMinorThrough) {
      throw new Error('Runtime host guard differs from compatibility.json for ' + folder + '.');
    }
    results.push({ host: key, manifestRange: `${manifest.host.minVersion}–${manifest.host.maxVersion}`, mutationLimit: `${matrix.supportedMajor}.${matrix.supportedMinorThrough}` });
  }
  return { sourceStatus: matrix.sourceStatus, results };
}
