import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 70,
  slug: 'escada-de-palavras-do-v',
  title: 'A Escada de Palavras do V',
  level: 'love-yourself',
  difficulty: 'hard',
  primaryTopic: 'bfs',
  secondaryTopics: ['graphs', 'strings', 'hash-maps'],
  mechanic: 'word-ladder',

  story: `
Num episódio de "Run BTS", o V inventou um jogo de palavras: começando de uma palavra, a cada rodada você troca
**exatamente uma letra**, e a palavra nova precisa estar no **dicionário oficial** da rodada. O objetivo é chegar
à palavra final no **menor número de palavras** possível.

Ele desafiou o RM, o "dicionário ambulante" do grupo, a ir de \`"love"\` até \`"soul"\`. O Jin, ao lado, só repetia
palavras aleatórias. Escreva o juiz do jogo: quantas palavras tem a menor escada?
`,

  statement: `
Você recebe \`begin\`, \`end\` e \`words\` (o dicionário). Todas as palavras têm o mesmo tamanho e só letras
minúsculas.

Uma **escada** é uma sequência \`begin = w₀, w₁, …, wₖ = end\` em que palavras consecutivas diferem em exatamente
uma posição e cada \`wᵢ\` com \`i ≥ 1\` está em \`words\`. (\`begin\` não precisa estar no dicionário.)

Retorne o **número de palavras** da menor escada (contando \`begin\` e \`end\`), ou \`0\` se não existir.
`,

  inputDescription: '`begin`, `end`: palavras do mesmo tamanho. `words`: dicionário (sem repetições).',
  outputDescription: 'Quantas palavras tem a escada mais curta, ou `0`.',
  constraints: ['1 ≤ len(begin) ≤ 6', '1 ≤ len(words) ≤ 5000', '`begin != end`'],
  learningObjectives: [
    'Modelar palavras como vértices e "diferem em uma letra" como arestas.',
    'Gerar vizinhos de forma eficiente com **padrões curinga** (`l*ve`), em vez de comparar todos os pares.',
    'Aplicar BFS para o menor número de passos.',
  ],

  examples: [
    { args: { begin: 'love', end: 'soul', words: ['lose', 'lost', 'lout', 'pout', 'pour', 'sour', 'soul', 'sole', 'loss'] }, output: 8, explanation: 'love → lose → lost → lout → pout → pour → sour → soul: 8 palavras. "sole" parece perto de "soul", mas difere em duas letras.' },
    { args: { begin: 'love', end: 'soul', words: ['lose', 'lost', 'sole'] }, output: 0, explanation: '"soul" nem está no dicionário.' },
  ],

  hints: [
    'É um problema de menor caminho num grafo sem pesos: BFS a partir de `begin`.',
    'Comparar cada palavra com todas as outras é O(n² · L). Em vez disso, agrupe as palavras por **padrões**: `"love"` pertence a `"*ove"`, `"l*ve"`, `"lo*e"` e `"lov*"`.',
    'Os vizinhos de uma palavra são as outras palavras que compartilham algum padrão com ela. Monte um dicionário `padrão → palavras` antes da BFS e esvazie cada grupo depois de usá-lo.',
  ],

  signature: {
    functionName: 'ladder_length',
    params: [
      { name: 'begin', type: 'str' },
      { name: 'end', type: 'str' },
      { name: 'words', type: 'list[str]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
O grafo é implícito; o segredo é achar vizinhos rápido com padrões:

\`\`\`python
from collections import defaultdict, deque

def ladder_length(begin, end, words):
    if end not in words:
        return 0
    L = len(begin)
    buckets = defaultdict(list)
    for w in words:
        for i in range(L):
            buckets[w[:i] + "*" + w[i+1:]].append(w)
    dist = {begin: 1}
    q = deque([begin])
    while q:
        w = q.popleft()
        if w == end:
            return dist[w]
        for i in range(L):
            key = w[:i] + "*" + w[i+1:]
            for nxt in buckets[key]:
                if nxt not in dist:
                    dist[nxt] = dist[w] + 1
                    q.append(nxt)
            buckets[key] = []     # cada grupo só precisa ser expandido uma vez
    return 0
\`\`\`

Esvaziar o grupo depois de usá-lo é o que mantém a BFS linear: todas as palavras de um padrão já foram
enfileiradas na mesma onda.

**Complexidade:** O(n · L²) de tempo (montar as chaves), O(n · L) de espaço.
`,
  timeComplexity: 'O(n·L²)',
  spaceComplexity: 'O(n·L)',
});
