/**
 * Aplica as migrations do Prisma (prisma/migrations) sem o CLI, que não vai no app instalado. Grava em
 * `_prisma_migrations` no mesmo formato do Prisma (checksum = SHA-256 do migration.sql), então o `prisma migrate`
 * continua funcionando no mesmo banco durante o desenvolvimento.
 */
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** De src/prisma e de dist/prisma, as migrations ficam em apps/api/prisma/migrations. */
export const MIGRATIONS_DIR = join(__dirname, '../../prisma/migrations');

const MIGRATIONS_TABLE = `CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id"                    TEXT PRIMARY KEY NOT NULL,
    "checksum"              TEXT NOT NULL,
    "finished_at"           DATETIME,
    "migration_name"        TEXT NOT NULL,
    "logs"                  TEXT,
    "rolled_back_at"        DATETIME,
    "started_at"            DATETIME NOT NULL DEFAULT current_timestamp,
    "applied_steps_count"   INTEGER UNSIGNED NOT NULL DEFAULT 0
)`;

/** Aplica as migrations pendentes, em ordem. Retorna os nomes aplicados. */
export function migrate(databaseUrl: string, dir = MIGRATIONS_DIR): string[] {
  const file = databaseUrl.replace(/^file:/, '');
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  try {
    db.exec('PRAGMA journal_mode = WAL'); // fica gravado no arquivo: commits bem mais baratos (seed, rascunhos)
    db.exec(MIGRATIONS_TABLE);
    const applied = new Set(
      db.prepare('SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL').all().map((r) => r.migration_name),
    );
    const pending = readdirSync(dir).filter((name) => !applied.has(name) && existsSync(join(dir, name, 'migration.sql'))).sort();
    if (!pending.length) return [];

    // Banco com dados: guarda uma cópia antes de mexer no schema.
    if (applied.size) {
      const backup = `${file}.antes-da-migration.bak`;
      rmSync(backup, { force: true });
      db.prepare('VACUUM INTO ?').run(backup);
    }

    // Chaves estrangeiras desligadas durante as migrations: redefinir uma tabela (DROP + RENAME, como o Prisma faz
    // no SQLite) com elas ligadas apagaria em cascata as linhas que apontam para ela. Conferidas antes do commit.
    db.exec('PRAGMA foreign_keys = OFF');
    for (const name of pending) {
      const sql = readFileSync(join(dir, name, 'migration.sql'));
      const startedAt = Date.now();
      db.exec('BEGIN');
      try {
        db.exec(sql.toString('utf8'));
        const broken = db.prepare('PRAGMA foreign_key_check').all();
        if (broken.length) throw new Error(`a migration deixaria ${broken.length} referência(s) quebrada(s)`);
        db.prepare(
          'INSERT INTO _prisma_migrations (id, checksum, finished_at, migration_name, started_at, applied_steps_count) VALUES (?, ?, ?, ?, ?, 1)',
        ).run(randomUUID(), createHash('sha256').update(sql).digest('hex'), Date.now(), name, startedAt);
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw new Error(`Falha ao aplicar a migration ${name}: ${(err as Error).message}`);
      }
    }
    db.exec('PRAGMA foreign_keys = ON');
    return pending;
  } finally {
    db.close();
  }
}
