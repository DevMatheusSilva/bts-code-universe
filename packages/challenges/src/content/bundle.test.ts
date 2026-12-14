import { describe, expect, it } from 'vitest';
import { loadAllChallenges } from './index.js';
import { BUNDLE_VERSION, BundleError, contentHash, parseContentBundle } from './bundle.js';

async function realBundle() {
  const loaded = await loadAllChallenges();
  return JSON.parse(
    JSON.stringify({
      version: BUNDLE_VERSION,
      challenges: loaded.map((c) => ({
        spec: c.spec,
        reference: c.reference,
        hiddenTests: c.hiddenTests,
        contentHash: contentHash(c.spec, c.reference, c.hiddenTests),
      })),
    }),
  );
}

describe('bundle de conteúdo', () => {
  it('aceita o conteúdo real', async () => {
    const bundle = parseContentBundle(await realBundle());
    expect(bundle.challenges.length).toBeGreaterThan(0);
  });

  it('recusa conteúdo editado depois do hash', async () => {
    const raw = await realBundle();
    raw.challenges[0].hiddenTests[0].output = 'adulterado';
    expect(() => parseContentBundle(raw)).toThrow(BundleError);
  });

  it('recusa desafio inválido pelo schema', async () => {
    const raw = await realBundle();
    raw.challenges[0].spec.examples = [];
    expect(() => parseContentBundle(raw)).toThrow(/inválido/);
  });

  it('recusa números duplicados', async () => {
    const raw = await realBundle();
    raw.challenges.push(structuredClone(raw.challenges[0]));
    expect(() => parseContentBundle(raw)).toThrow(/duplicado/);
  });
});
