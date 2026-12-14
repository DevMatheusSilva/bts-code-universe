import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 97,
  slug: 'holofotes-sem-cruzamento',
  title: 'Os Holofotes Sem Cruzamento',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'combinatorics',
  secondaryTopics: ['backtracking', 'bitmasks'],
  mechanic: 'n-queens-count',

  story: `
O palco do show final é um tabuleiro \`n × n\` de plataformas. O J-Hope quer posicionar \`n\` dançarinos, cada um com
um **holofote** que ilumina a linha, a coluna e as **duas diagonais** da sua plataforma. Para a foto da abertura
ficar perfeita, nenhum dançarino pode estar no feixe de outro.

O RM reconheceu: é o famoso problema das **n rainhas** do xadrez. O J-Hope quer saber **quantas formações
diferentes** existem, para escolher a mais "hope".
`,

  statement: `
Retorne o número de maneiras de posicionar \`n\` peças num tabuleiro \`n × n\` sem que duas compartilhem linha, coluna
ou diagonal.
`,

  inputDescription: '`n`: tamanho do tabuleiro e número de peças.',
  outputDescription: 'O número de posicionamentos válidos.',
  constraints: ['1 ≤ n ≤ 11'],
  learningObjectives: [
    'Fazer backtracking linha por linha com marcação de colunas e diagonais em O(1).',
    'Usar bitmasks para representar colunas e diagonais ocupadas.',
  ],

  examples: [
    { args: { n: 4 }, output: 2, explanation: 'Há duas formações: colunas (1, 3, 0, 2) e (2, 0, 3, 1), linha a linha.' },
    { args: { n: 3 }, output: 0, explanation: 'Impossível num tabuleiro 3 × 3.' },
    { args: { n: 1 }, output: 1, explanation: 'Uma peça, uma casa.' },
  ],

  hints: [
    'Coloque exatamente um dançarino por linha. Para cada linha, tente cada coluna livre.',
    'Diagonais: casas com o mesmo `r − c` estão na mesma diagonal "\\"; com o mesmo `r + c`, na mesma diagonal "/". Marque-as em conjuntos ou vetores.',
    'Mais rápido: guarde colunas e diagonais ocupadas em três inteiros (bitmasks). Ao descer uma linha, desloque as máscaras das diagonais um bit para cada lado.',
  ],

  signature: {
    functionName: 'spotlight_formations',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
  },

  solutionExplanation: `
Backtracking por linhas, com bitmasks para colunas e diagonais:

\`\`\`python
def spotlight_formations(n):
    full = (1 << n) - 1
    def place(cols, d1, d2):
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | d1 | d2)
        while free:
            bit = free & -free             # bit livre mais baixo
            free ^= bit
            total += place(cols | bit, (d1 | bit) << 1 & full, (d2 | bit) >> 1)
        return total
    return place(0, 0, 0)
\`\`\`

As máscaras \`d1\` e \`d2\` "andam" uma coluna a cada linha, como as diagonais. O truque \`free & -free\` isola o bit
menos significativo. Sem bitmasks, a mesma ideia com conjuntos também passa para \`n ≤ 11\`, só que mais devagar.

**Complexidade:** exponencial (muito abaixo de n! graças às podas); O(n) de pilha.
`,
  timeComplexity: 'O(n!) com podas',
  spaceComplexity: 'O(n)',
});
