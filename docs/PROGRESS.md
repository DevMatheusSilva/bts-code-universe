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

---

## Fase 2 — Experiência central de aprendizado (2026-12-14)

O PRD exige "pelo menos um desafio funcional ponta a ponta" na Fase 2. Como isso depende de execução real,
**o núcleo da Fase 3 foi antecipado**: adaptador Judge0, Run/Submit, submissões e progresso. Ficaram para a
Fase 3 os itens de robustez listados em `IMPLEMENTATION_PLAN.md`.

### Entregue

**Conteúdo → banco**
- `@bts/challenges` gera `dist/content.bundle.json` no build: todos os desafios validados pelo schema e um
  hash sha256 de cada um. O seed lê o bundle e não precisa de TypeScript em produção.
- O seed recusa: bundle editado à mão (o hash não confere), números ou slugs duplicados, um número fora da
  faixa do nível e um nível inexistente. Ele valida tudo antes de escrever qualquer linha.
- O seed é idempotente. Só reescreve desafios cujo hash mudou e nunca apaga desafios nem progresso.
- Migration `challenge_time_limit` adiciona `timeLimitSeconds`.

**API**
- Rotas:
  - `GET /challenges`, com filtros por nível, dificuldade, tópico, status e busca sem acento.
  - `GET /challenges/:slug`.
  - `POST /challenges/:slug/hints/:index`. As dicas são progressivas, a visualização fica registrada e não
    é possível pular dicas.
  - `GET /levels` e `GET /levels/:slug/challenges`.
  - `GET /progress`, `/progress/challenges`, `/progress/levels` e `/progress/recent`. Incluem a sequência
    de dias (fuso configurável em `APP_TIMEZONE`) e o próximo desafio recomendado.
  - `GET` e `PUT /drafts/:challengeId`, com no máximo 64 KB.
  - `POST /submissions/run` e `POST /submissions/submit`, com limite próprio de 20 por minuto.
  - `GET /submissions/:id` e `GET /challenges/:id/submissions`.
- As respostas públicas usam um `select` explícito: solução de referência e casos de teste nunca são lidos
  pelas rotas públicas. A explicação da solução só aparece depois do aceite.
- **Adaptador Judge0** (`ExecutionProvider`):
  - Envia com `wait=false` e acompanha por polling com intervalos crescentes e prazo final.
  - Usa base64 e envia os limites definidos pelo backend.
  - Converte os status do Judge0 1.13 em resultados neutros, testado com respostas no formato real.
  - Detalhes de infraestrutura (como erros de cgroup) vão só para o log.
- **Run** executa só os exemplos. Não conta tentativa e marca o desafio como iniciado.
- **Submit** executa todos os testes:
  - Persiste a submissão e atualiza tentativas, `failedBeforeAccepted`, conclusão e
    `firstAcceptedSubmissionId`.
  - Duas submissões aceitas ao mesmo tempo não concluem o desafio duas vezes: o `UPDATE` é condicional.
  - Aceitar de novo ou errar depois nunca rebaixa um desafio concluído.
  - Falha do provedor devolve 503 com mensagem clara e não registra nada.
- **Saneamento da resposta** (`public-result.ts`). O código da aprendiz roda no mesmo processo que lê as
  entradas ocultas, então qualquer canal de saída poderia vazá-las:
  - Testes ocultos devolvem só o veredito e, em erro de execução, só o tipo da exceção.
  - No Submit, erros ao carregar o código também devolvem só o tipo da exceção.
  - Os testes de integração cobrem tentativas reais de vazamento por `print` e por `sys._getframe`.

**Web**
- **Dashboard** com dados reais:
  - Próximo desafio recomendado (ou "continue de onde parou").
  - Totais sobre 100, desafios em andamento, nível atual e sequência de dias.
  - Progresso por nível e desafios concluídos recentemente.
- **Trilha**: os 5 níveis com progresso real, desafios publicados, próximo desafio destacado e contagem
  honesta dos que ainda estão sendo escritos.
- **Listagem**: filtros guardados na URL, tópicos vindos do banco, status de cada desafio e estado vazio
  com opção de limpar os filtros.
- **Workspace** em `/desafios/:slug`, carregado sob demanda:
  - Divisão redimensionável no desktop (mouse ou teclado), painéis empilhados no celular.
  - Abas Descrição, Dicas, Solução (trancada até o aceite) e Submissões.
  - A história fica separada do enunciado.
  - Exemplos aparecem como literais Python.
- **Monaco empacotado localmente**, sem CDN:
  - Só a API do editor, as funcionalidades padrão e a gramática de Python.
  - Tema `bts-night` e atalhos Ctrl+Enter (Executar), Ctrl+Shift+Enter (Enviar) e Ctrl+S (salvar).
  - Erros de sintaxe são marcados na linha do editor.
- **Rascunhos** em duas cópias:
  - `localStorage` imediato e backend com atraso de 1,2 s.
  - Ao abrir o desafio vale a cópia mais recente. Edições feitas offline são reenviadas.
  - Ao sair com alterações pendentes, o rascunho é salvo na hora.
- **Resetar** o código pede uma segunda confirmação.
- **Painel de resultados**:
  - Status, contagem de testes, tempo e memória, e uma mensagem de incentivo.
  - Uma aba por exemplo, com entrada, saída esperada, saída obtida, prints e erro.
  - Os testes ocultos aparecem só como resumo.
  - No aceite: complexidade, link para a explicação e próximo desafio.
  - Em falha do provedor: mensagem clara, botão de tentar de novo e o código preservado.
- **Disponibilidade da execução**: sem Judge0 configurado, Executar e Enviar ficam desabilitados com uma
  explicação. A interface nunca simula uma execução.

**Ferramentas de teste**
- **Duplo de teste do Judge0** (`apps/api/test/support/fake-judge0.ts`): implementa o subconjunto da API
  REST usado pelo adaptador e roda o programa com Python 3.8 local, **sem sandbox**. É exclusivo dos testes
  e se recusa a iniciar com `NODE_ENV=production`. A aplicação nunca o usa.
- `pnpm e2e` (Playwright) sobe uma stack isolada: PostgreSQL descartável, migrations, seed, duplo do
  Judge0, API compilada e Vite.

### Testes executados

