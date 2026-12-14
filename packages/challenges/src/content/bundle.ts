/**
 * Pacote de conteúdo compilado (dist/content.bundle.json).
 *
 * O `challenge.ts` de cada desafio é TypeScript e só é importável com tsx. Para o seed da API
 * (inclusive em produção/Docker) não depender disso, `pnpm build` gera um JSON com todos os
 * desafios já validados pelo schema. O seed lê este arquivo e valida de novo.
 *
 * PRIVADO: contém testes ocultos e soluções de referência. Só o backend lê este arquivo.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { challengeSchema, hiddenTestSchema, type ChallengeSpec, type HiddenTest } from '../schema.js';

/** Funciona tanto de src/content (tsx) quanto de dist/content (compilado). */
export const BUNDLE_PATH = fileURLToPath(new URL('../../dist/content.bundle.json', import.meta.url));
export const BUNDLE_VERSION = 1;

export interface BundledChallenge {
  spec: ChallengeSpec;
  reference: string;
  hiddenTests: HiddenTest[];
  /** sha256 do conteúdo; o seed só reescreve o desafio quando muda. */
  contentHash: string;
}

export interface ContentBundle {
  version: typeof BUNDLE_VERSION;
  challenges: BundledChallenge[];
}

const bundleSchema = z.object({
  version: z.literal(BUNDLE_VERSION),
  challenges: z.array(
    z.object({
      spec: challengeSchema,
      reference: z.string().min(1),
      hiddenTests: z.array(hiddenTestSchema),
      contentHash: z.string().regex(/^[a-f0-9]{64}$/),
    }),
  ),
});

export function contentHash(spec: ChallengeSpec, reference: string, hiddenTests: HiddenTest[]): string {
  return createHash('sha256').update(JSON.stringify({ spec, reference, hiddenTests })).digest('hex');
}

export class BundleError extends Error {}

/** Lê e valida o bundle. Recusa o arquivo inteiro se qualquer desafio for inválido. */
export function readContentBundle(path = BUNDLE_PATH): ContentBundle {
  if (!existsSync(path)) {
    throw new BundleError(`Bundle de conteúdo não encontrado em ${path}. Rode \`pnpm build:packages\`.`);
  }
  return parseContentBundle(JSON.parse(readFileSync(path, 'utf8')));
}

export function parseContentBundle(raw: unknown): ContentBundle {
  const parsed = bundleSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.slice(0, 10).map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new BundleError(`Bundle de conteúdo inválido:\n${issues}`);
  }
  const bundle = parsed.data as ContentBundle;

  const seen = { number: new Set<number>(), slug: new Set<string>() };
  for (const ch of bundle.challenges) {
    if (seen.number.has(ch.spec.number)) throw new BundleError(`Número de desafio duplicado: ${ch.spec.number}`);
    if (seen.slug.has(ch.spec.slug)) throw new BundleError(`Slug duplicado: ${ch.spec.slug}`);
    seen.number.add(ch.spec.number);
    seen.slug.add(ch.spec.slug);
    if (contentHash(ch.spec, ch.reference, ch.hiddenTests) !== ch.contentHash) {
      throw new BundleError(`Hash de conteúdo não confere em ${ch.spec.slug}: bundle corrompido ou editado à mão.`);
    }
  }
  return bundle;
}
