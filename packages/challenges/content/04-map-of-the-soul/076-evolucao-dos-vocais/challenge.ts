import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 76,
  slug: 'evolucao-dos-vocais',
  title: 'A Evolução dos Agudos do Jungkook',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'dynamic-programming',
  secondaryTopics: ['binary-search', 'arrays'],
  mechanic: 'longest-increasing-subsequence',

  story: `
O Jungkook guarda o registro de **todas** as suas gravações de treino vocal desde o trainee, com a nota mais aguda
que alcançou em cada uma. Para um documentário, a produção quer mostrar a **maior sequência de gravações em
evolução**: escolhendo gravações na ordem cronológica (não precisam ser consecutivas), cada uma deve ter nota
**estritamente mais alta** que a anterior escolhida.

Dias ruins existem — gripe, cansaço de turnê —, então a sequência pode pular gravações. Quantas gravações cabem na
maior "linha de evolução"?
`,

  statement: `
Você recebe \`notes\`, as notas (inteiros) de cada gravação em ordem cronológica. Retorne o comprimento da
**maior subsequência estritamente crescente**.
`,

  inputDescription: '`notes`: lista de inteiros na ordem cronológica.',
  outputDescription: 'O tamanho da maior subsequência estritamente crescente.',
  constraints: ['0 ≤ len(notes) ≤ 3 · 10⁴', '−10⁶ ≤ notes[i] ≤ 10⁶'],
  learningObjectives: [
    'Formular a DP clássica O(n²) da LIS.',
    'Otimizar para O(n log n) com o vetor de "menores finais" e busca binária.',
  ],

  examples: [
    { args: { notes: [10, 9, 2, 5, 3, 7, 101, 18] }, output: 4, explanation: 'Por exemplo 2, 3, 7, 18.' },
    { args: { notes: [7, 7, 7] }, output: 1, explanation: 'A sequência precisa ser **estritamente** crescente.' },
  ],

  hints: [
    'DP O(n²): `lis[i] = 1 + max(lis[j])` para `j < i` com `notes[j] < notes[i]`. Funciona, mas é lento para 30 000.',
    'Guarde `tails[k]` = o **menor** final possível de uma subsequência crescente de tamanho `k + 1`. Essa lista é sempre crescente.',
    'Para cada nota `x`, ache com `bisect_left` a primeira posição em `tails` com valor `≥ x`: substitua por `x` (ou anexe no fim se não houver). O tamanho final de `tails` é a resposta.',
  ],

  signature: {
    functionName: 'longest_growth',
    params: [{ name: 'notes', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
A versão rápida mantém, para cada tamanho, o **menor final** possível — finais menores deixam mais espaço para
crescer:

\`\`\`python
from bisect import bisect_left

def longest_growth(notes):
    tails = []
    for x in notes:
        i = bisect_left(tails, x)     # bisect_left → estritamente crescente
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
\`\`\`

\`tails\` não é a subsequência em si, mas seu **tamanho** é sempre o da maior subsequência. Usar \`bisect_left\`
(e não \`bisect_right\`) garante a desigualdade estrita. A DP O(n²) é o ponto de partida; a busca binária é a
otimização.

**Complexidade:** O(n log n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
