import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 21,
  slug: 'fila-infinita-de-ramen',
  title: 'A Fila Infinita de Ramen do Jin',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'queues',
  secondaryTopics: ['stacks', 'simulation'],
  mechanic: 'queue-stack-preference-match',

  story: `
O Jin preparou o jantar: uma **pilha de tigelas** de ramen no balcão, cada uma **apimentada** (1) ou **suave** (0).
Só dá para pegar a tigela do **topo** da pilha. Os integrantes (e o staff faminto) formam uma **fila**, e cada um
só come o tipo que prefere — o Jimin, por exemplo, chora com pimenta.

A regra do Jin: quem está na frente da fila olha a tigela do topo. Se for do tipo que quer, pega e sai feliz.
Se não for, **vai para o fim da fila** reclamando. Isso continua até que ninguém na fila queira a tigela do topo —
aí o jantar acabou para quem sobrou (e eles vão pedir delivery escondido do Jin).
`,

  statement: `
Você recebe \`queue_prefs\` (a preferência de cada pessoa na fila, da frente para o fim) e \`bowls\` (as tigelas,
onde \`bowls[0]\` é o **topo** da pilha). Os valores são 0 ou 1. As duas listas têm o mesmo tamanho.

A cada passo, a pessoa da frente olha a tigela do topo:
- se a preferência for igual ao tipo da tigela, ela pega a tigela e sai da fila (a tigela sai da pilha);
- senão, ela vai para o **fim** da fila.

O processo para quando a fila esvazia ou quando **ninguém** na fila quer a tigela do topo. Retorne quantas pessoas
ficaram sem comer.
`,

  inputDescription: '`queue_prefs`: lista de 0/1 (fila, da frente para o fim). `bowls`: lista de 0/1 (pilha, `bowls[0]` é o topo).',
  outputDescription: 'O número de pessoas que não conseguem comer.',
  constraints: ['0 ≤ len(queue_prefs) == len(bowls) ≤ 3 · 10⁴', 'Valores são 0 ou 1.'],
  learningObjectives: [
    'Simular uma fila com `collections.deque` (operações O(1) nas duas pontas).',
    'Perceber quando a ordem da fila deixa de importar e trocar a simulação por contagem.',
  ],

  examples: [
    { args: { queue_prefs: [1, 1, 0, 0], bowls: [0, 1, 0, 1] }, output: 0, explanation: 'Simulando, as pessoas giram na fila até encontrarem a tigela certa; no fim todo mundo come.' },
    { args: { queue_prefs: [1, 1, 1, 0, 0, 1], bowls: [1, 0, 0, 0, 1, 1] }, output: 3, explanation: 'Depois que a pessoa de preferência 1 pega a primeira tigela, só restam 2 pessoas querendo suave para 3 tigelas suaves em sequência. Quando as pessoas do tipo 0 acabam, a tigela suave do topo trava a fila: 3 ficam sem comer.' },
  ],

  hints: [
    'Uma simulação direta funciona: use `deque` para a fila e um índice para o topo da pilha. Como saber que travou?',
    'Se a fila deu uma volta completa sem ninguém comer, travou. Mas há uma ideia melhor: a ordem da fila importa?',
    'Como as pessoas giram, quem quer o tipo do topo sempre acaba chegando à frente. Conte quantas pessoas querem cada tipo e percorra a pilha: quando faltar gente para o tipo do topo, todos os que sobraram ficam sem comer.',
  ],

  signature: {
    functionName: 'hungry_left',
    params: [
      { name: 'queue_prefs', type: 'list[int]' },
      { name: 'bowls', type: 'list[int]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A simulação com \`deque\` é a forma natural de pensar: \`popleft()\` tira da frente e \`append()\` coloca no fim, ambos
O(1). Ela trava quando uma volta inteira acontece sem ninguém comer.

Mas repare: como quem não quer **volta para o fim**, a fila gira até alguém com a preferência certa chegar à
frente. Então só importa **quantas** pessoas querem cada tipo:

\`\`\`python
def hungry_left(queue_prefs, bowls):
    want = [queue_prefs.count(0), queue_prefs.count(1)]
    for bowl in bowls:          # do topo para baixo
        if want[bowl] == 0:     # ninguém quer o topo: travou
            return want[0] + want[1]
        want[bowl] -= 1
    return 0
\`\`\`

Simular ajuda a **entender**; contar é o que torna a solução O(n). É comum começar pela simulação e depois perceber
uma estrutura que a simplifica.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
