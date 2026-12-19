import { spawn } from 'node:child_process';

const kids = [
  spawn(process.execPath, ['server/signaling.js'], { stdio: 'inherit' }),
  spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--host'], { stdio: 'inherit' }),
];

function shutdown() {
  for (const kid of kids) kid.kill('SIGTERM');
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
for (const kid of kids) {
  kid.on('exit', (code) => {
    shutdown();
    process.exit(code ?? 0);
  });
}
