import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 20,
  slug: 'crise-do-estoque-do-dormitorio',
  title: 'A Crise do Estoque do Dormitório',
  level: 'debut',
  difficulty: 'medium',
  primaryTopic: 'hash-maps',
  secondaryTopics: ['arrays', 'sorting', 'hash-sets'],
  mechanic: 'items-by-mention-count',

  story: `
Reunião de emergência no dormitório: o papel higiênico acabou, o detergente sumiu e alguém comeu o kimchi da
mãe do Jimin. O RM, como líder, pediu que **cada integrante escrevesse uma lista** do que acha que está faltando.

As listas vieram caóticas: o Jungkook escreveu "leite de banana" três vezes (por garantia), o V escreveu itens que
ninguém mais lembrou, e o Jin incluiu "um espelho maior". O RM decidiu que só vai à loja comprar o que **pelo
menos \`k\` integrantes diferentes** apontaram — e quer a lista **ordenada por prioridade**.
`,

  statement: `
Você recebe \`lists\`: \`lists[m]\` é a lista de itens escrita pelo integrante \`m\` (pode ter repetições dentro da
mesma lista). Você também recebe \`k\`.

Para cada item, conte em **quantas listas diferentes** ele aparece (repetições dentro da mesma lista contam uma
vez só). Retorne os itens que aparecem em **pelo menos \`k\` listas**, ordenados:

1. pela quantidade de listas, em ordem **decrescente**;
2. em empate, pelo nome do item em ordem **alfabética** crescente.
`,

  inputDescription: '`lists`: lista de listas de strings (uma por integrante). `k`: mínimo de listas em que o item deve aparecer.',
  outputDescription: 'Os itens mencionados por pelo menos `k` integrantes, ordenados por número de menções (desc) e nome (asc).',
  constraints: ['0 ≤ len(lists) ≤ 500', '0 ≤ len(lists[m]) ≤ 200', '1 ≤ k ≤ 500', 'Itens são strings minúsculas com 1 a 25 caracteres.'],
  learningObjectives: [
    'Combinar conjunto (deduplicar por pessoa) e dicionário (contar entre pessoas).',
    'Filtrar e ordenar com uma chave composta.',
  ],

  examples: [
    {
      args: {
        lists: [
          ['papel', 'detergente', 'kimchi'],
          ['kimchi', 'leite-de-banana', 'leite-de-banana', 'leite-de-banana'],
          ['papel', 'kimchi', 'espelho'],
          ['detergente', 'papel'],
        ],
        k: 2,
      },
      output: ['kimchi', 'papel', 'detergente'],
      explanation: 'kimchi e papel aparecem em 3 listas (empate: ordem alfabética). detergente em 2. leite-de-banana aparece 3 vezes, mas numa lista só.',
    },
    { args: { lists: [['ramen'], ['ramen'], []], k: 3 }, output: [], explanation: 'Nenhum item foi apontado por 3 integrantes.' },
  ],

  hints: [
    'Repetições dentro da mesma lista não contam: transforme cada lista num `set` antes de contar.',
    'Use um dicionário `item → quantas listas` e some 1 para cada item de cada conjunto.',
    'Filtre os itens com contagem `>= k` e ordene com `key=lambda item: (-contagem[item], item)`.',
  ],

  signature: {
    functionName: 'shopping_priority',
    params: [
      { name: 'lists', type: 'list[list[str]]' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'list[str]',
  },

  solutionExplanation: `
O detalhe que derruba muita gente: contar **listas**, não ocorrências. Deduplicar cada lista com um \`set\` resolve:

\`\`\`python
from collections import Counter

def shopping_priority(lists, k):
    mentions = Counter()
    for member_list in lists:
        mentions.update(set(member_list))
    chosen = [item for item, c in mentions.items() if c >= k]
    return sorted(chosen, key=lambda item: (-mentions[item], item))
\`\`\`

Esse é o padrão "**conjunto por grupo, contador entre grupos**", muito comum em análise de dados (por exemplo,
"em quantos documentos uma palavra aparece").

**Complexidade:** O(T + u log u), onde T é o total de itens escritos e u o número de itens distintos.
`,
  timeComplexity: 'O(T + u log u)',
  spaceComplexity: 'O(u)',
});
