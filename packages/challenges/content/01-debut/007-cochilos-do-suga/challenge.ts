import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 7,
  slug: 'cochilos-do-suga',
  title: 'A Agenda de Cochilos do Suga',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'sorting',
  secondaryTopics: ['arrays'],
  mechanic: 'multi-key-sort',

  story: `
Suga é um produtor genial e um **especialista em cochilos**. Entre uma sessão de estúdio e outra, ele encaixa
sonecas estratégicas — no sofá do estúdio, no carro, uma vez até em pé na fila do refeitório. O Jin resolveu
registrar cada cochilo como \`[início, duração]\` (minutos desde a meia-noite) para "fins científicos".

Agora o Suga quer revisar o diário e montar o **ranking dos melhores cochilos**: os mais longos primeiro e,
em caso de empate na duração, o que começou mais cedo vem antes (cochilo da manhã tem mais valor, segundo ele).
`,

  statement: `
Você recebe \`naps\`, uma lista de pares \`[start, duration]\`.

Retorne uma **nova lista** com os mesmos pares ordenados:

1. por \`duration\` em ordem **decrescente**;
2. em caso de empate, por \`start\` em ordem **crescente**.

Não há dois cochilos com o mesmo \`start\` e a mesma \`duration\`.

> 💡 Em Python, \`sorted(itens, key=...)\` ordena por uma chave. Uma chave pode ser uma tupla, comparada posição
> por posição — e negar um número inverte a ordem dele.
`,

  inputDescription: '`naps`: lista de pares `[start, duration]` com inteiros.',
  outputDescription: 'A lista de pares ordenada por duração decrescente e, nos empates, por início crescente.',
  constraints: ['0 ≤ len(naps) ≤ 2 · 10⁴', '0 ≤ start < 1440', '1 ≤ duration ≤ 600'],
  learningObjectives: [
    'Ordenar com uma função-chave (`key=`).',
    'Combinar critérios de ordenação com tuplas.',
    'Inverter a ordem de um critério sem inverter os outros.',
  ],

  examples: [
    {
      args: { naps: [[600, 20], [130, 45], [900, 20], [60, 45]] },
      output: [[60, 45], [130, 45], [600, 20], [900, 20]],
      explanation: 'Os de 45 minutos vêm primeiro; entre eles, o que começou às 60 vem antes do de 130. Depois os de 20, também por início.',
    },
    { args: { naps: [[10, 5]] }, output: [[10, 5]], explanation: 'Um único cochilo já está ranqueado.' },
    { args: { naps: [] }, output: [], explanation: 'Dia sem cochilos (raro, mas aconteceu na semana do comeback).' },
  ],

  hints: [
    'Você pode usar `sorted` com `key=lambda nap: ...` — o que a chave precisa devolver?',
    'Uma tupla `(a, b)` é comparada primeiro por `a`, e só olha `b` quando há empate em `a`.',
    'Para ordenar a duração de forma decrescente e o início de forma crescente: `key=lambda nap: (-nap[1], nap[0])`.',
  ],

  signature: {
    functionName: 'rank_naps',
    params: [{ name: 'naps', type: 'list[list[int]]' }],
    returnType: 'list[list[int]]',
  },

  solutionExplanation: `
A função \`sorted\` aceita uma **função-chave**: ela é aplicada a cada elemento, e a ordenação compara os
resultados. Como tuplas se comparam posição a posição, \`(-duração, início)\` resolve os dois critérios de uma vez:

\`\`\`python
def rank_naps(naps):
    return sorted(naps, key=lambda nap: (-nap[1], nap[0]))
\`\`\`

Negar a duração faz os valores maiores virem primeiro, enquanto o início continua crescente. O algoritmo de
ordenação do Python (Timsort) é O(n log n) e **estável**.

**Complexidade:** O(n log n) de tempo, O(n) de espaço para a nova lista.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
