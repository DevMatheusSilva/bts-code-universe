import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 83,
  slug: 'ordem-de-entrada-no-palco',
  title: 'A Ordem de Entrada no Palco',
  level: 'map-of-the-soul',
  difficulty: 'hard',
  primaryTopic: 'backtracking',
  secondaryTopics: ['recursion', 'hash-sets'],
  mechanic: 'count-constrained-permutations',

  story: `
Na abertura de "ON", os integrantes entram no palco **um de cada vez**, por uma escadaria. O diretor criativo tem
duas regras:

1. Integrantes que discutiram no ensaio daquele dia (pares em \`conflicts\`) **não podem entrar em sequência**.
2. Quem abre o show precisa ser alguém de \`openers\`.

O BTS tem \`n\` pessoas na entrada (integrantes e dançarinos convidados, numerados de \`0\` a \`n − 1\`). O
diretor quer saber **quantas ordens de entrada** respeitam as regras, para sortear uma.
`,

  statement: `
Conte as permutações \`p\` de \`0..n−1\` tais que:

- \`p[0]\` está em \`openers\`;
- para todo \`i\`, o par \`{p[i], p[i+1]}\` **não** aparece em \`conflicts\` (o conflito vale nos dois sentidos).

Retorne a quantidade.
`,

  inputDescription: '`n`: número de pessoas. `conflicts`: pares `[a, b]`. `openers`: quem pode abrir.',
  outputDescription: 'O número de ordens válidas.',
  constraints: ['1 ≤ n ≤ 9', '0 ≤ len(conflicts) ≤ n(n−1)/2', '`openers` não vazio, sem repetições.'],
  learningObjectives: [
    'Gerar permutações com backtracking, marcando quem já entrou.',
    'Podar assim que uma regra é violada, em vez de gerar a permutação inteira e testar depois.',
  ],

  examples: [
    { args: { n: 3, conflicts: [[0, 1]], openers: [0, 1, 2] }, output: 2, explanation: 'Só 0-2-1 e 1-2-0: em qualquer outra ordem, 0 e 1 ficam lado a lado.' },
    { args: { n: 3, conflicts: [], openers: [2] }, output: 2, explanation: 'O 2 abre; os outros dois em qualquer ordem: 2-0-1 e 2-1-0.' },
  ],

  hints: [
    'Gere a ordem posição por posição. Guarde quem já entrou num vetor `used`.',
    'Na primeira posição, só teste quem está em `openers`. Nas demais, teste quem ainda não entrou **e** não tem conflito com o último.',
    'Pré-calcule uma matriz `bad[a][b]` para checar conflitos em O(1). Quando a ordem estiver completa, conte 1.',
  ],

  signature: {
    functionName: 'entrance_orders',
    params: [
      { name: 'n', type: 'int' },
      { name: 'conflicts', type: 'list[list[int]]' },
      { name: 'openers', type: 'list[int]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Backtracking com poda: a regra é checada **ao escolher** cada pessoa, não no fim.

\`\`\`python
def entrance_orders(n, conflicts, openers):
    bad = [[False] * n for _ in range(n)]
    for a, b in conflicts:
        bad[a][b] = bad[b][a] = True
    used = [False] * n
    def place(pos, last):
        if pos == n:
            return 1
        total = 0
        candidates = openers if pos == 0 else range(n)
        for p in candidates:
            if used[p] or (last != -1 and bad[last][p]):
                continue
            used[p] = True
            total += place(pos + 1, p)
            used[p] = False
        return total
    return place(0, -1)
\`\`\`

Sem poda, seriam \`n!\` permutações completas para testar (362 880 com 9 pessoas). Com poda, ramos inteiros são
cortados assim que um conflito aparece. No Nível 5, a DP com **bitmask** resolve variações disso para \`n\` maior.

**Complexidade:** O(n · n!) no pior caso (sem conflitos), muito menos na prática com podas.
`,
  timeComplexity: 'O(n · n!)',
  spaceComplexity: 'O(n²)',
});
