/** Formatos de resposta da API REST. Tudo aqui é seguro para o navegador. */

export interface HealthCheck {
  name: string;
  status: 'up' | 'down' | 'not_configured';
  detail?: string;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  version: string;
  uptimeSeconds: number;
  checks: HealthCheck[];
}

/** Formato único de erro da API. Nunca contém stack traces ou dados internos. */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: string[];
  path: string;
  timestamp: string;
}
