import { readContentBundle } from '@bts/challenges/content';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, resetLearnerData } from './app';

const challenge = readContentBundle().challenges[0]!;
const fn = challenge.spec.signature.functionName;

describe('execução com o Python WASI (motor de produção)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;
  let challengeId: string;
  const submit = (sourceCode: string) => request(http).post('/api/submissions/submit').send({ challengeId, language: 'python', sourceCode });

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
    await resetLearnerData(app);
    challengeId = (await request(http).get(`/api/challenges/${challenge.spec.slug}`)).body.id;
  });
  afterAll(async () => app?.close());

  it('/health relata o Python em WebAssembly', async () => {
    const res = await request(http).get('/api/health').expect(200);
    expect(res.body.checks.find((c: { name: string }) => c.name === 'execution')).toMatchObject({ status: 'up', detail: expect.stringMatching(/^Python 3\.14\.\d+ \(WebAssembly\)$/) });
  });

  it('aceita a solução de referência', async () => {
    const res = await submit(challenge.reference).expect(200);
    expect(res.body).toMatchObject({ status: 'accepted', passed: challenge.spec.examples.length + challenge.hiddenTests.length });
  });

  it('prazo por teste: corta o teste lento e mantém os que já passaram', async () => {
    const slowOnSecondCall = `${challenge.reference}
_bts_calls = [0]
_bts_original = ${fn}
def ${fn}(*args):
    _bts_calls[0] += 1
    while _bts_calls[0] == 2:
        pass
    return _bts_original(*args)
`;
    const res = await submit(slowOnSecondCall).expect(200);
    expect(res.body.status).toBe('time_limit_exceeded');
    expect(res.body.passed).toBe(1);
    expect(res.body.tests.slice(0, 3).map((t: { verdict: string }) => t.verdict)).toEqual(['passed', 'time_limit_exceeded', 'not_run']);
  }, 30_000);
});

describe('Python WASI ausente', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp({ env: { PYTHON_WASI_DIR: '/caminho/que/nao/existe' } });
  });
  afterAll(async () => app?.close());

  it('/health relata not_configured e Run/Submit respondem 503', async () => {
    const http = app.getHttpServer();
    const health = await request(http).get('/api/health').expect(200);
    expect(health.body.checks.find((c: { name: string }) => c.name === 'execution').status).toBe('not_configured');
    const id = (await request(http).get(`/api/challenges/${challenge.spec.slug}`)).body.id;
    const res = await request(http).post('/api/submissions/run').send({ challengeId: id, language: 'python', sourceCode: 'x = 1' }).expect(503);
    expect(res.body.message).toMatch(/não está configurado/);
  });
});

describe('Python WASI sem conseguir preparar a cópia (app desktop)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp({ env: { PYTHON_WASI_RUNTIME_DIR: '/proc/bts-sem-permissao/python-wasi' } });
  });
  afterAll(async () => app?.close());

  it('a API sobe, o health diz o motivo e o resto funciona', async () => {
    const http = app.getHttpServer();
    const health = await request(http).get('/api/health').expect(200);
    expect(health.body.status).toBe('ok');
    expect(health.body.checks.find((c: { name: string }) => c.name === 'execution')).toMatchObject({
      status: 'down',
      detail: expect.stringMatching(/^Não foi possível preparar o Python/),
    });
    await request(http).get('/api/progress').expect(200);
  });
});
