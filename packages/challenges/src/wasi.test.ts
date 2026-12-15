import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluate.js';
import { buildPythonProgram } from './harness.js';
import type { Signature } from './schema.js';
import { accessSync, constants, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { capWasmMemory, chmodTree, installWasiRuntime, runWasiPython, wasiPythonVersion, type WasiLimits } from './wasi.js';

const sig: Signature = { functionName: 'solve', params: [{ name: 'n', type: 'int' }], returnType: 'int', comparator: 'exact' };
const LIMITS: WasiLimits = { testTimeMs: 2_000, wallTimeMs: 10_000, memoryMb: 256 };

async function solve(body: string, limits: Partial<WasiLimits> = {}) {
  const source = `def solve(n):\n${body.split('\n').map((l) => `    ${l}`).join('\n')}\n`;
  const program = buildPythonProgram(source, sig, [{ n: 1 }], 2);
  const outcome = await runWasiPython(program, { ...LIMITS, ...limits });
  const result = evaluate(outcome, program.marker, [2], 'exact');
  return { outcome, result, message: result.setupError?.message ?? result.tests[0]!.message ?? '' };
}

describe('runtime Python WASI', () => {
  it('está instalado pelo build (scripts/fetch-python.ts)', () => {
    expect(wasiPythonVersion()).toMatch(/^3\.14\./);
  });

  it('roda o Python 3.14 com a stdlib', async () => {
    const { result } = await solve('import sys, heapq, collections, functools\nreturn n + sys.version_info.minor - 13');
    expect(result.status).toBe('accepted');
  });
});

describe('fd_readdir em JS (o node:wasi não implementa no Windows)', () => {
  it('importa a stdlib, lista pastas grandes e mantém o sandbox', async () => {
    process.env.BTS_WASI_READDIR_SHIM = '1'; // o worker copia o ambiente ao ser criado
    try {
      const imports = await solve('import sys, heapq, collections, functools, json\nreturn n + sys.version_info.minor - 13');
      expect(imports.result.status).toBe('accepted');
      // A stdlib tem centenas de entradas: a listagem vem em várias partes (cookie).
      const listed = await solve('import os\nnames = os.listdir("/lib/python3.14")\nreturn 2 if "os.py" in names and "encodings" in names and len(names) == len(set(names)) > 100 else 0');
      expect(listed.result.status).toBe('accepted');
      const dirs = await solve('import os\nreturn 2 if [e.name for e in os.scandir("/lib/python3.14") if e.name == "json" and e.is_dir()] else 0');
      expect(dirs.result.status).toBe('accepted');
      expect((await solve('import os\nreturn len(os.listdir("/app/../.."))')).message).toContain('PermissionError');
    } finally {
      delete process.env.BTS_WASI_READDIR_SHIM;
    }
  });
});

describe('isolamento do sandbox', () => {
  it('sem rede', async () => {
    const { result } = await solve('import socket\nsocket.create_connection(("1.1.1.1", 80), timeout=1)\nreturn 2');
    expect(result.status).toBe('runtime_error');
  });

  it('não enxerga os arquivos do computador', async () => {
    const { message } = await solve('import os\nreturn len(os.listdir("/"))');
    expect(message).toContain('FileNotFoundError');
    expect((await solve('open("/etc/hosts").read()\nreturn 2')).message).toContain('FileNotFoundError');
  });

  it('não escapa das pastas por symlink nem por ".."', async () => {
    expect((await solve('import os\nos.symlink("/", "/app/r")\nreturn len(os.listdir("/app/r"))')).message).toContain('PermissionError');
    expect((await solve('import os\nos.symlink("../../../../etc", "/app/e")\nreturn len(open("/app/e/hosts").read())')).message).toContain('PermissionError');
    expect((await solve('import os\nreturn len(os.listdir("/app/../.."))')).message).toContain('PermissionError');
  });

  it('não altera a stdlib', async () => {
    const { message } = await solve('open("/lib/python3.14/os.py", "a").write("x")\nreturn 2');
    expect(message).toContain('PermissionError');
  });

  it('não cria processos', async () => {
    const { message } = await solve('import subprocess\nsubprocess.run(["ls"])\nreturn 2');
    expect(message).toMatch(/does not support processes/);
  });

  it('memória acima do teto vira MemoryError', async () => {
    const { message } = await solve('x = bytearray(10**9)\nreturn 2', { memoryMb: 64 });
    expect(message).toContain('MemoryError');
  });

  it('laço infinito no nível do módulo estoura o prazo total', async () => {
    const program = buildPythonProgram('while True:\n    pass\n', sig, [{ n: 1 }], 2);
    const outcome = await runWasiPython(program, { ...LIMITS, wallTimeMs: 500 });
    expect(outcome.kind).toBe('time_limit');
  });

  it('saída gigante escrita direto no descritor é interrompida', async () => {
    const { outcome } = await solve('import os\nwhile True:\n    os.write(1, b"x" * 65536)', { maxOutputBytes: 200_000 });
    expect(outcome).toMatchObject({ kind: 'crashed', message: expect.stringMatching(/saída ficou grande demais/) });
  });
});

describe('installWasiRuntime (app instalado)', () => {
  const writable = (path: string) => {
    try {
      accessSync(path, constants.W_OK);
      return true;
    } catch {
      return false;
    }
  };
  const fakeRuntime = (root: string, version: string) => {
    mkdirSync(join(root, 'lib/python3.14'), { recursive: true });
    writeFileSync(join(root, 'python.wasm'), '');
    writeFileSync(join(root, 'VERSION'), version);
    writeFileSync(join(root, 'lib/python3.14/os.py'), version);
    return root;
  };

  it.skipIf(process.getuid?.() === 0)('copia uma vez por versão, protege só a cópia e não toca na origem', () => {
    const root = mkdtempSync(join(tmpdir(), 'bts-runtime-'));
    const src = fakeRuntime(join(root, 'instalado'), '3.14.9');
    const dest = join(root, 'dados/python-wasi');

    expect(installWasiRuntime(src, dest)).toBe(dest);
    expect(wasiPythonVersion(dest)).toBe('3.14.9');
    expect(writable(join(dest, 'lib/python3.14/os.py'))).toBe(false);
    expect(writable(join(src, 'lib/python3.14/os.py'))).toBe(true);

    // Nova versão instalada: a cópia antiga (só-leitura) é trocada.
    fakeRuntime(src, '3.14.10');
    installWasiRuntime(src, dest);
    expect(wasiPythonVersion(dest)).toBe('3.14.10');

    // Cópia interrompida (sem o VERSION, que vai por último): a próxima abertura copia de novo.
    chmodTree(join(dest, 'lib'), true);
    rmSync(join(dest, 'VERSION'));
    installWasiRuntime(src, dest);
    expect(wasiPythonVersion(dest)).toBe('3.14.10');
    chmodTree(join(dest, 'lib'), true);
  });

  it('sem runtime na origem, nada é copiado e a origem segue sendo usada (health mostra não configurado)', () => {
    const root = mkdtempSync(join(tmpdir(), 'bts-runtime-'));
    expect(installWasiRuntime(join(root, 'nao-existe'), join(root, 'dados'))).toBe(join(root, 'nao-existe'));
  });
});

describe('capWasmMemory', () => {
  it('impõe o teto na memória sem máximo', () => {
    // Módulo mínimo: (memory 1) exportada.
    const wasm = Buffer.from([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, 5, 3, 1, 0, 1, 7, 7, 1, 3, 0x6d, 0x65, 0x6d, 2, 0]);
    const capped = new WebAssembly.Instance(new WebAssembly.Module(capWasmMemory(wasm, 2))).exports.mem as WebAssembly.Memory;
    expect(capped.grow(1)).toBe(1);
    expect(() => capped.grow(1)).toThrow();
  });
});
