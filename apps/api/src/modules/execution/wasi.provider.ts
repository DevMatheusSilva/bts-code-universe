import { Injectable, Logger, type OnApplicationBootstrap, type OnModuleDestroy } from '@nestjs/common';
import { installWasiRuntime, protectStdlib, runWasiPython, WASI_PYTHON_DIR, wasiPythonVersion, type ExecutionOutcome } from '@bts/challenges';
import type { Language } from '@bts/shared';
import { AppConfigService } from '../../config/app-config.service';
import { limitsFor, type ExecutionJob, type ExecutionProvider, type ProviderHealth } from './execution-provider';

// Como root a stdlib só-leitura (permissão de arquivo) não protege nada. No Windows getuid não existe.
const RUNNING_AS_ROOT = process.getuid?.() === 0;
const ROOT_REFUSAL = 'A execução de código está desligada porque a API está rodando como root: rode com um usuário comum.';

/**
 * Python 3.14 compilado para WebAssembly, rodando num worker thread da própria API.
 * Isolamento e limites: packages/challenges/src/wasi.ts.
 */
@Injectable()
export class WasiProvider implements ExecutionProvider, OnApplicationBootstrap, OnModuleDestroy {
  readonly name = 'wasi';
  private readonly logger = new Logger(WasiProvider.name);
  private dir: string;
  /** Primeira execução do processo: compila o módulo (~1,5 s). Resolve com a falha, ou null se deu certo. */
  private warmUp?: Promise<string | null>;

  constructor(private readonly config: AppConfigService) {
    this.dir = config.get('PYTHON_WASI_DIR') ?? WASI_PYTHON_DIR;
  }

  isConfigured(): boolean {
    return wasiPythonVersion(this.dir) !== null;
  }

  languages(): Language[] {
    return this.isConfigured() ? ['python'] : [];
  }

  onApplicationBootstrap(): void {
    if (!this.isConfigured() || RUNNING_AS_ROOT) return;
    try {
      const runtimeDir = this.config.get('PYTHON_WASI_RUNTIME_DIR');
      if (runtimeDir) this.dir = installWasiRuntime(this.dir, runtimeDir);
      else protectStdlib(this.dir);
    } catch (err) {
      // Sem derrubar a API: o health mostra o motivo e Run/Submit ficam indisponíveis.
      this.warmUp = Promise.resolve(`Não foi possível preparar o Python (WebAssembly): ${(err as Error).message}`);
      void this.warmUp.then((failure) => this.logger.error(failure));
      return;
    }
    const limits = limitsFor(1);
    this.warmUp = runWasiPython({ source: 'pass\n', stdin: '', marker: '' }, { testTimeMs: 30_000, wallTimeMs: 30_000, memoryMb: limits.memoryKb / 1024 }, this.dir)
      .then((o) => {
        if (o.kind === 'finished') return null;
        // O fim do stderr traz o motivo real (ex.: "Fatal Python error: ..."); sem ele o log só diria "crashed".
        if (o.kind === 'provider_error') return `O Python (WebAssembly) não iniciou: ${o.message}`;
        const reason = [o.kind === 'crashed' ? o.message : o.kind, o.stderr.trim().split('\n').slice(-5).join('\n')].filter(Boolean).join('\n');
        return `O Python (WebAssembly) não iniciou: ${reason}`;
      })
      .catch((err: Error) => `O Python (WebAssembly) não iniciou: ${err.message}`);
    void this.warmUp.then((failure) => failure && this.logger.error(failure));
  }

  async onModuleDestroy(): Promise<void> {
    await this.warmUp;
  }

  async execute(job: ExecutionJob): Promise<ExecutionOutcome> {
    if (!this.isConfigured()) {
      return { kind: 'provider_error', message: 'O Python (WebAssembly) não está instalado neste computador.' };
    }
    if (RUNNING_AS_ROOT) return { kind: 'provider_error', message: ROOT_REFUSAL };
    const outcome = await runWasiPython(
      { source: job.source, stdin: job.stdin, marker: job.harness?.marker ?? '' },
      {
        testTimeMs: (job.harness?.testTimeSeconds ?? job.limits.wallTimeSeconds) * 1000,
        wallTimeMs: job.limits.wallTimeSeconds * 1000,
        memoryMb: job.limits.memoryKb / 1024,
      },
      this.dir,
    );
    if (outcome.kind === 'provider_error') this.logger.warn(outcome.message);
    return outcome;
  }

  async health(): Promise<ProviderHealth> {
    const version = wasiPythonVersion(this.dir);
    if (!version) {
      return { status: 'not_configured', detail: 'O Python (WebAssembly) não está instalado: rode `pnpm build:packages`.' };
    }
    if (RUNNING_AS_ROOT) return { status: 'down', detail: ROOT_REFUSAL };
    const failure = await this.warmUp;
    return failure ? { status: 'down', detail: failure } : { status: 'up', detail: `Python ${version} (WebAssembly)` };
  }
}
