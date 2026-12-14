import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { MusicSearchResult, YoutubeSettingsView } from '@bts/shared';
import { PrismaService } from '../src/prisma/prisma.service';
import { quotaDay } from '../src/modules/music/search-usage.service';
import { createTestApp, resetLearnerData, resetThrottler } from './app';
import { FAKE_VALID_KEY, startFakeYoutube, type FakeYoutube } from './support/fake-youtube';

let app: NestExpressApplication;
let http: ReturnType<NestExpressApplication['getHttpServer']>;
let prisma: PrismaService;
let yt: FakeYoutube;
const LIMIT = 3;

const search = (q: string) => request(http).get('/api/music/search').query({ q });
const setKey = (apiKey: string) => request(http).put('/api/settings/youtube').send({ apiKey });

beforeAll(async () => {
  yt = await startFakeYoutube();
  app = await createTestApp({
    env: { YOUTUBE_DAILY_SEARCH_LIMIT: LIMIT },
    youtube: { apiBaseUrl: yt.apiBaseUrl, oembedUrl: yt.oembedUrl },
  });
  http = app.getHttpServer();
  prisma = app.get(PrismaService);
});

afterAll(async () => {
  await resetLearnerData(app);
  await app.close();
  await yt.close();
});

beforeEach(async () => {
  await resetLearnerData(app);
  // O limitador por minuto tem teste próprio; aqui ele atrapalharia (o arquivo faz muitas buscas seguidas).
  resetThrottler(app);
  yt.mode = 'normal';
  yt.searches.length = 0;
});

describe('configuração da chave pela interface', () => {
  it('sem chave: não configurado e busca recusada com código', async () => {
    const res = await request(http).get('/api/settings/youtube').expect(200);
    expect(res.body).toMatchObject({ configured: false, source: null, keyHint: null, usage: { used: 0, limit: LIMIT, remaining: LIMIT } });
    const s = await search('dynamite').expect(503);
    expect(s.body.code).toBe('youtube_not_configured');
    expect(yt.searches).toHaveLength(0);
  });

  it('recusa formato inválido sem chamar o Google, e chave recusada pelo Google', async () => {
    await setKey('abc').expect(400);
    const bad = await setKey('AIzaSyTESTE_invalid_key_000000000000000').expect(503);
    expect(bad.body.code).toBe('youtube_invalid_key');
    expect(await prisma.appSetting.count()).toBe(0);
  });

  it('salva a chave válida, nunca a devolve e permite remover', async () => {
    const res = await setKey(`  ${FAKE_VALID_KEY}  `).expect(200);
    const view = res.body as YoutubeSettingsView;
    expect(view).toMatchObject({ configured: true, source: 'app', keyHint: `••••${FAKE_VALID_KEY.slice(-4)}` });
    expect(JSON.stringify(res.body)).not.toContain(FAKE_VALID_KEY);
    const got = await request(http).get('/api/settings/youtube').expect(200);
    expect(JSON.stringify(got.body)).not.toContain(FAKE_VALID_KEY);
    const health = await request(http).get('/api/health').expect(200);
    expect(health.body.checks.find((c: { name: string }) => c.name === 'youtube')).toMatchObject({ status: 'up' });

    const cleared = await request(http).delete('/api/settings/youtube').expect(200);
    expect(cleared.body).toMatchObject({ configured: false, source: null });
  });

  it('API desativada no projeto vira mensagem clara', async () => {
    yt.mode = 'api_disabled';
    const res = await setKey(FAKE_VALID_KEY).expect(503);
    expect(res.body.code).toBe('youtube_api_disabled');
  });
});

