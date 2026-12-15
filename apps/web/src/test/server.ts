import type { HealthResponse } from '@bts/shared';
import { achievements, detail, levels, progressSummary, summaries, youtubeOff } from './fixtures';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export const API = 'http://localhost:3000/api';

export const healthOk: HealthResponse = {
  status: 'ok',
  version: 'test',
  uptimeSeconds: 1,
  checks: [
    { name: 'database', status: 'up' },
    { name: 'execution', status: 'up' },
    { name: 'youtube', status: 'not_configured' },
  ],
};

/** Servidor MSW: mocks de rede apenas nos testes automatizados. */
export const defaultHandlers = [
  http.get(`${API}/health`, () => HttpResponse.json(healthOk)),
  http.get(`${API}/progress`, () => HttpResponse.json(progressSummary)),
  http.get(`${API}/levels`, () => HttpResponse.json(levels)),
  http.get(`${API}/challenges`, () => HttpResponse.json(summaries)),
  http.get(`${API}/challenges/:slug`, ({ params }) =>
    params.slug === detail.slug
      ? HttpResponse.json(detail)
      : HttpResponse.json({ statusCode: 404, error: 'Not Found', message: 'Desafio não encontrado.', path: '', timestamp: '' }, { status: 404 }),
  ),
  http.get(`${API}/drafts/:id`, () => HttpResponse.json({ draft: null })),
  http.put(`${API}/drafts/:id`, async ({ request, params }) => {
    const body = (await request.json()) as { language: string; sourceCode: string };
    return HttpResponse.json({ challengeId: params.id, ...body, updatedAt: new Date().toISOString() });
  }),
  http.get(`${API}/challenges/:id/submissions`, () => HttpResponse.json([])),
  http.get(`${API}/achievements`, () => HttpResponse.json(achievements)),
  http.get(`${API}/settings/youtube`, () => HttpResponse.json(youtubeOff)),
  http.get(`${API}/music/favorites`, () => HttpResponse.json([])),
  http.get(`${API}/music/history`, () => HttpResponse.json([])),
  http.get(`${API}/achievements/unlocked`, () => HttpResponse.json(achievements.filter((a) => a.unlocked).reverse())),
];

export const server = setupServer(...defaultHandlers);
