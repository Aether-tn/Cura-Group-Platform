import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const viteBin = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const children = [
  spawn(process.execPath, ['mock-api/server.mjs'], {
    cwd: root,
    stdio: 'inherit',
  }),
  spawn(process.execPath, [viteBin, '--host', '0.0.0.0'], {
    cwd: root,
    stdio: 'inherit',
  }),
];

let shuttingDown = false;

function stopChildren(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) child.kill();
  }

  process.exitCode = exitCode;
}

for (const child of children) {
  child.once('error', (error) => {
    console.error('Development server could not start:', error.message);
    stopChildren(1);
  });
  child.once('exit', (code, signal) => {
    if (!shuttingDown) {
      const reason = signal ? `signal ${signal}` : `code ${code ?? 1}`;
      console.error(`Development server stopped with ${reason}.`);
      stopChildren(code ?? 1);
    }
  });
}

process.once('SIGINT', () => stopChildren(0));
process.once('SIGTERM', () => stopChildren(0));
