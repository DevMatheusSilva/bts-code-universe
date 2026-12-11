/**
 * Executor Python LOCAL — exclusivo para validar conteúdo confiável (soluções de referência)
 * e testar o harness. NUNCA usar para código de usuário: a API usa apenas o sandbox (Judge0).
 * Por isso fica fora de src/ e não é exportado pelo pacote.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ExecutionOutcome } from '../../src/evaluate.js';
import type { PythonProgram } from '../../src/harness.js';

/** Mesmo runtime do Judge0 CE 1.13.x (Python 3.8). Configurável por PYTHON_BIN. */
export const PYTHON_BIN = process.env.PYTHON_BIN ?? 'python3.8';

export function runLocalPython(program: PythonProgram, wallTimeoutMs = 20_000): Promise<ExecutionOutcome> {
  const dir = mkdtempSync(join(tmpdir(), 'bts-py-'));
  const file = join(dir, 'main.py');
  writeFileSync(file, program.source);
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(PYTHON_BIN, ['-I', '-X', 'utf8', file], { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, wallTimeoutMs);
    child.stdout.on('data', (d: Buffer) => (stdout += d.toString('utf8')));
    child.stderr.on('data', (d: Buffer) => (stderr += d.toString('utf8')));
    child.on('error', (err) => {
      clearTimeout(timer);
      rmSync(dir, { recursive: true, force: true });
      resolve({ kind: 'provider_error', message: `Falha ao iniciar ${PYTHON_BIN}: ${err.message}` });
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      rmSync(dir, { recursive: true, force: true });
      const timeMs = Date.now() - started;
      if (timedOut) resolve({ kind: 'time_limit', stdout, stderr, timeMs });
      else if (code === 0) resolve({ kind: 'finished', stdout, stderr, timeMs });
      else resolve({ kind: 'crashed', stdout, stderr, timeMs, message: `Processo terminou com ${signal ?? `código ${code}`}` });
    });
    child.stdin.end(program.stdin);
  });
}
