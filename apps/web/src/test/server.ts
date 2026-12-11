import type { HealthResponse } from '@bts/shared';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export const API = 'http://localhost:3000/api';

export const healthOk: HealthResponse = {
  status: 'ok',
  version: 'test',
  uptimeSeconds: 1,
  checks: [
    { name: 'database', status: 'up' },
    { name: 'judge0', status: 'up' },
    { name: 'youtube', status: 'not_configured' },
  ],
};

/** Servidor MSW: mocks de rede apenas nos testes automatizados. */
export const server = setupServer(http.get(`${API}/health`, () => HttpResponse.json(healthOk)));
