import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp } from './app';

describe('GET /api/health (integração, banco real)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    delete process.env.JUDGE0_BASE_URL;
    delete process.env.YOUTUBE_API_KEY;
    app = await createTestApp();
  });
  afterAll(async () => app?.close());

  it('responde ok com o banco conectado e integrações opcionais como not_configured', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.body.status).toBe('ok');
    const byName = Object.fromEntries(res.body.checks.map((c: { name: string; status: string }) => [c.name, c.status]));
    expect(byName).toEqual({ database: 'up', judge0: 'not_configured', youtube: 'not_configured' });
  });

  it('devolve erros no formato padronizado, sem detalhes internos', async () => {
    const res = await request(app.getHttpServer()).get('/api/rota-inexistente').expect(404);
    expect(res.body).toMatchObject({ statusCode: 404, path: '/api/rota-inexistente' });
    expect(res.body).not.toHaveProperty('stack');
  });

  it('aplica cabeçalhos de segurança', async () => {
    const res = await request(app.getHttpServer()).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });
});
