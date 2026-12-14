import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/bootstrap';
import { AppConfigService } from '../src/config/app-config.service';
import type { AppEnv } from '../src/config/env';
import { JUDGE0_OPTIONS, type Judge0Options } from '../src/modules/execution/judge0.provider';
import { PrismaService } from '../src/prisma/prisma.service';
import { seed } from '../prisma/seed';

export interface TestAppOptions {
  /** Sobrescreve variáveis de configuração (ex.: JUDGE0_BASE_URL do duplo de teste). */
  env?: Partial<AppEnv>;
  judge0?: Partial<Judge0Options>;
}

/** Cria a aplicação real (mesmo bootstrap de produção) ligada ao banco de teste. */
export async function createTestApp(options: TestAppOptions = {}): Promise<NestExpressApplication> {
  const env = { JUDGE0_BASE_URL: undefined, YOUTUBE_API_KEY: undefined, ...options.env };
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
    .useValue({ pollIntervalsMs: [20, 50, 100], extraWaitMs: 5_000, healthCacheMs: 0, ...options.judge0 });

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
}
