// Worker do runWasiPython (src/wasi.ts): uma instância nova do python.wasm por execução.
// JS puro de propósito: roda igual a partir de src/ (testes, tsx) e de dist/.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parentPort, workerData } from 'node:worker_threads';
import { WASI } from 'node:wasi';

const { module, libDir, workDir, fds } = workerData;
// A ordem importa: o node:wasi numera as pastas a partir do descritor 3 (ver withReaddir).
const preopens = { '/lib': libDir, '/app': workDir };
const wasi = new WASI({
  version: 'preview1',
  // -I isola de variáveis e site do usuário; -S pula o site (mais rápido); -B não grava .pyc.
  args: ['python', '-I', '-S', '-B', '-X', 'utf8', '/app/main.py'],
  env: { PYTHONHOME: '/' },
  // Só a stdlib (só-leitura no disco) e a pasta temporária desta execução ficam visíveis.
  preopens,
  stdin: fds.stdin,
  stdout: fds.stdout,
  stderr: fds.stderr,
  returnOnExit: true,
});

let memory;
let imports = wasi.getImportObject();
// BTS_WASI_READDIR_SHIM=1 liga o substituto também fora do Windows (testes).
if (process.platform === 'win32' || process.env.BTS_WASI_READDIR_SHIM === '1') {
  imports = { ...imports, wasi_snapshot_preview1: withReaddir(imports.wasi_snapshot_preview1, () => memory, Object.values(preopens)) };
}
const instance = await WebAssembly.instantiate(module, imports);
memory = instance.exports.memory;
parentPort.postMessage(wasi.start(instance));

/**
 * O uvwasi (por trás do node:wasi) não implementa fd_readdir no Windows: devolve ENOSYS, o os.listdir do Python
 * falha com um OSError que o importlib não trata e o interpretador morre ao importar o `encodings`, antes de rodar
 * qualquer código. Aqui o fd_readdir é feito em JS. O path_open continua no uvwasi (que valida os caminhos e mantém
 * o sandbox); só anotamos o caminho real de cada descritor aberto para poder listar a pasta depois.
 */
function withReaddir(orig, getMemory, preopenDirs) {
  const paths = new Map(preopenDirs.map((dir, i) => [3 + i, dir]));
  const listings = new Map();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const view = () => new DataView(getMemory().buffer);
  const imp = Object.create(orig);

  imp.path_open = (dirfd, dirflags, pathPtr, pathLen, oflags, rightsBase, rightsInheriting, fdflags, fdPtr) => {
    const errno = orig.path_open(dirfd, dirflags, pathPtr, pathLen, oflags, rightsBase, rightsInheriting, fdflags, fdPtr);
    const base = paths.get(dirfd);
    if (errno === 0 && base !== undefined) {
      const rel = decoder.decode(new Uint8Array(getMemory().buffer, pathPtr, pathLen));
      const fd = view().getUint32(fdPtr, true);
      paths.set(fd, join(base, rel));
      listings.delete(fd);
    }
    return errno;
  };

  imp.fd_close = (fd) => {
    const errno = orig.fd_close(fd);
    if (errno === 0) {
      paths.delete(fd);
      listings.delete(fd);
    }
    return errno;
  };

  imp.fd_renumber = (from, to) => {
    const errno = orig.fd_renumber(from, to);
    if (errno === 0) {
      const path = paths.get(from);
      paths.delete(from);
      listings.delete(from);
      listings.delete(to);
      if (path === undefined) paths.delete(to);
      else paths.set(to, path);
    }
    return errno;
  };

  imp.fd_readdir = (fd, bufPtr, bufLen, cookie, usedPtr) => {
    const dir = paths.get(fd);
    if (dir === undefined) return orig.fd_readdir(fd, bufPtr, bufLen, cookie, usedPtr);
    // O libc pede a listagem em partes (cookie = índice da próxima entrada); cookie 0 recomeça.
    let entries = listings.get(fd);
    if (cookie === 0n || !entries) {
      try {
        entries = readdirSync(dir, { withFileTypes: true }).map((e, i) => ({
          name: encoder.encode(e.name),
          // filetype do WASI: 3 pasta, 4 arquivo, 7 symlink, 0 desconhecido.
          type: e.isDirectory() ? 3 : e.isFile() ? 4 : e.isSymbolicLink() ? 7 : 0,
          // Inode sintético e não nulo: com 0 o libc faria um stat por entrada; ninguém aqui usa o valor.
          ino: BigInt(i + 1),
        }));
      } catch (err) {
        return { ENOENT: 44, ENOTDIR: 54, EACCES: 2, EPERM: 63 }[err.code] ?? 29; // 29 = EIO
      }
      listings.set(fd, entries);
    }
    // dirent do WASI: d_next u64, d_ino u64, d_namlen u32, d_type u8 (24 bytes) + nome sem \0. Se a última
    // entrada não couber, vai cortada e bufused == bufLen: o libc entende que há mais e pede de novo.
    const out = new Uint8Array(getMemory().buffer, bufPtr, bufLen);
    let used = 0;
    for (let i = Number(cookie); i < entries.length && used < bufLen; i++) {
      const { name, type, ino } = entries[i];
      const entry = new Uint8Array(24 + name.length);
      const dv = new DataView(entry.buffer);
      dv.setBigUint64(0, BigInt(i + 1), true);
      dv.setBigUint64(8, ino, true);
      dv.setUint32(16, name.length, true);
      dv.setUint8(20, type);
      entry.set(name, 24);
      const n = Math.min(entry.length, bufLen - used);
      out.set(entry.subarray(0, n), used);
      used += n;
    }
    view().setUint32(usedPtr, used, true);
    return 0;
  };

  return imp;
}
