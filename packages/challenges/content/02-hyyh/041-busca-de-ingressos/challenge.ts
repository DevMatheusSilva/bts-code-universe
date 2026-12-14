import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 41,
  slug: 'busca-de-ingressos',
  title: 'O Mapa de Assentos Girado',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'binary-search',
  secondaryTopics: ['arrays'],
  mechanic: 'rotated-array-search',

  story: `
O estádio da turnê tem um anel de assentos numerados em ordem crescente. O sistema de ingressos guarda a lista dos
números dos assentos **disponíveis** — em ordem, só que o programador (um primo do Jin, segundo boatos) começou a
lista **no meio do anel**: a lista ordenada foi **girada** em algum ponto desconhecido, tipo
\`[40, 51, 77, 3, 12, 25]\`.

Uma ARMY quer saber se o assento dos sonhos, de número \`seat\`, ainda está disponível, e em qual posição da lista
ele aparece. A lista tem dezenas de milhares de assentos e o site precisa responder em instantes — o Jimin
garantiu que dá para usar busca binária mesmo com a lista girada.
`,

  statement: `
Você recebe \`seats\`, uma lista de inteiros **distintos** que era ordenada em ordem crescente e foi **rotacionada**
em um ponto desconhecido (possivelmente nenhum), e um inteiro \`seat\`.

Retorne o **índice** de \`seat\` em \`seats\`, ou \`-1\` se ele não estiver lá. Use O(log n) comparações.
`,

  inputDescription: '`seats`: lista de inteiros distintos, ordenada e rotacionada. `seat`: número procurado.',
  outputDescription: 'O índice de `seat` na lista, ou `-1`.',
  constraints: ['0 ≤ len(seats) ≤ 3 · 10⁴', '1 ≤ seats[i], seat ≤ 10⁶', 'Valores distintos.'],
  learningObjectives: [
    'Adaptar a busca binária quando só **metade** do intervalo está ordenada.',
    'Decidir, a cada passo, qual metade é ordenada e se o alvo está nela.',
  ],

  examples: [
    { args: { seats: [40, 51, 77, 3, 12, 25], seat: 12 }, output: 4, explanation: 'O 12 está na posição 4.' },
    { args: { seats: [40, 51, 77, 3, 12, 25], seat: 41 }, output: -1, explanation: 'O 41 não está disponível.' },
    { args: { seats: [5, 8, 13], seat: 5 }, output: 0, explanation: 'Sem rotação, é uma busca binária comum.' },
  ],

  hints: [
    'Olhe `mid`. Mesmo girada, pelo menos uma das metades — `[lo, mid]` ou `[mid, hi]` — está em ordem crescente.',
    'Se `seats[lo] <= seats[mid]`, a metade esquerda está ordenada. Senão, a direita está.',
    'Na metade ordenada é fácil saber se o alvo está dentro dela (compare com as pontas). Se estiver, vá para ela; senão, vá para a outra.',
  ],

  signature: {
    functionName: 'find_seat',
    params: [
      { name: 'seats', type: 'list[int]' },
      { name: 'seat', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A busca binária comum precisa da lista inteira ordenada. Aqui, a cada passo, **uma das metades** com certeza está
ordenada — e isso basta para decidir o lado:

\`\`\`python
def find_seat(seats, seat):
    lo, hi = 0, len(seats) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if seats[mid] == seat:
            return mid
        if seats[lo] <= seats[mid]:            # esquerda ordenada
            if seats[lo] <= seat < seats[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                                  # direita ordenada
            if seats[mid] < seat <= seats[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
\`\`\`

O raciocínio "qual parte tem estrutura que eu consigo usar?" é a essência de adaptar algoritmos clássicos.

**Complexidade:** O(log n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
});
