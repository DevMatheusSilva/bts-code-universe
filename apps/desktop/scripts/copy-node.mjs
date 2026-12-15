// Copia o Node que gerou e conferiu o sidecar (apps/api build:sidecar) para src-tauri/binaries/node-<target>,
// o nome que o Tauri exige num externalBin. No Windows, o node.exe do CI (setup-node) é o oficial.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const target = execFileSync('rustc', ['-vV'], { encoding: 'utf8' }).match(/^host: (\S+)$/m)?.[1];
if (!target) throw new Error('Não achei o target do Rust (rustc -vV).');
const dir = join(import.meta.dirname, '../src-tauri/binaries');
mkdirSync(dir, { recursive: true });
const dest = join(dir, `node-${target}${process.platform === 'win32' ? '.exe' : ''}`);
copyFileSync(process.execPath, dest);
console.log(`node ${process.version} → ${dest}`);
