import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 1,
  slug: 'estoque-de-leite-de-banana',
  title: 'O Estoque de Leite de Banana do Jungkook',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'hash-maps',
  secondaryTopics: ['loops', 'conditionals'],
  mechanic: 'inventory-net-count',

  story: `
Jungkook decidiu que a geladeira do dormitório merece um **sistema de controle de estoque digno de turnê mundial**.
Toda vez que chega uma entrega, ele anota o sabor de cada garrafinha de leite de banana… e de morango, e de melão,
porque o mercado insiste em mandar "variedade".

O problema: os outros seis integrantes bebem as garrafinhas sem avisar. Jin jura que só bebeu "uma, talvez duas".
V bebeu uma de um sabor que nem existia mais na geladeira (ninguém sabe como). Jungkook quer saber, de uma vez por
todas, **quantas garrafinhas de cada sabor ainda restam** — antes que alguém culpe o Suga, que estava dormindo o tempo todo.
`,

  statement: `
Você recebe duas listas de strings:

- \`delivered\`: o sabor de cada garrafinha que chegou na geladeira (uma string por garrafinha);
- \`drunk\`: o sabor de cada garrafinha que alguém tentou beber, na ordem em que aconteceu.

Primeiro todas as entregas chegam; depois as tentativas de beber acontecem, em ordem. Cada tentativa remove **uma**
garrafinha daquele sabor. Se não houver nenhuma garrafinha daquele sabor no momento da tentativa, nada acontece
(ninguém bebe o que não existe — nem o V).

Retorne um **dicionário** (\`dict\`) que associa cada sabor à quantidade de garrafinhas restantes.
Inclua **apenas** os sabores com pelo menos uma garrafinha restante.

> 💡 **Dicionário** (ou *hash map*) é uma estrutura que guarda pares **chave → valor**. Em Python:
> \`estoque = {"banana": 2}\`, \`estoque["banana"]\` devolve \`2\`. Consultar e atualizar uma chave é muito rápido.
`,

  inputDescription: '`delivered`: lista de sabores entregues. `drunk`: lista de sabores que alguém tentou beber, em ordem.',
  outputDescription: 'Um dicionário `{sabor: quantidade}` contendo somente sabores com quantidade maior que zero. A ordem das chaves não importa.',
  constraints: [
    '0 ≤ len(delivered) ≤ 10⁴',
    '0 ≤ len(drunk) ≤ 10⁴',
    'Cada sabor tem de 1 a 20 letras minúsculas (a–z).',
  ],
  learningObjectives: [
    'Usar um dicionário para contar ocorrências.',
    'Atualizar valores de um dicionário dentro de um laço.',
    'Tratar o caso em que uma chave não existe ou chegou a zero.',
  ],

  examples: [
    {
      args: { delivered: ['banana', 'banana', 'morango', 'banana'], drunk: ['banana', 'morango'] },
      output: { banana: 2 },
      explanation:
        'Chegaram 3 de banana e 1 de morango. Uma de banana e a única de morango foram bebidas. Sobram 2 de banana; morango chegou a zero e não aparece.',
    },
    {
      args: { delivered: ['melao', 'banana'], drunk: ['uva', 'banana', 'banana'] },
      output: { melao: 1 },
      explanation:
        'Não existe "uva" na geladeira, então essa tentativa é ignorada. A primeira tentativa de banana funciona; a segunda não encontra mais nenhuma garrafinha.',
    },
    {
      args: { delivered: [], drunk: ['banana'] },
      output: {},
      explanation: 'A geladeira estava vazia: o resultado é um dicionário vazio.',
    },
  ],

  hints: [
    'Antes de pensar nas tentativas de beber, descubra quantas garrafinhas de cada sabor chegaram. Que estrutura guarda "sabor → quantidade"?',
    'Percorra `delivered` somando 1 no contador de cada sabor. Depois percorra `drunk` subtraindo 1 — mas só se o contador daquele sabor for maior que zero.',
    'No final, monte um novo dicionário só com os pares cuja quantidade é maior que zero. `dict.get(sabor, 0)` ajuda a tratar sabores que nunca chegaram.',
  ],

  signature: {
    functionName: 'remaining_stock',
    params: [
      { name: 'delivered', type: 'list[str]' },
      { name: 'drunk', type: 'list[str]' },
    ],
    returnType: 'dict[str, int]',
    comparator: 'exact',
  },

  solutionExplanation: `
A ideia é manter um **contador por sabor** num dicionário.

1. Para cada sabor em \`delivered\`, fazemos \`estoque[sabor] = estoque.get(sabor, 0) + 1\`.
2. Para cada sabor em \`drunk\`, só subtraímos se \`estoque.get(sabor, 0) > 0\` — assim tentativas de beber um sabor
   que acabou (ou nunca existiu) são ignoradas.
3. Por fim, filtramos os sabores com quantidade positiva: \`{s: q for s, q in estoque.items() if q > 0}\`.

Por que um dicionário? Porque buscar e atualizar uma chave leva, em média, tempo **constante** — O(1).
Se procurássemos o sabor numa lista a cada garrafinha, cada busca custaria O(n) e o total poderia virar O(n²).

**Complexidade:** cada garrafinha é processada uma vez, então o tempo é O(n + m), onde n = len(delivered) e
m = len(drunk). O espaço é O(k), onde k é o número de sabores diferentes.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(k), k = número de sabores distintos',
});
