import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 73,
  slug: 'presentes-do-jimin',
  title: 'Os Presentes de Aniversário do Jimin',
  level: 'map-of-the-soul',
  difficulty: 'easy',
  primaryTopic: 'greedy',
  secondaryTopics: ['sorting'],
  mechanic: 'max-items-under-budget',

  story: `
O Jimin é famoso por dar presentes para **todo mundo** da equipe. Para o fim da turnê, ele fez uma lista de
presentes possíveis, cada um com um preço, e tem um **orçamento** fixo (o RM, de olho nas finanças, não deixou
passar disso). O objetivo do Jimin é simples e muito Jimin: presentear **o maior número de pessoas** possível —
cada presente vai para uma pessoa diferente.

O Jin sugeriu comprar o presente mais caro primeiro "porque é mais bonito". O Jimin olhou para o Jin com carinho e
abriu uma planilha.
`,

  statement: `
Você recebe \`prices\` (o preço de cada presente disponível, um de cada) e \`budget\`. Retorne o **maior número de
presentes** que dá para comprar sem ultrapassar o orçamento.
`,

  inputDescription: '`prices`: preços dos presentes. `budget`: orçamento total.',
  outputDescription: 'A maior quantidade de presentes que cabe no orçamento.',
  constraints: ['0 ≤ len(prices) ≤ 3 · 10⁴', '1 ≤ prices[i] ≤ 10⁵', '0 ≤ budget ≤ 10⁹'],
  learningObjectives: [
    'Reconhecer uma escolha gulosa ótima: os mais baratos primeiro.',
    'Justificar a escolha gulosa com um argumento de troca.',
  ],

  examples: [
    { args: { prices: [30, 10, 50, 20, 40], budget: 65 }, output: 3, explanation: '10 + 20 + 30 = 60 ≤ 65. Quatro presentes custariam no mínimo 100.' },
    { args: { prices: [100], budget: 99 }, output: 0, explanation: 'Nem o único presente cabe.' },
  ],

  hints: [
    'Para maximizar a **quantidade**, o preço de cada presente só importa para gastar o mínimo possível.',
    'Ordene os preços e vá comprando do mais barato enquanto couber.',
    'Por que funciona? Se uma solução ótima usa um presente caro em vez de um barato que ficou de fora, trocar os dois mantém a quantidade e não aumenta o gasto.',
  ],

  signature: {
    functionName: 'max_gifts',
    params: [
      { name: 'prices', type: 'list[int]' },
      { name: 'budget', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Algoritmos **gulosos** fazem a melhor escolha local e nunca voltam atrás. Aqui, a escolha local "o mais barato
restante" é comprovadamente ótima:

\`\`\`python
def max_gifts(prices, budget):
    count = 0
    for p in sorted(prices):
        if p > budget:
            break
        budget -= p
        count += 1
    return count
\`\`\`

**Argumento de troca:** pegue qualquer solução com \`k\` presentes. Se ela não usa os \`k\` mais baratos, troque
um presente dela por um mais barato que ficou de fora — o total não aumenta. Repetindo, chegamos aos \`k\` mais
baratos, que portanto também cabem. Compare com o Desafio 80 (mochila): lá, com valores diferentes por item, o
guloso **não** funciona.

**Complexidade:** O(n log n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
