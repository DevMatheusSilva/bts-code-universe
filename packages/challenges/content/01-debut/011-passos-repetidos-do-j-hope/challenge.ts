import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 11,
  slug: 'passos-repetidos-do-j-hope',
  title: 'Os Passos Repetidos do J-Hope',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'hash-sets',
  secondaryTopics: ['strings', 'loops'],
  mechanic: 'first-repeat',

  story: `
J-Hope está criando a coreografia mais longa da história do BTS: cada passo ganha um nome (\`"onda"\`, \`"giro"\`,
\`"moonwalk"\`, \`"hope-kick"\`…) e entra numa lista na ordem em que vai ser dançado. A regra artística dele é
clara: **nenhum passo pode se repetir**. "Repetição é para o refrão, não para a dança!"

Só que, depois de três semanas criando, ele desconfia que repetiu algo. Ele quer saber qual foi o **primeiro
momento** em que um passo apareceu pela segunda vez — para corrigir a partir dali sem perder o resto.
`,

  statement: `
Você recebe \`moves\`, uma lista de strings na ordem da coreografia. Percorrendo da esquerda para a direita,
encontre o **primeiro passo que aparece pela segunda vez** e retorne o nome dele.

Em outras palavras: retorne \`moves[j]\` para o **menor índice** \`j\` tal que \`moves[j]\` já apareceu em alguma
posição \`i < j\`. Se nenhum passo se repete, retorne \`""\` (string vazia).
`,

  inputDescription: '`moves`: lista de strings (nomes dos passos), na ordem da coreografia.',
  outputDescription: 'O nome do passo cuja segunda aparição acontece primeiro, ou `""` se não houver repetição.',
  constraints: ['0 ≤ len(moves) ≤ 2 · 10⁴', '1 ≤ len(moves[i]) ≤ 15'],
  learningObjectives: [
    'Usar um conjunto para lembrar "o que já vi".',
    'Entender a diferença entre "primeiro elemento repetido" e "primeira repetição a acontecer".',
  ],

  examples: [
    {
      args: { moves: ['onda', 'giro', 'salto', 'giro', 'onda'] },
      output: 'giro',
      explanation: '"onda" também se repete, mas a segunda aparição de "giro" (índice 3) acontece antes da segunda de "onda" (índice 4).',
    },
    { args: { moves: ['moonwalk', 'hope-kick'] }, output: '', explanation: 'Nada se repete: coreografia aprovada.' },
    { args: { moves: ['giro', 'giro'] }, output: 'giro', explanation: 'Repetido logo de cara.' },
  ],

  hints: [
    'Ao chegar num passo, a pergunta é: "eu já vi este antes?". Que estrutura responde isso rápido?',
    'Mantenha um `set` dos passos já vistos e percorra a lista na ordem.',
    'Se o passo atual já está no conjunto, ele é a resposta (é a primeira repetição a acontecer). Senão, adicione-o e continue.',
  ],

  signature: {
    functionName: 'first_repeated_move',
    params: [{ name: 'moves', type: 'list[str]' }],
    returnType: 'str',
  },

  solutionExplanation: `
Ao percorrer a coreografia em ordem, a **primeira vez** que encontramos um passo já visto é exatamente a primeira
repetição a acontecer. Um conjunto guarda os vistos e responde "já vi?" em O(1) em média:

\`\`\`python
def first_repeated_move(moves):
    seen = set()
    for move in moves:
        if move in seen:
            return move
        seen.add(move)
    return ""
\`\`\`

Cuidado com a armadilha do exemplo 1: procurar "o primeiro passo da lista que tem repetição" daria \`"onda"\`, que
é outra pergunta. Aqui importa **quando** a repetição acontece.

**Complexidade:** O(n) de tempo e espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
