# Como escrever um desafio

Cada desafio é uma pasta em `packages/challenges/content/<NN-nivel>/<NNN-slug>/`:

| Arquivo | Obrigatório | Conteúdo |
|---|---|---|
| `challenge.ts` | sim | Metadados, narrativa, enunciado, exemplos, dicas, assinatura, explicação (validado por Zod) |
| `reference.py` | sim | Solução de referência otimizada (**privada**) |
| `brute.py` | recomendado | Solução força-bruta **independente**, usada para conferir a referência |
| `generator.py` | recomendado | `generate(rng) -> list[{"args", "note"?, "skip_brute"?}]` — entradas determinísticas |
| `tests.json` | sim | Testes ocultos gerados (`pnpm challenges:build-tests`) ou escritos à mão (**privado**) |

## Fluxo

```bash
pnpm challenges:build-tests -- --only 004-   # gera tests.json: referência calcula, força-bruta confere
pnpm challenges:validate -- --only 004-      # valida tudo pelo harness real (Python 3.8)
pnpm challenges:validate -- --complete       # exige os 100 desafios (usado na Fase 6/7)
```

## Contrato de função

- Assinatura declarada em `signature` (`functionName`, `params[{name,type}]`, `returnType`, `comparator`).
- Tipos: `int`, `float`, `str`, `bool`, `list[T]`, `dict[str, T]`, `Optional[T]`, `ListNode`, `TreeNode`.
  - `ListNode` em JSON: lista de valores (`[1, 2, 3]`). `TreeNode`: ordem de nível com `null` (`[1, null, 2]`).
- Comparadores: `exact`, `unordered`, `unordered_deep`, `float`. **Prefira respostas únicas**: quando houver
  empate, especifique a regra de desempate no enunciado (ex.: "menor índice primeiro").
- O código inicial é gerado a partir da assinatura (`pythonStarterCode`) e **precisa falhar** nos testes.

## Regras de conteúdo (verificadas automaticamente)

- Número dentro da faixa do nível (Debut 1–20, HYYH 21–45, Love Yourself 46–70, Map of the Soul 71–90, Legend 91–100).
- Tópicos só a partir do nível em que são introduzidos (`src/topics.ts`).
- Narrativa menciona integrantes do BTS e é separada do enunciado técnico.
- ≥ 2 exemplos com explicação, ≥ 3 dicas progressivas, ≥ 5 testes ocultos.
- `mechanic` única (sem repetir o mesmo exercício com outra roupagem) e enunciados não quase idênticos.
- Referência e força-bruta passam em todos os testes; referência usa ≤ 1/4 do limite de tempo.
- Entradas dos testes ocultos somam ≤ 512 KB (vão ao sandbox a cada submissão).
- Recursão: o harness usa `sys.setrecursionlimit(6000)`. Restrinja entradas para que soluções recursivas
  razoáveis fiquem bem abaixo disso.
- Python 3.8: nada de `match`, `functools.cache`, `math.lcm`, `str.removeprefix`, `list[int]` fora de anotações.

## Tom

Histórias absurdas, carinhosas e engraçadas; nunca atribuir falas reais aos integrantes. O enunciado técnico
precisa ser claro sozinho — a história é tempero, não requisito. Explique termos técnicos na primeira vez
que aparecem na trilha.
