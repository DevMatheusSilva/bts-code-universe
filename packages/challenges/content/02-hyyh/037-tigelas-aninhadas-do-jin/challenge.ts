import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 37,
  slug: 'tigelas-aninhadas-do-jin',
  title: 'As Tigelas Aninhadas do Jin',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'recursion',
  secondaryTopics: ['strings'],
  mechanic: 'nested-depth-weighted-sum',

  story: `
Para um programa de culinária, o Jin criou o prato mais teatral da história: **tigelas dentro de tigelas**.
Cada tigela pode conter porções de ramen e outras tigelas menores. A graça é que, quanto **mais funda** a tigela,
mais concentrado fica o caldo — então uma porção numa tigela de profundidade 3 vale **3 vezes** mais sabor que
uma na tigela de fora.

O roteiro do programa descreve o prato com colchetes: \`[2,[3,[1]]]\` é uma tigela com 2 porções e uma tigela
dentro, que tem 3 porções e outra tigela com 1 porção. O apresentador (o Jimin, tentando não rir) precisa anunciar
a **pontuação de sabor** total.
`,

  statement: `
Você recebe \`bowl\`, uma string que descreve uma lista aninhada de inteiros no formato \`[...]\`: os elementos são
separados por vírgula, sem espaços, e cada elemento é um inteiro (possivelmente negativo) ou outra lista.

A lista mais externa tem **profundidade 1**; uma lista dentro dela tem profundidade 2, e assim por diante. Retorne
a soma de \`valor × profundidade\` para todos os inteiros.
`,

  inputDescription: '`bowl`: string de uma lista aninhada, como `"[1,[4,[6]],-2]"` (pode ter listas vazias `[]`).',
  outputDescription: 'A soma de cada inteiro multiplicado pela profundidade da lista em que ele está.',
  constraints: ['2 ≤ len(bowl) ≤ 2 · 10⁴', 'Inteiros entre −100 e 100.', 'Profundidade máxima 50.'],
  learningObjectives: [
    'Percorrer uma estrutura aninhada passando a profundidade como parâmetro.',
    'Fazer o próprio "parser" recursivo de um formato simples.',
  ],

  examples: [
    { args: { bowl: '[2,[3,[1]]]' }, output: 11, explanation: '2 × 1 + 3 × 2 + 1 × 3 = 2 + 6 + 3 = 11.' },
    { args: { bowl: '[[1,1],2,[1,1]]' }, output: 10, explanation: 'Os quatro 1 estão na profundidade 2 (soma 8), e o 2 na profundidade 1: 8 + 2 = 10.' },
    { args: { bowl: '[[],-5]' }, output: -5, explanation: 'Tigela vazia não soma nada; -5 na profundidade 1.' },
  ],

  hints: [
    'Ao ler `[`, você entra numa tigela mais funda; ao ler `]`, volta para a de fora.',
    'Uma solução recursiva: `parse(i, depth)` lê os elementos de uma lista começando logo após o `[` e devolve `(soma, próxima_posição)`.',
    'Sem recursão também dá: percorra os caracteres mantendo `depth` (+1 em `[`, −1 em `]`) e, ao terminar de ler um número, some `numero * depth`.',
  ],

  signature: {
    functionName: 'flavor_score',
    params: [{ name: 'bowl', type: 'str' }],
    returnType: 'int',
  },

  solutionExplanation: `
Cada tigela é uma lista que contém números e outras tigelas — uma estrutura **recursiva**. A versão recursiva
passa a profundidade adiante:

\`\`\`python
def flavor_score(bowl):
    def parse(i, depth):          # i aponta para logo depois de "["
        total = 0
        while bowl[i] != "]":
            if bowl[i] == "[":
                inner, i = parse(i + 1, depth + 1)
                total += inner
            elif bowl[i] == ",":
                i += 1
            else:
                j = i + 1
                while bowl[j] not in ",]":
                    j += 1
                total += int(bowl[i:j]) * depth
                i = j
        return total, i + 1       # pula "]"
    return parse(1, 1)[0]
\`\`\`

A profundidade "viaja" como argumento: cada chamada sabe em que nível está sem precisar de variável global.
Como cada caractere é lido uma vez, a solução é linear.

**Complexidade:** O(n) de tempo; O(profundidade) de pilha de chamadas.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(d)',
});
