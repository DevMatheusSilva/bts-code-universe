import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 28,
  slug: 'photocard-perdido-do-jungkook',
  title: 'O Photocard Perdido do Jungkook',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'binary-search',
  secondaryTopics: ['arrays'],
  mechanic: 'binary-search-missing-in-sorted',

  story: `
Jungkook tem uma coleção gigantesca de photocards numerados de 1 a \`n + 1\`, guardados **em ordem** num fichário
sem fim. Um deles sumiu — e ele suspeita do Jimin, que "só pegou para ver". O fichário é tão grande que olhar
página por página levaria a madrugada inteira.

O RM lembrou que o fichário está **ordenado**: se a página \`i\` tem o card de número \`i + 1\`, então nada sumiu
antes dela. Com isso dá para **abrir no meio** e descartar metade do fichário de cada vez — como procurar uma
palavra num dicionário. O Jungkook, competitivo, quer achar o card em menos aberturas que o Jimin levou para
"devolver".
`,

  statement: `
Os photocards eram numerados de \`1\` a \`n + 1\`, mas **exatamente um** sumiu. Você recebe \`cards\`, a lista
**ordenada em ordem crescente** com os \`n\` que sobraram.

Retorne o número do photocard que falta. Aproveite a ordenação: com **busca binária** dá para responder olhando só
O(log n) posições (a ideia da soma, do desafio do RM, ignora que a lista está ordenada).
`,

  inputDescription: '`cards`: lista crescente com os `n` photocards restantes (números de 1 a `n + 1`, sem repetição).',
  outputDescription: 'O número do photocard que falta.',
  constraints: ['0 ≤ n = len(cards) ≤ 3 · 10⁴', '`cards` é estritamente crescente.'],
  learningObjectives: [
    'Encontrar uma propriedade "verdadeiro… verdadeiro, falso… falso" para aplicar busca binária.',
    'Escrever o laço `lo/hi` sem errar os limites.',
  ],

  examples: [
    { args: { cards: [1, 2, 3, 5, 6] }, output: 4, explanation: 'Até a posição 2 vale `cards[i] == i + 1`; na posição 3 aparece o 5. Falta o 4.' },
    { args: { cards: [2, 3] }, output: 1, explanation: 'Já na primeira posição o número está "adiantado": falta o 1.' },
    { args: { cards: [1, 2, 3] }, output: 4, explanation: 'Todos estão no lugar: o que falta é o último, n + 1 = 4.' },
  ],

  hints: [
    'Antes do card perdido, `cards[i] == i + 1`. Depois dele, `cards[i] == i + 2`. Isso cria uma fronteira.',
    'Procure a **primeira** posição em que `cards[i] != i + 1`. Se ela for `p`, o card perdido é `p + 1`.',
    'Use `lo = 0`, `hi = len(cards)`; enquanto `lo < hi`, olhe `mid`. Se `cards[mid] == mid + 1`, a fronteira está à direita (`lo = mid + 1`); senão, em `mid` ou à esquerda (`hi = mid`).',
  ],

  signature: {
    functionName: 'missing_photocard',
    params: [{ name: 'cards', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
A busca binária funciona sempre que existe uma **propriedade monotônica**: aqui, "o card da posição \`i\` está no
lugar certo" é verdadeiro até a falha e falso depois dela. Procuramos a primeira posição falsa:

\`\`\`python
def missing_photocard(cards):
    lo, hi = 0, len(cards)          # a resposta está em [lo, hi]
    while lo < hi:
        mid = (lo + hi) // 2
        if cards[mid] == mid + 1:
            lo = mid + 1            # tudo até mid está certo
        else:
            hi = mid                # a falha está em mid ou antes
    return lo + 1
\`\`\`

Começar com \`hi = len(cards)\` cobre o caso em que nada falta dentro da lista (o perdido é \`n + 1\`). Cada passo
corta o intervalo pela metade: 30 000 cards precisam de no máximo 15 comparações.

**Complexidade:** O(log n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
});
