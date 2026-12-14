import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 99,
  slug: 'mixagem-das-faixas',
  title: 'A Mixagem Final do Suga',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'advanced-dp',
  secondaryTopics: ['prefix-sums', 'dynamic-programming'],
  mechanic: 'interval-dp-merge-cost',

  story: `
Para a faixa final do álbum de despedida da era, o Suga tem \`n\` **trilhas gravadas em sequência** (vocais de cada
integrante, na ordem da música). O software antigo dele só consegue juntar **duas trilhas vizinhas** de cada vez,
e o custo de cada junção é a **soma das durações** das duas (é o tempo de renderização). A trilha resultante
ocupa o lugar das duas, e o processo segue até sobrar uma só.

A ordem das junções muda muito o custo total. O Suga — que já renderizou "Agust D" num notebook velho — quer a
ordem que dá o **menor custo total**.
`,

  statement: `
Você recebe \`tracks\`, as durações de \`n\` trilhas em sequência. Repetidamente, junte duas trilhas **adjacentes**
em uma, com custo igual à soma das duas durações (a nova trilha tem essa soma como duração). Retorne o **menor
custo total** para reduzir tudo a uma trilha. Com uma trilha só, o custo é \`0\`.
`,

  inputDescription: '`tracks`: durações das trilhas, na ordem.',
  outputDescription: 'O menor custo total de mixagem.',
  constraints: ['1 ≤ n ≤ 150', '1 ≤ tracks[i] ≤ 10⁴'],
  learningObjectives: [
    'Reconhecer uma **DP de intervalos**: o melhor para `[i, j]` depende da última junção, que divide em `[i, k]` e `[k+1, j]`.',
    'Usar somas de prefixo para o custo de juntar um intervalo inteiro.',
    'Preencher a tabela por tamanho de intervalo crescente.',
  ],

  examples: [
    { args: { tracks: [4, 1, 1, 4] }, output: 18, explanation: 'Junte 1+1 (custo 2) → [4, 2, 4]; depois 4+2 (6) → [6, 4]; depois 6+4 (10). Total 18. Começar por 4+1 e 1+4 custaria 5 + 5 + 10 = 20.' },
    { args: { tracks: [3, 2] }, output: 5, explanation: 'Só uma junção possível.' },
  ],

  hints: [
    'Pense na **última** junção: ela une um bloco `[i, k]` com `[k+1, j]`, já mixados. O custo dela é a soma de tudo em `[i, j]`, qualquer que seja `k`.',
    'Seja `dp[i][j]` o menor custo para mixar as trilhas `i..j`. Então `dp[i][j] = soma(i, j) + min(dp[i][k] + dp[k+1][j])` para `i ≤ k < j`.',
    'Preencha por tamanho de intervalo (2, 3, …, n), para que os subintervalos já estejam calculados. Somas de prefixo dão `soma(i, j)` em O(1).',
  ],

  signature: {
    functionName: 'min_mix_cost',
    params: [{ name: 'tracks', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
DP de intervalos: o estado é um trecho \`[i, j]\`, e a escolha é onde fica a "costura" final.

\`\`\`python
def min_mix_cost(tracks):
    n = len(tracks)
    pre = [0]
    for t in tracks:
        pre.append(pre[-1] + t)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            dp[i][j] = min(dp[i][k] + dp[k + 1][j] for k in range(i, j)) + pre[j + 1] - pre[i]
    return dp[0][n - 1]
\`\`\`

Diferente da codificação de Huffman (em que qualquer par pode ser unido e o guloso funciona), aqui
só **vizinhos** podem se unir — e o guloso "une o par mais barato" falha. A DP considera todas as costuras possíveis.

**Complexidade:** O(n³) de tempo, O(n²) de espaço.
`,
  timeComplexity: 'O(n³)',
  spaceComplexity: 'O(n²)',
});
