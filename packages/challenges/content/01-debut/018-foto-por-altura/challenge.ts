import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 18,
  slug: 'foto-por-altura',
  title: 'A Foto Oficial por Altura',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'sorting',
  secondaryTopics: ['arrays'],
  mechanic: 'sorted-position-mismatch',

  story: `
O fotógrafo da revista pediu uma coisa simples: os integrantes em fila, **do mais baixo para o mais alto**, para a
capa. Os sete se posicionaram "mais ou menos" — o Jungkook trocou de lugar com o V para ficar do lado do Jimin, o
Jin se colocou no centro "porque o rosto pede", e o RM está na ponta errada lendo o roteiro.

O fotógrafo não quer reorganizar todo mundo. Ele só quer saber **quantas pessoas estão fora do lugar** em relação
à fila ordenada por altura. (Numa sessão com o staff inteiro, a fila pode ter muito mais que sete pessoas.)
`,

  statement: `
Você recebe \`heights\`, as alturas na ordem em que as pessoas estão na fila agora.

Considere \`expected\`, que é \`heights\` ordenada em ordem **crescente**. Retorne a quantidade de posições \`i\` em
que \`heights[i] != expected[i]\`.
`,

  inputDescription: '`heights`: lista de alturas (em centímetros), na ordem atual da fila.',
  outputDescription: 'Quantas posições têm uma altura diferente da que teriam na fila ordenada.',
  constraints: ['0 ≤ len(heights) ≤ 3 · 10⁴', '150 ≤ heights[i] ≤ 200'],
  learningObjectives: [
    'Ordenar uma cópia sem alterar a lista original.',
    'Comparar duas listas posição a posição com `zip`.',
    '(Bônus) Perceber que, com valores num intervalo pequeno, dá para ordenar por contagem em O(n).',
  ],

  examples: [
    { args: { heights: [177, 174, 179, 181, 173, 178] }, output: 5, explanation: 'Ordenada: [173, 174, 177, 178, 179, 181]. Só a posição 1 (174 cm) coincide; as outras 5 pessoas estão fora do lugar.' },
    { args: { heights: [170, 175, 180] }, output: 0, explanation: 'Já está em ordem: ninguém precisa se mexer.' },
  ],

  hints: [
    'Crie a fila "certa" com `sorted(heights)` — isso devolve uma nova lista sem mexer na original.',
    'Depois compare as duas listas posição por posição.',
    '`sum(1 for a, b in zip(heights, expected) if a != b)` conta as diferenças.',
  ],

  signature: {
    functionName: 'out_of_place',
    params: [{ name: 'heights', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
A fila esperada é a lista ordenada; depois é só contar as diferenças:

\`\`\`python
def out_of_place(heights):
    expected = sorted(heights)
    return sum(1 for a, b in zip(heights, expected) if a != b)
\`\`\`

**Bônus — ordenação por contagem:** como as alturas estão entre 150 e 200 (só 51 valores possíveis), dá para
construir \`expected\` contando quantas pessoas têm cada altura e "despejando" essas contagens em ordem. Isso é
O(n + 51) em vez de O(n log n) — um exemplo de como conhecer o intervalo dos dados muda o algoritmo.

**Complexidade:** O(n log n) com \`sorted\` (ou O(n) com contagem), O(n) de espaço.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
