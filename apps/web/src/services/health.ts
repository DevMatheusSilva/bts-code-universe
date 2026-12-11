import type { HealthResponse } from '@bts/shared';
import { useQuery } from '@tanstack/react-query';
import { ApiError, apiRequest } from './api-client';

/** /health responde 503 quando degradado, mas ainda com corpo útil. */
async function fetchHealth(): Promise<HealthResponse> {
  try {
    return await apiRequest<HealthResponse>('/health');
  } catch (err) {
    if (err instanceof ApiError && err.status === 503) {
      return { status: 'degraded', version: '?', uptimeSeconds: 0, checks: [{ name: 'database', status: 'down' }] };
    }
    throw err;
  }
}

export function useHealth() {
  return useQuery({ queryKey: ['health'], queryFn: fetchHealth, refetchInterval: 60_000 });
}
