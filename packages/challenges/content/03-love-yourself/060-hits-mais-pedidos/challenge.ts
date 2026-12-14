import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 60,
  slug: 'hits-mais-pedidos',
  title: 'Os Hits Mais Pedidos da Rádio',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'heaps',
  secondaryTopics: ['hash-maps', 'frequency-counting'],
  mechanic: 'top-k-frequent',

  story: `
Durante o especial de rádio do BTS, os ouvintes mandaram **milhares de pedidos** de músicas pelo app. O Jimin,
apresentador convidado, só tem tempo para tocar \`k\` músicas — as \`k\` mais pedidas, claro. Se duas tiverem o
mesmo número de pedidos, ele prefere a de nome **alfabeticamente menor** (ele jura que é aleatório, mas é porque
"Butter" sempre ganha de "Dynamite" assim).

O produtor da rádio quer a lista pronta, em ordem: a mais pedida primeiro.
`,

  statement: `
Você recebe \`requests\`, uma lista de nomes de músicas, e \`k\`. Retorne as \`k\` músicas mais frequentes, ordenadas
por **frequência decrescente**; empates por **ordem alfabética crescente**.

É garantido que \`k\` não passa do número de músicas distintas.
`,

  inputDescription: '`requests`: nomes de músicas (podem repetir). `k`: quantas músicas retornar.',
  outputDescription: 'As `k` músicas mais pedidas, na ordem descrita.',
  constraints: ['1 ≤ len(requests) ≤ 3 · 10⁴', '1 ≤ k ≤ número de músicas distintas', 'Nomes com letras minúsculas e hífens, até 20 caracteres.'],
  learningObjectives: [
    'Contar frequências com um dicionário (ou `Counter`).',
    'Selecionar os k melhores com um heap em O(n log k), ou com ordenação por chave composta.',
  ],

  examples: [
    { args: { requests: ['butter', 'dynamite', 'butter', 'idol', 'dynamite', 'butter'], k: 2 }, output: ['butter', 'dynamite'], explanation: 'butter: 3 pedidos; dynamite: 2; idol: 1.' },
    { args: { requests: ['on', 'fake-love', 'on', 'fake-love', 'dope'], k: 2 }, output: ['fake-love', 'on'], explanation: 'fake-love e on empatam com 2; fake-love vem antes em ordem alfabética.' },
  ],

  hints: [
    'Primeiro, conte quantas vezes cada música aparece.',
    'Ordenar todas as músicas pela chave `(-contagem, nome)` e pegar as `k` primeiras já resolve.',
    'Com um heap: `heapq.nsmallest(k, contagens, key=lambda s: (-cnt[s], s))` faz o mesmo em O(n log k).',
  ],

  signature: {
    functionName: 'top_requests',
    params: [
      { name: 'requests', type: 'list[str]' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'list[str]',
  },

  solutionExplanation: `
Conte, depois selecione os \`k\` menores pela chave \`(-frequência, nome)\`:

\`\`\`python
import heapq
from collections import Counter

def top_requests(requests, k):
    cnt = Counter(requests)
    return heapq.nsmallest(k, cnt, key=lambda s: (-cnt[s], s))
\`\`\`

\`nsmallest\` mantém um heap de tamanho \`k\`: O(m log k) para \`m\` músicas distintas, melhor que ordenar tudo
quando \`k\` é pequeno. A chave negativa transforma "maior frequência" em "menor chave", e a tupla resolve o empate.

**Complexidade:** O(n + m log k) de tempo, O(m) de espaço.
`,
  timeComplexity: 'O(n + m log k)',
  spaceComplexity: 'O(m)',
});
