import { Inject, Injectable } from '@nestjs/common';
import type { HealthCheck, HealthResponse } from '@bts/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { EXECUTION_PROVIDER, type ExecutionProvider } from '../execution/execution-provider';
import { SearchUsageService } from '../music/search-usage.service';
import { YoutubeKeyService } from '../music/youtube-key.service';

const startedAt = Date.now();

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(EXECUTION_PROVIDER) private readonly execution: ExecutionProvider,
    private readonly youtubeKey: YoutubeKeyService,
    private readonly searchUsage: SearchUsageService,
  ) {}

  async check(): Promise<HealthResponse> {
    const database: HealthCheck = (await this.prisma.isHealthy())
      ? { name: 'database', status: 'up' }
      : { name: 'database', status: 'down', detail: 'Não foi possível conectar ao PostgreSQL.' };

    // Execução (WASI ou Judge0, ainda com o nome legado "judge0" até a Fase F). Opcional: não degrada a API.
    const judge0: HealthCheck = { name: 'judge0', ...(await this.execution.health()) };

    // YouTube: não consulta o Google aqui (gastaria cota); informa a origem da chave e o uso do dia.
    const youtube: HealthCheck = await this.youtubeHealth(database.status === 'up');

    return {
      status: database.status === 'up' ? 'ok' : 'degraded',
      version: process.env.npm_package_version ?? '0.1.0',
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      checks: [database, judge0, youtube],
    };
  }

  private async youtubeHealth(dbUp: boolean): Promise<HealthCheck> {
    if (!dbUp) return { name: 'youtube', status: 'down', detail: 'Sem banco não dá para ler a configuração.' };
    try {
      const key = await this.youtubeKey.resolve();
      if (!key) return { name: 'youtube', status: 'not_configured', detail: 'Sem chave: a busca usa o modo alternativo.' };
      const usage = await this.searchUsage.usage();
      return {
        name: 'youtube',
        status: 'up',
        detail: `Chave ${key.source === 'app' ? 'da aplicação' : 'do .env'}; ${usage.used}/${usage.limit} pesquisas hoje.`,
      };
    } catch {
      return { name: 'youtube', status: 'down', detail: 'Não foi possível ler a configuração.' };
    }
  }
}
