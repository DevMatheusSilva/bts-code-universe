import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 82,
  slug: 'agenda-unificada-do-rm',
  title: 'A Agenda Unificada do Líder',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'intervals',
  secondaryTopics: ['sorting'],
  mechanic: 'merge-intervals',

  story: `
Como líder, o RM recebe as agendas de todos os integrantes: ensaios, gravações, entrevistas, sessões de fotos.
Cada compromisso é um intervalo de horário. Para reservar o prédio da gravadora, ele precisa saber os **blocos
ocupados** do dia — compromissos que se sobrepõem ou que **encostam** um no outro viram um bloco só.

A agenda chegou toda embaralhada (o Jungkook mandou a dele em áudio). O RM quer a lista de blocos, em ordem.
`,

  statement: `
Você recebe \`slots\`, uma lista de intervalos \`[start, end]\` com \`start ≤ end\`, em qualquer ordem. Junte todos os
intervalos que se sobrepõem **ou se tocam** (\`[1, 3]\` e \`[3, 5]\` viram \`[1, 5]\`).

Retorne a lista de blocos resultantes, **ordenada** pelo início.
`,

  inputDescription: '`slots`: lista de intervalos `[start, end]`.',
  outputDescription: 'Os blocos unificados, ordenados.',
  constraints: ['0 ≤ len(slots) ≤ 2 · 10⁴', '0 ≤ start ≤ end ≤ 10⁹'],
  learningObjectives: [
    'Ordenar intervalos pelo início para que sobreposições fiquem adjacentes.',
    'Estender o bloco atual ou abrir um novo numa única passada.',
  ],

  examples: [
    { args: { slots: [[8, 10], [1, 3], [2, 6], [15, 18]] }, output: [[1, 6], [8, 10], [15, 18]], explanation: '[1,3] e [2,6] se sobrepõem.' },
    { args: { slots: [[1, 4], [4, 5]] }, output: [[1, 5]], explanation: 'Intervalos que se tocam também se juntam.' },
  ],

  hints: [
    'Ordene por `start`. Agora, um intervalo só pode se juntar ao bloco imediatamente anterior.',
    'Mantenha o último bloco. Se o próximo intervalo começa em `≤ fim do bloco`, estenda o fim com `max`. Senão, comece um bloco novo.',
    'Cuidado com intervalos contidos: `[1, 10]` seguido de `[2, 3]` não deve encurtar o bloco.',
  ],

  signature: {
    functionName: 'busy_blocks',
    params: [{ name: 'slots', type: 'list[list[int]]' }],
    returnType: 'list[list[int]]',
  },

  solutionExplanation: `
Ordenar resolve metade do problema; a outra metade é uma passada:

\`\`\`python
def busy_blocks(slots):
    blocks = []
    for start, end in sorted(slots):
        if blocks and start <= blocks[-1][1]:
            blocks[-1][1] = max(blocks[-1][1], end)
        else:
            blocks.append([start, end])
    return blocks
\`\`\`

O \`max\` cobre o caso do intervalo contido em outro. Depois de ordenados, intervalos que se sobrepõem a um bloco
sempre aparecem logo em seguida — não precisamos olhar para trás.

**Complexidade:** O(n log n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