| Pacote | Testes | Resultado |
|---|---|---|
| `@bts/shared` | 4 | ✅ |
| `@bts/challenges` | 40 (+ bundle: hash, schema, duplicatas) | ✅ |
| `@bts/api` | 52: mapper, Judge0, saneamento, streak; integração com PostgreSQL real; Run/Submit ponta a ponta com Python 3.8 | ✅ |
| `@bts/web` | 32: dashboard, trilha, listagem e workspace (Run, Submit, aceite, falha, rascunhos, dicas, reset, 404), com MSW | ✅ |
| E2E Playwright | 2 (jornada completa no desktop; workspace e listagem no celular, sem rolagem horizontal) | ✅ |
| Typecheck e build de produção | — | ✅ |
| Bundle do frontend | Sem source maps e sem soluções, testes ocultos ou nomes de funções de referência | ✅ |

A suíte completa rodou duas vezes seguidas, sem falhas.

### Critérios de aceitação da Fase 2
- ✅ Dashboard, Trilha, Listagem e Detalhe do desafio com dados reais.
- ✅ Monaco com Python e código inicial; reset; rascunhos local e no backend.
- ✅ Executar os exemplos, Enviar com todos os testes e painel de resultados.
- ✅ Desafio funcional ponta a ponta, verificado no navegador real pelo E2E.
- 🟡 **Com o Judge0 real**: o adaptador foi testado contra o formato da API do Judge0 1.13 e contra o
  duplo de teste. **Ainda falta rodar na sua máquina com o Docker** (`docker compose --profile judge0 up -d`
  e `JUDGE0_BASE_URL=http://localhost:2358`).

### Problemas encontrados e corrigidos
- `insertText` no Monaco aplica auto-indentação e duplicou a indentação do Python. O app mostrou
  corretamente o `IndentationError` na linha certa. O E2E passou a colar pela área de transferência.
  *(E2E)*
- No desktop, o `<main>` com `flex-1` ignorava a altura do viewport. O editor crescia junto com o conteúdo
  e gerava um loop de `ResizeObserver`. Corrigido com `lg:flex-none`. *(E2E e medição das alturas no navegador)*
- O detalhe do Internal Error do Judge0 (cgroup) chegava à aprendiz. Agora vai só para o log. *(teste de integração)*
- O tipo da exceção não era extraído quando o harness cortava o traceback. *(teste de integração)*
- Tempos menores que 1 ms apareciam como "0 ms". Agora aparecem como "< 1 ms". *(captura de tela)*
- Teste de workspace instável sob a carga da suíte inteira, por causa da rota carregada sob demanda. Prazo
  de espera ajustado. *(execuções repetidas)*
- `apps/web/tsconfig.tsbuildinfo` estava versionado. Agora é ignorado.

### Limitações conhecidas
- **Judge0 real e Docker ainda não executados** neste ambiente (não há Docker aqui).
- O bundle do editor tem 4 MB (1 MB com gzip). Ele só carrega na página do desafio; dá para enxugar as
  funcionalidades do Monaco na Fase 7. O bundle inicial tem 621 KB (188 KB com gzip).
- Com acesso ao próprio processo, o código da aprendiz poderia forjar a linha de resultado e se "aprovar".
  Isso só engana a própria aprendiz (plataforma de uma pessoa) e não vaza testes, porque a comparação
  acontece no backend. Fica documentado para quando houver ranking ou várias usuárias.
- Ainda não há limite de execuções simultâneas por processo (só o rate limit por minuto). Fica para a Fase 3.
- A celebração do JK e as conquistas são da Fase 4. Por enquanto o aceite mostra uma confirmação simples, e
  o Dashboard avisa que as conquistas chegam na Fase 4.

---

## Fase 3 — Execução e avaliação (2026-12-14)

O núcleo desta fase já tinha entrado na Fase 2. Aqui ficaram a robustez, a operação e a verificação real.

### Entregue
- **Limite de carga** (`ExecutionGate`):
  - No máximo N execuções simultâneas por processo, com fila limitada (`EXECUTION_MAX_CONCURRENCY` e
    `EXECUTION_MAX_QUEUE`).
  - Uma execução por aprendiz de cada vez.
  - Acima disso, a resposta é 429 com mensagem clara, e nada conta como tentativa.
  - A vaga é liberada mesmo quando a execução falha.
- **Saúde real do Judge0** no `/api/health`:
  - Consulta `/about` e `/languages/:id`, com cache de 15 s.
  - Distingue `up`, `down` e `not_configured`.
  - Um Judge0 fora do ar não derruba a API.
  - A barra lateral distingue "fora do ar" de "não configurado". Executar e Enviar ficam desabilitados com
    a explicação.
- **`pnpm judge0:check [--record]`**, que usa o mesmo adaptador da API. Verifica:
  - se o Judge0 responde e tem a linguagem configurada;
  - se o stdout volta corretamente;
  - erro de execução, limite de CPU, limite de memória e rede desligada;
  - se a referência de cada desafio publicado é aceita;
  - se o limite por teste do harness (`SIGPROF`) funciona dentro do sandbox.
- Com `--record`, as respostas cruas são gravadas para `judge0.recorded.spec.ts`. A gravação é recusada se
  o alvo for o duplo de teste.
- **Histórico na interface**: na aba Submissões, cada item abre o código enviado e tem o botão
  "Carregar no editor". O 429 aparece como "Aguarde um instante".
- **Compose**: `judge0.conf` também montado em `/judge0.conf` no servidor e nos workers, como no compose
  oficial do Judge0 1.13.1.

### Testes executados

| Pacote | Testes | Resultado |
|---|---|---|
| `@bts/shared` | 4 | ✅ |
| `@bts/challenges` | 40 | ✅ |
| `@bts/api` | 62: limite de carga (concorrência, fila, 1 por aprendiz, liberação em erro); saúde real e Judge0 fora do ar; clique duplo → 429; **cada desafio publicado**: referência aceita e código inicial reprovado | ✅ |
| `@bts/web` | 35: histórico com "carregar no editor", 429, Judge0 fora do ar × não configurado | ✅ |
| E2E Playwright | 2 | ✅ |
| `judge0:check` contra o duplo de teste | 8/10 | ✅ esperado |

O `judge0:check` contra o duplo de teste reprovou memória e rede, como deveria: o duplo não tem sandbox. Isso
mostra que a ferramenta detecta um ambiente sem isolamento. **No Judge0 real, as 10 verificações precisam
passar.**

### Critérios de aceitação da Fase 3 (PRD §18)
- ✅ Adaptador Judge0, harness, testes ocultos, normalização de status, histórico de submissões, progresso
  persistido, tratamento de erros e limites de segurança.
