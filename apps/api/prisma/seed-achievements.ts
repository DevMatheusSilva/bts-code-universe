import { ACHIEVEMENT_CATALOG } from '../src/modules/achievements/achievement-catalog';
import { criteriaSchema } from '../src/modules/achievements/achievement-rules';
import type { Prisma, PrismaClient } from '../src/generated/prisma/client';

/** Sincroniza o catálogo de conquistas (idempotente; recusa critérios inválidos antes de gravar). */
export async function seedAchievements(prisma: PrismaClient): Promise<number> {
  ACHIEVEMENT_CATALOG.forEach((a) => criteriaSchema.parse(a.criteria));
  for (const [order, a] of ACHIEVEMENT_CATALOG.entries()) {
    const data = { name: a.name, description: a.description, icon: a.icon, criteria: a.criteria as Prisma.InputJsonValue, order };
    await prisma.achievement.upsert({ where: { slug: a.slug }, update: data, create: { slug: a.slug, ...data } });
  }
  return ACHIEVEMENT_CATALOG.length;
}
