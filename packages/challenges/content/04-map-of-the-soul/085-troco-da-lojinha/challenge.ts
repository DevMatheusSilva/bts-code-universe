import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 85,
  slug: 'troco-da-lojinha',
  title: 'O Troco da Lojinha de Merch',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'dynamic-programming',
  secondaryTopics: ['greedy'],
  mechanic: 'min-coins-unbounded',

  story: `
Na lojinha de produtos oficiais do pop-up store, o Jin resolveu trabalhar no caixa por um dia (para um episódio
de "Run BTS", claro). A lojinha usa **fichas** de valores esquisitos — 1, 7, 10 wons simbólicos —, e o Jin quer dar
o troco com o **menor número de fichas** possível, porque "fichas demais pesam no bolso da ARMY".

Ele começou dando sempre a maior ficha que cabe, e o Suga mostrou que, com fichas de 1, 7 e 10, para 14 wons isso
dá 5 fichas (10+1+1+1+1) quando 2 bastariam (7+7). Programação dinâmica ao resgate.
`,

  statement: `
Você recebe \`coins\` (valores das fichas, com quantidade **ilimitada** de cada) e \`amount\`. Retorne o **menor
número de fichas** cuja soma é exatamente \`amount\`, ou \`-1\` se for impossível. Para \`amount = 0\`, a resposta é
\`0\`.
`,

  inputDescription: '`coins`: valores distintos das fichas. `amount`: valor do troco.',
  outputDescription: 'O mínimo de fichas, ou `-1`.',
  constraints: ['1 ≤ len(coins) ≤ 12', '1 ≤ coins[i] ≤ 10⁴', '0 ≤ amount ≤ 10⁴'],
  learningObjectives: [
    'Formular a DP `best[v] = 1 + min(best[v − c])` sobre os valores.',
    'Ver um caso em que o guloso "maior ficha primeiro" falha.',
  ],

  examples: [
    { args: { coins: [1, 7, 10], amount: 14 }, output: 2, explanation: '7 + 7. O guloso daria 10 + 1 + 1 + 1 + 1 (5 fichas).' },
    { args: { coins: [2], amount: 3 }, output: -1, explanation: 'Com fichas de 2, não dá para formar um valor ímpar.' },
  ],

  hints: [
    'Seja `best[v]` o menor número de fichas para formar `v`. `best[0] = 0`.',
    'Para formar `v`, a última ficha usada é alguma `c ≤ v`: `best[v] = 1 + min(best[v − c])`.',
    'Calcule `best[1]`, `best[2]`, …, `best[amount]` em ordem; use infinito para valores impossíveis.',
  ],

  signature: {
    functionName: 'fewest_tokens',
    params: [
      { name: 'coins', type: 'list[int]' },
      { name: 'amount', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Cada valor depende de valores menores — a estrutura perfeita para DP de baixo para cima:

\`\`\`python
def fewest_tokens(coins, amount):
    INF = float("inf")
    best = [0] + [INF] * amount
    for v in range(1, amount + 1):
        for c in coins:
            if c <= v and best[v - c] + 1 < best[v]:
                best[v] = best[v - c] + 1
    return best[amount] if best[amount] != INF else -1
\`\`\`

O guloso só é ótimo para sistemas de moedas "canônicos" (como o real ou o won reais). A DP funciona para
qualquer conjunto, ao custo de O(amount · moedas).

**Complexidade:** O(amount · k) de tempo, O(amount) de espaço.
`,
  timeComplexity: 'O(amount·k)',
  spaceComplexity: 'O(amount)',
});