- ✅ Testado com soluções corretas e incorretas em todos os desafios publicados.
- 🟡 **Na sua máquina:**
  1. `docker compose --profile judge0 up -d`
  2. `pnpm judge0:check --record` (todas as verificações devem passar)
  3. Commitar o arquivo gerado em `__recorded__/`

  Este ambiente não tem Docker.

### Problemas encontrados e corrigidos
- Nenhum defeito novo de produto apareceu nesta fase. O `judge0:check` passou a recusar `--record` contra o
  duplo de teste, para evitar gravar respostas sem sandbox como se fossem do Judge0 real.

### Limitações conhecidas
- O limite de carga vale por processo da API. Com várias réplicas seria preciso um limite distribuído (por
  exemplo, no Redis). Hoje há só uma instância.
- O cache de 15 s da saúde faz a interface levar até 15 s para perceber que o Judge0 voltou ou caiu. Durante
  esse intervalo, uma execução com o Judge0 fora do ar recebe 503 com mensagem clara.

## Fase 4 — Experiência BTS (2026-12-14)

### Entregue
- **Conquistas configuráveis** (PRD §11):
  - As 13 conquistas da tabela do PRD, com nomes em pt-BR, ficam em `apps/api/src/modules/achievements/achievement-catalog.ts`.
  - O seed sincroniza o catálogo no banco. Os critérios ficam em JSON e são validados por zod: no seed, um
    critério inválido é recusado; na leitura, ele é ignorado e registrado no log.
  - Tipos de critério: quantidade, quantidade por dificuldade, nível completo, N desafios de um tópico,
    todos os desafios de um tópico (com um mínimo, para não liberar cedo enquanto o banco ainda tem
    poucos desafios), recuperação depois de reprovação (Debugging Queen) e os 100 desafios.
  - A avaliação é retroativa: uma conquista nova no catálogo vale para o histórico existente. Uma
    conquista liberada nunca é retirada (PRD §11.1).
  - API: `GET /api/achievements` (todas, com progresso `current/target`) e `GET /api/achievements/unlocked`
    (mais recentes primeiro).
- **Comemoração da primeira conclusão** (PRD §7):
  - Só aparece na primeira conclusão. Envios aceitos depois mostram um feedback menor e variado (§7.3).
  - O backend devolve `celebration` no resultado do Enviar: título, marcos atingidos, próximo marco
    (1, 5, 10, 25, 50, 100) e conquistas novas.
  - O modal usa `<dialog>` nativo: o foco fica preso nele, Esc fecha e o conteúdo atrás fica inerte. Tem
    confete em canvas (com corações), desligado com `prefers-reduced-motion`, a arte e a mensagem do marco
    mais importante ou uma sorteada.
  - Tem a barra do próximo marco, as conquistas novas, os botões "Continuar" e "Próximo desafio" e o aviso
    fan-made.
  - Marcos: primeiro desafio, 5/10/25/50, primeiro médio, primeiro difícil, nível completo e os 100.
- **Arte**: ilustração SVG original (personagem chibi com orelhinhas de coelho, microfone e coração), feita
  à mão para o projeto, sem foto nem imagem oficial. Para trocar, veja `apps/web/src/assets/celebration/index.ts`.
- **Mensagens** (`features/celebration/messages.ts`): escritas pelo app. Nenhuma é atribuída ao Jungkook ou
  ao BTS, e um teste garante isso.
- **Conquistas na interface**: a página Conquistas (desbloqueadas com data; as que faltam com barra de
  progresso) e "Conquistas recentes" no painel inicial.

### Testes executados

| Pacote | Testes | Resultado |
|---|---|---|
| `@bts/shared` | 4 | ✅ |
| `@bts/challenges` | 40 | ✅ |
| `@bts/api` | 72: regras de conquista, marcos e catálogo (tópicos existem, critérios válidos); integração: comemoração na 1ª conclusão com Debugging Queen + Primeira Nota Roxa, sem comemoração na 2ª, lista com progresso, idempotência | ✅ |
| `@bts/web` | 41: comemoração completa × feedback menor, modal em StrictMode, página de conquistas, recentes no painel, mensagens | ✅ |
| E2E Playwright | 2: a jornada agora cobre a comemoração real, o reenvio sem comemoração e a página de conquistas | ✅ |

### Problemas encontrados e corrigidos
- **O modal fechava sozinho em desenvolvimento.** O `close()` na limpeza do efeito disparava `onClose` no
  StrictMode, que monta, desmonta e remonta. Só o E2E pegou, porque o jsdom não implementa `<dialog>`. A
  correção foi tirar o `close()` da limpeza. Também entrou um polyfill mínimo de `<dialog>` no setup dos
  testes e um teste em StrictMode. Confirmei que esse teste falha com o código antigo.

### Limitações
- A arte é um placeholder até a usuária fornecer outra.
- "Encantadora de Árvores" e "Map of the Soul" dependem dos desafios desses tópicos e níveis, que ainda
  não foram escritos (Fase 6).
- No Chromium headless deste ambiente os emojis aparecem como "▯" por falta de fonte de emoji. Em
  navegadores normais eles aparecem.

## Fase 5 — Sala de Música (2026-12-14)

### Entregue
- **Busca na YouTube Data API v3**, sempre pelo backend (PRD §10.3):
  - Usa `search.list` com `type=video`, `videoEmbeddable=true` e `maxResults=10`. A busca é focada em BTS:
    "spring day" vira "BTS spring day", sem duplicar quando o termo já está lá.
  - A consulta é validada (2 a 100 caracteres, sem caracteres de controle).
  - Os títulos vêm decodificados (`&#39;` → `'`). Só entram miniaturas dos hosts do YouTube; as demais
    são trocadas pela miniatura padrão do vídeo.
  - Itens que não são vídeo são descartados. Nada é inventado: só aparece o que o YouTube respondeu.
  - Cache em memória por 12 h por consulta: repetir uma busca não gasta cota. Buscas idênticas
    simultâneas (clique duplo) viram uma só chamada.
  - O navegador busca só quando a pessoa envia (Enter ou botão), nunca a cada tecla, sem novas tentativas
    automáticas e com cache próprio.
