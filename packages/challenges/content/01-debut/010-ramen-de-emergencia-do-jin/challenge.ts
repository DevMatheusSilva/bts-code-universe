import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 10,
  slug: 'ramen-de-emergencia-do-jin',
  title: 'O Ramen de Emergência do Jin',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'arrays',
  secondaryTopics: ['math', 'loops'],
  mechanic: 'min-ratio-bottleneck',

  story: `
São 3 da manhã, o voo atrasou e os sete chegaram ao dormitório com fome de turnê. O Jin, autoproclamado chef
oficial, anuncia o **Ramen de Emergência**: uma receita precisa de quantidades exatas de cada ingrediente — macarrão,
caldo, ovo, cebolinha e "um toque de amor" (que, segundo ele, é queijo).

A despensa tem um pouco de tudo, mas em quantidades bem desiguais: o Jungkook comprou 40 ovos, ninguém comprou
cebolinha. O Jin precisa saber quantas **tigelas completas** dá para fazer antes de prometer uma para cada um.
`,

  statement: `
Você recebe duas listas do mesmo tamanho:

- \`recipe[i]\`: quanto do ingrediente \`i\` uma tigela precisa (sempre ≥ 1);
- \`pantry[i]\`: quanto do ingrediente \`i\` existe na despensa.

Cada tigela consome \`recipe[i]\` de cada ingrediente \`i\`. Retorne o **número máximo de tigelas completas** que
podem ser feitas.
`,

  inputDescription: '`recipe`: quantidade de cada ingrediente por tigela. `pantry`: quantidade disponível de cada ingrediente, na mesma ordem.',
  outputDescription: 'O maior número inteiro de tigelas completas possível.',
  constraints: ['1 ≤ len(recipe) == len(pantry) ≤ 2 · 10⁴', '1 ≤ recipe[i] ≤ 10⁴', '0 ≤ pantry[i] ≤ 10⁹'],
  learningObjectives: [
    'Usar divisão inteira (`//`) para contar quantas vezes algo "cabe".',
    'Reconhecer o gargalo: o resultado é limitado pelo pior ingrediente.',
    'Percorrer duas listas em paralelo com `zip`.',
  ],

  examples: [
    { args: { recipe: [1, 2, 1], pantry: [10, 7, 4] }, output: 3, explanation: 'Macarrão dá para 10 tigelas, caldo para 7 // 2 = 3, ovo para 4. O caldo é o gargalo: 3 tigelas.' },
    { args: { recipe: [3], pantry: [2] }, output: 0, explanation: 'Não dá para fazer nem uma tigela completa.' },
    { args: { recipe: [2, 5], pantry: [100, 1000] }, output: 50, explanation: 'O primeiro ingrediente permite 50 tigelas e o segundo 200; vale o menor.' },
  ],

  hints: [
    'Olhe um ingrediente por vez: com `pantry[i]` disponível e `recipe[i]` por tigela, quantas tigelas ele permite?',
    'Esse número é `pantry[i] // recipe[i]`. Mas a tigela precisa de **todos** os ingredientes…',
    'A resposta é o **menor** desses valores entre todos os ingredientes: `min(p // r for r, p in zip(recipe, pantry))`.',
  ],

  signature: {
    functionName: 'max_ramen_bowls',
    params: [
      { name: 'recipe', type: 'list[int]' },
      { name: 'pantry', type: 'list[int]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Cada ingrediente, sozinho, permite \`pantry[i] // recipe[i]\` tigelas. Como uma tigela precisa de todos eles, o
ingrediente que permite **menos** tigelas é o gargalo — é o "elo mais fraco".

\`\`\`python
def max_ramen_bowls(recipe, pantry):
    return min(have // need for need, have in zip(recipe, pantry))
\`\`\`

Simular tigela por tigela (subtraindo ingredientes até algum acabar) também funcionaria, mas com despensas de
10⁹ isso levaria bilhões de passos. A divisão inteira faz o mesmo cálculo de uma vez.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
