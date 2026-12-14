# Judge0 — execução isolada de código

O BTS Code Universe **nunca** executa código da aprendiz no processo da API nem no navegador (PRD §14).
Toda execução vai para o [Judge0 CE](https://github.com/judge0/judge0), que roda cada programa num sandbox
(`isolate`) com limites de CPU, memória, processos e sem rede.

## Subindo localmente (Docker)

```bash
docker compose --profile judge0 up -d
```

Isso sobe quatro containers: `judge0-server` (API REST na porta `127.0.0.1:2358`), `judge0-workers`,
`judge0-db` (PostgreSQL interno do Judge0) e `judge0-redis`.

Depois, no `.env` da raiz:

```env
JUDGE0_BASE_URL=http://localhost:2358
JUDGE0_AUTH_TOKEN=            # igual a AUTHN_TOKEN em docker/judge0/judge0.conf (vazio = sem auth)
JUDGE0_PYTHON_LANGUAGE_ID=71  # Judge0 CE 1.13.x: Python 3.8.1
```

Quando a própria API roda no Compose (`--profile app`), ela acessa o Judge0 por `http://judge0-server:2358`.

## ⚠️ cgroup v2 (WSL2, Ubuntu 22.04+, Fedora, etc.)

O Judge0 1.13.x usa o `isolate` com **cgroup v1**. Em hosts com cgroup v2 puro (padrão em distros recentes
e no WSL2 com kernel 6.x), as submissões costumam falhar com status *Internal Error* e mensagens como
`Failed to create control group`. Contornos conhecidos — **valide no seu ambiente**:

- **Linux nativo (GRUB):** adicione `systemd.unified_cgroup_hierarchy=0` em `GRUB_CMDLINE_LINUX`
  (`/etc/default/grub`), rode `sudo update-grub` e reinicie.
- **WSL2:** em `%UserProfile%\.wslconfig`:
  ```ini
  [wsl2]
  kernelCommandLine = systemd.unified_cgroup_hierarchy=0
  ```
  Depois `wsl --shutdown` e abra o WSL de novo. Confira com `stat -fc %T /sys/fs/cgroup/`
  (`tmpfs` = v1/híbrido, ok; `cgroup2fs` = v2 puro).

Teste manual rápido com curl (o `pnpm judge0:check`, descrito abaixo, faz uma verificação completa):

```bash
curl -s -X POST 'http://localhost:2358/submissions/?base64_encoded=false&wait=false' \
  -H 'Content-Type: application/json' \
  -d '{"language_id":71,"source_code":"print(sum([1,2,3]))"}'
# → {"token":"..."}; depois:
curl -s 'http://localhost:2358/submissions/<token>?base64_encoded=false'
# → status.id 3 ("Accepted") e stdout "6\n"
```

## `pnpm judge0:check` — verificação real

Com o Judge0 rodando e `JUDGE0_BASE_URL` no `.env`:

```bash
pnpm judge0:check            # verifica
pnpm judge0:check --record   # verifica e grava as respostas cruas para os testes
```

A ferramenta usa o mesmo adaptador da API e confere:

- se o Judge0 responde e tem a linguagem configurada;
- se o Python roda e devolve o stdout;
- se os limites funcionam: erro de execução, CPU, memória e **rede desligada**;
- se a solução de referência de **cada desafio publicado** é aceita pelo harness real;
- se o limite de tempo por teste (`SIGPROF`) funciona dentro do sandbox.

O comando termina com código 1 se alguma verificação falhar.

Com `--record`, as respostas das sondagens simples são gravadas em `apps/api/src/modules/execution/__recorded__/`.
O teste `judge0.recorded.spec.ts` reaplica essas respostas ao mapeamento de status em todo `pnpm test`.
As gravações não incluem testes ocultos nem soluções. Commite o arquivo gerado.

Se o Judge0 estiver fora do ar, a API continua funcionando e mostra isso com clareza:
- o `/api/health` informa `judge0: down`;
- a barra lateral mostra "Ambiente de execução fora do ar";
- os botões Executar e Enviar ficam desabilitados, com a explicação.

## Limites de carga

- **Por servidor:** no máximo `EXECUTION_MAX_CONCURRENCY` execuções simultâneas (padrão 4), com uma fila de
  `EXECUTION_MAX_QUEUE` (padrão 20). Acima disso, a resposta é 429.
- **Por aprendiz:** uma execução de cada vez. Um clique repetido recebe 429 com a mensagem
  "espere a anterior terminar".
- **Por minuto:** no máximo 20 chamadas de Executar/Enviar.
- **Tamanho do código:** no máximo 64 KB. O corpo da requisição é limitado a 128 KB.
- **Por execução:** a CPU fica em até 10 s, a memória em 256 MB e a rede desligada (dentro dos tetos do
  `judge0.conf`). Cada teste tem também o seu próprio limite de tempo, aplicado pelo harness.

## Por que Python 3.8?

É o Python padrão do Judge0 CE 1.13.x (language_id 71). O validador de conteúdo roda as soluções de
referência com **Python 3.8 local** para garantir que tudo o que publicamos funciona no mesmo runtime.
O harness compila o código da aprendiz com `from __future__ import annotations`, então anotações modernas
como `list[int]` funcionam mesmo no 3.8.

## Segurança do contrato com o Judge0

- O Judge0 recebe o **programa** (harness + código da aprendiz) e, pelo stdin, **apenas os argumentos** dos testes.
- As **saídas esperadas nunca saem do backend**: a comparação acontece na API (`@bts/challenges/evaluate`).
- Limites de execução são definidos pelo backend, nunca pelo cliente (PRD §14.4).
- Chamadas usam `wait=false` + polling (PRD §14.4); `ENABLE_WAIT_RESULT=false` no `judge0.conf`.

## Duplo de teste (somente testes automatizados)

`apps/api/test/support/fake-judge0.ts` implementa o subconjunto da API do Judge0 usado pelo adaptador e roda o
programa com o Python 3.8 local **sem sandbox**. Ele existe para testar a API e o E2E (`pnpm e2e`) em máquinas sem
Docker e **nunca** deve ser apontado por `JUDGE0_BASE_URL` em desenvolvimento ou produção (o script se recusa a
subir com `NODE_ENV=production`).
