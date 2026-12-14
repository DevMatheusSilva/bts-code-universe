/**
 * Baixa o runtime Python WASI usado para executar o código da aprendiz (python.wasm + stdlib).
 * Versão fixa e conferida por SHA-256. Idempotente: não faz nada se a versão certa já estiver lá.
 * A stdlib fica só-leitura no disco: o node:wasi não tem pasta só-leitura e o código da aprendiz
 * conseguiria alterá-la.
 */
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { WASI_PYTHON_DIR } from '../src/wasi.js';

const VERSION = '3.14.9';
const URL = `https://github.com/brettcannon/cpython-wasi-build/releases/download/v${VERSION}/python-${VERSION}-wasi_sdk-24.zip`;
const SHA256 = '8de7834105edef8db8a13299e2587cf8945021dd8764f2691d83bbc25129dfa2';

/** Extrai um zip (stored ou deflate) lendo o diretório central. Recusa caminhos que saem do destino. */
function extractZip(zip: Buffer, dest: string): number {
  const root = resolve(dest);
  let eocd = zip.length - 22;
  while (eocd >= 0 && zip.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('zip inválido: fim do diretório central não encontrado');
  const count = zip.readUInt16LE(eocd + 10);
  let p = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(p) !== 0x02014b50) throw new Error('zip inválido: entrada do diretório central');
    const method = zip.readUInt16LE(p + 10);
    const size = zip.readUInt32LE(p + 20);
    const nameLen = zip.readUInt16LE(p + 28);
    const extraLen = zip.readUInt16LE(p + 30);
    const commentLen = zip.readUInt16LE(p + 32);
    const local = zip.readUInt32LE(p + 42);
    const name = zip.toString('utf8', p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;

    const target = resolve(root, name);
    if (target !== root && !target.startsWith(root + sep)) throw new Error(`zip com caminho fora do destino: ${name}`);
    if (name.endsWith('/')) {
      mkdirSync(target, { recursive: true });
      continue;
    }
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const raw = zip.subarray(start, start + size);
    if (method !== 0 && method !== 8) throw new Error(`zip com compressão ${method} não suportada: ${name}`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, method === 8 ? inflateRawSync(raw) : raw);
  }
  return count;
}

function setWritable(path: string, writable: boolean): void {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) {
      if (writable) chmodSync(child, 0o755);
      setWritable(child, writable);
      if (!writable) chmodSync(child, 0o555);
    } else {
      chmodSync(child, writable ? 0o644 : 0o444);
    }
  }
}

async function main(): Promise<void> {
  const versionFile = join(WASI_PYTHON_DIR, 'VERSION');
  if (existsSync(versionFile) && readFileSync(versionFile, 'utf8').trim() === VERSION) return;

  console.log(`Baixando o Python ${VERSION} (WASI)…`);
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`download falhou: HTTP ${res.status} em ${URL}`);
  const zip = Buffer.from(await res.arrayBuffer());
  const hash = createHash('sha256').update(zip).digest('hex');
  if (hash !== SHA256) throw new Error(`SHA-256 inesperado para ${URL}: ${hash}`);

  if (existsSync(WASI_PYTHON_DIR)) {
    setWritable(WASI_PYTHON_DIR, true);
    rmSync(WASI_PYTHON_DIR, { recursive: true, force: true });
  }
  extractZip(zip, WASI_PYTHON_DIR);
  if (!statSync(join(WASI_PYTHON_DIR, 'python.wasm')).isFile()) throw new Error('python.wasm ausente no pacote');
  setWritable(join(WASI_PYTHON_DIR, 'lib'), false);
  chmodSync(join(WASI_PYTHON_DIR, 'lib'), 0o555);
  writeFileSync(versionFile, `${VERSION}\n`);
  console.log(`Python ${VERSION} (WASI) pronto em ${WASI_PYTHON_DIR}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
