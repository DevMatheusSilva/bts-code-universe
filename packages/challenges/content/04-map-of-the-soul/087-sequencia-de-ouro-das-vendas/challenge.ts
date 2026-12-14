import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 87,
  slug: 'sequencia-de-ouro-das-vendas',
  title: 'A Fase de Ouro nas Paradas',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'dynamic-programming',
  secondaryTopics: ['arrays', 'greedy'],
  mechanic: 'kadane-max-subarray',

  story: `
Para o documentário dos 10 anos, a produção levantou a **variação semanal** de posições do BTS nas paradas: um
número positivo quando subiram, negativo quando caíram. O Suga, sempre analítico, quer destacar a **fase de ouro**:
o período de **semanas consecutivas** com a **maior soma** de variações.

Uma semana ruim no meio não necessariamente encerra a fase — se as semanas boas em volta compensarem. O RM sugeriu
testar todos os períodos; o Suga lembrou que são 30 mil semanas de dados (o Jin inventou metade).
`,

  statement: `
Você recebe \`changes\`, uma lista **não vazia** de inteiros. Retorne a **maior soma** de um trecho contínuo
**não vazio**.
`,

  inputDescription: '`changes`: variações semanais.',
  outputDescription: 'A maior soma de um subarray contínuo não vazio.',
  constraints: ['1 ≤ len(changes) ≤ 3 · 10⁴', '−10⁴ ≤ changes[i] ≤ 10⁴'],
  learningObjectives: [
    'Aplicar o algoritmo de Kadane: o melhor trecho terminando em i vem do melhor terminando em i − 1.',
    'Tratar o caso em que todos os números são negativos.',
  ],

  examples: [
    { args: { changes: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, output: 6, explanation: 'O trecho [4, -1, 2, 1] soma 6.' },
    { args: { changes: [-3, -1, -2] }, output: -1, explanation: 'Todos negativos: o melhor trecho é a semana menos ruim sozinha.' },
  ],

  hints: [
    'Seja `ending_here` a melhor soma de um trecho que **termina** na semana atual.',
    'Para a semana `x`: ou o trecho começa de novo em `x`, ou estende o anterior. `ending_here = max(x, ending_here + x)`.',
    'A resposta é o maior `ending_here` visto. Comece com o primeiro elemento (não com 0) para tratar listas só de negativos.',
  ],

  signature: {
    functionName: 'golden_era',
    params: [{ name: 'changes', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Kadane é uma DP de uma variável: o melhor trecho que termina aqui ou começa aqui, ou continua o anterior.

\`\`\`python
def golden_era(changes):
    ending_here = best = changes[0]
    for x in changes[1:]:
        ending_here = max(x, ending_here + x)
        best = max(best, ending_here)
    return best
\`\`\`

Se a soma acumulada ficou negativa, ela só atrapalharia o próximo trecho — então recomeçamos. Inicializar com
\`changes[0]\` em vez de \`0\` garante a resposta certa quando tudo é negativo.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
