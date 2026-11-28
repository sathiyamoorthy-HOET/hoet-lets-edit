import { readFileSync } from 'node:fs';

const message = 'HOET keeps every file. Leave the original in place or use a supported no-clobber move.';
const { tool_name: name, tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
const command = String(input?.command ?? '')
  .replace(/\\\r?\n/g, '').replace(/["'$]/g, '').toLowerCase();

const destructive =
  /(?:^|[\s/\\;|&($])(?:rm|rmdir|unlink|del|erase|rd|remove-item|ri|trash|trash-put|recycle)(?:\.exe)?(?=$|[\s;&|)])/u.test(command) ||
  /(?:^|\s)-delete(?:\s|$)|\bgit\s+(?:clean|rm)\b|\b(?:robocopy|rsync)\b[^\r\n]*(?:\/(?:purge|mir)\b|--delete\b)|\b(?:unlink(?:sync)?|rmtree|rmdir(?:sync)?|rmsync|removefile|deletefilew?)\s*\(|\.(?:rm|remove)\s*\(|::delete\s*\(/u.test(command);
if (!['Bash', 'PowerShell'].includes(name) || destructive) {
  console.error(message);
  process.exitCode = 2;
}
