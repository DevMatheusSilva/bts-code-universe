/**
 * pnpm bundle — gera dist/content.bundle.json a partir de content/ (roda no `pnpm build`).
 * Validação estática (schema) acontece aqui; a validação dinâmica (Python) é `pnpm validate`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { BUNDLE_PATH, BUNDLE_VERSION, contentHash, parseContentBundle, type ContentBundle } from '../src/content/bundle.js';
import { loadAllChallenges } from '../src/content/index.js';

const loaded = await loadAllChallenges();
const bundle: ContentBundle = {
  version: BUNDLE_VERSION,
  challenges: loaded
    .sort((a, b) => a.spec.number - b.spec.number)
    .map((c) => ({
      spec: c.spec,
      reference: c.reference,
      hiddenTests: c.hiddenTests,
      contentHash: contentHash(c.spec, c.reference, c.hiddenTests),
    })),
};
parseContentBundle(JSON.parse(JSON.stringify(bundle))); // mesma checagem que o seed fará

mkdirSync(dirname(BUNDLE_PATH), { recursive: true });
writeFileSync(BUNDLE_PATH, JSON.stringify(bundle));
console.log(`Bundle de conteúdo: ${bundle.challenges.length} desafio(s) → ${BUNDLE_PATH}`);