- **Limite diário de pesquisas** (pedido da usuária):
  - `YOUTUBE_DAILY_SEARCH_LIMIT`, padrão 80. Cada pesquisa gasta 100 das 10.000 unidades gratuitas, então
    80 pesquisas usam no máximo 8.000.
  - A vaga é reservada no banco **antes** de chamar o YouTube, com um `INSERT … ON CONFLICT … WHERE count
    < limite` atômico. Assim o limite vale depois de reinícios e com pesquisas simultâneas (há teste).
  - O dia é o da cota do Google: meia-noite no horário do Pacífico, que cai às 05:00 em Brasília (04:00
    no horário de verão dos EUA).
  - Ao atingir o limite, a API responde 429 com o código `youtube_daily_limit` e o horário em que a busca
    volta. A interface desabilita a busca, mostra "N de 80 pesquisas usadas hoje" e oferece abrir a busca
    no YouTube.
  - Buscas do cache, links colados, favoritos e histórico continuam funcionando.
  - Também há um limitador por minuto: 15 buscas/min por IP.
- **Chave configurável pela interface** (pedido da usuária), em Perfil → Integrações:
  - O campo é do tipo senha, com opção de mostrar.
  - Ao salvar, o servidor confere o formato, **valida a chave com o Google** e só então guarda no banco. A
    validação usa `i18nLanguages.list`, que custa 1 unidade e não conta no limite.
  - A chave **nunca volta para o navegador**: a interface recebe só se ela existe, a origem e os 4 últimos
    caracteres. Ela também não aparece em logs, porque a URL com a chave nunca é registrada.
  - A chave da interface tem prioridade sobre `YOUTUBE_API_KEY` do `.env`. Remover a chave volta a usar a
    do `.env`, se houver.
  - Erros do Google viram mensagens claras: chave inválida, API não ativada no projeto, restrição de
    site/IP, cota esgotada e YouTube fora do ar.
- **Player oficial** (IFrame Player API, no domínio `youtube-nocookie.com`):
  - Tem botões próprios de tocar/pausar e é responsivo.
  - Os erros 2, 5, 100, 101, 150 e 153 viram mensagens com o link "Abrir no YouTube".
  - Se o script do player não carregar (rede ou bloqueador), a interface avisa.
  - Nada é baixado nem redistribuído.
- **Sem chave** (modo alternativo do PRD):
  - A busca abre o YouTube numa nova aba.
  - **Tocar um link** resolve o link via oEmbed (sem chave e sem cota) e toca no player. Funciona com watch,
    youtu.be, shorts, embed e live.
- **Favoritas e Tocadas recentemente** ficam no servidor. Uma música entra no histórico quando começa a
  tocar de fato, uma vez por vídeo; a lista não repete vídeos e o servidor guarda as últimas 200.
