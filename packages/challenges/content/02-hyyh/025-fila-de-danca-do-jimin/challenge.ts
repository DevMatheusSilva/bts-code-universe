import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 25,
  slug: 'fila-de-danca-do-jimin',
  title: 'O Centro da Fila de Dança do Jimin',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'linked-lists',
  secondaryTopics: ['two-pointers'],
  mechanic: 'linked-list-middle',

  story: `
Para a performance de "Black Swan", o Jimin coreografou uma **fila de bailarinos** em que cada um só conhece
**quem está logo atrás dele** (é uma metáfora sobre confiança, explicou). O efeito final exige que o bailarino do
**centro da fila** dê um salto, e todos a partir dele façam a sequência do cisne.

O problema: ninguém sabe o tamanho da fila sem contar, e o ensaio é no escuro. O J-Hope sugeriu um truque:
mandar **dois mensageiros** percorrerem a fila ao mesmo tempo, um andando de um em um e outro **pulando de dois
em dois**. Quando o rápido chegar ao fim…
`,

  statement: `
Você recebe \`head\`, o primeiro nó de uma lista ligada **não vazia**. Retorne o **nó do meio**. Se a lista tiver
tamanho par, há dois nós no meio: retorne o **segundo** deles.

Como você retorna um nó, a resposta mostra a lista **a partir do meio** até o fim (por exemplo,
\`[1, 2, 3, 4, 5]\` tem resposta \`[3, 4, 5]\`).

Tente resolver percorrendo a lista **uma única vez**.
`,

  inputDescription: '`head`: primeiro nó de uma lista ligada não vazia.',
  outputDescription: 'O nó do meio (o segundo do meio, se o tamanho for par) — exibido como a lista a partir dele.',
  constraints: ['1 ≤ número de nós ≤ 3 · 10⁴', '1 ≤ val ≤ 10⁵'],
  learningObjectives: [
    'Usar dois ponteiros com velocidades diferentes (lento e rápido).',
    'Encontrar o meio sem saber o tamanho da lista com antecedência.',
  ],

  examples: [
    { args: { head: [1, 2, 3, 4, 5] }, output: [3, 4, 5], explanation: 'Com 5 bailarinos, o centro é o 3º.' },
    { args: { head: [1, 2, 3, 4, 5, 6] }, output: [4, 5, 6], explanation: 'Com 6, há dois do meio (3º e 4º): fica o segundo, o 4º.' },
    { args: { head: [9] }, output: [9], explanation: 'Um bailarino só é o centro.' },
  ],

  hints: [
    'Um jeito: conte os nós numa primeira passada e ande até o meio numa segunda. Funciona, mas dá para fazer numa só.',
    'Use dois ponteiros saindo do início: `slow` anda 1 nó por vez, `fast` anda 2.',
    'Continue enquanto `fast` e `fast.next` existirem. Quando o rápido chega ao fim, o lento está exatamente no meio (o segundo do meio, nos pares).',
  ],

  signature: {
    functionName: 'center_dancer',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
  },

  solutionExplanation: `
O ponteiro rápido anda o dobro do lento. Quando o rápido termina a lista, o lento percorreu **metade**:

\`\`\`python
def center_dancer(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow
\`\`\`

Teste mentalmente com 6 nós: o rápido visita 1 → 3 → 5 → (fim), e o lento 1 → 2 → 3 → 4. Por isso o resultado
é o segundo do meio. A técnica de **ponteiros lento e rápido** (a "lebre e a tartaruga") reaparece em outros
problemas de listas, como detectar ciclos.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
