import { Injectable } from '@nestjs/common';
import type { HealthCheck, HealthResponse } from '@bts/shared';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';

const startedAt = Date.now();

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
  ) {}

  async check(): Promise<HealthResponse> {
    const database: HealthCheck = (await this.prisma.isHealthy())
      ? { name: 'database', status: 'up' }
      : { name: 'database', status: 'down', detail: 'Não foi possível conectar ao PostgreSQL.' };

    // Integrações opcionais: só reportam configuração aqui; a conectividade
    // do Judge0 é verificada pelo módulo de execução (Fase 3).
    const judge0: HealthCheck = this.config.isJudge0Configured
      ? { name: 'judge0', status: 'up', detail: 'Configurado.' }
      : { name: 'judge0', status: 'not_configured', detail: 'JUDGE0_BASE_URL ausente: execução de código indisponível.' };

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
