/**
 * Executor de produção: CPython compilado para WebAssembly (WASI), rodando no `node:wasi` dentro de um
 * worker thread. Cada execução ganha uma instância nova do interpretador e só enxerga a stdlib
 * (só-leitura) e uma pasta temporária; não há rede nem processos. Decisão e medições: docs/PROGRESS.md, "Fase A".
 *
 * shortcut: o node:wasi é a única barreira e a stdlib só é só-leitura por permissão de arquivo (não vale para root).
 * Basta para a aprendiz rodando o próprio código no próprio computador; se o app passar a executar código de
 * outras pessoas, trocar por wasmtime com pastas só-leitura de verdade, num processo separado sem privilégios.
 */
import { chmodSync, closeSync, cpSync, existsSync, fstatSync, mkdtempSync, openSync, readdirSync, readFileSync, readSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import type { ExecutionOutcome } from './evaluate.js';
import type { PythonProgram } from './harness.js';

/** Onde `scripts/fetch-python.ts` instala o runtime (python.wasm + lib/ + VERSION). */
export const WASI_PYTHON_DIR = fileURLToPath(new URL('../python-wasi', import.meta.url));
const WORKER_PATH = fileURLToPath(new URL('../python/wasi-worker.mjs', import.meta.url));

export interface WasiLimits {
  /** Prazo de cada teste, contado a partir do aviso de início que o runner emite. */
  testTimeMs: number;
  /** Prazo da execução inteira (inclui carregar o código da aprendiz). */
  wallTimeMs: number;
  /** Teto da memória linear do interpretador. */
  memoryMb: number;
  /** Teto do stdout real (as saídas da aprendiz já são capturadas e cortadas pelo runner). */
  maxOutputBytes?: number;
}

/** Versão instalada do runtime, ou null se ele não foi baixado. */
export function wasiPythonVersion(dir = WASI_PYTHON_DIR): string | null {
  const file = join(dir, 'VERSION');
  return existsSync(file) && existsSync(join(dir, 'python.wasm')) ? readFileSync(file, 'utf8').trim() : null;
}

/** Aplica permissões a uma árvore: só-leitura (arquivos 444, pastas 555) ou gravável (644/755). */
export function chmodTree(path: string, writable: boolean): void {
  if (writable) chmodSync(path, 0o755);
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) chmodTree(child, writable);
    else chmodSync(child, writable ? 0o644 : 0o444);
  }
  if (!writable) chmodSync(path, 0o555);
}

/**
 * Deixa a stdlib só-leitura no disco (o node:wasi não tem pasta só-leitura). Refeito a cada inicialização (~5 ms)
 * porque uma cópia pode não preservar as permissões.
 */
export function protectStdlib(dir = WASI_PYTHON_DIR): void {
  chmodTree(join(dir, 'lib'), false);
}

/**
 * App instalado: copia o runtime para `dest` (se faltar ou for de outra versão), protege a stdlib da cópia e
 * devolve `dest`. A pasta de instalação nunca é alterada, então instalar, atualizar e desinstalar seguem livres.
 */
export function installWasiRuntime(src: string, dest: string): string {
  const version = wasiPythonVersion(src);
  if (version && wasiPythonVersion(dest) !== version) {
    if (existsSync(join(dest, 'lib'))) chmodTree(join(dest, 'lib'), true);
    // maxRetries: no Windows, o antivírus segura arquivos recém-copiados por um instante (EPERM/EBUSY).
    rmSync(dest, { recursive: true, force: true, maxRetries: 10 });
    // O VERSION vai por último e marca a cópia completa: se o app cair no meio, a próxima abertura recomeça.
    // (Sem rename de pasta, que o antivírus do Windows costuma travar.)
    cpSync(src, dest, { recursive: true, filter: (path) => path !== join(src, 'VERSION') });
    cpSync(join(src, 'VERSION'), join(dest, 'VERSION'));
  }
  if (version) protectStdlib(dest);
  return version ? dest : src;
}

/** Reescreve o limite máximo da memória linear (seção 5 do binário), em páginas de 64 KiB. */
export function capWasmMemory(wasm: Buffer, maxPages: number): Buffer {
  let p = 8;
  const leb = () => {
    let r = 0, s = 0, x: number;
    do { x = wasm[p++]!; r |= (x & 127) << s; s += 7; } while (x & 128);
    return r >>> 0;
  };
  const enc = (n: number) => {
    const out: number[] = [];
    do { let x = n & 127; n >>>= 7; if (n) x |= 128; out.push(x); } while (n);
    return out;
  };
  while (p < wasm.length) {
    const header = p;
    const id = wasm[p++]!;
    const size = leb();
    const start = p;
    if (id === 5) {
      if (leb() !== 1) throw new Error('python.wasm: esperava exatamente uma memória');
      const flags = wasm[p++]!;
      if (flags > 1) throw new Error(`python.wasm: memória com flags ${flags} não suportada`);
      const min = leb();
      const body = Buffer.from([...enc(1), 0x01, ...enc(min), ...enc(Math.max(min, maxPages))]);
      return Buffer.concat([wasm.subarray(0, header), Buffer.from([5, ...enc(body.length)]), body, wasm.subarray(start + size)]);
    }
    p = start + size;
  }
  throw new Error('python.wasm: seção de memória não encontrada');
}

