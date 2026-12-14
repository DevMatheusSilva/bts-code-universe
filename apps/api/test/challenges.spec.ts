import { readContentBundle } from '@bts/challenges/content';
import type { ChallengeDetail, ChallengeSummary, LevelProgress } from '@bts/shared';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seed } from '../prisma/seed';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, resetLearnerData } from './app';

const bundle = readContentBundle();
const publishedIn = (level: string) => bundle.challenges.filter((c) => c.spec.level === level).map((c) => c.spec.slug);
const first = bundle.challenges[0]!;

/** Strings que jamais podem aparecer numa resposta pública. */
function privateMarkers(): string[] {
  return bundle.challenges.flatMap((c) => [
    c.reference.trim().split('\n').slice(1, 3).join('\n'), // corpo da solução de referência
    ...c.hiddenTests.filter((t) => JSON.stringify(t.args).length > 40).slice(0, 5).map((t) => JSON.stringify(t.args)),
  ]);
}

function expectNoPrivateData(body: unknown) {
  const text = JSON.stringify(body);
  for (const key of ['referenceSolution', 'testCases', 'hiddenTests', 'contentHash', 'expectedOutput', 'isHidden']) {
    expect(text).not.toContain(`"${key}"`);
  }
  for (const marker of privateMarkers()) expect(text).not.toContain(marker);
}

describe('API de desafios (integração, banco real)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
    await resetLearnerData(app);
  });
  afterAll(async () => app?.close());

  it('o seed carrega o bundle e é idempotente', async () => {
    const report = await seed(app.get(PrismaService));
    expect(report.created).toEqual([]);
    expect(report.unchanged).toHaveLength(bundle.challenges.length);
    const count = await app.get(PrismaService).testCase.count({ where: { challenge: { slug: first.spec.slug }, isHidden: true } });
    expect(count).toBe(first.hiddenTests.length);
  });

  it('lista os desafios publicados, em ordem, sem dados privados', async () => {
    const res = await request(http).get('/api/challenges').expect(200);
    const list = res.body as ChallengeSummary[];
    expect(list.map((c) => c.number)).toEqual(bundle.challenges.map((c) => c.spec.number));
    expect(list[0]).toMatchObject({
      slug: first.spec.slug,
      level: { slug: 'debut', order: 1 },
      progress: { status: 'not_started', attempts: 0 },
      primaryTopic: { id: first.spec.primaryTopic },
    });
    expect(list[0]!.summary.length).toBeGreaterThan(10);
    expectNoPrivateData(res.body);
  });

  it('filtra por dificuldade, nível, tópico e busca sem acento', async () => {
    const easy = await request(http).get('/api/challenges?difficulty=easy').expect(200);
    expect((easy.body as ChallengeSummary[]).every((c) => c.difficulty === 'easy')).toBe(true);
    const hyyh = await request(http).get('/api/challenges?level=hyyh').expect(200);
    expect((hyyh.body as ChallengeSummary[]).map((c) => c.slug).sort()).toEqual(publishedIn('hyyh').sort());
    expect((hyyh.body as ChallengeSummary[]).every((c) => c.level.slug === 'hyyh')).toBe(true);
    const topic = await request(http).get(`/api/challenges?topic=${first.spec.primaryTopic}`).expect(200);
    expect((topic.body as ChallengeSummary[]).map((c) => c.slug)).toContain(first.spec.slug);
    const search = await request(http).get('/api/challenges?q=LEITE de banana').expect(200);
    expect((search.body as ChallengeSummary[]).map((c) => c.number)).toEqual([1]);
    await request(http).get('/api/challenges?difficulty=impossivel').expect(400);
  });

  it('detalha o desafio com exemplos e código inicial, sem solução antes do aceite', async () => {
    const res = await request(http).get(`/api/challenges/${first.spec.slug}`).expect(200);
    const detail = res.body as ChallengeDetail;
    expect(detail.examples).toHaveLength(first.spec.examples.length);
    expect(detail.starterCode.python).toContain(`def ${first.spec.signature.functionName}(`);
    expect(detail.languages).toEqual(['python']);
    expect(detail.hintCount).toBe(first.spec.hints.length);
    expect(detail.revealedHints).toEqual([]);
    expect(detail.solution).toBeNull();
    expect(detail.previous).toBeNull();
    expect(detail.next?.number).toBe(2);
    expect(res.text).not.toContain(first.spec.solutionExplanation.trim().slice(0, 60));
    expectNoPrivateData(res.body);
  });

  it('responde 404 padronizado para desafio inexistente ou slug malformado', async () => {
    const res = await request(http).get('/api/challenges/nao-existe').expect(404);
    expect(res.body.message).toBe('Desafio não encontrado.');
    await request(http).get('/api/challenges/..%2F..%2Fetc').expect(404);
  });

  it('revela dicas em ordem e registra a visualização', async () => {
    const slug = first.spec.slug;
    await request(http).post(`/api/challenges/${slug}/hints/1`).expect(400);
    const h0 = await request(http).post(`/api/challenges/${slug}/hints/0`).expect(201);
    expect(h0.body).toEqual({ index: 0, text: first.spec.hints[0] });
    await request(http).post(`/api/challenges/${slug}/hints/0`).expect(201); // rever não duplica
    await request(http).post(`/api/challenges/${slug}/hints/1`).expect(201);
    await request(http).post(`/api/challenges/${slug}/hints/99`).expect(404);
    const detail = (await request(http).get(`/api/challenges/${slug}`)).body as ChallengeDetail;
    expect(detail.revealedHints.map((h) => h.index)).toEqual([0, 1]);
    expect(detail.progress.status).toBe('in_progress');
  });

  it('lista os níveis com contagens reais e um nível com seus desafios', async () => {
    const levels = (await request(http).get('/api/levels').expect(200)).body as LevelProgress[];
    expect(levels.map((l) => l.slug)).toEqual(['debut', 'hyyh', 'love-yourself', 'map-of-the-soul', 'bts-legend']);
    expect(levels[0]).toMatchObject({ totalChallenges: 20, publishedChallenges: publishedIn('debut').length, completedChallenges: 0, status: 'in_progress' });
    for (const level of levels) expect(level.publishedChallenges).toBe(publishedIn(level.slug).length);
    expect(levels[1]).toMatchObject({ completedChallenges: 0, status: 'not_started' });

    const debut = await request(http).get('/api/levels/debut/challenges').expect(200);
    expect(debut.body.challenges).toHaveLength(publishedIn('debut').length);
    await request(http).get('/api/levels/inexistente/challenges').expect(404);
  });

  it('resume o progresso inicial', async () => {
    const res = await request(http).get('/api/progress').expect(200);
    expect(res.body).toMatchObject({
      totalChallenges: 100,
      publishedChallenges: bundle.challenges.length,
      completedChallenges: 0,
      inProgressChallenges: 1,
      completionPercentage: 0,
      currentLevel: { slug: 'debut' },
      successfulSubmissions: 0,
      streakDays: 0,
      recentCompletions: [],
    });
    expect(res.body.nextChallenge.number).toBe(1);
  });
});

