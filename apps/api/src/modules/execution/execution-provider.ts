import type { ExecutionOutcome } from '@bts/challenges';
import type { Language } from '@bts/shared';

/** Pedido de execução já montado pelo backend (harness + código da aprendiz). */
export interface ExecutionJob {
  language: Language;
  source: string;
  stdin: string;
  limits: ExecutionLimits;
  /**
   * Presente quando o programa é o harness: o provedor que não tem signal.setitimer (WASI) usa as linhas de
   * andamento do runner para aplicar o prazo por teste e aproveitar os testes que já terminaram.
   */
  harness?: { marker: string; testTimeSeconds: number };
}

export interface ExecutionLimits {
  cpuTimeSeconds: number;
  wallTimeSeconds: number;
  memoryKb: number;
}

/**
 * Contrato com o ambiente isolado de execução. O código da aprendiz nunca roda solto no processo da API:
 * só dentro de um sandbox (o WebAssembly num worker thread, ou o Judge0).
 * Implementações: WasiProvider (padrão, Python em WebAssembly) e Judge0Provider (legado, sai na Fase F).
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
