import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 94,
  slug: 'duplas-do-festa',
  title: 'A Distribuição das Missões do Festa',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'bitmasks',
  secondaryTopics: ['advanced-dp', 'combinatorics'],
  mechanic: 'assignment-bitmask-dp',

  story: `
No BTS Festa, há \`n\` **missões** de conteúdo (um vlog, um cover de dança, uma live de culinária…) e \`n\`
**pessoas** da equipe criativa. Cada pessoa faz **exatamente uma** missão e cada missão é feita por **exatamente
uma** pessoa. A produção estimou quanto tempo cada pessoa levaria em cada missão (o Jin cozinhando: rápido; o Jin
dançando "Fake Love": nem tanto).

O RM quer a distribuição com o **menor tempo total**. Com \`n\` até 16, testar todas as \`n!\` distribuições é
impossível — mas as pessoas já usadas cabem num bitmask.
`,

  statement: `
Você recebe \`time\`, uma matriz \`n × n\` em que \`time[i][j]\` é o tempo que a pessoa \`j\` leva na missão \`i\`. Atribua
uma pessoa diferente a cada missão minimizando a **soma** dos tempos. Retorne essa soma mínima.
`,

  inputDescription: '`time`: matriz quadrada de tempos.',
  outputDescription: 'O menor tempo total de uma atribuição perfeita.',
  constraints: ['1 ≤ n ≤ 16', '0 ≤ time[i][j] ≤ 10⁴'],
  learningObjectives: [
    'Formular a DP sobre subconjuntos: `dp[mask]` = melhor custo atribuindo as primeiras `popcount(mask)` missões às pessoas de `mask`.',
    'Perceber que o índice da próxima missão é determinado pelo número de bits de `mask`.',
  ],

  examples: [
    { args: { time: [[9, 2, 7], [6, 4, 3], [5, 8, 1]] }, output: 9, explanation: 'Missão 0 → pessoa 1 (2), missão 1 → pessoa 0 (6), missão 2 → pessoa 2 (1): total 9.' },
    { args: { time: [[4]] }, output: 4, explanation: 'Uma missão, uma pessoa.' },
  ],

  hints: [
    'Processe as missões em ordem: 0, 1, 2… Para decidir a missão `i`, só importa **quais** pessoas já estão ocupadas.',
    'Seja `dp[mask]` o menor custo para as missões `0..k−1`, onde `k = bin(mask).count("1")`, usando exatamente as pessoas de `mask`.',
    'Transição: para cada pessoa `j` fora de `mask`, `dp[mask | 1<<j] = min(dp[mask] + time[k][j])`. A resposta é `dp[(1<<n) − 1]`.',
  ],

  signature: {
    functionName: 'mission_assignment',
    params: [{ name: 'time', type: 'list[list[int]]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Como as missões são atribuídas em ordem, o estado é só o conjunto de pessoas usadas:

\`\`\`python
def mission_assignment(time):
    n = len(time)
    INF = float("inf")
    dp = [INF] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] == INF:
            continue
        k = bin(mask).count("1")      # próxima missão
        if k == n:
            continue
        row = time[k]
        for j in range(n):
            if not mask >> j & 1:
                nm = mask | (1 << j)
                if dp[mask] + row[j] < dp[nm]:
                    dp[nm] = dp[mask] + row[j]
    return dp[(1 << n) - 1]
\`\`\`

São 2¹⁶ = 65 536 estados com até 16 transições cada — cerca de 10⁶ operações, contra 16! ≈ 2 · 10¹³
permutações. (Para \`n\` grande, existe o algoritmo húngaro, O(n³).)

**Complexidade:** O(2ⁿ · n) de tempo, O(2ⁿ) de espaço.
`,
  timeComplexity: 'O(2ⁿ·n)',
  spaceComplexity: 'O(2ⁿ)',
  timeLimitSeconds: 4,
});
