import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 80,
  slug: 'mala-da-turne',
  title: 'A Mala de Mão da Turnê',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'dynamic-programming',
  secondaryTopics: ['arrays'],
  mechanic: 'zero-one-knapsack',

  story: `
Voo para a turnê europeia: cada integrante só pode levar uma **mala de mão** com limite de \`capacity\` quilos. O V
tem uma pilha de itens — câmera analógica, livros de arte, o casaco favorito, um brinquedo do Yeontan —, cada um
com um **peso** e um **valor sentimental**. Não dá para levar meio item.

O Jungkook sugeriu pegar os itens com maior "valor por quilo" primeiro. O V testou e ficou com espaço sobrando e
coração partido. Quer o **maior valor sentimental** possível dentro do limite.
`,

  statement: `
Você recebe \`weights\`, \`values\` (de mesmo tamanho) e \`capacity\`. Escolha um subconjunto de itens (cada item no
máximo uma vez) com soma de pesos \`≤ capacity\` e **maior soma de valores**. Retorne essa soma.
`,

  inputDescription: '`weights`, `values`: peso e valor de cada item. `capacity`: limite da mala.',
  outputDescription: 'O maior valor total possível.',
  constraints: ['0 ≤ n ≤ 200', '1 ≤ weights[i] ≤ 1000', '0 ≤ values[i] ≤ 10⁴', '0 ≤ capacity ≤ 10⁴'],
  learningObjectives: [
    'Formular a mochila 0/1: para cada item, levar ou não levar.',
    'Implementar a DP por capacidade em uma dimensão, percorrendo as capacidades de trás para frente.',
    'Ver por que o guloso por razão valor/peso falha quando os itens são indivisíveis.',
  ],

  examples: [
    { args: { weights: [1, 3, 4, 5], values: [1, 4, 5, 7], capacity: 7 }, output: 9, explanation: 'Itens de peso 3 e 4: valor 4 + 5 = 9.' },
    { args: { weights: [10, 6, 6], values: [60, 35, 35], capacity: 12 }, output: 70, explanation: 'O guloso pega o item de razão 6 (peso 10) e sobra espaço inútil: 60. Os dois de peso 6 dão 70.' },
  ],

  hints: [
    'Seja `best[c]` o maior valor usando os itens já considerados com capacidade `c`.',
    'Ao considerar um item `(w, v)`: `best[c] = max(best[c], best[c − w] + v)` para `c ≥ w`.',
    'Percorra `c` de `capacity` **até** `w` (de trás para frente): assim `best[c − w]` ainda é o valor **sem** este item, e cada item é usado no máximo uma vez.',
  ],

  signature: {
    functionName: 'pack_carry_on',
    params: [
      { name: 'weights', type: 'list[int]' },
      { name: 'values', type: 'list[int]' },
      { name: 'capacity', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A **mochila 0/1** é o exemplo canônico de DP com "pegar ou não pegar":

\`\`\`python
def pack_carry_on(weights, values, capacity):
    best = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):    # de trás para frente!
            best[c] = max(best[c], best[c - w] + v)
    return best[capacity]
\`\`\`

Se percorrêssemos \`c\` de frente para trás, \`best[c − w]\` já poderia incluir o item atual, e ele seria usado
várias vezes — isso é a mochila **ilimitada** (parecida com o Desafio 85). A ordem do laço é toda a diferença.

**Complexidade:** O(n · capacity) de tempo, O(capacity) de espaço.
`,
  timeComplexity: 'O(n·W)',
  spaceComplexity: 'O(W)',
});
