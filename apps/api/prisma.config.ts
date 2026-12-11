import { config } from 'dotenv';

config({ path: ['.env', '../../.env'], quiet: true });
import { defineConfig } from 'prisma/config';

// DATABASE_URL só é exigida por comandos que conectam (migrate, seed, studio).
// `prisma generate` funciona sem ela (ex.: durante `pnpm install` e no build Docker).
const url = process.env.DATABASE_URL;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  ...(url ? { datasource: { url } } : {}),
});
