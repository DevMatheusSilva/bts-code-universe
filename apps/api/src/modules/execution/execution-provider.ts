import type { ExecutionOutcome } from '@bts/challenges';
import type { Language } from '@bts/shared';

/** Pedido de execução já montado pelo backend (harness + código da aprendiz). */
export interface ExecutionJob {
  language: Language;
  source: string;
  stdin: string;
  limits: ExecutionLimits;
}

export interface ExecutionLimits {
  cpuTimeSeconds: number;
  wallTimeSeconds: number;
  memoryKb: number;
}

/**
 * Contrato com o ambiente isolado de execução. O código da aprendiz NUNCA roda no processo da API.
 * Implementação real: Judge0Provider. Outros provedores podem ser plugados aqui no futuro.
 */
export interface ExecutionProvider {
  readonly name: string;
  isConfigured(): boolean;
  /** Linguagens que este provedor está configurado para executar. */
  languages(): Language[];
  execute(job: ExecutionJob): Promise<ExecutionOutcome>;
  /** Verificação real de disponibilidade (usada pelo /health). */
  health(): Promise<ProviderHealth>;
}

export interface ProviderHealth {
  status: 'up' | 'down' | 'not_configured';
  detail: string;
}

export const EXECUTION_PROVIDER = Symbol('EXECUTION_PROVIDER');

/**
 * Limites por execução (um lote com todos os testes). Precisam ficar dentro dos tetos do
 * judge0.conf (MAX_CPU_TIME_LIMIT=10, MAX_WALL_TIME_LIMIT=20, MAX_MEMORY_LIMIT=256000).
 * O limite por teste é aplicado pelo harness (timeLimitSeconds do desafio).
 */
export function limitsFor(timeLimitSeconds: number): ExecutionLimits {
  const cpuTimeSeconds = Math.min(10, Math.max(3, timeLimitSeconds * 3 + 2));
  return { cpuTimeSeconds, wallTimeSeconds: Math.min(20, cpuTimeSeconds * 2), memoryKb: 256_000 };
}
