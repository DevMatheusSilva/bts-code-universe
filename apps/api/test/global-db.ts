/**
 * Vitest globalSetup: sobe um PostgreSQL embarcado descartável em porta livre,
 * aplica as migrations reais e expõe DATABASE_URL aos testes. Nenhum mock de banco.
 */
import EmbeddedPostgres from 'embedded-postgres';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function freePort(): Promise<number> {
  return new Promise((res, rej) => {
    const srv = createServer();
    srv.listen(0, () => {
      const { port } = srv.address() as { port: number };
      srv.close(() => res(port));
    });
    srv.on('error', rej);
  });
}

export default async function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'bts-pg-'));
  const port = await freePort();
  const pg = new EmbeddedPostgres({ databaseDir: dir, user: 'bts', password: 'bts', port, persistent: false, onLog: () => {}, onError: () => {} });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase('bts_test');

  const url = `postgresql://bts:bts@localhost:${port}/bts_test`;
  process.env.DATABASE_URL = url;
  const apiRoot = resolve(__dirname, '..');
  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
    cwd: apiRoot,
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'pipe',
  });

  return async () => {
    await pg.stop();
    rmSync(dir, { recursive: true, force: true });
  };
}
