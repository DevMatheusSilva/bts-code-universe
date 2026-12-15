import { DEFAULT_USER_ID, DEFAULT_USER_NAME } from '../../common/user/default-user';
import type { PrismaClient } from '../../generated/prisma/client';
import { LEVEL_SEED } from './levels';
import { seedAchievements } from './seed-achievements';
import { seedChallenges, type ChallengeSeedReport } from './seed-challenges';

export type { ChallengeSeedReport } from './seed-challenges';

/** Seed idempotente: pode rodar várias vezes sem duplicar nem apagar progresso. */
export async function seed(prisma: PrismaClient): Promise<ChallengeSeedReport> {
  await prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: { id: DEFAULT_USER_ID, displayName: DEFAULT_USER_NAME },
  });

  for (const level of LEVEL_SEED) {
    await prisma.learningLevel.upsert({
      where: { slug: level.slug },
      update: { name: level.name, description: level.description, order: level.order, totalChallenges: level.totalChallenges },
      create: {
        slug: level.slug,
        name: level.name,
        description: level.description,
        order: level.order,
        totalChallenges: level.totalChallenges,
      },
    });
  }

  await seedAchievements(prisma);
  return seedChallenges(prisma);
}
