import { config } from 'dotenv';

config({ path: ['.env', '../../.env'], quiet: true });
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { DEFAULT_USER_ID, DEFAULT_USER_NAME } from '../src/common/user/default-user';
import { PrismaClient } from '../src/generated/prisma/client';
import { LEVEL_SEED } from './levels';
import { seedAchievements } from './seed-achievements';
import { seedChallenges, type ChallengeSeedReport } from './seed-challenges';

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

if (require.main === module) {
  const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! }) });
  seed(prisma)
    .then((r) => {
      console.log(
        `Seed concluído. Desafios: ${r.created.length} criado(s), ${r.updated.length} atualizado(s), ${r.unchanged.length} sem mudança.`,
      );
      if (r.orphaned.length) console.warn(`Atenção: no banco mas fora do conteúdo (mantidos): ${r.orphaned.join(', ')}`);
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
