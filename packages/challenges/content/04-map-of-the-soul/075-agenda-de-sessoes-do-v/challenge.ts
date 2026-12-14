import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 75,
  slug: 'agenda-de-sessoes-do-v',
  title: 'As Sessões de Fotos do V',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'intervals',
  secondaryTopics: ['greedy', 'sorting'],
  mechanic: 'max-non-overlapping-intervals',

  story: `
O V recebeu convites para **várias sessões de fotos** no mesmo dia — revistas, marcas de luxo, um amigo pintor.
Cada sessão tem horário de início e de fim, e ele só consegue estar em uma por vez (o V é único, afinal). Uma sessão
que termina às 14h e outra que começa às 14h são compatíveis: ele corre entre os estúdios.

O empresário quer encaixar o **maior número de sessões** possível na agenda. O V só pediu que sobre tempo para
tirar fotos do Yeontan no fim do dia.
`,

  statement: `
Você recebe \`sessions\`, uma lista de pares \`[start, end]\` com \`start < end\`. Duas sessões são compatíveis se não
se sobrepõem — encostar (\`end\` de uma igual ao \`start\` da outra) é permitido.

Retorne o **maior número de sessões** compatíveis entre si.
`,

  inputDescription: '`sessions`: lista de intervalos `[start, end]`.',
  outputDescription: 'O tamanho do maior conjunto de sessões sem sobreposição.',
  constraints: ['0 ≤ len(sessions) ≤ 2 · 10⁴', '0 ≤ start < end ≤ 10⁹'],
  learningObjectives: [
    'Aplicar o guloso clássico: ordenar pelo **fim** e pegar o que termina primeiro.',
    'Comparar com escolhas gulosas erradas (mais curto, que começa primeiro).',
  ],

  examples: [
    { args: { sessions: [[9, 11], [10, 12], [11, 13], [13, 15]] }, output: 3, explanation: '[9,11], [11,13] e [13,15] encostam mas não se sobrepõem.' },
    { args: { sessions: [[1, 10], [2, 3], [4, 5], [6, 7]] }, output: 3, explanation: 'A sessão longa bloquearia as outras três; melhor deixá-la de fora.' },
  ],

  hints: [
    'Pegar a sessão que começa primeiro falha no exemplo 2. Pegar a mais curta também falha em outros casos.',
    'Pegue a sessão que **termina primeiro**: ela deixa o maior tempo livre para o resto do dia.',
    'Ordene por `end`; percorra mantendo o fim da última sessão escolhida e aceite cada sessão com `start ≥ último_fim`.',
  ],

  signature: {
    functionName: 'max_sessions',
    params: [{ name: 'sessions', type: 'list[list[int]]' }],
    returnType: 'int',
  },

  solutionExplanation: `
O guloso "termina primeiro" é ótimo por um argumento de troca: em qualquer solução ótima, a primeira sessão pode
ser trocada pela que termina mais cedo de todas sem causar conflitos.

\`\`\`python
def max_sessions(sessions):
    count, last_end = 0, float("-inf")
    for start, end in sorted(sessions, key=lambda s: s[1]):
        if start >= last_end:
            count += 1
            last_end = end
    return count
\`\`\`

Esse é o problema de **seleção de atividades**, um dos exemplos mais clássicos de algoritmo guloso correto.

**Complexidade:** O(n log n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
