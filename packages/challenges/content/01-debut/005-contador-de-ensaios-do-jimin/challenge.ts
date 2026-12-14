import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 5,
  slug: 'contador-de-ensaios-do-jimin',
  title: 'O Contador de Ensaios do Jimin',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'loops',
  secondaryTopics: ['prefix-sums', 'conditionals'],
  mechanic: 'cumulative-goal-day',

  story: `
Jimin decidiu que vai repetir o passo mais difícil da nova coreografia **até a perfeição** — e "perfeição", para
ele, tem número: \`goal\` repetições no total. Ele anota num caderninho quantas vezes ensaiou o passo em cada dia.
Alguns dias são intensos (o J-Hope cronometrando, o Jungkook competindo ao lado); outros são zero, porque teve
gravação, entrevista ou porque o Suga escondeu o caderninho "para ele descansar".

Jimin quer saber **em que dia ele bateu a meta**, contando os dias a partir de 1. Se o caderninho acabar antes,
ele quer saber disso também — e vai ensaiar mais amanhã, claro.
`,

  statement: `
Você recebe \`reps\`, onde \`reps[i]\` é o número de repetições feitas no dia \`i + 1\`, e o inteiro \`goal\`.

Retorne o **primeiro dia** (contando a partir de 1) em que a soma das repetições desde o dia 1 até aquele dia,
inclusive, ficou **maior ou igual** a \`goal\`. Se isso nunca acontecer, retorne \`-1\`.
`,

  inputDescription: '`reps`: lista de inteiros não negativos (repetições por dia). `goal`: meta total de repetições.',
  outputDescription: 'O número do primeiro dia (1, 2, 3, …) em que o acumulado atingiu a meta, ou `-1`.',
  constraints: ['0 ≤ len(reps) ≤ 3 · 10⁴', '0 ≤ reps[i] ≤ 10⁴', '1 ≤ goal ≤ 10⁹'],
  learningObjectives: [
    'Manter um acumulador dentro de um laço.',
    'Interromper o laço assim que a condição é atingida.',
    'Tratar o caso em que a condição nunca é satisfeita.',
  ],

  examples: [
    { args: { reps: [10, 0, 25, 30], goal: 35 }, output: 3, explanation: 'Acumulado: dia 1 → 10, dia 2 → 10, dia 3 → 35. No dia 3 a meta de 35 foi atingida.' },
    { args: { reps: [5, 5], goal: 11 }, output: -1, explanation: 'O caderninho acaba com 10 repetições: a meta ainda não foi batida.' },
    { args: { reps: [50, 1], goal: 50 }, output: 1, explanation: 'Atingir exatamente a meta conta. Jimin bateu no primeiro dia (e ensaiou mais no segundo por garantia).' },
  ],

  hints: [
    'Você precisa da soma "até agora" em cada dia. Que variável guarda isso?',
    'Percorra a lista com o índice (`enumerate`) e some `reps[i]` ao acumulado a cada passo.',
    'Assim que o acumulado for `>= goal`, retorne `i + 1`. Se o laço terminar sem retornar, a resposta é `-1`.',
  ],

  signature: {
    functionName: 'goal_day',
    params: [
      { name: 'reps', type: 'list[int]' },
      { name: 'goal', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
O padrão aqui é o **acumulador**: uma variável que guarda o total até o dia atual. A cada dia ela cresce, e
verificamos a condição logo depois de somar.

\`\`\`python
def goal_day(reps, goal):
    total = 0
    for day, count in enumerate(reps, start=1):
        total += count
        if total >= goal:
            return day
    return -1
\`\`\`

O \`return\` dentro do laço interrompe a busca no primeiro dia que satisfaz a meta — não precisamos olhar o resto
do caderninho. Esse "total até aqui" é a ideia de **soma de prefixo**, que volta muitas vezes em algoritmos.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
