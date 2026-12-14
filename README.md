# 🚨 Importante
Antes do README real, apenas um aviso:

**Esse projeto foi feito especialmente para UMA fã do BTS de nome _Ana Laura Nolasco Lunardi_, portanto, se você não for ela pode ir vazando.**

Se você for ela, bom, seja bem vinda amiga Anaaa, espero que aproveite esse projeto e possa treinar suas habilidades em LeetCode com ele. E muito 
importante, isso não é um presente é eu te chamando de desempregada e te mandando estudar mesmo tá ? Claro, se quiser começar ano que vem pode
começar, não tem problema, porém é pra usar. Só consegui 100 exercícios, se precisar eu crio mais, mas desprecise. 

<img align="center" width="240" height="240" alt="VBtsvGIF" src="https://github.com/user-attachments/assets/73f5a140-75e1-4903-a49b-aa291d73a788" />

No mais Love You my Friend, se divirta 😁🫰

# BTS Code Universe 💜

Plataforma gamificada para aprender **estruturas de dados e algoritmos em Python**, com 100 desafios originais
passados em situações absurdas envolvendo os sete integrantes do BTS.

> Projeto **fan-made e não oficial**, sem vínculo com o BTS, a HYBE ou a BIGHIT MUSIC.

- Especificação: [`docs/PRD.md`](docs/PRD.md)
- Plano e status: [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) · [`docs/PROGRESS.md`](docs/PROGRESS.md)
- Execução de código: [`docs/JUDGE0.md`](docs/JUDGE0.md) · Autoria de desafios: [`docs/CHALLENGE_AUTHORING.md`](docs/CHALLENGE_AUTHORING.md)

## Estrutura

```
apps/api              NestJS + Prisma + PostgreSQL (REST em /api, Swagger em /api/docs)
apps/web              React + Vite + Tailwind
packages/shared       Contratos públicos (tipos/constantes) — seguro para o navegador
packages/challenges   Desafios, harness Python, avaliação e validador — PRIVADO, só backend/ferramentas
docker/               Dockerfiles, nginx e configuração do Judge0
```

## Pré-requisitos

- Node.js ≥ 24 (recomendado 26 LTS) e pnpm ≥ 10 (`corepack enable`)
- Docker + Docker Compose (banco e Judge0)
- Python 3.8 — apenas para validar o conteúdo dos desafios (mesmo runtime do Judge0)

## Começando

```bash
cp .env.example .env
pnpm install

# Banco (Docker)
docker compose up -d db
pnpm db:migrate        # aplica as migrations
pnpm build:packages    # gera o bundle de conteúdo dos desafios (usado pelo seed)
pnpm db:seed           # aprendiz padrão + níveis + desafios (idempotente)

# Execução de código (opcional, mas necessária para Run/Submit) — veja docs/JUDGE0.md
docker compose --profile judge0 up -d
# e defina JUDGE0_BASE_URL=http://localhost:2358 no .env

pnpm dev               # API em http://localhost:3000/api · Web em http://localhost:5173
```

**Sem Docker?** `pnpm dev:db` sobe um PostgreSQL embarcado (dados em `.data/postgres`) na porta 5432.

**Tudo em containers:** `docker compose --profile app --profile judge0 up -d --build` → web em http://localhost:8080.

## Scripts

| Comando | O que faz |
|---|---|
| `pnpm dev` | Compila os pacotes e sobe API + web em modo watch |
| `pnpm test` | Todos os testes (inclui integração com PostgreSQL real embarcado e harness em Python 3.8) |
| `pnpm typecheck` | Checagem de tipos de todo o monorepo |
| `pnpm build` | Build de produção |
| `pnpm challenges:validate` | Valida o banco de desafios executando as soluções pelo harness real |
| `pnpm judge0:check` | Verifica o Judge0 configurado de verdade (limites, rede, todas as referências). `--record` grava respostas para os testes |
| `pnpm e2e` | Jornada E2E no navegador (Playwright): sobe banco descartável, API real, web e o **duplo de teste** do Judge0 |
| `pnpm challenges:build-tests` | Gera os testes ocultos a partir dos geradores (referência × força-bruta) |

## Variáveis de ambiente

Todas documentadas em [`.env.example`](.env.example). A aplicação sobe sem `JUDGE0_BASE_URL` e sem
`YOUTUBE_API_KEY`: a execução de código fica indisponível com aviso claro e a busca musical usa o modo alternativo.
Somente variáveis `VITE_*` chegam ao navegador — nunca coloque segredos nelas.

## Personalização

- **Arte da comemoração**: troque o arquivo em `apps/web/src/assets/celebration/` (svg, png, webp ou jpg) e
  ajuste o import em `index.ts`. Use só arte própria, licenciada ou fan-made, nunca fotos copiadas.
- **Conquistas**: edite `apps/api/src/modules/achievements/achievement-catalog.ts` e rode `pnpm db:seed`.
  Os critérios são validados e reavaliados para o histórico existente.
- **Mensagens de comemoração**: `apps/web/src/features/celebration/messages.ts`.
- **Chave do YouTube**: em **Perfil → Integrações** (validada com o Google e guardada só no servidor) ou
  `YOUTUBE_API_KEY` no `.env`. A busca para em `YOUTUBE_DAILY_SEARCH_LIMIT` pesquisas por dia (padrão 80),
  para nunca gastar a cota gratuita.
