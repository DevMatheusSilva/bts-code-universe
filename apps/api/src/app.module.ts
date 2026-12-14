import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { UserModule } from './common/user/user.module';
import { AppConfigModule } from './config/config.module';
import { AchievementsModule } from './modules/achievements/achievements.module';
import { ChallengesModule } from './modules/challenges/challenges.module';
import { MusicModule } from './modules/music/music.module';
import { DraftsModule } from './modules/drafts/drafts.module';
import { HealthModule } from './modules/health/health.module';
import { ProgressModule } from './modules/progress/progress.module';
import { SubmissionsModule } from './modules/submissions/submissions.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    UserModule,
    // Limite global padrão; rotas caras (execução, busca de música) terão limites próprios.
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 120 }]),
    HealthModule,
    ProgressModule,
    ChallengesModule,
    DraftsModule,
    SubmissionsModule,
    AchievementsModule,
    MusicModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
