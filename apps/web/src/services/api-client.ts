import type { ApiErrorBody } from '@bts/shared';

// No app desktop, o shell Tauri injeta a URL da API (porta escolhida a cada abertura) antes da página carregar.
const desktop = globalThis as { __BTS_API_URL__?: string; __BTS_API_TOKEN__?: string };
const BASE_URL = (desktop.__BTS_API_URL__ ?? (import.meta.env.VITE_API_URL as string | undefined))?.replace(/\/$/, '') ?? '/api';
const TOKEN_HEADER: Record<string, string> = desktop.__BTS_API_TOKEN__ ? { 'X-BTS-Token': desktop.__BTS_API_TOKEN__ } : {};

/** Erro de API normalizado. `isNetworkError` distingue "servidor fora do ar" de erro de negócio. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details: string[] = [],
    readonly isNetworkError = false,
    /** Código estável enviado pela API (ex.: 'youtube_daily_limit'). */
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...TOKEN_HEADER, ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
    });
  } catch {
    throw new ApiError('Não foi possível falar com o servidor. Verifique se a API está rodando.', 0, [], true);
  }

  const text = await res.text();
  const body: unknown = text ? safeJson(text) : undefined;

  if (!res.ok) {
    const err = body as Partial<ApiErrorBody> | undefined;
    throw new ApiError(err?.message ?? `Erro ${res.status}`, res.status, err?.details ?? [], false, err?.code);
  }
  return body as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path),
  post: <T>(path: string, data?: unknown) => apiRequest<T>(path, { method: 'POST', body: data === undefined ? undefined : JSON.stringify(data) }),
  put: <T>(path: string, data?: unknown) => apiRequest<T>(path, { method: 'PUT', body: data === undefined ? undefined : JSON.stringify(data) }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
};
