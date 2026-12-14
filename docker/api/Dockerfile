# API NestJS — imagem para desenvolvimento local via Docker Compose.
FROM node:26-bookworm-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable && apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /repo

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/challenges/package.json packages/challenges/
COPY apps/api/package.json apps/api/
COPY apps/api/prisma apps/api/prisma
COPY apps/api/prisma.config.ts apps/api/
RUN pnpm install --frozen-lockfile --filter @bts/api...
COPY packages packages
COPY apps/api apps/api
# Pacotes (shared + challenges, que gera o bundle de conteúdo usado pelo seed) e a API.
RUN pnpm --filter @bts/shared build && pnpm --filter @bts/challenges build && pnpm --filter @bts/api build

FROM build AS runtime
WORKDIR /repo/apps/api
ENV NODE_ENV=production
EXPOSE 3000
# Aplica migrations e o seed idempotente antes de subir a API.
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && pnpm exec prisma db seed && node dist/main.js"]
