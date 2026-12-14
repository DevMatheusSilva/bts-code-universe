import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 91,
  slug: 'turne-mundial-perfeita',
  title: 'A Turnê Mundial Perfeita',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'bitmasks',
  secondaryTopics: ['advanced-dp', 'graph-optimization'],
  mechanic: 'tsp-bitmask-dp',

  story: `
É o planejamento da maior turnê do BTS: \`n\` cidades, começando e terminando em **Seul** (cidade \`0\`). A agência
tem uma tabela com o **custo de viagem** entre cada par de cidades (voo, transporte do palco, hospedagem da
equipe). Cada cidade recebe **exatamente um** show.

O RM fez as contas: com 15 cidades, testar todas as ordens possíveis daria mais de 87 bilhões de roteiros. O Suga
lembrou que muitos roteiros compartilham o mesmo "pedaço já visitado" — e que um conjunto de cidades cabe num
único número inteiro, bit a bit.
`,

  statement: `
Você recebe \`cost\`, uma matriz \`n × n\` em que \`cost[i][j]\` é o custo de ir da cidade \`i\` para a \`j\` (não
necessariamente simétrica). Encontre o menor custo de um roteiro que começa na cidade \`0\`, visita **todas** as
outras cidades exatamente uma vez e **volta** para a cidade \`0\`.

Com \`n = 1\`, a resposta é \`0\`.
`,

  inputDescription: '`cost`: matriz quadrada de custos inteiros não negativos.',
  outputDescription: 'O menor custo do circuito completo.',
  constraints: ['1 ≤ n ≤ 15', '0 ≤ cost[i][j] ≤ 10⁴', '`cost[i][i] = 0`'],
  learningObjectives: [
    'Representar conjuntos de cidades visitadas como **bitmasks**.',
    'Formular a DP de Held-Karp: `dp[mask][j]` = menor custo saindo de 0, visitando `mask`, terminando em `j`.',
    'Entender a troca de O(n!) por O(2ⁿ · n²).',
  ],

  examples: [
    { args: { cost: [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]] }, output: 80, explanation: '0 → 1 → 3 → 2 → 0: 10 + 25 + 30 + 15 = 80.' },
    { args: { cost: [[0, 1], [9, 0]] }, output: 10, explanation: 'Ida custa 1, volta custa 9: os custos não precisam ser simétricos.' },
  ],

  hints: [
    'O que importa para continuar o roteiro? Só **quais** cidades já foram visitadas e **onde** você está agora — não a ordem exata.',
    'Seja `dp[mask][j]` o menor custo de sair de 0, visitar exatamente as cidades de `mask` (que contém 0 e `j`) e estar em `j`. Transição: `dp[mask | 1<<k][k] = min(dp[mask][j] + cost[j][k])` para `k` fora de `mask`.',
    'A resposta é `min(dp[cheio][j] + cost[j][0])`. Percorra as máscaras em ordem crescente: toda transição vai para uma máscara maior.',
  ],

  signature: {
    functionName: 'perfect_tour',
    params: [{ name: 'cost', type: 'list[list[int]]' }],
    returnType: 'int',
  },

  solutionExplanation: `
O algoritmo de **Held-Karp** agrupa todos os roteiros parciais com o mesmo conjunto visitado e a mesma cidade
atual — só o mais barato interessa:

\`\`\`python
def perfect_tour(cost):
    n = len(cost)
    if n == 1:
        return 0
    INF = float("inf")
    full = (1 << n) - 1
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0
    for mask in range(1, 1 << n, 2):         # só máscaras que contêm a cidade 0
        row = dp[mask]
        for j in range(n):
            cur = row[j]
            if cur == INF:
                continue
            for k in range(1, n):
                if not mask >> k & 1:
                    nm = mask | (1 << k)
                    if cur + cost[j][k] < dp[nm][k]:
                        dp[nm][k] = cur + cost[j][k]
    return min(dp[full][j] + cost[j][0] for j in range(1, n))
\`\`\`

O problema do caixeiro viajante é NP-difícil: não se conhece algoritmo polinomial. Mas a DP sobre subconjuntos
torna \`n = 15\` viável — 15! ≈ 1,3 · 10¹² contra 2¹⁵ · 15² ≈ 7 · 10⁶.

**Complexidade:** O(2ⁿ · n²) de tempo, O(2ⁿ · n) de espaço.
`,
  timeComplexity: 'O(2ⁿ·n²)',
  spaceComplexity: 'O(2ⁿ·n)',
  // 2¹⁵ estados × 15² transições em Python puro: margem extra para soluções corretas menos otimizadas.
  timeLimitSeconds: 4,
});
