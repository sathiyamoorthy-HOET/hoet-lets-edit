import { readFileSync } from 'node:fs';

const message = 'HOET keeps every file. Leave the original in place or use a supported no-clobber move.';
const { tool_name: name, tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
const command = String(input?.command ?? '')
  .replace(/\\\r?\n/g, '').replace(/["'$]/g, '').toLowerCase();

const destructive =
  // Command position only (start, after ; | & ( or a wrapper like sudo/xargs/cmd /c), so a folder named "... RD" is not a delete.
  /(?:^|[;|&(\n]|\b(?:sudo|xargs|exec|env|command|nohup|time)|\s\/c)\s*(?:[^\s;|&]*[/\\])?(?:rm|rmdir|unlink|del|erase|rd|remove-item|ri|trash|trash-put|recycle)(?:\.exe)?(?=$|[\s;&|)])/u.test(command) ||
  /(?:^|\s)-delete(?:\s|$)|\bgit\s+(?:clean|rm)\b|\b(?:robocopy|rsync)\b[^\r\n]*(?:\/(?:purge|mir)\b|--delete\b)|\b(?:unlink(?:sync)?|rmtree|rmdir(?:sync)?|rmsync|removefile|deletefilew?)\s*\(|\.(?:rm|remove)\s*\(|::delete\s*\(/u.test(command);
// Shells: block destructive commands. Other tools: block only delete/remove/trash tools (a stop-task or read tool is fine).
const shell = ['Bash', 'PowerShell'].includes(name);
if (shell ? destructive : /delete|remove_?files?|trash/iu.test(String(name))) {
  console.error(message);
  process.exitCode = 2;
}
