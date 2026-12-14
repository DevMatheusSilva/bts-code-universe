import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 38,
  slug: 'fotos-invertidas-do-v',
  title: 'O Álbum de Fotos Invertido do V',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'linked-lists',
  secondaryTopics: ['two-pointers'],
  mechanic: 'reverse-sublist',

  story: `
O V organiza as fotos da turnê num álbum digital em que cada foto aponta para a **próxima** (uma lista ligada,
claro — ele aprendeu com o desafio da playlist). Para o photobook oficial, ele quer que um **trecho específico**
— da foto na posição \`left\` até a da posição \`right\` — apareça em **ordem inversa**, como um flashback
cinematográfico. O resto do álbum fica exatamente como está.

O Jin perguntou por que não refazer o álbum inteiro. O V respondeu "porque arte é precisão" e voltou a olhar para
o horizonte.
`,

  statement: `
Você recebe \`head\` (o início de uma lista ligada) e duas posições \`left\` e \`right\`, contadas **a partir de 1**,
com \`1 ≤ left ≤ right ≤ tamanho da lista\`.

Inverta **apenas** os nós das posições \`left\` até \`right\` (inclusive), reapontando os \`next\`, e retorne o
início da lista resultante.
`,

  inputDescription: '`head`: lista ligada não vazia. `left`, `right`: posições (base 1) do trecho a inverter.',
  outputDescription: 'A lista com o trecho `[left, right]` invertido.',
  constraints: ['1 ≤ tamanho ≤ 3 · 10⁴', '1 ≤ left ≤ right ≤ tamanho', '1 ≤ val ≤ 10⁵'],
  learningObjectives: [
    'Usar um nó sentinela ("dummy") para tratar o caso em que o trecho começa na cabeça.',
    'Reconectar as pontas de um trecho invertido ao resto da lista.',
  ],

  examples: [
    { args: { head: [1, 2, 3, 4, 5], left: 2, right: 4 }, output: [1, 4, 3, 2, 5], explanation: 'O trecho 2 → 3 → 4 vira 4 → 3 → 2; o 1 e o 5 ficam no lugar.' },
    { args: { head: [3, 5], left: 1, right: 2 }, output: [5, 3], explanation: 'O trecho é a lista toda.' },
    { args: { head: [9, 8, 7], left: 2, right: 2 }, output: [9, 8, 7], explanation: 'Trecho de uma foto só: nada muda.' },
  ],

  hints: [
    'Crie um nó sentinela `dummy` com `dummy.next = head`. Assim, sempre existe um nó "antes" do trecho.',
    'Ande até o nó **antes** da posição `left` (chame de `before`). O nó seguinte, `start`, será o último do trecho invertido.',
    'Inverta `right − left + 1` nós a partir de `start` com a técnica dos três ponteiros e depois religue: `before.next` aponta para o novo início do trecho, e `start.next` para o nó que vinha depois do trecho.',
  ],

  signature: {
    functionName: 'flashback_album',
    params: [
      { name: 'head', type: 'ListNode' },
      { name: 'left', type: 'int' },
      { name: 'right', type: 'int' },
    ],
    returnType: 'ListNode',
  },

  solutionExplanation: `
O desafio está nas **costuras**: o nó antes do trecho e o nó depois dele precisam ser religados.

\`\`\`python
def flashback_album(head, left, right):
    dummy = ListNode(0, head)
    before = dummy
    for _ in range(left - 1):
        before = before.next
    start = before.next
    prev, cur = None, start
    for _ in range(right - left + 1):
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    before.next = prev      # novo início do trecho
    start.next = cur        # o antigo início agora aponta para o que vinha depois
    return dummy.next
\`\`\`

O **nó sentinela** elimina o caso especial \`left == 1\`: sem ele, você precisaria de um \`if\` para trocar a
cabeça da lista. É um truque que vale para quase todo problema de lista ligada que pode alterar o início.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
