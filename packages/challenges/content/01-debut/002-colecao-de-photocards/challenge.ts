import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 2,
  slug: 'colecao-de-photocards',
  title: 'A Coleção de Photocards do J-Hope',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'hash-sets',
  secondaryTopics: ['arrays', 'loops'],
  mechanic: 'ordered-set-difference',

  story: `
J-Hope organiza sua coleção de photocards com a mesma energia de um *Hope World*: fichário colorido, plástico
protetor e uma playlist motivacional tocando ao fundo. A gravadora publicou a **lista oficial** do novo álbum,
com o número de cada photocard na ordem do encarte.

O desafio: a coleção dele está uma bagunça. Ele tem cartões repetidos (três do Jimin piscando, por algum motivo),
alguns de álbuns antigos que nem estão na lista e — pior — está faltando alguma coisa. Antes de ir à feira de trocas
com o RM, J-Hope precisa saber **exatamente quais photocards da lista oficial ainda faltam**, na ordem do encarte,
para não chegar lá e trocar o próprio cartão de novo.
`,

  statement: `
Você recebe:

- \`official\`: os números dos photocards da lista oficial, **na ordem do encarte**. Os números são todos diferentes.
- \`owned\`: os números dos photocards que J-Hope possui, em qualquer ordem, **podendo ter repetições** e números que
  não estão na lista oficial.

Retorne uma lista com os números de \`official\` que **não aparecem** em \`owned\`, mantendo a ordem de \`official\`.

> 💡 **Conjunto** (\`set\`) é uma coleção sem repetições que responde muito rápido à pergunta "este elemento está aqui?".
> Em Python: \`s = set([3, 1, 3])\` vira \`{1, 3}\`, e \`3 in s\` é \`True\`.
`,

  inputDescription: '`official`: lista de inteiros distintos (ordem do encarte). `owned`: lista de inteiros, com possíveis repetições.',
  outputDescription: 'Lista dos números de `official` ausentes em `owned`, na mesma ordem em que aparecem em `official`. Lista vazia se não faltar nenhum.',
  constraints: [
    '0 ≤ len(official) ≤ 2 · 10⁴',
    '0 ≤ len(owned) ≤ 2 · 10⁴',
    '1 ≤ número de um photocard ≤ 10⁶',
    'Os números em `official` são distintos.',
  ],
  learningObjectives: [
    'Entender quando um conjunto (set) é melhor do que uma lista para buscas.',
    'Percorrer uma lista preservando a ordem original.',
    'Comparar o custo de `x in lista` (O(n)) com `x in conjunto` (O(1) em média).',
  ],

  examples: [
    {
      args: { official: [7, 3, 12, 5], owned: [3, 3, 99, 5] },
      output: [7, 12],
      explanation: 'J-Hope tem o 3 (duas vezes!) e o 5. O 99 é de outro álbum e não importa. Faltam o 7 e o 12, nessa ordem do encarte.',
    },
    {
      args: { official: [1, 2], owned: [2, 1, 1] },
      output: [],
      explanation: 'A coleção está completa — hora de dançar.',
    },
    {
      args: { official: [42, 8], owned: [] },
      output: [42, 8],
      explanation: 'Sem nenhum cartão, todos os da lista oficial faltam, na ordem original.',
    },
  ],

  hints: [
    'Para cada photocard da lista oficial você precisa responder: "J-Hope tem este?". Qual estrutura responde isso rápido?',
    'Transforme `owned` em um `set` uma única vez. Repetições somem automaticamente, e a busca fica O(1) em média.',
    'Percorra `official` na ordem e adicione ao resultado cada número que **não** estiver no conjunto. Assim a ordem do encarte é preservada.',
  ],

  signature: {
    functionName: 'missing_photocards',
    params: [
      { name: 'official', type: 'list[int]' },
      { name: 'owned', type: 'list[int]' },
    ],
    returnType: 'list[int]',
    comparator: 'exact',
  },

  solutionExplanation: `
Uma solução direta seria, para cada cartão oficial, procurar na lista \`owned\` com \`if card not in owned\`.
Funciona, mas cada busca numa lista percorre até o fim: com 2 · 10⁴ cartões de cada lado são até **4 · 10⁸ comparações** — lento demais.

A virada é converter \`owned\` em um **conjunto** primeiro:

\`\`\`python
have = set(owned)
return [card for card in official if card not in have]
\`\`\`

Um \`set\` usa uma tabela hash: verificar se um elemento está lá custa O(1) em média. Repare que percorremos
\`official\` (e não o conjunto) para manter a ordem do encarte — conjuntos **não** guardam ordem.

**Complexidade:** O(n + m) de tempo (construir o conjunto + um passe por \`official\`) e O(m) de espaço para o conjunto.
`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(m)',
});
