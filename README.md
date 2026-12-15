# 🚨 Importante
Antes do README real, apenas um aviso:

**Esse projeto foi feito especialmente para UMA fã do BTS de nome _Ana Laura Nolasco Lunardi_, portanto, se você não for ela pode ir vazando.**

Se você for ela, bom, seja bem vinda amiga Anaaa, espero que aproveite esse projeto e possa treinar suas habilidades em LeetCode com ele. E muito 
importante, isso não é um presente é eu te chamando de desempregada e te mandando estudar mesmo tá ? Claro, se quiser começar ano que vem pode
começar, não tem problema (se não usar vou ficar triste). Só consegui 100 exercícios, se precisar eu crio mais, mas desprecise. 

<img align="center" width="240" height="240" alt="VBtsvGIF" src="https://github.com/user-attachments/assets/73f5a140-75e1-4903-a49b-aa291d73a788" />

No mais Love You my Friend, se divirta 😁🫰

# BTS Code Universe 💜

Plataforma gamificada para aprender **estruturas de dados e algoritmos em Python**, com 100 desafios originais
passados em situações absurdas envolvendo os sete integrantes do BTS.

> Projeto **fan-made e não oficial**, sem vínculo com o BTS, a HYBE ou a BIGHIT MUSIC.

- Especificação: [`docs/PRD.md`](docs/PRD.md)
- Plano e status: [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) · [`docs/PROGRESS.md`](docs/PROGRESS.md)
- Execução de código: [`packages/challenges/src/wasi.ts`](packages/challenges/src/wasi.ts) (isolamento e limites) · Autoria de desafios: [`docs/CHALLENGE_AUTHORING.md`](docs/CHALLENGE_AUTHORING.md)

## Estrutura

```
apps/api              NestJS + Prisma + SQLite (REST em /api, Swagger em /api/docs)
apps/web              React + Vite + Tailwind
apps/desktop          App desktop Tauri 2 (Windows 11): interface, API e Python embutidos
packages/shared       Contratos públicos (tipos/constantes) — seguro para o navegador
packages/challenges   Desafios, harness Python, avaliação e validador — PRIVADO, só backend/ferramentas
```

## Pré-requisitos

- Node.js ≥ 24 (recomendado 26 LTS) e pnpm ≥ 10 (`corepack enable`)
- Python 3.8 — apenas para regenerar os testes ocultos (`pnpm challenges:build-tests`)

A execução de código não precisa de nada instalado: o `pnpm build:packages` baixa uma vez o Python 3.14
compilado para WebAssembly (~45 MB, versão fixa e conferida por SHA-256), que roda dentro da própria API.

## Começando

```bash
cp .env.example .env
pnpm install

pnpm dev               # API em http://localhost:3000/api · Web em http://localhost:5173
```

O banco é um arquivo SQLite (`.data/bts.db`, fora do git): não há servidor de banco para subir. Ao iniciar, a
API cria o banco, aplica as migrations pendentes e atualiza o conteúdo (níveis, conquistas e desafios), sem
mexer no progresso. `pnpm db:migrate` só é preciso para criar uma migration nova depois de mudar o schema.

## App desktop (Tauri)

O app desktop (`apps/desktop`, alvo Windows 11) embute a interface, a API e o Python: não precisa de Node,
Python nem banco instalados. Ao abrir, ele sobe a API numa porta livre só desta máquina, com o banco e o log
(`api.log`) na pasta de dados do app (`%APPDATA%\com.btscodeuniverse.desktop` no Windows), e a API sai junto
quando o app fecha ou cai.

Pré-requisitos para gerar: [Rust](https://rustup.rs) e, no Linux, o WebKitGTK 4.1 (`libwebkit2gtk-4.1-dev`).

```bash
pnpm --filter @bts/desktop prepare:bundle   # web + API empacotada + node embutido (uma vez, e após mudar a API)
pnpm desktop:dev                            # janela do app com a interface do Vite (recarrega ao editar o web)
pnpm desktop:build                          # instalador NSIS (gere no Windows)
```

O `desktop:dev` sobe o próprio Vite: pare o `pnpm dev` antes, porque o Vite não aceita dois servidores do
mesmo projeto.

**Instalador**: o workflow "App desktop (Windows)" (`.github/workflows/desktop-windows.yml`) gera o `.exe` em
pull requests, em tags `v*` ou manualmente (aba Actions); ele fica nos artefatos da execução. O instalador não é
assinado, então o SmartScreen avisa na primeira vez: "Mais informações" → "Executar assim mesmo". Instala por
usuário, sem pedir administrador.

Para levar o progresso do ambiente de desenvolvimento para o app, pare o `pnpm dev` e feche o app (assim o
SQLite grava tudo no arquivo principal) e copie `.data/bts.db` para a pasta de dados do app, com o nome `bts.db`.

## Scripts

| Comando | O que faz |
|---|---|
| `pnpm dev` | Compila os pacotes e sobe API + web em modo watch |
| `pnpm test` | Todos os testes (inclui integração com SQLite real e o harness no Python WASI) |
| `pnpm typecheck` | Checagem de tipos de todo o monorepo |
| `pnpm build` | Build de produção |
| `pnpm --filter @bts/api build:sidecar` | API autocontida para o app desktop em `apps/api/sidecar/` (um arquivo + Python + migrations), conferida subindo num banco novo |
| `pnpm challenges:validate` | Valida o banco de desafios executando as soluções pelo harness e runtime de produção (Python WASI) |
| `pnpm e2e` | Jornada E2E no navegador (Playwright): sobe banco descartável, API real (com o Python WASI) e web |
| `pnpm challenges:build-tests` | Gera os testes ocultos a partir dos geradores (referência × força-bruta) |

## Variáveis de ambiente

Todas documentadas em [`.env.example`](.env.example). A aplicação sobe sem `YOUTUBE_API_KEY`: a busca musical
usa o modo alternativo.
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
