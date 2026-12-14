import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 16,
  slug: 'colecao-de-proteina-do-jungkook',
  title: 'A Sequência de Proteína do Jungkook',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'arrays',
  secondaryTopics: ['loops'],
  mechanic: 'longest-increasing-run',

  story: `
Jungkook tem uma prateleira inteira de potes de proteína (chocolate, baunilha, "banana milk edition" que ele
mesmo inventou). Ele registra quantos gramas consumiu por dia e tem uma meta motivacional: **aumentar um pouco
todo dia**. Não importa quanto — só precisa ser estritamente mais que ontem.

O Jin acha isso exagero, mas ficou curioso: qual foi a **maior sequência de dias seguidos** em que o Jungkook
conseguiu aumentar todo dia? Um dia igual ao anterior quebra a sequência, assim como um dia de "cheat day" com o
ramen do Jin.
`,

  statement: `
Você recebe \`grams\`, o consumo de cada dia. Uma **sequência crescente** é um trecho de dias **consecutivos** em
que cada dia tem valor **estritamente maior** que o anterior. Um único dia sozinho já é uma sequência de tamanho 1.

Retorne o tamanho da maior sequência crescente. Para a lista vazia, retorne 0.
`,

  inputDescription: '`grams`: lista de inteiros (gramas de proteína por dia).',
  outputDescription: 'O tamanho do maior trecho contíguo estritamente crescente.',
  constraints: ['0 ≤ len(grams) ≤ 3 · 10⁴', '0 ≤ grams[i] ≤ 500'],
  learningObjectives: [
    'Comparar cada elemento com o anterior num único passe.',
    'Manter "o tamanho atual" e "o melhor até agora" ao mesmo tempo.',
  ],

  examples: [
    { args: { grams: [60, 70, 80, 75, 90, 100, 110, 110] }, output: 4, explanation: '75 → 90 → 100 → 110 é a maior sequência (4 dias). O 110 repetido não conta como aumento.' },
    { args: { grams: [100, 90, 80] }, output: 1, explanation: 'Nunca aumentou: cada dia sozinho é uma sequência de tamanho 1.' },
    { args: { grams: [] }, output: 0, explanation: 'Sem registros, sem sequência.' },
  ],

  hints: [
    'Ande pela lista comparando `grams[i]` com `grams[i - 1]`.',
    'Guarde `current` (tamanho da sequência que termina no dia atual) e `best` (o maior já visto).',
    'Se aumentou, `current += 1`; senão, `current = 1`. Atualize `best` a cada dia.',
  ],

  signature: {
    functionName: 'longest_growth_streak',
    params: [{ name: 'grams', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Uma sequência crescente que termina no dia \`i\` ou **continua** a do dia \`i − 1\` (se houve aumento) ou
**recomeça** com tamanho 1. Basta um passe:

\`\`\`python
def longest_growth_streak(grams):
    if not grams:
        return 0
    best = current = 1
    for i in range(1, len(grams)):
        current = current + 1 if grams[i] > grams[i - 1] else 1
        best = max(best, current)
    return best
\`\`\`

Testar todos os trechos possíveis seria O(n²) ou pior. A observação de que cada sequência só depende da anterior
reduz tudo a um passe — uma ideia que você vai rever, em versão mais poderosa, na programação dinâmica.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
