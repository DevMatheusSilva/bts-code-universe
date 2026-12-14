import { config } from 'dotenv';

config({ path: ['.env', '../../.env'], quiet: true });
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../src/generated/prisma/client';
import { seed } from '../src/prisma/seed';

// Entrada do `prisma db seed`. A API também roda o seed sozinha ao iniciar (src/main.ts).
export { seed };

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
