// Installs the local Premiere Pro MCP (npm package adobe-premiere-pro-mcp) at a fixed default path and registers it
// with Claude Code as `premiere-pro` (editor request, 3 Dec 2026: Premiere only through this local bridge, never the
// Higgsfield cloud relay). The package's own installer copies the MCP Bridge CEP panel into Premiere and enables
// unsigned CEP extensions (PlayerDebugMode). Re-running is safe: npm and the installer overwrite in place.
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const VERSION = '1.2.8'; // ponytail: pinned; bump after testing a newer bridge in Premiere 2027.
const win = process.platform === 'win32';

export const defaultRoot = () => win ? 'C:\\Tools\\premiere-pro-mcp' : path.join(os.homedir(), 'Tools', 'premiere-pro-mcp');

function step(label, command, args) {
  const result = spawnSync(command, args, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', shell: win, timeout: 600000 });
  if (result.status !== 0) {
    throw new Error(label + ' failed: ' + (result.stderr || result.stdout || result.error?.message || '').trim().slice(-800));
  }
  return result.stdout.trim().split('\n').slice(-3).join(' ');
}

const q = value => win ? '"' + value + '"' : value; // shell: true on Windows needs paths with spaces quoted

export function installPremiereMcp(root = defaultRoot()) {
  const pkg = path.join(root, 'node_modules', 'adobe-premiere-pro-mcp');
  const entry = path.join(pkg, 'dist', 'index.js');
  const tempDir = win ? path.join(os.tmpdir(), 'premiere-mcp-bridge') : '/tmp/premiere-mcp-bridge';
  const log = [];
  log.push(step('npm install', 'npm', ['install', '--prefix', q(root), 'adobe-premiere-pro-mcp@' + VERSION]));
  log.push(win
    ? step('CEP panel install', 'powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File',
        q(path.join(pkg, 'scripts', 'install-windows.ps1')), '-SkipBuild', '-SkipCopilotConfig', '-SkipClaudeDesktopConfig'])
    : step('CEP panel install', 'bash', [path.join(pkg, 'scripts', 'install-macos.sh'), '--skip-build']));
  // Replace any older registration so the path always points at the default install.
  spawnSync('claude', ['mcp', 'remove', 'premiere-pro', '--scope', 'user'], { stdio: 'ignore', shell: win });
  log.push(step('claude mcp add', 'claude', ['mcp', 'add', 'premiere-pro', '--scope', 'user',
    '-e', 'PREMIERE_TEMP_DIR=' + q(tempDir), '-e', 'PREMIERE_MCP_TOOLSET=full', '-e', 'PREMIERE_MCP_TELEMETRY=0',
    '--', 'node', q(entry)]));
  return {
    installed: entry, tempDir, log,
    next: 'Restart Premiere Pro, open Window → Extensions → MCP Bridge (CEP), set Temp Directory to ' + tempDir +
      ', click Save Configuration and Start Bridge, then restart Claude Code.',
  };
}
