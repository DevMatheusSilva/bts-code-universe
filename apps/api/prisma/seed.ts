import { config } from 'dotenv';

config({ path: ['.env', '../../.env'], quiet: true });
import { PrismaPg } from '@prisma/adapter-pg';
import { DEFAULT_USER_ID, DEFAULT_USER_NAME } from '../src/common/user/default-user';
import { PrismaClient } from '../src/generated/prisma/client';
import { LEVEL_SEED } from './levels';

/** Seed idempotente: pode rodar várias vezes sem duplicar nem apagar progresso. */
export async function seed(prisma: PrismaClient): Promise<void> {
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
}

if (require.main === module) {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  seed(prisma)
    .then(() => console.log('Seed concluído.'))
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
