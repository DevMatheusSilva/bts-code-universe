/**
 * PostgreSQL embarcado para desenvolvimento SEM Docker (ex.: sandbox, máquinas sem Docker).
 * Em ambiente normal use `docker compose up db`. Dados ficam em <repo>/.data/postgres.
 */
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const dataDir = resolve(__dirname, '../../../.data/postgres');
const port = Number(process.env.EMBEDDED_PG_PORT ?? 5432);

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'bts',
    password: 'bts',
    port,
    persistent: true,
  });
  const firstRun = !existsSync(resolve(dataDir, 'PG_VERSION'));
  if (firstRun) await pg.initialise();
  await pg.start();
  if (firstRun) await pg.createDatabase('bts_code_universe');
  console.log(`PostgreSQL embarcado em postgresql://bts:bts@localhost:${port}/bts_code_universe`);

  const stop = async () => {
    await pg.stop();
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
