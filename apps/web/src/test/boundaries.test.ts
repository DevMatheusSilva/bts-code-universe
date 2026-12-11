import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Fronteira de segurança (PRD §14.3): o frontend nunca pode depender do pacote
 * @bts/challenges, que contém testes ocultos e soluções de referência.
 */
const WEB_ROOT = join(__dirname, '..', '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) && !name.endsWith('boundaries.test.ts') ? [full] : [];
  });
}

describe('fronteiras do frontend', () => {
  it('não declara @bts/challenges como dependência', () => {
    const pkg = JSON.parse(readFileSync(join(WEB_ROOT, 'package.json'), 'utf8')) as Record<string, Record<string, string> | undefined>;
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(deps)).not.toContain('@bts/challenges');
  });

  it('não importa @bts/challenges nem conteúdo privado em nenhum arquivo', () => {
    const offenders = sourceFiles(join(WEB_ROOT, 'src')).filter((f) => /@bts\/challenges|packages\/challenges/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
