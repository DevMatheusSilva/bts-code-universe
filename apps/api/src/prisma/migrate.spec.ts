import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { migrate, MIGRATIONS_DIR } from './migrate';

function workspace(migrations: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'bts-migrate-'));
  const dir = join(root, 'migrations');
  for (const [name, sql] of Object.entries(migrations)) {
    mkdirSync(join(dir, name), { recursive: true });
    writeFileSync(join(dir, name, 'migration.sql'), sql);
  }
  return { dir, file: join(root, 'app.db') };
}

describe('migrate (migrations sem o CLI do Prisma)', () => {
  it('aplica as migrations reais num banco novo, no formato do Prisma, e não repete', () => {
    const { file } = workspace({});
    expect(migrate(`file:${file}`)).toEqual(['20261214200000_init']);
    expect(migrate(`file:${file}`)).toEqual([]);

    const db = new DatabaseSync(file);
    const row = db.prepare('SELECT checksum, finished_at FROM _prisma_migrations').get()!;
    const sql = readFileSync(join(MIGRATIONS_DIR, '20261214200000_init', 'migration.sql'));
    expect(row.checksum).toBe(createHash('sha256').update(sql).digest('hex'));
    expect(row.finished_at).toBeTypeOf('number');
    expect(db.prepare(`SELECT count(*) AS n FROM sqlite_master WHERE name = 'Challenge'`).get()!.n).toBe(1);
    expect(db.prepare('PRAGMA journal_mode').get()!.journal_mode).toBe('wal');
  });

  it('migration com erro é desfeita por inteiro e não fica registrada', () => {
    const { dir, file } = workspace({ '1_ok': 'CREATE TABLE a (x);', '2_quebrada': 'CREATE TABLE b (x);\nISTO NAO E SQL;' });
    expect(() => migrate(`file:${file}`, dir)).toThrow(/2_quebrada/);
    const db = new DatabaseSync(file);
    expect(db.prepare('SELECT migration_name FROM _prisma_migrations').all().map((r) => r.migration_name)).toEqual(['1_ok']);
    expect(db.prepare(`SELECT name FROM sqlite_master WHERE name = 'b'`).get()).toBeUndefined();
  });

  it('redefinir uma tabela não apaga em cascata as linhas que apontam para ela, e guarda uma cópia antes', () => {
    const { dir, file } = workspace({
      '1_init': 'CREATE TABLE parent (id TEXT PRIMARY KEY);\nCREATE TABLE child (id TEXT PRIMARY KEY, parentId TEXT REFERENCES parent(id) ON DELETE CASCADE);',
    });
    migrate(`file:${file}`, dir);
    const before = new DatabaseSync(file);
    before.exec(`PRAGMA foreign_keys = ON; INSERT INTO parent VALUES ('p'); INSERT INTO child VALUES ('c', 'p');`);
    before.close();

    // Como o Prisma redefine tabelas no SQLite: nova tabela, cópia, DROP da antiga, RENAME.
    mkdirSync(join(dir, '2_redefine'));
    writeFileSync(
      join(dir, '2_redefine', 'migration.sql'),
      'CREATE TABLE new_parent (id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT \'\');\nINSERT INTO new_parent (id) SELECT id FROM parent;\nDROP TABLE parent;\nALTER TABLE new_parent RENAME TO parent;',
    );
    expect(migrate(`file:${file}`, dir)).toEqual(['2_redefine']);
    const after = new DatabaseSync(file);
    expect(after.prepare('SELECT id, parentId FROM child').all()).toEqual([{ id: 'c', parentId: 'p' }]);
    expect(existsSync(`${file}.antes-da-migration.bak`)).toBe(true);
  });
});
