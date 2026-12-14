import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 9,
  slug: 'academia-do-jungkook',
  title: 'A Ficha de Treino do Jungkook',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'frequency-counting',
  secondaryTopics: ['hash-maps', 'strings'],
  mechanic: 'mode-with-tiebreak',

  story: `
Jungkook leva a academia tão a sério que o personal trainer dele pediu férias. Toda vez que termina um exercício,
ele anota o nome numa lista: \`"supino"\`, \`"agachamento"\`, \`"supino"\` de novo, \`"boxe"\`… A lista já está do
tamanho de um encarte de álbum.

O J-Hope, curioso, perguntou qual é o **exercício favorito** dele — o que mais aparece na lista. Jungkook ficou
em dúvida entre dois que empataram, então eles combinaram: no empate, vale o que vem **primeiro em ordem
alfabética** (é o critério mais justo que o RM conseguiu propor às 2 da manhã).
`,

  statement: `
Você recebe \`exercises\`, uma lista não vazia de strings. Retorne a string que aparece **mais vezes**.
Se houver empate, retorne a **menor em ordem alfabética** (a comparação normal de strings do Python, \`<\`).
`,

  inputDescription: '`exercises`: lista não vazia de strings com letras minúsculas e hífens.',
  outputDescription: 'O exercício mais frequente; no empate, o menor em ordem alfabética.',
  constraints: ['1 ≤ len(exercises) ≤ 2 · 10⁴', '1 ≤ len(exercises[i]) ≤ 20'],
  learningObjectives: [
    'Contar ocorrências com um dicionário (ou `collections.Counter`).',
    'Escolher o melhor elemento com um critério de desempate.',
  ],

  examples: [
    {
      args: { exercises: ['supino', 'boxe', 'supino', 'agachamento', 'boxe'] },
      output: 'boxe',
      explanation: '"supino" e "boxe" aparecem 2 vezes cada. No empate, "boxe" vem antes de "supino" no alfabeto.',
    },
    { args: { exercises: ['corrida'] }, output: 'corrida', explanation: 'Um só exercício: ele é o favorito.' },
    {
      args: { exercises: ['remada', 'flexao', 'remada', 'remada', 'flexao'] },
      output: 'remada',
      explanation: '"remada" aparece 3 vezes, mais que "flexao" (2). Não há empate.',
    },
  ],

  hints: [
    'Primeiro conte: um dicionário `{exercicio: quantidade}` resolve. `contagem[x] = contagem.get(x, 0) + 1`.',
    'Depois percorra o dicionário procurando o maior valor.',
    'Para desempatar, compare primeiro a quantidade (maior vence) e, se igual, o nome (menor vence). `min(contagem, key=lambda e: (-contagem[e], e))` faz os dois.',
  ],

  signature: {
    functionName: 'favorite_exercise',
    params: [{ name: 'exercises', type: 'list[str]' }],
    returnType: 'str',
  },

  solutionExplanation: `
Problemas de "o que mais aparece" quase sempre começam com uma **tabela de frequências**:

\`\`\`python
from collections import Counter

def favorite_exercise(exercises):
    counts = Counter(exercises)
    return min(counts, key=lambda e: (-counts[e], e))
\`\`\`

\`Counter\` é um dicionário especializado em contagem. O \`min\` com a chave \`(-quantidade, nome)\` escolhe a maior
quantidade e, nos empates, o menor nome — os dois critérios numa tupla.

Sem o dicionário, você contaria cada exercício percorrendo a lista inteira de novo: O(n²).

**Complexidade:** O(n·L) de tempo (L = tamanho dos nomes, por causa do hash) e O(k) de espaço, onde k é o número
de exercícios distintos.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(k)',
});