describe('busca', () => {
  beforeEach(async () => {
    await setKey(FAKE_VALID_KEY).expect(200);
  });

  it('devolve só vídeos reais da resposta, decodifica títulos e filtra miniaturas', async () => {
    const res = await search('spring day').expect(200);
    const body = res.body as MusicSearchResult;
    expect(yt.searches).toEqual(['BTS spring day']);
    expect(body).toMatchObject({ query: 'spring day', effectiveQuery: 'BTS spring day', cached: false, usage: { used: 1, remaining: LIMIT - 1 } });
    expect(body.results).toHaveLength(3); // o item de canal é descartado
    expect(body.results[0]!.title).toBe("BTS spring day 'Teste' #1 & mais");
    expect(body.results[2]!.thumbnailUrl).toBe(`https://i.ytimg.com/vi/${body.results[2]!.videoId}/mqdefault.jpg`);
  });

  it('cache: repetir a busca não gasta pesquisa', async () => {
    await search('Butter').expect(200);
    const again = await search('  butter ').expect(200);
    expect(again.body).toMatchObject({ cached: true, usage: { used: 1 } });
    expect(yt.searches).toHaveLength(1);
  });

  it(`limite diário: bloqueia a partir da ${LIMIT + 1}ª pesquisa sem chamar o YouTube`, async () => {
    for (const q of ['a1', 'a2', 'a3']) await search(q).expect(200);
    const blocked = await search('a4').expect(429);
    expect(blocked.body.code).toBe('youtube_daily_limit');
    expect(blocked.body.message).toMatch(/Limite de 3 pesquisas por dia/);
    expect(yt.searches).toHaveLength(LIMIT);
    // Cache continua valendo com o limite atingido.
    await search('a1').expect(200);
    const row = await prisma.youtubeSearchUsage.findUnique({ where: { day: quotaDay(new Date()) } });
    expect(row?.count).toBe(LIMIT);
  });

  it('limite diário vale também para pesquisas simultâneas', async () => {
    const results = await Promise.all(['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].map((q) => search(q)));
    expect(results.filter((r) => r.status === 200)).toHaveLength(LIMIT);
    expect(results.filter((r) => r.status === 429)).toHaveLength(6 - LIMIT);
    expect(yt.searches).toHaveLength(LIMIT);
  });

  it('o contador é por dia da cota: ontem não conta hoje', async () => {
    await prisma.youtubeSearchUsage.create({ data: { day: '2000-01-01', count: 999 } });
    await search('novo dia').expect(200);
  });

  it('cota do Google esgotada e YouTube fora do ar viram erros amigáveis', async () => {
    yt.mode = 'quota_exceeded';
    expect((await search('q1').expect(503)).body.code).toBe('youtube_quota_exceeded');
    yt.mode = 'down';
    expect((await search('q2').expect(502)).body.code).toBe('youtube_unavailable');
  });

  it('limitador por minuto protege contra rajadas (antes de gastar cota)', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 17; i++) statuses.push((await search('rajada')).status);
    expect(statuses.filter((s) => s === 429).length).toBeGreaterThan(0);
    expect(yt.searches).toHaveLength(1); // o resto veio do cache ou foi barrado
  });

  it('valida a consulta', async () => {
    await search('a').expect(400);
    await search('x'.repeat(101)).expect(400);
    expect(yt.searches).toHaveLength(0);
  });
});

describe('links, favoritos e histórico', () => {
  const v = { videoId: 'abcDEF12_-3', title: 'Spring Day', channelTitle: 'HYBE LABELS', thumbnailUrl: 'https://i.ytimg.com/vi/abcDEF12_-3/mqdefault.jpg' };

  it('resolve link colado via oEmbed (sem chave e sem cota)', async () => {
    const res = await request(http).post('/api/music/resolve').send({ url: 'https://youtu.be/abcDEF12_-3?si=1' }).expect(200);
    expect(res.body).toEqual({ videoId: 'abcDEF12_-3', title: 'Vídeo de teste abcDEF12_-3', channelTitle: 'Canal de Teste', thumbnailUrl: 'https://i.ytimg.com/vi/abcDEF12_-3/hqdefault.jpg' });
    expect((await request(http).post('/api/music/resolve').send({ url: 'https://youtu.be/PRIVATE0000' }).expect(422)).body.code).toBe('youtube_video_unavailable');
    expect((await request(http).post('/api/music/resolve').send({ url: 'https://youtu.be/NOEMBED0000' }).expect(422)).body.code).toBe('youtube_video_unavailable');
    await request(http).post('/api/music/resolve').send({ url: 'https://vimeo.com/123456789012' }).expect(422);
    expect(yt.searches).toHaveLength(0);
  });

  it('favoritos: adiciona (idempotente), lista, remove', async () => {
    await request(http).post('/api/music/favorites').send(v).expect(201);
    await request(http).post('/api/music/favorites').send(v).expect(201);
    const list = await request(http).get('/api/music/favorites').expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0]).toMatchObject(v);
    await request(http).delete(`/api/music/favorites/${v.videoId}`).expect(204);
    expect((await request(http).get('/api/music/favorites').expect(200)).body).toEqual([]);
  });

  it('recusa ID inválido e troca miniatura de host estranho pela padrão', async () => {
    await request(http).post('/api/music/favorites').send({ ...v, videoId: 'curto' }).expect(400);
    const res = await request(http).post('/api/music/favorites').send({ ...v, thumbnailUrl: 'https://evil.example/a.jpg' }).expect(201);
    expect(res.body.thumbnailUrl).toBe('https://i.ytimg.com/vi/abcDEF12_-3/mqdefault.jpg');
  });

  it('histórico: mais recentes primeiro, sem repetir o mesmo vídeo', async () => {
    const other = { ...v, videoId: 'zzzZZZ99_-1', title: 'Butter' };
    await request(http).post('/api/music/history').send(v).expect(204);
    await request(http).post('/api/music/history').send(other).expect(204);
    await request(http).post('/api/music/history').send(v).expect(204);
    const res = await request(http).get('/api/music/history').expect(200);
    expect(res.body.map((h: { title: string }) => h.title)).toEqual(['Spring Day', 'Butter']);
  });
});
