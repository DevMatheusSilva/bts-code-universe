# Relatórios de progresso

## Fase 0 + Fase 1 + Fase 1b — 2026-12-11

### Implementado

**Ambiente (sandbox de desenvolvimento, sem sudo)**
- Node.js 26.15.0 LTS (checksum SHA-256 verificado) + `libatomic` extraída do .deb oficial do Ubuntu.
- pnpm 12.29, uv 0.13, Python 3.13 e **Python 3.8.20** (mesmo runtime do Judge0 CE).
- Chromium headless (Playwright) com bibliotecas extraídas dos .deb oficiais do Ubuntu 24.04.
- Tudo em `~/.local`; `source ~/.local/bin/btsenv` configura o PATH.

**Monorepo** — `apps/api`, `apps/web`, `packages/shared` (contratos públicos), `packages/challenges` (privado).

**API (NestJS 12)**
- Configuração validada com Zod na inicialização; integrações opcionais (Judge0, YouTube) podem faltar.
- Prisma 7 + PostgreSQL: schema completo do PRD §13 + `CodeDraft`, `failedBeforeAccepted`, `viewedHints`;
  migration inicial; seed idempotente (aprendiz padrão + 5 níveis).
- `GET /api/health` (banco real; Judge0/YouTube como `not_configured`), 503 quando degradado.
- Erros padronizados sem detalhes internos; helmet; CORS restrito; corpo ≤ 128 KB; throttling global;
  Swagger em `/api/docs` (fora de produção).

**Web (React 19 + Vite 8 + Tailwind 4)**
- Design system (tokens do PRD com contraste AA, Unbounded / Plus Jakarta Sans / JetBrains Mono auto-hospedadas,
  céu estrelado sutil, foco visível, `prefers-reduced-motion`).
- Layout: sidebar no desktop, navegação inferior + cabeçalho no celular, link "pular para o conteúdo".
- Rotas: Início, Aprender, Desafios, Sala de Música, Conquistas, Perfil, 404.
- Indicador real do estado da API/Judge0. Mensagem de incentivo diária. Aviso de projeto fan-made.

**Contrato dos desafios (`@bts/challenges`)**
- Schema Zod de todos os campos do PRD §9.1; catálogo de tópicos com nível de introdução.
- Sistema de tipos (`list[int]`, `Optional[TreeNode]`, ...) → anotações Python e validação de valores.
- Harness Python: código da aprendiz compilado como `solution.py` (linhas batem com o editor), testes via
  stdin, limite de CPU por teste (`SIGPROF`, não engolível por `except Exception`), prints capturados,
  conversão de `ListNode`/`TreeNode`, detecção de ciclos, tracebacks só com quadros da aprendiz.
- Avaliação única (`evaluate`) usada por API e validador; status normalizados do PRD §6.5.
- Validador + `build-tests` (geração determinística, referência × força-bruta).
- **3 desafios completos**: #1 Estoque de Leite de Banana (hash maps), #2 Coleção de Photocards (sets),
  #3 Espelho Worldwide Handsome (strings/dois ponteiros).

**Docker** — `docker-compose.yml` (db; profile `app`: api + web/nginx; profile `judge0`: server, workers, db, redis),
Dockerfiles, `judge0.conf` local, `.env.example`.

### Testes executados

| Pacote | Testes | Resultado |
|---|---|---|
| `@bts/shared` | 2 | ✅ |
| `@bts/challenges` | 36 (harness em Python 3.8 real, validador com fixtures negativas, conteúdo real) | ✅ |
| `@bts/api` | 7 (incl. integração com PostgreSQL real embarcado + migrations) | ✅ |
| `@bts/web` | 12 (navegação, status da API, fronteira de segurança) | ✅ |
| Typecheck dos 4 pacotes | — | ✅ |
| Build de produção API e web | — | ✅ |
| `challenges:validate` | 3/3 válidos | ✅ |

Verificações manuais: API compilada sobe e responde `/api/health` e `/api/docs`; capturas de tela em
desktop (1440×900) e celular (390×844) sem erros de console.

### Problemas encontrados e corrigidos
- Filtro de erros usava `req.url` (relativo ao prefixo) → `req.originalUrl`. *(teste de integração)*
- Recursão infinita causava **SIGSEGV** no Python 3.8 com `recursionlimit=20000` → 6000 (medido: estoura entre 10k–14k). *(teste do harness)*
- Testes ocultos do #2 somavam 2,5 MB → restrições ajustadas e verificação de tamanho adicionada. *(validador)*
- Vite não lia o `.env` da raiz → `envDir`. *(captura de tela: "Servidor indisponível")*
- Logo sumia no celular por `id` de gradiente SVG duplicado → `useId()`. *(captura de tela)*
- Glob `./packages/*` sem aspas era expandido pelo shell nos scripts → aspas.

### Limitações conhecidas
- **Docker/Judge0 não executados** neste sandbox (sem Docker). Compose e Dockerfiles precisam ser validados
  na máquina da usuária; ver riscos em `IMPLEMENTATION_PLAN.md`.
- Páginas além de Início/Aprender ainda são cascas honestas (sem dados falsos) — chegam nas Fases 2, 4 e 5.
- O emoji 💜 aparece como quadrado só no Chromium do sandbox (sem fonte de emoji); navegadores reais renderizam.
