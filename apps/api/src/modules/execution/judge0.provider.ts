import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import type { ExecutionOutcome } from '@bts/challenges';
import type { Language } from '@bts/shared';
import { AppConfigService } from '../../config/app-config.service';
import type { ExecutionJob, ExecutionProvider, ProviderHealth } from './execution-provider';
import { judge0FailureDetail, mapJudge0Submission, type Judge0Submission } from './judge0.mapper';

export interface Judge0Options {
  /** Intervalos entre consultas (o último se repete). */
  pollIntervalsMs: number[];
  /** Folga além do wall time antes de desistir de esperar o resultado. */
  extraWaitMs: number;
  /** Timeout de cada requisição HTTP ao Judge0. */
  requestTimeoutMs: number;
  /** Por quanto tempo reaproveitar o resultado da verificação de saúde. */
  healthCacheMs: number;
  /** Diagnóstico (judge0:check --record): recebe a resposta final crua de cada submissão. */
  onResult?: (raw: Judge0Submission) => void;
}

export const JUDGE0_OPTIONS = Symbol('JUDGE0_OPTIONS');

const DEFAULT_OPTIONS: Judge0Options = {
  pollIntervalsMs: [300, 400, 600, 800, 1000],
  extraWaitMs: 20_000,
  requestTimeoutMs: 10_000,
  healthCacheMs: 15_000,
};

const RESULT_FIELDS = 'status,stdout,stderr,compile_output,message,time,memory,exit_code,exit_signal';

class Judge0HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

/**
 * Adaptador do Judge0 CE (PRD §14.4): cria a submissão com wait=false e consulta o resultado
 * com backoff até um prazo. Nunca lança: falhas de infraestrutura viram `provider_error`.
 */
@Injectable()
export class Judge0Provider implements ExecutionProvider {
  readonly name = 'judge0';
  private readonly logger = new Logger(Judge0Provider.name);
  private readonly options: Judge0Options;
  private healthCache?: { at: number; value: ProviderHealth };

  constructor(
    private readonly config: AppConfigService,
    @Optional() @Inject(JUDGE0_OPTIONS) options?: Partial<Judge0Options> | null,
  ) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  isConfigured(): boolean {
    return this.config.isJudge0Configured;
  }

  languages(): Language[] {
    return this.isConfigured() ? ['python'] : [];
  }

  private languageId(language: Language): number {
    switch (language) {
      case 'python':
        return this.config.get('JUDGE0_PYTHON_LANGUAGE_ID');
    }
  }

  async execute(job: ExecutionJob): Promise<ExecutionOutcome> {
    if (!this.isConfigured()) {
      return { kind: 'provider_error', message: 'O ambiente de execução (Judge0) não está configurado neste servidor.' };
    }
    try {
      const { token } = await this.request<{ token?: string }>('POST', '/submissions?base64_encoded=true&wait=false', {
        language_id: this.languageId(job.language),
        source_code: Buffer.from(job.source, 'utf8').toString('base64'),
        stdin: Buffer.from(job.stdin, 'utf8').toString('base64'),
        cpu_time_limit: job.limits.cpuTimeSeconds,
        cpu_extra_time: 0.5,
        wall_time_limit: job.limits.wallTimeSeconds,
        memory_limit: job.limits.memoryKb,
        enable_network: false,
        redirect_stderr_to_stdout: false,
      });
      if (!token) return { kind: 'provider_error', message: 'O Judge0 não devolveu um token de submissão.' };
      return await this.poll(token, job);
    } catch (err) {
      return { kind: 'provider_error', message: this.describe(err) };
    }
  }

  /**
   * Saúde real: o Judge0 responde (/about) e a linguagem configurada existe e não está arquivada.
   * Não executa código (isso é o `pnpm judge0:check`). Resultado em cache por alguns segundos.
   */
  async health(): Promise<ProviderHealth> {
    if (!this.isConfigured()) {
      return { status: 'not_configured', detail: 'JUDGE0_BASE_URL ausente: execução de código indisponível.' };
    }
    const cached = this.healthCache;
    if (cached && Date.now() - cached.at < this.options.healthCacheMs) return cached.value;

    let value: ProviderHealth;
    try {
      const about = await this.request<{ version?: string }>('GET', '/about');
      const id = this.languageId('python');
      const lang = await this.request<{ id?: number; name?: string; is_archived?: boolean }>('GET', `/languages/${id}`);
      value =
        lang.id === id && !lang.is_archived
          ? { status: 'up', detail: `Judge0 ${about.version ?? '?'} · ${lang.name ?? `linguagem ${id}`}` }
          : { status: 'down', detail: `A linguagem ${id} não está disponível neste Judge0.` };
    } catch (err) {
      value = { status: 'down', detail: this.describe(err) };
    }
    this.healthCache = { at: Date.now(), value };
    return value;
  }

  private async poll(token: string, job: ExecutionJob): Promise<ExecutionOutcome> {
    const deadline = Date.now() + job.limits.wallTimeSeconds * 1000 + this.options.extraWaitMs;
    const intervals = this.options.pollIntervalsMs;
    for (let attempt = 0; Date.now() < deadline; attempt++) {
      await sleep(intervals[Math.min(attempt, intervals.length - 1)]!);
      const sub = await this.request<Judge0Submission>(
        'GET',
        `/submissions/${encodeURIComponent(token)}?base64_encoded=true&fields=${RESULT_FIELDS}`,
      );
      const outcome = mapJudge0Submission(sub, job.limits.memoryKb);
      if (outcome) {
        this.options.onResult?.(sub);
        if (outcome.kind === 'provider_error') this.logger.warn(`Judge0 ${token}: ${judge0FailureDetail(sub)}`);
        return outcome;
      }
    }
    this.logger.warn(`Judge0 ${token}: prazo de espera esgotado`);
    return { kind: 'provider_error', message: 'O ambiente de execução demorou demais para responder. Tente de novo em instantes.' };
  }

  private async request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    const base = this.config.get('JUDGE0_BASE_URL')!.replace(/\/$/, '');
    const token = this.config.get('JUDGE0_AUTH_TOKEN');
    const res = await fetch(`${base}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { [this.config.get('JUDGE0_AUTH_HEADER')]: token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(this.options.requestTimeoutMs),
    });
    const text = await res.text();
    if (!res.ok) throw new Judge0HttpError(res.status, text.slice(0, 300));
    return JSON.parse(text) as T;
  }

  /** Mensagem segura para a aprendiz; o detalhe técnico vai só para o log. */
  private describe(err: unknown): string {
    if (err instanceof Judge0HttpError) {
      this.logger.warn(`Judge0 HTTP ${err.status}: ${err.message}`);
      if (err.status === 401 || err.status === 403) return 'O servidor não conseguiu se autenticar no ambiente de execução.';
      if (err.status === 503) return 'O ambiente de execução está sobrecarregado agora. Tente de novo em instantes.';
      return 'O ambiente de execução recusou a solicitação.';
    }
    this.logger.warn(`Judge0 indisponível: ${(err as Error).message}`);
    return 'Não foi possível falar com o ambiente de execução (Judge0). Seu código está salvo; tente de novo em instantes.';
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
