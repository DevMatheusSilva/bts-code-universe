/**
 * Carregador de conteúdo (somente Node, ferramentas de build/seed).
 * Estrutura: content/<NN-nivel>/<NNN-slug>/{challenge.ts, reference.py, brute.py?, generator.py?, tests.json}
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { z } from 'zod';
import { challengeSchema, hiddenTestSchema, type ChallengeSpec, type HiddenTest } from '../schema.js';

export const CONTENT_ROOT = fileURLToPath(new URL('../../content', import.meta.url));

export interface LoadedChallenge {
  spec: ChallengeSpec;
  dir: string;
  /** Solução de referência (otimizada). */
  reference: string;
  /** Solução força-bruta independente, para validação cruzada (opcional). */
  brute?: string;
  /** Gerador determinístico de entradas (opcional). */
  generator?: string;
  hiddenTests: HiddenTest[];
}

export class ContentError extends Error {
  constructor(readonly dir: string, message: string) {
    super(`${dir}: ${message}`);
  }
}

export function listChallengeDirs(root = CONTENT_ROOT): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((level) =>
      readdirSync(join(root, level.name), { withFileTypes: true })
        .filter((d) => d.isDirectory() && /^\d{3}-/.test(d.name))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((d) => join(root, level.name, d.name)),
    );
}

const testsFileSchema = z.array(hiddenTestSchema);

export async function loadChallenge(dir: string): Promise<LoadedChallenge> {
  const file = join(dir, 'challenge.ts');
  if (!existsSync(file)) throw new ContentError(dir, 'challenge.ts ausente');
  const mod = (await import(pathToFileURL(file).href)) as { default?: unknown };
  const parsed = challengeSchema.safeParse(mod.default);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new ContentError(dir, `schema inválido — ${issues}`);
  }

  const read = (name: string) => (existsSync(join(dir, name)) ? readFileSync(join(dir, name), 'utf8') : undefined);
  const reference = read('reference.py');
  if (!reference) throw new ContentError(dir, 'reference.py ausente');

  const testsRaw = read('tests.json');
  if (!testsRaw) throw new ContentError(dir, 'tests.json ausente (rode `pnpm build-tests`)');
  const tests = testsFileSchema.safeParse(JSON.parse(testsRaw));
  if (!tests.success) throw new ContentError(dir, `tests.json inválido — ${tests.error.message}`);

  return { spec: parsed.data, dir, reference, brute: read('brute.py'), generator: read('generator.py'), hiddenTests: tests.data };
}

export async function loadAllChallenges(root = CONTENT_ROOT): Promise<LoadedChallenge[]> {
  const out: LoadedChallenge[] = [];
  for (const dir of listChallengeDirs(root)) out.push(await loadChallenge(dir));
  return out;
}

export * from './bundle.js';
