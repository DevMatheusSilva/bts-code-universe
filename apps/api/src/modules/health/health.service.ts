import { Inject, Injectable } from '@nestjs/common';
import type { HealthCheck, HealthResponse } from '@bts/shared';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';
import { EXECUTION_PROVIDER, type ExecutionProvider } from '../execution/execution-provider';

const startedAt = Date.now();

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
    @Inject(EXECUTION_PROVIDER) private readonly execution: ExecutionProvider,
  ) {}

  async check(): Promise<HealthResponse> {
    const database: HealthCheck = (await this.prisma.isHealthy())
      ? { name: 'database', status: 'up' }
      : { name: 'database', status: 'down', detail: 'Não foi possível conectar ao PostgreSQL.' };

    // Judge0: verificação real (responde e tem a linguagem configurada). Opcional: não degrada a API.
    const judge0: HealthCheck = { name: 'judge0', ...(await this.execution.health()) };

    const youtube: HealthCheck = this.config.isYoutubeConfigured
      ? { name: 'youtube', status: 'up', detail: 'Configurado.' }
      : { name: 'youtube', status: 'not_configured', detail: 'Sem YOUTUBE_API_KEY: busca usa o modo alternativo.' };

    return {
      status: database.status === 'up' ? 'ok' : 'degraded',
      version: process.env.npm_package_version ?? '0.1.0',
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      checks: [database, judge0, youtube],
    };
  }
}
