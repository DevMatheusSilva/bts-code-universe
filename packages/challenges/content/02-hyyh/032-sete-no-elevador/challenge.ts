import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 32,
  slug: 'sete-no-elevador',
  title: 'Sete Integrantes e um Elevador',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'queues',
  secondaryTopics: ['simulation'],
  mechanic: 'elevator-batching',

  story: `
O prédio da gravadora tem um elevador lento e uma regra rígida: ele leva no máximo \`capacity\` quilos. Depois de um
ensaio, os integrantes e a equipe fazem **fila** na porta — e, por educação (e porque o RM está olhando), ninguém
fura fila. O elevador leva as pessoas **da frente**, uma a uma, enquanto couber; quando a próxima pessoa não
couber, ele sobe com quem já entrou.

O Jin, que odeia escada, quer calcular quantas **viagens** o elevador vai fazer, para decidir se espera ou se
pede para o Jungkook carregá-lo (de novo).
`,

  statement: `
Você recebe \`weights\` (peso de cada pessoa, na ordem da fila) e \`capacity\`. Cada pessoa pesa no máximo
\`capacity\`.

A cada viagem, o elevador recebe pessoas **da frente da fila**, na ordem, enquanto a soma dos pesos não passar de
\`capacity\`. Assim que a próxima pessoa não couber, ele parte. Retorne o **número de viagens** até a fila esvaziar.

(Ninguém pula a vez: mesmo que alguém mais leve, mais atrás, coubesse, ele espera.)
`,

  inputDescription: '`weights`: pesos na ordem da fila. `capacity`: peso máximo por viagem.',
  outputDescription: 'Quantas viagens o elevador faz.',
  constraints: ['0 ≤ len(weights) ≤ 3 · 10⁴', '1 ≤ weights[i] ≤ capacity ≤ 10⁴'],
  learningObjectives: [
    'Simular um processo FIFO (primeiro a chegar, primeiro a sair).',
    'Perceber a diferença em relação ao problema "guloso livre" (Desafio 19), em que a ordem podia mudar.',
  ],

  examples: [
    { args: { weights: [70, 60, 80, 20, 90], capacity: 150 }, output: 3, explanation: 'Viagem 1: 70 + 60 (o 80 não cabe). Viagem 2: 80 + 20 (o 90 não cabe). Viagem 3: 90.' },
    { args: { weights: [100, 10, 100], capacity: 105 }, output: 3, explanation: '100 sobe; 10 + 100 passa de 105, então o 10 sobe sozinho; depois o último 100.' },
  ],

  hints: [
    'Ande pela fila guardando o peso da viagem atual.',
    'Se a próxima pessoa cabe (`atual + w <= capacity`), ela entra. Senão, a viagem atual termina e uma nova começa com essa pessoa.',
    'Conte as viagens: comece em 0 e some 1 cada vez que uma nova viagem começa (inclusive a primeira).',
  ],

  signature: {
    functionName: 'elevator_trips',
    params: [
      { name: 'weights', type: 'list[int]' },
      { name: 'capacity', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Como ninguém fura a fila, a simulação é um único passe:

\`\`\`python
def elevator_trips(weights, capacity):
    trips, load = 0, 0
    for w in weights:
        if trips == 0 or load + w > capacity:
            trips += 1       # nova viagem começa com esta pessoa
            load = w
        else:
            load += w
    return trips
\`\`\`

Compare com o Desafio 19 (holofotes do J-Hope): lá, como podíamos escolher os pares, ordenar e usar dois ponteiros
dava um resultado melhor. Aqui a **ordem é imposta** — e restrições diferentes mudam completamente o algoritmo.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