describe('API de rascunhos (integração)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;
  let challengeId: string;

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
    await resetLearnerData(app);
    challengeId = (await request(http).get(`/api/challenges/${bundle.challenges[1]!.spec.slug}`)).body.id;
  });
  afterAll(async () => app?.close());

  it('começa sem rascunho, salva e restaura', async () => {
    expect((await request(http).get(`/api/drafts/${challengeId}`).expect(200)).body).toEqual({ draft: null });
    const saved = await request(http).put(`/api/drafts/${challengeId}`).send({ language: 'python', sourceCode: 'def f():\n    return 1\n' }).expect(200);
    expect(saved.body).toMatchObject({ challengeId, language: 'python' });
    const loaded = await request(http).get(`/api/drafts/${challengeId}?language=python`).expect(200);
    expect(loaded.body.draft.sourceCode).toBe('def f():\n    return 1\n');
    const progress = (await request(http).get('/api/progress/challenges')).body as ChallengeSummary[];
    expect(progress.find((c) => c.id === challengeId)?.progress.status).toBe('in_progress');
  });

  it('valida linguagem, tamanho e desafio', async () => {
    await request(http).put(`/api/drafts/${challengeId}`).send({ language: 'cobol', sourceCode: 'x' }).expect(400);
    await request(http).put(`/api/drafts/${challengeId}`).send({ language: 'python', sourceCode: 'x'.repeat(200_000) }).expect(413);
    await request(http).put(`/api/drafts/${challengeId}`).send({ language: 'python', sourceCode: 'x'.repeat(65_537) }).expect(400);
    await request(http).put('/api/drafts/00000000-0000-4000-8000-000000000999').send({ language: 'python', sourceCode: 'x' }).expect(404);
    await request(http).get('/api/drafts/nao-e-uuid').expect(400);
  });
});
