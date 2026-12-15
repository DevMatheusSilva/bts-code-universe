import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp } from './app';

describe('app desktop: API só para a interface do próprio app (API_TOKEN)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<NestExpressApplication['getHttpServer']>;

  beforeAll(async () => {
    app = await createTestApp({ env: { API_TOKEN: 'token-desta-abertura', FRONTEND_URL: 'http://tauri.localhost' } });
    http = app.getHttpServer();
  });
  afterAll(async () => app?.close());

  it('aceita a requisição com o token', async () => {
    await request(http).get('/api/progress').set('X-BTS-Token', 'token-desta-abertura').expect(200);
  });

  it('recusa sem o token ou com outro token', async () => {
    const res = await request(http).get('/api/progress').expect(403);
    expect(res.body).toMatchObject({ statusCode: 403, message: 'Acesso negado.' });
    await request(http).get('/api/progress').set('X-BTS-Token', 'token-desta-aberturX').expect(403);
    await request(http).post('/api/submissions/run').send({}).expect(403);
  });

  it('recusa Host que não é local, mesmo com o token (DNS rebinding)', async () => {
    await request(http).get('/api/progress').set('Host', 'site-malicioso.example:3000').set('X-BTS-Token', 'token-desta-abertura').expect(403);
  });

  it('o preflight de CORS da interface passa sem o token', async () => {
    const res = await request(http)
      .options('/api/progress')
      .set('Origin', 'http://tauri.localhost')
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'x-bts-token')
      .expect(204);
    expect(res.headers['access-control-allow-origin']).toBe('http://tauri.localhost');
    expect(res.headers['access-control-allow-headers']).toMatch(/x-bts-token/i);
  });
});