const modules = new Map<string, Promise<WebAssembly.Module>>();
function pythonModule(dir: string, memoryMb: number): Promise<WebAssembly.Module> {
  const key = `${dir}\0${memoryMb}`;
  const cached = modules.get(key);
  if (cached) return cached;
  const mod = WebAssembly.compile(capWasmMemory(readFileSync(join(dir, 'python.wasm')), Math.floor((memoryMb * 1024 * 1024) / 65536)));
  mod.catch(() => modules.delete(key));
  modules.set(key, mod);
  return mod;
}

const POLL_MS = 20;

type Ending = { kind: 'exit'; code: number } | { kind: 'error'; error: Error } | { kind: 'timeout' } | { kind: 'output' };

export async function runWasiPython(program: PythonProgram, limits: WasiLimits, dir = WASI_PYTHON_DIR): Promise<ExecutionOutcome> {
  let module: WebAssembly.Module;
  try {
    module = await pythonModule(dir, limits.memoryMb);
  } catch (err) {
    return { kind: 'provider_error', message: `Não foi possível carregar o Python (WebAssembly): ${(err as Error).message}` };
  }

  const work = mkdtempSync(join(tmpdir(), 'bts-py-'));
  writeFileSync(join(work, 'main.py'), program.source);
  writeFileSync(join(work, '.stdin'), program.stdin);
  const fds = {
    stdin: openSync(join(work, '.stdin'), 'r'),
    stdout: openSync(join(work, '.stdout'), 'w'),
    stderr: openSync(join(work, '.stderr'), 'w'),
  };
  const watch = openSync(join(work, '.stdout'), 'r');
  const started = Date.now();

  const worker = new Worker(WORKER_PATH, {
    workerData: { module, libDir: join(dir, 'lib'), workDir: work, fds },
    // Sem herdar loaders do processo pai (ex.: tsx), que custam ~1 s por worker; e sem o aviso de WASI
    // experimental a cada execução.
    execArgv: ['--disable-warning=ExperimentalWarning'],
    // 16 MB: com os 4 MB padrão, liberar uma lista ligada de ~170 mil nós estoura a pilha (desafio #25).
    resourceLimits: { stackSizeMb: 16 },
  });

  const ending = await new Promise<Ending>((resolve) => {
    let read = 0;
    let pending = '';
    let testStartedAt: number | null = null;
    const finish = (e: Ending) => {
      clearInterval(timer);
      resolve(e);
    };
    // O runner avisa início (marker + ">") e fim (marker + "+") de cada teste: o prazo por teste é aplicado aqui,
    // porque o WASI não tem signal.setitimer.
    const timer = setInterval(() => {
      const size = fstatSync(watch).size;
      if (size > (limits.maxOutputBytes ?? 1_000_000)) return finish({ kind: 'output' });
      if (size > read) {
        const buf = Buffer.alloc(size - read);
        read += readSync(watch, buf, 0, buf.length, read);
        const lines = (pending + buf.toString('utf8')).split('\n');
        pending = lines.pop()!;
        for (const line of lines) {
          if (line === `${program.marker}>`) testStartedAt = Date.now();
          else if (line.startsWith(`${program.marker}+`)) testStartedAt = null;
        }
      }
      const now = Date.now();
      if (now - started > limits.wallTimeMs || (testStartedAt !== null && now - testStartedAt > limits.testTimeMs)) {
        finish({ kind: 'timeout' });
      }
    }, POLL_MS);
    worker.once('message', (code: number) => finish({ kind: 'exit', code }));
    worker.once('error', (error: Error) => finish({ kind: 'error', error }));
  });

  await worker.terminate();
  for (const fd of [...Object.values(fds), watch]) closeSync(fd);
  const stdout = readFileSync(join(work, '.stdout'), 'utf8');
  const stderr = readFileSync(join(work, '.stderr'), 'utf8');
  try {
    rmSync(work, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    // Pasta temporária presa (ex.: Windows com handle aberto): o sistema limpa depois.
  }
  const timeMs = Date.now() - started;

  switch (ending.kind) {
    case 'exit':
      return ending.code === 0
        ? { kind: 'finished', stdout, stderr, timeMs }
        : { kind: 'crashed', stdout, stderr, timeMs, message: `O Python terminou com código ${ending.code}.` };
    case 'timeout':
      return { kind: 'time_limit', stdout, stderr, timeMs };
    case 'output':
      return { kind: 'crashed', stdout: '', stderr: '', timeMs, message: 'A saída ficou grande demais e a execução foi interrompida.' };
    case 'error':
      // Pilha estourada e traps do WebAssembly vêm do código executado; o resto é falha de infraestrutura.
      if (ending.error.name === 'RangeError' && /call stack/i.test(ending.error.message)) {
        return {
          kind: 'crashed', stdout, stderr, timeMs,
          message: 'A pilha do interpretador estourou: alguma recursão foi fundo demais (por exemplo, em uma estrutura muito longa). Tente uma versão iterativa.',
        };
      }
      if (ending.error.name === 'RuntimeError') {
        return { kind: 'crashed', stdout, stderr, timeMs, message: `O interpretador parou: ${ending.error.message}` };
      }
      return { kind: 'provider_error', message: `Falha no ambiente de execução: ${ending.error.message}` };
  }
}
