# Plano de implementação — BTS Code Universe

Documento vivo. Especificação oficial: [`PRD.md`](./PRD.md). Relatórios por fase: [`PROGRESS.md`](./PROGRESS.md).

## Decisões tomadas

| Tema | Decisão | Motivo |
|---|---|---|
| Execução | ~~Judge0 CE 1.13.1 via Docker~~ → substituído pelo motor WASI (linha "Motor de execução"); Judge0 e Docker removidos na Fase F | Decisão da usuária |
| Runtime Python | **3.14.9 (WASI)** — validador, testes e API usam o mesmo runtime, baixado pelo build com versão e SHA-256 fixos | Motor WASI (Fase B, 2026-12-14). Antes: 3.8, o Python do Judge0 CE 1.13.x |
| Comparação | No backend (TS); o programa da aprendiz recebe só argumentos | Saídas ocultas nunca chegam ao código executado |
| Idioma | Interface e conteúdo em pt-BR (títulos traduzidos) | PRD §1 + decisão da usuária |
| Visual JK | Ilustração SVG original estilizada; substituível por asset fornecido | Decisão da usuária; direitos de imagem |
| Monorepo | pnpm workspaces: `apps/{api,web}`, `packages/{shared,challenges}` | PRD §12.3 |
| Stack | Node 26 LTS, TS 6.0, NestJS 12, Prisma 7.10 (+adapter-better-sqlite3, better-sqlite3 13), SQLite, React 19.3, Vite 8, Tailwind 4, React Router 8, TanStack Query 5 | Versões estáveis atuais (Prisma 8 ainda RC; TS 7 não é usado pelo Nest CLI) |
| Usuária | Única, ID fixo no seed; `CurrentUserService` é o ponto de troca para auth | PRD §13 (sem auth elaborada) |
| Rascunhos | Persistidos no backend (`CodeDraft`) + cache local | PRD §16 |
| Conteúdo | Arquivos versionados (`challenge.ts` + `.py` + `tests.json`) → seed no banco | Revisável, validável, reprodutível |
| Motor de execução | **CPython 3.14 WASI** ([cpython-wasi-build](https://github.com/brettcannon/cpython-wasi-build)) rodando no `node:wasi` nativo, um worker por execução, atrás do `ExecutionProvider`. Substitui o Judge0. Protótipo e números em PROGRESS.md, "Fase A" | Docker/Judge0 é pesado para um app desktop de uma pessoa. Pyodide foi descartado: o Python executa comandos no host pelo módulo `js` e cada instância leva ~5 s para subir. Decisão da usuária em 2026-12-14 |
| Distribuição | **App desktop Tauri 2 para Windows 11**, com a API como sidecar e **SQLite** no lugar do PostgreSQL. Judge0 e Docker removidos (Fase F) | Decisão da usuária em 2026-12-14 |
| Chave do YouTube | Configurável pela interface (salva no banco, validada com o Google antes, nunca devolvida) ou pelo `.env`; a da interface tem prioridade | Pedido da usuária; PRD §10.3 (chave só no backend) |
| Limite do YouTube | 80 pesquisas/dia (`YOUTUBE_DAILY_SEARCH_LIMIT`), contadas no banco por dia da cota (horário do Pacífico), reservadas antes da chamada; cache não conta | Pedido da usuária: nunca chegar perto da cota (80 × 100 = 8.000 de 10.000 unidades) |
| Conquistas | Catálogo em código (`achievement-catalog.ts`) → seed no banco; critérios em JSON validados por zod e reavaliados retroativamente; uma conquista liberada nunca é retirada | PRD §11 (configurável) + §11.1 |

## Fases

Legenda: ✅ concluída · 🟡 em andamento · ⬜ pendente

### ✅ Fase 0 — Inspeção e planejamento
Repositório continha só o PRD. Ambiente sem Node/Python/Docker/sudo; runtimes instalados em `~/.local`.

### ✅ Fase 1 — Fundação técnica
Monorepo, API NestJS (config validada, Prisma, health, erros padronizados, helmet, CORS, limite de corpo,
throttling, Swagger), schema completo + migration, seed idempotente, frontend (design system, layout
responsivo, rotas, status real da API), Docker Compose (db, api, web, Judge0), `.env.example`.

### ✅ Fase 1b — Contrato dos desafios (antecipada do PRD)
Schema Zod, sistema de tipos, harness Python, comparadores, avaliação, gerador de código inicial, carregador,
validador + `build-tests`, 3 desafios completos.

### ✅ Fase 2 — Experiência central de aprendizado
Concluída em 2026-12-14. Seed por bundle validado; API de desafios, níveis, progresso, dicas, rascunhos e
submissões; Dashboard, Trilha, Listagem e Workspace (Monaco local, Run/Submit, resultados, rascunhos);
E2E no navegador. O **núcleo da Fase 3 foi antecipado** (era necessário para ter um desafio ponta a ponta).
Pendente para fechar o critério: rodar uma vez com o **Judge0 real via Docker** na máquina da usuária.

### ✅ Fase 3 — Execução e avaliação (robustez)
- [x] `ExecutionProvider` + adaptador Judge0 (`wait=false` + polling com backoff e prazo)
- [x] Mapeamento de status do Judge0 → `ExecutionOutcome` (testado com respostas no formato real)
- [x] Run (exemplos visíveis) × Submit (todos, ocultos agregados e saneados)
- [x] Submissões persistidas; progresso idempotente; falha do provedor não conta tentativa
- [x] Rate limit específico de execução; limite de tamanho do código; detalhes do provedor só no log
- [x] `pnpm judge0:check` (verificação real do Judge0 configurado) + saúde real do Judge0 em `/health`
- [x] Limite de execuções simultâneas por processo (fila/semáforo), uma por aprendiz, resposta 429 clara
- [x] Infraestrutura de respostas gravadas (`judge0:check --record` + `judge0.recorded.spec.ts`) — **gravação pendente na máquina da usuária**
- [ ] Validar Docker Compose (`app` + `judge0`) de ponta a ponta — **só na máquina da usuária** (revisado estaticamente; `judge0.conf` agora também montado como no compose oficial)
- [x] Histórico de submissões na interface (ver código, carregar no editor)
- [x] Teste com todos os desafios publicados: referência aceita, código inicial reprovado

### ✅ Fase 4 — Experiência BTS
Celebração do JK (primeira vez; feedback menor nas seguintes), mensagens por marco, conquistas
configuráveis (tabela do PRD §11), animações com `prefers-reduced-motion`, ilustração SVG original.
Pendente da usuária: trocar a arte placeholder (`apps/web/src/assets/celebration/`) quando tiver uma melhor.

### ✅ Fase 5 — Sala de Música
Busca YouTube Data API v3 no backend (validação, cache, quota, rate limit), fallback por link,
IFrame Player API, favoritos e histórico persistidos, estados de carregamento/erro/vazio.
Extras pedidos pela usuária: **limite diário de pesquisas** (padrão 80, bloqueio até a cota zerar) e
**chave configurável pela interface** (Perfil → Integrações).
Pendente da usuária: criar a chave e validar uma busca real (não há chave neste ambiente).

### ✅ Fase 6 — Banco de 100 desafios (frente própria)
Os **100 desafios** estão escritos e validados (`challenges:validate --complete` verde). Todos têm história,
enunciado e objetivos com temática BTS, e a narrativa está ligada à mecânica (ex.: fila do fansign → deque;
turnê mundial → caixeiro viajante com bitmask).

| Nível | Meta | Prontos | Fácil / Médio / Difícil |
|---|---|---|---|
| Debut | 20 | 20 | 18 / 2 / 0 |
| HYYH | 25 | 25 | 9 / 16 / 0 |
| Love Yourself | 25 | 25 | 8 / 15 / 2 |
| Map of the Soul | 20 | 20 | 2 / 14 / 4 |
| BTS Legend | 10 | 10 | 0 / 0 / 10 |

Cada desafio tem referência, força-bruta independente, gerador determinístico (conferido com duas sementes
de hash) e 8 a 19 testes ocultos (1.589 no total).

### ⬜ Fase 7 — Qualidade e entrega
E2E Playwright (jornada PRD §17), responsividade, fronteiras de segurança (bundle sem conteúdo privado),
persistência, fallbacks, README/deploy, relatório final, `challenges:validate --complete`.

### ✅ Fases A–G (desktop) — Python WASI, SQLite, app Tauri, sem Judge0/Docker
Motor Python em WebAssembly (A, B), SQLite (C), API autocontida (D), shell Tauri (E), remoção do Judge0 e do
Docker e token na API do app (F), workflow do instalador Windows e documentação (G). Detalhes e números em
PROGRESS.md. Falta validar o instalador num Windows 11 (ver riscos).

## Funcionalidades testáveis de forma independente

| Componente | Como é testado |
|---|---|
| Harness + avaliação | Python 3.14 WASI real (`packages/challenges`) |
| Validador de conteúdo | Fixtures positivas e negativas |
| Comparadores / tipos | Unitários |
| Motor de execução | Isolamento e limites do Python WASI (`wasi.test.ts`); as 100 referências e os 100 códigos iniciais pela API |
| App desktop | Conferência do `build:sidecar` (banco novo, Python, token, saída ao fechar), também no CI Windows |
| Motor de conquistas | Funções puras |
| Progresso / submissões | Integração com SQLite real (arquivo descartável) |
| YouTube | HTTP mockado; fallback sem chave |
| Telas | Vitest + Testing Library + MSW; E2E Playwright (`pnpm e2e`, stack isolada) |

## Riscos abertos

1. **App desktop não testado num Windows 11**: instalar, abrir, Run/Submit, fechar e desinstalar. O CI gera o
   instalador e confere a API empacotada no Windows, mas não abre a janela.
2. **Player do YouTube no WebView2**: o YouTube pode recusar o embed vindo de `http://tauri.localhost`
   (erro 153). Só dá para ver no Windows.
3. **Qualidade didática dos 100 desafios** só foi revisada por máquina (validador, força-bruta, similaridade);
   falta uma leitura humana dos textos e uma calibragem de dificuldade com a aprendiz.
4. **YouTube real não validado aqui** (sem chave neste ambiente): formato de resposta e de erro seguem a
   documentação do Google e estão cobertos pelo duplo de teste; falta uma busca real com a chave da usuária.
5. **Tamanho dos testes**: cada submissão envia todas as entradas ocultas; limite de 512 KB por desafio.
