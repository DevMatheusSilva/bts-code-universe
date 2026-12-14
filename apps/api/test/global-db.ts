/**
 * Vitest globalSetup: cria um banco SQLite descartável, aplica as migrations reais e expõe DATABASE_URL
 * aos testes. Nenhum mock de banco.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export default function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'bts-db-'));
  const url = `file:${join(dir, 'test.db')}`;
  process.env.DATABASE_URL = url;
  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
    cwd: resolve(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'pipe',
  });

  return () => rmSync(dir, { recursive: true, force: true });
}
