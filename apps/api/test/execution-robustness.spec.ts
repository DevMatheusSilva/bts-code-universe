import { pythonStarterCode } from '@bts/challenges';
import { readContentBundle } from '@bts/challenges/content';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, resetLearnerData, resetThrottler } from './app';

const bundle = readContentBundle();

describe('execução no Python WASI: concorrência e todo o banco de desafios', () => {
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;
  const ids = new Map<string, string>();

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
    await resetLearnerData(app);
    for (const c of await app.get(PrismaService).challenge.findMany({ select: { id: true, slug: true } })) ids.set(c.slug, c.id);
  });
  afterAll(async () => app?.close());
  beforeEach(() => {
    // São 200 envios (referência + código inicial dos 100 desafios): o limite por minuto é testado à parte.
    resetThrottler(app);
  });

  it('uma execução por aprendiz de cada vez: o clique repetido recebe 429', async () => {
    const first = bundle.challenges[0]!;
    // Laço infinito: a primeira execução só termina no prazo do teste.
    const body = { challengeId: ids.get(first.spec.slug), language: 'python', sourceCode: 'while True:\n    pass\n' };
    const [a, b] = await Promise.all([
      request(http).post('/api/submissions/run').send(body),
      new Promise((r) => setTimeout(r, 150)).then(() => request(http).post('/api/submissions/run').send(body)),
    ]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(429);
    expect(b.body.message).toMatch(/execução sua em andamento/);
  });

  for (const ch of bundle.challenges) {
    it(`#${ch.spec.number} ${ch.spec.slug}: a referência é aceita e o código inicial é reprovado`, async () => {
      const challengeId = ids.get(ch.spec.slug);
      const ok = await request(http).post('/api/submissions/submit').send({ challengeId, language: 'python', sourceCode: ch.reference }).expect(200);
      expect(ok.body.status).toBe('accepted');
      expect(ok.body.passed).toBe(ch.spec.examples.length + ch.hiddenTests.length);

      const starter = pythonStarterCode(ch.spec.signature);
      const bad = await request(http).post('/api/submissions/submit').send({ challengeId, language: 'python', sourceCode: starter }).expect(200);
      expect(bad.body.status).not.toBe('accepted');
      expect(bad.body.submission.progress.status).toBe('completed');
    }, 60_000);
  }
});
