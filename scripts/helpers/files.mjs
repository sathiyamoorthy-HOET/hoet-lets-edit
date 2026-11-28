import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/u, ''));
}

export function optionalJson(file) {
  try {
    return readJson(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export function directory(file, label = 'Directory') {
  if (typeof file !== 'string' || !path.isAbsolute(file)) {
    throw new Error(label + ' needs an absolute path.');
  }
  const real = fs.realpathSync(file);
  if (!fs.statSync(real).isDirectory()) throw new Error(label + ' is not a directory: ' + file);
  return real;
}

export function inside(root, file) {
  const relative = path.relative(root, file);
  return !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep);
}

export function existingFile(root, name) {
  const resolved = fs.realpathSync(path.resolve(root, name));
  if (!inside(root, resolved) || !fs.statSync(resolved).isFile()) {
    throw new Error('Expected a regular file inside ' + root + ': ' + name);
  }
  return resolved;
}

export function childDirectory(root, ...segments) {
  let current = root;
  for (const segment of segments) {
    if (!segment || segment === '.' || segment === '..' || path.basename(segment) !== segment) {
      throw new Error('Invalid directory name: ' + segment);
    }
    const next = path.join(current, segment);
    try {
      fs.mkdirSync(next);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
    if (!fs.lstatSync(next).isDirectory()) throw new Error('Expected a real directory: ' + next);
    current = next;
  }
  return current;
}

export function outputFile(root, name) {
  const candidate = path.resolve(root, name);
  const parent = fs.realpathSync(path.dirname(candidate));
  if (!inside(root, parent)) throw new Error('Output must be inside ' + root + ': ' + name);
  return path.join(parent, path.basename(candidate));
}

export function newFile(file, contents, mode = 0o600) {
  fs.writeFileSync(file, contents, { flag: 'wx', mode });
  return file;
}

export function newOrSameFile(file, contents) {
  try {
    return newFile(file, contents);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const expected = Buffer.isBuffer(contents) ? contents : Buffer.from(contents, 'utf8');
    if (!fs.lstatSync(file).isFile() || !fs.readFileSync(file).equals(expected)) throw error;
    return file;
  }
}

export function newJson(file, value) {
  return newFile(file, JSON.stringify(value, null, 2) + '\n');
}

export function replaceText(file, contents, { mode, expected, suffix = '.pending' } = {}) {
  const pending = path.join(path.dirname(file), '.' + path.basename(file) + '.' + randomUUID() + suffix);
  newFile(pending, contents, mode);
  if (expected !== undefined && fs.readFileSync(file, 'utf8') !== expected) return false;
  fs.renameSync(pending, file);
  return true;
}

export function textValue(input, label) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('Required: ' + label);
  return input.trim();
}
