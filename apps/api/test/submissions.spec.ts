import { readContentBundle } from '@bts/challenges/content';
import type { ChallengeDetail, ExecutionResultView, ProgressSummary, SubmitResultView } from '@bts/shared';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, resetLearnerData } from './app';
import { startFakeJudge0, type FakeJudge0 } from './support/fake-judge0';

const bundle = readContentBundle();
const target = bundle.challenges[0]!; // remaining_stock
const fn = target.spec.signature.functionName;

describe('Run/Submit ponta a ponta (API real + duplo de teste do Judge0 com Python 3.8)', () => {
  let judge0: FakeJudge0;
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;
  let prisma: PrismaService;
  let challenge: ChallengeDetail;

  const run = (sourceCode: string) => request(http).post('/api/submissions/run').send({ challengeId: challenge.id, language: 'python', sourceCode });
  const submit = (sourceCode: string) => request(http).post('/api/submissions/submit').send({ challengeId: challenge.id, language: 'python', sourceCode });

  beforeAll(async () => {
    judge0 = await startFakeJudge0();
    app = await createTestApp({ env: { JUDGE0_BASE_URL: judge0.url } });
    http = app.getHttpServer();
    prisma = app.get(PrismaService);
    await resetLearnerData(app);
    challenge = (await request(http).get(`/api/challenges/${target.spec.slug}`)).body;
  });
  afterAll(async () => {
    await app?.close();
    await judge0?.close();
  });
  beforeEach(() => {
    judge0.mode = 'normal';
  });

  it('Run executa só os exemplos, mostra detalhes e não registra tentativa', async () => {
    const res = await run(target.reference).expect(200);
    const body = res.body as ExecutionResultView;
    expect(body).toMatchObject({ mode: 'run', status: 'accepted', passed: target.spec.examples.length, total: target.spec.examples.length });
    expect(body.tests[0]).toMatchObject({ hidden: false, verdict: 'passed', args: target.spec.examples[0]!.args });
    expect(body.feedback).toContain('exemplos');
    expect(await prisma.submission.count()).toBe(0);

    // O Judge0 recebeu só os argumentos: nenhuma saída esperada sai do backend.
    const sent = judge0.received.at(-1)!;
    expect(Object.keys(JSON.parse(sent.stdin))).toEqual(['tests']);
    expect(sent.body).toMatchObject({ language_id: 71, enable_network: false });
    expect(sent.source).toContain('solution.py');
  });

  it('Run com o código inicial falha sem quebrar', async () => {
    const res = await run(challenge.starterCode.python!).expect(200);
    expect(res.body.status).toBe('wrong_answer');
    expect(res.body.tests[0]).toMatchObject({ verdict: 'wrong_answer', actual: null });
  });

  it('Submit incorreto: registra tentativa, esconde detalhes dos testes ocultos', async () => {
    // Imprime os argumentos e erra de propósito: os prints de testes ocultos não podem voltar.
    const leaky = `def ${fn}(delivered, drunk):\n    print("VAZOU", delivered, drunk)\n    return {"x": len(delivered)}\n`;
    const res = await submit(leaky).expect(200);
    const body = res.body as SubmitResultView;
    expect(body.status).toBe('wrong_answer');
    expect(body.total).toBe(target.spec.examples.length + target.hiddenTests.length);
    const hidden = body.tests.filter((t) => t.hidden);
    expect(hidden.length).toBe(target.hiddenTests.length);
    for (const t of hidden) expect(Object.keys(t).sort()).toEqual(['hidden', 'index', 'verdict']);
    const visible = body.tests.filter((t) => !t.hidden);
    expect(visible[0]!.stdout).toContain('VAZOU');
    expect(JSON.stringify(hidden)).not.toContain('VAZOU');
    expect(body.submission).toMatchObject({ firstCompletion: false, solution: null, progress: { status: 'in_progress', attempts: 1 } });
    expect(await prisma.submission.count()).toBe(1);
  });

  it('Submit que tenta vazar entradas ocultas por erro no carregamento recebe mensagem saneada', async () => {
    const sneaky = [
      'import sys',
      'frame = sys._getframe(1)',
      'raise ValueError(repr(frame.f_locals.get("tests"))[:2000])',
      `def ${fn}(delivered, drunk):`,
      '    return {}',
    ].join('\n');
    const res = await submit(sneaky).expect(200);
    expect(res.body.status).toBe('runtime_error');
    expect(res.body.setupError.message).toContain('ValueError');
    expect(res.body.setupError.message).not.toMatch(/banana|\[\[/);
  });

  it('erros de sintaxe viram compilation_error com a linha', async () => {
    const res = await run(`def ${fn}(delivered, drunk)\n    return {}\n`).expect(200);
    expect(res.body.status).toBe('compilation_error');
    expect(res.body.setupError).toMatchObject({ line: 1 });
  });

  it('laço infinito vira time_limit_exceeded', async () => {
    const res = await run(`def ${fn}(delivered, drunk):\n    while True:\n        pass\n`).expect(200);
    expect(res.body.status).toBe('time_limit_exceeded');
  }, 30_000);

  it('Submit correto conclui o desafio, libera a solução e recomenda o próximo', async () => {
    const res = await submit(target.reference).expect(200);
    const body = res.body as SubmitResultView;
    expect(body.status).toBe('accepted');
    expect(body.passed).toBe(body.total);
    expect(body.submission.firstCompletion).toBe(true);
    expect(body.submission.progress).toMatchObject({ status: 'completed', attempts: 3 });
    expect(body.submission.solution?.timeComplexity).toBe(target.spec.timeComplexity);
    expect(body.submission.nextChallenge?.number).toBe(2);

    // Comemoração da primeira conclusão: marco, próximo marco e conquistas novas.
    const celebration = body.submission.celebration!;
    expect(celebration).toMatchObject({ challengeTitle: target.spec.title, completedCount: 1, totalChallenges: 100, nextMilestone: { target: 5, current: 1 } });
    expect(celebration.milestones).toEqual([{ kind: 'first_challenge' }]);
    // Houve reprovação antes: Debugging Queen junto com a Primeira Nota Roxa.
    expect(celebration.newAchievements.map((a) => a.slug).sort()).toEqual(['debugging-queen', 'first-purple-note']);

    const progress = await prisma.userChallengeProgress.findFirstOrThrow({ where: { challengeId: challenge.id } });
    expect(progress.failedBeforeAccepted).toBe(true);
    expect(progress.firstAcceptedSubmissionId).toBe(body.submission.submissionId);

    const detail = (await request(http).get(`/api/challenges/${target.spec.slug}`)).body as ChallengeDetail;
    expect(detail.solution?.explanation).toContain('dicionário');

    const summary = (await request(http).get('/api/progress')).body as ProgressSummary;
    expect(summary).toMatchObject({ completedChallenges: 1, successfulSubmissions: 1, totalSubmissions: 3, streakDays: 1, completionPercentage: 1 });
    expect(summary.recentCompletions[0]!.challenge.slug).toBe(target.spec.slug);
    expect(summary.nextChallenge?.number).toBe(2);
  });

  it('resolver de novo não perde a conclusão; errar depois também não', async () => {
    const again = await submit(target.reference).expect(200);
    expect(again.body.submission.firstCompletion).toBe(false);
    expect(again.body.submission.celebration).toBeNull();
    const wrong = await submit(`def ${fn}(delivered, drunk):\n    return {}\n`).expect(200);
    expect(wrong.body.submission.progress.status).toBe('completed');
  });

  it('conquistas: lista com progresso e desbloqueadas em ordem', async () => {
    const all = await request(http).get('/api/achievements').expect(200);
    expect(all.body).toHaveLength(13);
    const bySlug = Object.fromEntries(all.body.map((a: { slug: string }) => [a.slug, a]));
    expect(bySlug['first-purple-note']).toMatchObject({ unlocked: true, progress: { current: 1, target: 1 } });
    expect(bySlug['army-beginner']).toMatchObject({ unlocked: false, unlockedAt: null, progress: { current: 1, target: 5 } });
    expect(bySlug['map-of-the-soul'].progress).toEqual({ current: 0, target: 20 });
    const treeTopics = ['tree-basics', 'binary-trees', 'bst', 'tree-traversal'];
    const treeChallenges = bundle.challenges.filter((c) => [c.spec.primaryTopic, ...c.spec.secondaryTopics].some((t) => treeTopics.includes(t))).length;
    expect(bySlug['tree-whisperer'].progress.target).toBe(Math.max(8, treeChallenges));

    const unlocked = await request(http).get('/api/achievements/unlocked').expect(200);
    expect(unlocked.body.map((a: { slug: string }) => a.slug).sort()).toEqual(['debugging-queen', 'first-purple-note']);
    // Idempotente: consultar de novo não duplica.
    expect(await prisma.userAchievement.count()).toBe(2);
  });

  it('histórico e detalhe das submissões', async () => {
    const history = await request(http).get(`/api/challenges/${challenge.id}/submissions`).expect(200);
    expect(history.body).toHaveLength(5);
    expect(history.body[0].status).toBe('wrong_answer');
    expect(history.body[0]).not.toHaveProperty('sourceCode');
    const detail = await request(http).get(`/api/submissions/${history.body[1].id}`).expect(200);
    expect(detail.body.sourceCode).toBe(target.reference);
    await request(http).get('/api/submissions/00000000-0000-4000-8000-000000000999').expect(404);
  });

  it('falha do provedor (Internal Error do Judge0) → 503 e nada registrado', async () => {
    judge0.mode = 'internal_error';
    const before = await prisma.submission.count();
    const res = await submit(target.reference).expect(503);
    expect(res.body.message).toContain('Judge0');
    expect(res.body.message).not.toContain('control group');
    expect(await prisma.submission.count()).toBe(before);
  });

  it('Judge0 sobrecarregado (HTTP 503) → mensagem clara', async () => {
    judge0.mode = 'http_503';
    const res = await run(target.reference).expect(503);
    expect(res.body.message).toMatch(/sobrecarregado/);
  });

  it('Judge0 que não termina → 503 após o prazo', async () => {
    judge0.mode = 'stuck_in_queue';
    const res = await run(target.reference).expect(503);
    expect(res.body.message).toMatch(/demorou demais/);
  }, 40_000);

  it('valida o corpo da requisição', async () => {
    await request(http).post('/api/submissions/run').send({ challengeId: challenge.id, language: 'python', sourceCode: '' }).expect(400);
    await request(http).post('/api/submissions/run').send({ challengeId: challenge.id, language: 'ruby', sourceCode: 'x' }).expect(400);
    await request(http).post('/api/submissions/run').send({ challengeId: 'x', language: 'python', sourceCode: 'x' }).expect(400);
    await request(http).post('/api/submissions/run').send({ challengeId: challenge.id, language: 'python', sourceCode: 'x', extra: 1 }).expect(400);
  });
});

describe('Run/Submit sem Judge0 configurado', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => app?.close());

  it('responde 503 com mensagem clara', async () => {
    const http = app.getHttpServer();
    const ch = (await request(http).get(`/api/challenges/${target.spec.slug}`)).body;
    const res = await request(http).post('/api/submissions/submit').send({ challengeId: ch.id, language: 'python', sourceCode: 'x = 1' }).expect(503);
    expect(res.body.message).toMatch(/não está configurado/);
  });
});
