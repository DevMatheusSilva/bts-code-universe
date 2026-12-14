import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getStorageToken, type ThrottlerStorageService } from '@nestjs/throttler';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/bootstrap';
import { AppConfigService } from '../src/config/app-config.service';
import type { AppEnv } from '../src/config/env';
import { JUDGE0_OPTIONS, type Judge0Options } from '../src/modules/execution/judge0.provider';
import { YOUTUBE_OPTIONS, type YoutubeOptions } from '../src/modules/music/youtube.options';
import { PrismaService } from '../src/prisma/prisma.service';
import { seed } from '../prisma/seed';

export interface TestAppOptions {
  /** Sobrescreve variáveis de configuração (ex.: JUDGE0_BASE_URL do duplo de teste). */
  env?: Partial<AppEnv>;
  judge0?: Partial<Judge0Options>;
  /** Aponta a API/oEmbed do YouTube para o duplo de teste. Sem isso, aponta para um endereço inválido. */
  youtube?: Partial<YoutubeOptions>;
}

/** Cria a aplicação real (mesmo bootstrap de produção) ligada ao banco de teste. */
export async function createTestApp(options: TestAppOptions = {}): Promise<NestExpressApplication> {
  // Os testes antigos usam o duplo do Judge0 (ou nenhum motor); os do WASI pedem EXECUTION_PROVIDER: 'wasi'.
  const env = { EXECUTION_PROVIDER: 'judge0', JUDGE0_BASE_URL: undefined, YOUTUBE_API_KEY: undefined, ...options.env };
  const builder = Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(AppConfigService)
    .useFactory({
      factory: (cs: ConfigService<AppEnv, true>) => {
        const real = new AppConfigService(cs);
        const overridden = Object.create(real) as AppConfigService;
        overridden.get = (key) => (key in env ? (env as AppEnv)[key] : real.get(key));
        return overridden;
      },
      inject: [ConfigService],
    })
    .overrideProvider(JUDGE0_OPTIONS)
    .useValue({ pollIntervalsMs: [20, 50, 100], extraWaitMs: 5_000, healthCacheMs: 0, ...options.judge0 })
    // Testes nunca falam com o YouTube real.
    .overrideProvider(YOUTUBE_OPTIONS)
    .useValue({ apiBaseUrl: 'http://127.0.0.1:9/youtube/v3', oembedUrl: 'http://127.0.0.1:9/oembed', requestTimeoutMs: 2_000, ...options.youtube });

  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({ bodyParser: false });
  configureApp(app);
  await app.init();
  await seed(app.get(PrismaService));
  return app;
}

/** Apaga o histórico da aprendiz (submissões, progresso, rascunhos, conquistas) entre arquivos de teste. */
export async function resetLearnerData(app: NestExpressApplication): Promise<void> {
  const prisma = app.get(PrismaService);
  await prisma.submission.deleteMany();
  await prisma.userChallengeProgress.deleteMany();
  await prisma.codeDraft.deleteMany();
  await prisma.userAchievement.deleteMany();
  await prisma.musicFavorite.deleteMany();
  await prisma.musicHistory.deleteMany();
  await prisma.appSetting.deleteMany();
  await prisma.youtubeSearchUsage.deleteMany();
}

/**
 * Zera o limitador por minuto (ThrottlerStorageService em memória). Para arquivos de teste que fazem muitas
 * chamadas seguidas; o limitador em si tem testes próprios. O serviço guarda os acessos em dois mapas.
 */
export function resetThrottler(app: NestExpressApplication): void {
  const storage = app.get<ThrottlerStorageService>(getStorageToken());
  storage.storage.clear();
  (storage as unknown as { hitExpirations: Map<string, unknown> }).hitExpirations.clear();
}
