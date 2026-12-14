import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 92,
  slug: 'traducao-das-letras',
  title: 'A Revisão das Letras do RM',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'advanced-dp',
  secondaryTopics: ['strings', 'dynamic-programming'],
  mechanic: 'edit-distance',

  story: `
O RM revisa pessoalmente as letras antes de cada lançamento. A equipe manda a versão "rascunho" e ele quer chegar
à versão "final" com o **menor número de edições** — cada edição é **inserir**, **apagar** ou **trocar** um
caractere. O histórico de revisões vira dado: quanto menor a distância entre rascunho e final, mais madura estava a
música (o Suga apostou que "Spring Day" teve distância zero; ninguém acredita).

Para registrar isso, o RM precisa calcular a **distância de edição** entre os dois textos.
`,

  statement: `
Você recebe \`draft\` e \`final\`. Retorne o **menor número de operações** para transformar \`draft\` em \`final\`,
onde cada operação é: inserir um caractere, apagar um caractere ou substituir um caractere por outro.
`,

  inputDescription: '`draft`, `final`: strings.',
  outputDescription: 'A distância de edição (Levenshtein) entre elas.',
  constraints: ['0 ≤ len(draft), len(final) ≤ 600'],
  learningObjectives: [
    'Montar uma DP em duas dimensões sobre prefixos de duas strings.',
    'Interpretar cada transição como uma operação (inserir, apagar, trocar).',
    'Reduzir a memória para duas linhas.',
  ],

  examples: [
    { args: { draft: 'horse', final: 'ros' }, output: 3, explanation: 'horse → rorse (troca h→r) → rose (apaga r) → ros (apaga e).' },
    { args: { draft: 'intention', final: 'execution' }, output: 5, explanation: 'Cinco edições, por exemplo apagar t, trocar i→e, n→x, n→c e inserir u.' },
  ],

  hints: [
    'Seja `d[i][j]` a distância entre os `i` primeiros caracteres de `draft` e os `j` primeiros de `final`. `d[i][0] = i`, `d[0][j] = j`.',
    'Se `draft[i−1] == final[j−1]`, `d[i][j] = d[i−1][j−1]`. Senão, `1 + min(d[i−1][j]` (apagar), `d[i][j−1]` (inserir), `d[i−1][j−1]` (trocar)`)`.',
    'Cada linha só depende da anterior: guarde duas linhas para usar O(m) de memória.',
  ],

  signature: {
    functionName: 'revision_distance',
    params: [
      { name: 'draft', type: 'str' },
      { name: 'final', type: 'str' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A distância de Levenshtein é a DP clássica sobre **pares de prefixos**:

\`\`\`python
def revision_distance(draft, final):
    m = len(final)
    prev = list(range(m + 1))
    for i in range(1, len(draft) + 1):
        cur = [i] + [0] * m
        for j in range(1, m + 1):
            if draft[i - 1] == final[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j],      # apagar draft[i-1]
                                 cur[j - 1],   # inserir final[j-1]
                                 prev[j - 1])  # trocar
        prev = cur
    return prev[m]
\`\`\`

É a base de corretores ortográficos, do \`diff\` e de alinhamento de DNA.

**Complexidade:** O(n · m) de tempo, O(m) de espaço.
`,
  timeComplexity: 'O(n·m)',
  spaceComplexity: 'O(m)',
});
