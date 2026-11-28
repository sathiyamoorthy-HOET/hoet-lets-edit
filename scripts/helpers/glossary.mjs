import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { childDirectory, newFile, textValue } from './files.mjs';

const bundled = fileURLToPath(new URL('../../glossary/terms.csv', import.meta.url));
const userCsv = () => path.join(os.homedir(), '.hoet', 'glossary', 'terms.csv');
const header = 'correct,variants\n';
const normalize = value => value.normalize('NFC').replace(/\s+/gu, ' ').trim().toLowerCase();
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function loadCsv(file, optional = false) {
  let content;
  try {
    content = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/u, '');
  } catch (error) {
    if (optional && error.code === 'ENOENT') return [];
    throw error;
  }
  const [columns, ...lines] = content.trimEnd().split(/\r?\n/u);
  if (columns !== header.trim()) throw new Error('Invalid glossary header in ' + file);
  return lines.filter(Boolean).map(line => {
    const cells = line.match(/^(?:"((?:[^"]|"")*)"|([^,"]*)),(?:"((?:[^"]|"")*)"|([^,"]*))$/u);
    if (!cells) throw new Error('Invalid glossary row in ' + file + ': ' + line);
    const correct = (cells[1] ?? cells[2]).replace(/""/gu, '"').trim();
    const variants = (cells[3] ?? cells[4]).replace(/""/gu, '"').split('|').map(s => s.trim()).filter(Boolean);
    return [textValue(correct, 'glossary term'), variants];
  });
}

export function glossary() {
  const rows = [...loadCsv(bundled), ...loadCsv(userCsv(), true)];
  const variants = new Map();
  for (const [correct, wrong] of rows) {
    for (const entry of [correct, ...wrong]) {
      const key = normalize(entry);
      if (variants.has(key) && variants.get(key) !== correct) throw new Error('Conflicting glossary variant: ' + entry);
      variants.set(key, correct);
    }
  }
  const options = [...variants.keys()].sort((a, b) => b.length - a.length);
  const term = options.map(key => key.split(' ').map(escape).join('\\s+')).join('|');
  const number = '\\p{Nd}+(?:,\\p{Nd}+)*(?:\\.\\p{Nd}+)?';
  const currency = '(?:(?:Rs\\.?|rupees)\\s*(' + number + ')(?:\\s*/\\s*-)?|(?:₹\\s*)?(' + number + ')\\s*/\\s*-|₹\\s+(' + number + '))';
  const pattern = new RegExp('(?<![\\p{L}\\p{M}\\p{N}_])(?:' + currency + '|' + term + ')(?![\\p{L}\\p{M}\\p{N}_])', 'giu');
  return {
    names: rows.map(([correct]) => correct),
    edits(text) {
      return Array.from(text.matchAll(pattern), match => ({
        start: match.index,
        end: match.index + match[0].length,
        text: match[1] || match[2] || match[3] ? '₹' + (match[1] ?? match[2] ?? match[3]) : variants.get(normalize(match[0])),
      })).filter(edit => edit.text !== text.slice(edit.start, edit.end));
    },
  };
}

export function correctText(input, dictionary = glossary()) {
  let output = '';
  let cursor = 0;
  for (const edit of dictionary.edits(input)) {
    output += input.slice(cursor, edit.start) + edit.text;
    cursor = edit.end;
  }
  return output + input.slice(cursor);
}

export function addTerm(correct, variant, ownerCopy = false) {
  correct = textValue(correct, 'correct spelling').normalize('NFC');
  variant = textValue(variant, 'wrong variant').normalize('NFC');
  if (/[\r\n|\0]/u.test(correct + variant)) throw new Error('Terms must fit one CSV row and cannot contain |.');
  const file = ownerCopy ? bundled : userCsv();
  const rows = [...loadCsv(bundled), ...loadCsv(userCsv(), true)];
  const spellings = [normalize(correct), normalize(variant)];
  for (const [term, aliases] of rows) {
    const occupied = [term, ...aliases].map(normalize);
    if (spellings.some(spelling => occupied.includes(spelling)) && correct !== term) {
      throw new Error('The spelling already belongs to ' + term);
    }
  }
  const current = loadCsv(file, !ownerCopy);
  if (current.some(([term, aliases]) =>
    term === correct && [term, ...aliases].map(normalize).includes(normalize(variant)))) {
    return { file, added: false };
  }
  if (!ownerCopy) {
    childDirectory(os.homedir(), '.hoet', 'glossary');
    try {
      newFile(file, header);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
  if (!fs.lstatSync(file).isFile()) throw new Error('Glossary must be a regular CSV file.');
  const contents = fs.readFileSync(file, 'utf8');
  const quoted = value => '"' + value.replace(/"/gu, '""') + '"';
  fs.appendFileSync(file, (contents.endsWith('\n') ? '' : '\n') + quoted(correct) + ',' + quoted(variant) + '\n');
  return { file, added: true };
}
