import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const apps = [
  { name: 'CLIENT', dir: path.join(__dirname, 'client'), color: '\x1b[36m' },
  { name: 'ADMIN ', dir: path.join(__dirname, 'admin'), color: '\x1b[35m' },
];

const reset = '\x1b[0m';
const children = [];

function prefixStream(stream, label, color) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim()) {
        console.log(`${color}[${label}]${reset} ${line}`);
      }
    }
  });
}

for (const app of apps) {
  const child = spawn(npmCmd, ['run', 'dev'], {
    cwd: app.dir,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  prefixStream(child.stdout, app.name, app.color);
  prefixStream(child.stderr, app.name, app.color);
  children.push(child);
}

const shutdown = () => {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