- **Visual**: destaque com fundo roxo inspirado em capa de álbum ("Tocando agora", ou "Continue de onde
  parou" com a última música), playlists sugeridas e cards de resultado.
  - As playlists sugeridas são **buscas temáticas**, não listas de IDs escritas à mão.

### Testes executados

| Pacote | Testes | Resultado |
|---|---|---|
| `@bts/shared` | 23 (+19): leitura de links do YouTube (aceitos e recusados, inclusive domínios falsos), foco em BTS | ✅ |
| `@bts/challenges` | 40 | ✅ |
| `@bts/api` | 93 (+21): cálculo do dia da cota e do horário de verão, mapeamento de erros do Google, entidades HTML, miniaturas; integração com o **duplo de teste da YouTube Data API** (configurar, validar e remover a chave; a chave nunca aparece nas respostas; cache; **limite diário sequencial e simultâneo**; o dia anterior não conta; cota esgotada; YouTube fora do ar; limitador por minuto; oEmbed; favoritos; histórico) | ✅ |
| `@bts/web` | 52 (+11): sem chave (abre o YouTube, link toca e entra no histórico uma vez, erros do player), com chave (busca só ao enviar, cache, uso do dia, favoritar, limite atingido), Perfil (salvar, erro, remover, a chave nunca aparece na tela) | ✅ |
| E2E Playwright | 4 (+2): configurar a chave pela interface (recusada e depois aceita), buscar, favoritar e recarregar; Sala de Música no celular sem rolagem horizontal | ✅ |

O bundle de produção da web não contém chave nem chamadas à Data API, só o carregador oficial do player.

### Problemas encontrados e corrigidos
- **O limitador por minuto "lembrava" acessos depois de ser zerado nos testes.** O serviço guarda os
  acessos em dois mapas. Criei o helper `resetThrottler`, só para testes.
- O pacote `shared` não carrega tipos de DOM nem de Node, então declarei só o subconjunto de `URL` que ele
  usa.

### Limitações
- **Nenhuma busca real foi feita**, porque não há chave neste ambiente. O formato das respostas e dos erros
  segue a documentação do Google e está coberto pelo duplo de teste. Com a sua chave: Perfil →
  Integrações → salvar → buscar uma música.
- A chave fica guardada **sem criptografia** no banco. Ela nunca sai pela API, mas quem tem acesso ao
  banco consegue lê-la. Como a aplicação ainda não tem login, qualquer pessoa que acesse a URL pode trocar
  ou remover a chave, mas não lê-la. A proteção de acesso entra na etapa de deploy.
- O cache de buscas fica na memória e é perdido ao reiniciar. Isso não afeta o limite, que fica no banco.
- O limite conta tentativas: uma pesquisa que falha no Google também conta, porque o Google também cobra
  a cota nesse caso.

## Fase 6 — Banco de 100 desafios (2026-12-14)

### Entregue
- **100/100 desafios** em `packages/challenges/content/`, nos cinco níveis (20 · 25 · 25 · 20 · 10).
  Distribuição de dificuldade: Debut 18 fáceis e 2 médios; HYYH 9 e 16; Love Yourself 8, 15 e 2 difíceis;
  Map of the Soul 2, 14 e 4; BTS Legend 10 difíceis.
- **Temática BTS em todos** (pedido da usuária): cada desafio tem uma história com integrantes e uma
  situação da carreira (turnê, fansign, estúdio, MV, BTS Festa…). A narrativa explica a mecânica. Por
  exemplo: a fila do fansign do Jin com passe VIP é uma `deque`; as dependências da produção do álbum são
  uma ordenação topológica; a turnê mundial saindo de Seul é o caixeiro viajante com bitmask. Os sete
  integrantes aparecem em 22 a 51 desafios cada.
- Os textos **não falam pelos integrantes**. São situações fictícias e bem-humoradas, sem declarações
  atribuídas a eles nem fatos inventados apresentados como reais. Marcas reais (nome da empresa) ficaram fora
  dos slugs e dos títulos.
- **Cada desafio tem 5 artefatos**: `challenge.ts` (enunciado, exemplos, 3+ dicas, explicação da solução,
  complexidade), `reference.py`, `brute.py` (solução **independente**, de outro algoritmo sempre que
  possível: Bellman-Ford contra Dijkstra, permutações contra DP de bitmask, `json` contra parser
  recursivo…), `generator.py` e `tests.json` gerado (1.589 testes ocultos no total, de 8 a 19 por desafio).
- **Cobertura**: 34 tópicos como tópico principal e as **100 mecânicas** distintas (o validador garante).
  Cada tópico só aparece a partir do nível em que é introduzido.
- O 100º desafio, "A Trilha Final", junta técnicas da jornada (busca binária na resposta + BFS) e fecha com
  uma mensagem de conclusão.

### Mudanças de infraestrutura
- `build-tests` roda o gerador **duas vezes com `PYTHONHASHSEED` diferentes** e falha se a saída mudar.
  Isso pegou um gerador que iterava sobre um `set` de strings.
- `scripts/lib/gentools.py`: utilitários compartilhados pelos geradores (árvores em ordem de nível, BSTs,
  grafos e árvores aleatórias, grades, `dedupe`).
- Dois desafios de complexidade exponencial (#91 caixeiro viajante e #94 atribuição, ambos O(2ⁿ·n…)) têm
  `timeLimitSeconds: 4`, para dar folga a soluções corretas menos otimizadas em Python puro.
- Interface: com o catálogo completo, a lista diz "Os 100 desafios estão abertos" e o painel tem uma
  mensagem própria para quem concluir os 100.

### Testes executados

| Verificação | Resultado |
|---|---|
| `challenges:validate --complete` (schema, exemplos, referência ≤ ¼ do limite de tempo, força-bruta, código inicial reprovado, unicidade, similaridade, tópicos por nível, tamanho ≤ 512 KB) | ✅ 100/100 |
| `build-tests` (determinismo + força-bruta concordando em todos os casos não marcados como grandes) | ✅ 100/100 |
| `@bts/shared` | ✅ 23 |
| `@bts/challenges` | ✅ 40 |
| `@bts/web` | ✅ 52 |
| `@bts/api` | ✅ 190 (+97). O teste de integração agora submete a **referência e o código inicial dos 100 desafios** pela API real, com o duplo do Judge0 executando Python 3.8: a referência é aceita e o código inicial é reprovado |
| E2E Playwright | ✅ 4 (a lista no celular renderiza os 100 sem rolagem horizontal) |
| Typecheck e lint | ✅ |

Referências mais lentas: #91 com 188 ms, #80 com 127 ms e #94 com 118 ms. Todas ficam bem abaixo de ¼ do
limite.

### Problemas encontrados e corrigidos
- **Exemplos errados que o validador pegou**:
  - #18: a saída do exemplo estava errada.
  - #54: a explicação de um exemplo era confusa e foi trocada por um caso melhor.
  - #70: "lose" e "sole" diferem em duas letras, então a escada não valia. Montei uma escada real de 8
    palavras.
  - #99: a saída correta é 18, não 20.
  O validador executa todos os exemplos contra a referência, então nenhum exemplo publicado está errado.
- **Payloads acima de 512 KB** (#51, #52, #59, #65): reduzi os casos grandes.
- **Testes duplicados** (#37, #57, #83): passaram pelo `dedupe`.
- **Tópico fora do nível** (#63 usava "backtracking" no Love Yourself): troquei por recursão.
- **Nome de parâmetro** `T` (#98) violava o snake_case: virou `end_minute`.
- **Testes da API, do E2E e da web com contagens fixas da época dos 3 desafios**: agora são derivados do
  bundle. O teste dos 100 desafios zera o limitador por minuto entre os casos, porque são 200 envios
  seguidos.

### Limitações
- A revisão de conteúdo foi **automatizada**: corretude, independência da força-bruta, unicidade e
  similaridade. Ninguém leu os 100 textos como aprendiz. Recomendo ler alguns de cada nível e ajustar a
  dificuldade percebida.
- Os limites de tempo foram calibrados com o CPython 3.8 local. No Judge0 real, ou no futuro motor WASI, o
  desempenho pode ser diferente. Vale rodar `judge0:check`, ou o equivalente do novo motor, com os 100
  desafios quando o motor estiver definido.
- Alguns desafios de grafos usam entradas menores que o máximo do enunciado, para caber em 512 KB. A
  restrição publicada continua sendo um limite superior honesto.

## Fase A (desktop) — Protótipo do motor Python em WASM (2026-12-14)

Objetivo: escolher o motor que substitui o Judge0 no app desktop. Os dois candidatos rodaram na mesma versão
(Python 3.14) e pelo mesmo harness de produção (`buildPythonProgram` + `evaluate`).

### Decisão: CPython 3.14.9 WASI no `node:wasi`
Montagem que funcionou:
- `python.wasm` compilado **uma vez** por processo e uma instância nova num `worker_threads` por execução.
- Argumentos `-I -S -B -X utf8`. Pastas visíveis: só `/lib` (stdlib) e `/app` (temporária da execução).
- Prazo: `worker.terminate()`, que interrompe o WASM no meio de um laço.
- Teto de memória: o limite máximo da memória linear é reescrito no binário antes de compilar (256 MB).
  Estourar vira `MemoryError` legível.
- Pilha do worker: 16 MB (`resourceLimits.stackSizeMb`). Com os 4 MB padrão, o #25 caía com "Maximum call
  stack size exceeded" ao liberar uma lista encadeada de ~170 mil nós.
- Stdlib marcada como só-leitura no disco: o `node:wasi` não tem pasta só-leitura e, sem isso, o código da
  aprendiz conseguia gravar arquivos na stdlib.
- Worker com `execArgv: []`. Sem isso, cada worker herdava o loader do `tsx` e custava ~1 s a mais.

| Verificação | Resultado |
|---|---|
| Referências dos 100 desafios | 100/100 aceitas (no Python 3.14 nativo também, então 3.8 → 3.14 não quebra conteúdo) |
| Códigos iniciais | 0/100 aceitos |
| Teste mais lento × limite | pior caso 23% do limite (#80: 477 ms de 2 s). Nenhum passa de ¼, **não precisa recalibrar** |
| WASI × nativo (teste mais lento de cada desafio) | mediana 1,6×, p90 2,3×, pior 4,7× (#36) |
| Um Enviar completo | mediana 392 ms, p90 565 ms, pior 1,2 s (nativo: 187 / 357 / 753 ms) |
| Custo fixo por execução | ~300 ms (worker + boot do Python + imports do runner); a primeira do processo ~1,5 s |
| Laço infinito | TLE no prazo, processo da API intacto |
| Memória (`bytearray(10**9)`, `[0]*10**8`) | `MemoryError` |
| Recursão 5000 / infinita | funciona / dica de `RecursionError` |
| Rede, `/etc/passwd`, listar `/`, `subprocess` | todos bloqueados |
| Escrita na stdlib | bloqueada (`PermissionError`) com a stdlib só-leitura |
| Tamanho do runtime | `python.wasm` 30 MB + stdlib 13 MB |

### Descartado: Pyodide 314.0.8 (Python 3.14.2)
- No Node, o Python acessa o processo inteiro pelo módulo `js`. No teste,
  `js.eval("process.getBuiltinModule('child_process').execSync(...)")` executou um comando no host e listou `/`.
- `loadPyodide` levou 5,5 s a frio e 4,6 s numa segunda instância. Um interpretador limpo por execução fica
  lento demais, e reaproveitar um interpretador vaza estado entre execuções.

### Pendências para a Fase B
- **Prazo por teste**: sem `signal.setitimer` no WASI, um teste lento estoura o prazo do lote inteiro, e todos
  os testes aparecem como TLE. Antes eram mostrados os que passaram.
- Aquecer o motor na inicialização da API, para a primeira execução não pagar ~1,5 s.
- Traduzir "Maximum call stack size exceeded" (recursão em C, que não é pega pelo `RecursionError`) para uma
  mensagem amigável.
- O `node:wasi` ainda emite `ExperimentalWarning`.
- Repetir no Windows: stdlib só-leitura, caminhos das pastas e pilha do worker.

## Fase B (desktop) — `WasiProvider` na API (2026-12-14)

O Python 3.14 em WebAssembly virou o motor padrão de Run/Submit (`EXECUTION_PROVIDER=wasi`). O Judge0
continua selecionável (`EXECUTION_PROVIDER=judge0`) até a Fase F.

### O que mudou
- **Runtime**: `packages/challenges/scripts/fetch-python.ts` baixa o CPython 3.14.9 WASI (versão e SHA-256
  fixos) para `packages/challenges/python-wasi/` (fora do git) e deixa a stdlib só-leitura. Roda dentro do
  `build` do pacote e é idempotente. Extrai o zip com `node:zlib`, sem dependência nova, e recusa caminhos
  que saiam da pasta.
- **Executor** (`packages/challenges/src/wasi.ts` + `python/wasi-worker.mjs`): a montagem da Fase A. A API e o
  validador usam o mesmo código.
- **Prazo por teste sem `setitimer`**: o runner emite `marker + ">"` antes e `marker + "+" + resultado`
  depois de cada teste. O executor acompanha essas linhas e corta no prazo do teste, e o `parseHarnessOutput`
  reconstrói o resultado parcial. Assim um teste lento vira TLE só nele: os anteriores continuam valendo e os
  seguintes ficam `not_run`, como no Judge0.
- **Outros limites**: prazo total (laço no nível do módulo), teto de saída escrita direto no descritor
  (1 MB) e mensagem amigável para a pilha estourada.
- **API**: `WasiProvider` atrás do `ExecutionProvider`, escolhido por `EXECUTION_PROVIDER`. Ele aquece o motor
  na inicialização, para a primeira execução não pagar ~1,5 s. O `/health` mostra `Python 3.14.9 (WebAssembly)`,
  ainda com o nome legado `judge0`, que muda na Fase F. `PYTHON_WASI_DIR` aponta para outro runtime (Fase D).
- **Validador e testes do harness** rodam no runtime de produção. O `local-python.ts` foi apagado: validar o
  conteúdo não exige mais Python instalado. O Python 3.8 só é usado pelo `challenges:build-tests`, para os
  geradores.
- `pnpm test` roda os pacotes **em sequência**. Em paralelo, a compilação do `python.wasm` em cada processo de
  teste deixava a máquina tão carregada que testes da web estouravam o tempo de espera.

### Verificação
| Verificação | Resultado |
|---|---|
| `pnpm test` | shared 23, web 52, challenges 51 (+11), api 194 (+4): tudo verde |
| `pnpm typecheck` | ✅ |
| `pnpm challenges:validate --complete` (no WASI) | 100/100 em 131 s |
| App rodando (`pnpm dev`), Run pela API | referência 3/3 em 0,5 s; laço infinito → TLE no 1º teste, demais `not_run`, em 2,5 s; erro de sintaxe → erro de compilação |

### Limitações
- **Windows ainda não testado**. Pontos a conferir na Fase D: a stdlib só-leitura (no Windows o atributo
  impede alterar arquivos, mas não criar arquivos novos em pastas) e o caminho das pastas no `node:wasi`.
- O prazo por teste é de **relógio**, não de CPU como no `setitimer`. Com a máquina muito carregada, um teste
  no limite pode virar TLE. A folga atual é grande: o pior caso usa 23% do limite.
- `pnpm test` ficou mais lento (~4 min), por causa da validação dos 100 desafios no WASI (~2 min).
- O `node:wasi` é a única barreira, o que basta para a aprendiz rodando o próprio código. Testado: symlink,
  `..` e hardlink não saem das pastas liberadas. Como root, a execução fica desligada, porque a stdlib
  só-leitura (permissão de arquivo) não protegeria nada. Se o app passar a executar código de outras pessoas:
  wasmtime com pastas só-leitura de verdade, num processo separado sem privilégios.

## Fase C (desktop) — SQLite no lugar do PostgreSQL (2026-12-14)

O banco virou um arquivo SQLite (`DATABASE_URL=file:../../.data/bts.db`, relativo a `apps/api`). Não há
mais servidor de banco: o Postgres do Docker e o `embedded-postgres` saíram.

### O que mudou
- **Schema**: provider `sqlite`, sem `@db.Uuid`. As listas escalares (`secondaryTopics`, `constraints`,
  `learningObjectives`, `supportedLanguages`, `viewedHints`) viraram `Json`, porque o SQLite não tem colunas
  de lista. `enum` e `Json` funcionam no SQLite do Prisma 7.
- **Migrations**: as 3 de Postgres deram lugar a uma inicial de SQLite (`20261214200000_init`).
- **`viewedHints` sem default no banco**: o Prisma gera `DEFAULT []`, que o SQLite lê como identificador
  entre colchetes e grava `""`, o que quebraria a leitura do JSON. Quem cria o progresso passa `[]`.
- **Código**: o `push` das dicas virou leitura e escrita da lista; o `createMany({ skipDuplicates })` das
  conquistas virou `upsert` por conquista; o SQL cru do limite do YouTube usa a data como parâmetro em vez
  de `NOW()` (o `INSERT … ON CONFLICT … RETURNING` funciona igual no SQLite e mantém a reserva atômica).
- **Adapter**: `@prisma/adapter-better-sqlite3`, com override para o **better-sqlite3 13.2.0**. O 12.x que o
  adapter pede abortava o processo de teste no Node 24 (`Assertion failed: (env) != nullptr` no destrutor
  de `Statement`), corrigido na 13.0.2. A 13 também é N-API: o binário independe da versão do Node que o
  app desktop embutir, e vem pré-compilado no pacote.
- **Testes e E2E**: banco SQLite descartável num arquivo temporário, com as migrations reais.
- **Dados da usuária**: o conteúdo do Postgres de desenvolvimento (chave do YouTube, contador do dia,
  favorito, histórico, rascunho e progresso) foi copiado para o SQLite novo. O Postgres não foi apagado.

### Verificação
| Verificação | Resultado |
|---|---|
| Testes da API | 194/194 no SQLite (dicas, limite diário com pesquisas simultâneas, conquistas, progresso) |
| App rodando | banco `up`; chave do YouTube, favorito e desafio iniciado preservados |

### Pendências
- O `docker-compose.yml` ainda aponta a API para o Postgres. Ele sai inteiro na Fase F, junto com o Judge0.
- Na Fase D, a API precisa aplicar as migrations sozinha na inicialização: no app instalado não há o CLI
  do Prisma. (Feito na Fase D.)

## Fase D (desktop) — API autocontida como sidecar (2026-12-14)

A API agora prepara o próprio banco e pode ser empacotada numa pasta que roda só com o `node`.

### O que mudou
- **Inicialização** (`main.ts`): antes de ouvir, a API aplica as migrations pendentes e roda o seed
  (idempotente). Vale para o dev também: `pnpm dev` basta, sem `db:migrate` nem `db:seed`.
- **Migrações sem o CLI do Prisma** (`src/prisma/migrate.ts`, com `node:sqlite`): aplica cada
  `migration.sql` numa transação e registra em `_prisma_migrations` no formato do Prisma (o
  `prisma migrate status` reconhece o banco). Chaves estrangeiras ficam desligadas durante a migração e são
  conferidas antes do commit, porque o Prisma redefine tabelas no SQLite com DROP + RENAME, e com elas ligadas
  o `ON DELETE CASCADE` apagaria o progresso. Antes de migrar um banco com dados, guarda uma cópia
  (`bts.db.antes-da-migration.bak`).
- **Seed** movido para `src/prisma/seed/` (entra no build); `prisma/seed.ts` só chama ele.
- **Rede**: a API escuta só em `127.0.0.1` (`API_HOST`). `EXIT_ON_STDIN_END=true` faz a API sair quando o
  stdin fecha: o app desktop segura esse pipe, então a API não fica órfã se o app cair.
- **Stdlib só-leitura refeita a cada partida** (~5 ms): instaladores podem não preservar permissões.
- **`build:sidecar`** (`apps/api/scripts/build-sidecar.ts`): esbuild junta o `dist/` do Nest e as dependências
  em `sidecar/main.cjs`. Ficam de fora só o `better-sqlite3` (binário win32-x64 e o da máquina), o conteúdo
  dos desafios, o runner, o Python WASI e as migrations. Os arquivos nossos continuam achando esses vizinhos
  como no pacote de origem. O script termina subindo o sidecar num banco novo e conferindo banco, 100
  desafios, Python e a saída ao fechar o stdin; se algo falhar, o build falha.
- **E2E**: o stack não roda mais migrate e seed à parte (a API faz), e espera a API responder antes de subir
  o Vite.

### Verificação
| Verificação | Resultado |
|---|---|
| Testes | shared 23, web 52, challenges 52, API 197 (3 novos do migrador, um deles conferido desligando a proteção) |
| E2E (Playwright) | 4/4 |
| Banco migrado pela API | `prisma migrate status`: "Database schema is up to date!" |
| Sidecar | 76 MB, 573 arquivos; pronto em 2,3 s num banco novo e 0,8 s depois; submissão com laço infinito vira TLE; CORS aceita `http://tauri.localhost` |
| Dev | banco existente intacto; escuta só em 127.0.0.1 |

### Pendências (só dá para conferir no Windows)
- No Windows, o atributo só-leitura protege os arquivos da stdlib, mas não impede criar arquivos novos nas
  pastas. (Na Fase E, o app passou a rodar o Python de uma cópia na pasta de dados: a pasta de instalação não
  é mais alterada.)
- Conferir no Windows os caminhos (`DATABASE_URL=file:C:\…`), o worker com pilha de 16 MB e o `node.exe`.
- O conteúdo dos desafios vai dentro do app, incluindo os testes ocultos e as soluções de referência: quem
  abrir a pasta de instalação consegue ler. É inevitável num app offline.
- O duplo de teste do Judge0 usa `python3.8` por padrão; nesta máquina os testes rodam com
  `PYTHON_BIN=python3.14`. Ele sai na Fase F.

## Fase E (desktop) — Shell Tauri (2026-12-14)

`apps/desktop`: Tauri 2.13 (Rust), alvo Windows 11 com instalador NSIS por usuário (sem pedir admin).

### Como funciona
- **Ao abrir**: o app escolhe uma porta livre e sobe a API com o `node` embutido (externalBin) e o
  `api/main.cjs` (recurso, vindo do `build:sidecar`). Banco, log (`api.log`) e a cópia do Python ficam na
  pasta de dados do app. A janela nasce escondida e aparece quando a API aceita conexões (ela só ouve depois
  de migrar e fazer o seed), se a API sair, ou após 60 s.
- **URL da API**: injetada na página antes de carregar (`window.__BTS_API_URL__`); o `api-client` usa ela no
  lugar do `VITE_API_URL`. O CORS da API libera a origem da webview (`http://tauri.localhost` no Windows,
  `tauri://localhost` no Linux, o Vite no dev).
- **Ao fechar ou cair**: a API sai quando o stdin fecha. Testado no Linux: com o app derrubado por SIGKILL, a
  API saiu sozinha.
- **Links externos** (`target="_blank"`, `window.open`): abrem no navegador padrão. Por padrão o Tauri 2.13
  nega novas janelas, então antes eles não faziam nada.
- **Rotas**: o `createBrowserRouter` funciona, porque o Tauri devolve o `index.html` para caminhos
  desconhecidos.

### Ajustes que o app pediu
- **Python fora da pasta de instalação** (`PYTHON_WASI_RUNTIME_DIR`): a API copia o runtime para a pasta de
  dados (uma vez por versão, com rename atômico) e protege a stdlib da cópia. Antes, a stdlib só-leitura dentro
  da instalação quebrava o rebuild do Tauri ("Permission denied") e poderia atrapalhar instalador, atualização
  e desinstalação; numa instalação em `Program Files`, o `chmod` nem funcionaria.
- **Primeira abertura**: o seed completo levava ~7 s no disco da home (btrfs; 2,9 s em tmpfs), com a janela
  escondida. O `build:sidecar` agora guarda o banco da conferência (migrado e com os desafios) como
  `seed.db`, e o app copia ele quando não há banco. Resultado: 6,3 s → 1,8 s na primeira abertura, 1,3 s nas
  seguintes.
- **SQLite em WAL** (gravado no arquivo pelo migrador) com `synchronous=NORMAL`: commits sem fsync. Uma queda
  de energia pode perder os últimos segundos gravados, mas não corrompe o banco.

### Verificação (Linux)
| Verificação | Resultado |
|---|---|
| Build de release (`tauri build --no-bundle`) | sem avisos; rebuild depois de rodar o app também funciona |
| App de release | API pronta em 1,8 s (primeira) e 1,3 s; banco e Python `up`; webview conectada à API; CORS ok |
| Queda do app (SIGKILL) | a API saiu sozinha |
| `pnpm desktop:dev` | janela com o Vite, API do sidecar, CORS `http://localhost:5173`, webview conectada |
| Testes | shared 23, web 52, challenges 54, API 197; E2E 4/4 |

### Pendências (só no Windows)
- Gerar o instalador (`pnpm desktop:build`) e testar: instalação sem admin, `node.exe` sem janela de console,
  caminho `C:\…` do banco, pilha de 16 MB do worker, desinstalação.
- **Player do YouTube no WebView2**: o YouTube pode recusar o embed vindo de `http://tauri.localhost` (erro
  153). Não dá para testar no Linux, onde a origem é outra.
- Abrir o app duas vezes sobe duas APIs no mesmo banco (o SQLite aguenta, mas não é o ideal); um plugin de
  instância única resolveria.

## Segurança do app desktop — token por abertura (2026-12-14)

Achado da revisão de segurança da Fase E: a API do app escutava em `127.0.0.1` sem autenticação. Uma página
aberta no navegador poderia chamá-la, inclusive por DNS rebinding, e ler a chave do YouTube ou executar
Python, sendo que o `node:wasi` não é uma barreira forte.

- O shell gera 32 bytes aleatórios a cada abertura e passa à API (`API_TOKEN`) e à página
  (`window.__BTS_API_TOKEN__`, só no frame principal: o iframe do YouTube não vê).
- Com `API_TOKEN`, a API exige o header `X-BTS-Token` (comparação em tempo constante) e um `Host` local em
  toda requisição; o preflight de CORS passa antes. Sem `API_TOKEN` (dev, testes), nada muda.
- Verificado: 4 testes de integração (token, outro token, Host de fora, preflight), teste do `api-client`, a
  conferência do `build:sidecar` (sem token → 403) e o app real no Linux (as requisições da webview passam,
  `curl` sem token recebe 403).

## Fase F (desktop) — Judge0 e Docker removidos (2026-12-14)

- **Saíram**: o `Judge0Provider`, o mapeamento de status, as respostas gravadas (`__recorded__`), o
  `judge0:check`, os duplos de teste do Judge0, as variáveis `JUDGE0_*` e `EXECUTION_PROVIDER`, o
  `docs/JUDGE0.md`, `docker/`, `docker-compose.yml` e `.dockerignore`.
- **Health**: o check `judge0` virou `execution` (API e web).
- **Testes que usavam o duplo do Judge0 agora rodam no Python WASI real**: Run/Submit ponta a ponta, as 100
  referências aceitas e os 100 códigos iniciais reprovados pela API, o clique repetido (429, com um laço
  infinito) e o E2E. A garantia de que o programa só recebe argumentos (nenhuma saída esperada) continua
  testada, agora com um spy no provider. Os testes de Judge0 sobrecarregado ou travado saíram junto com ele.
- `pnpm test` não precisa mais do Python 3.8 (só o `challenges:build-tests` usa).

### Verificação
| Verificação | Resultado |
|---|---|
| Testes | shared 23, web 54, challenges 54, API 190; ~5 min no total |
| E2E (Playwright) | 4/4, com o código rodando no Python WASI |
| Dev | health: banco, `execution` (Python 3.14.9) e YouTube `up` |

### Pendências
- O PRD ainda descreve o Judge0 (§6.4, §14): atualizar na Fase G, junto com o restante da documentação.
- Na máquina de desenvolvimento ficaram o container `bts-code-universe-db-1` (parado), o volume
  `bts-code-universe_db-data` (dados antigos do Postgres, já copiados para o SQLite) e a imagem
  `postgres:18-alpine`. Podem ser apagados com `docker rm`, `docker volume rm` e `docker rmi`.

## Fase G (desktop) — Instalador e documentação (2026-12-14)

- **Workflow `App desktop (Windows)`** (`.github/workflows/desktop-windows.yml`): em `windows-latest`, roda
  `pnpm desktop:build` e publica o instalador NSIS como artefato. Dispara em pull requests, tags `v*` ou
  manualmente. O `build:sidecar` dentro dele sobe a API empacotada num banco novo já no Windows: é a primeira
  conferência automática no sistema alvo (caminhos `C:\…`, cópia do Python, token, saída ao fechar).
- **`.gitattributes`** com `eol=lf`: o checkout no Windows não troca as quebras de linha do conteúdo e do Python.
- **Cópia do Python mais robusta no Windows**: sem `rename` de pasta (o antivírus costuma travar arquivos
  recém-copiados); o `VERSION` é copiado por último e marca a cópia completa; o `rmSync` tenta de novo. Se a
  preparação falhar, a API sobe mesmo assim e o health mostra o motivo (teste novo).
- **Documentação**: PRD (arquitetura, banco, §14 execução, variáveis, checklist), plano e README (instalador,
  SmartScreen, como levar o progresso do dev para o app).

### Para fechar o projeto (só no Windows 11)
1. Rodar o workflow (abrir um PR desta branch ou disparar pela aba Actions) e baixar o instalador.
2. Instalar (o SmartScreen avisa: o instalador não é assinado), abrir, resolver um desafio, fechar e reabrir.
3. Testar o player da Sala de Música (risco do erro 153 do YouTube no WebView2).
4. Desinstalar.
