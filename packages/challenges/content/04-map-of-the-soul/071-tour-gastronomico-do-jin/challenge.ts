import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 71,
  slug: 'tour-gastronomico-do-jin',
  title: 'O Tour Gastronômico do Jin',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'dynamic-programming',
  secondaryTopics: ['arrays'],
  mechanic: 'non-adjacent-max-sum',

  story: `
O Jin vai gravar um episódio de "Eat Jin" numa rua de barraquinhas em Busan. Cada barraca tem uma **nota de
sabor** prevista. Só que a produção impôs uma regra: para dar tempo de trocar a câmera, ele **não pode comer em
duas barracas vizinhas**. O Jin, o "Worldwide Handsome" com estômago de atleta, quer escolher as barracas que
dão a **maior soma de sabor** possível.

O Jungkook tentou a estratégia "pega a melhor, pula as vizinhas, repete" — e perdeu para o Jin numa aposta. Parece
que escolher guloso não basta.
`,

  statement: `
Você recebe \`flavor\`, a nota de sabor de cada barraca na ordem da rua. Escolha um conjunto de barracas **sem
duas consecutivas** para maximizar a soma das notas. Retorne essa soma máxima (pode ser \`0\`, escolhendo nenhuma).
`,

  inputDescription: '`flavor`: notas não negativas das barracas, em ordem.',
  outputDescription: 'A maior soma possível sem escolher barracas vizinhas.',
  constraints: ['0 ≤ len(flavor) ≤ 3 · 10⁴', '0 ≤ flavor[i] ≤ 10⁴'],
  learningObjectives: [
    'Formular uma recorrência: em cada barraca, escolher "come" ou "pula".',
    'Implementar programação dinâmica de baixo para cima com O(1) de memória.',
    'Ver um exemplo em que a estratégia gulosa falha.',
  ],

  examples: [
    { args: { flavor: [2, 7, 9, 3, 1] }, output: 12, explanation: 'Barracas 0, 2 e 4: 2 + 9 + 1 = 12.' },
    { args: { flavor: [5, 9, 5] }, output: 10, explanation: 'Pegar a melhor (9) dá só 9; pegar as duas de 5 dá 10. O guloso falha!' },
  ],

  hints: [
    'Pense na última barraca `i`: ou o Jin come nela (e não comeu na `i − 1`), ou pula ela.',
    'Seja `best[i]` o melhor usando as barracas `0..i`. Então `best[i] = max(best[i−1], best[i−2] + flavor[i])`.',
    'Você só precisa dos dois valores anteriores: duas variáveis bastam.',
  ],

  signature: {
    functionName: 'best_food_tour',
    params: [{ name: 'flavor', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Programação dinâmica é sobre **decisões locais com memória**: o melhor até a barraca \`i\` depende só de dois
subproblemas menores.

\`\`\`python
def best_food_tour(flavor):
    take, skip = 0, 0      # melhor terminando comendo / não comendo na barraca anterior
    for f in flavor:
        take, skip = skip + f, max(take, skip)
    return max(take, skip)
\`\`\`

Ou, na forma da recorrência \`best[i] = max(best[i−1], best[i−2] + flavor[i])\`, com duas variáveis rolando. O
exemplo \`[5, 9, 5]\` mostra por que "pegar o maior" não funciona: a DP compara **todas** as opções sem
enumerá-las.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
