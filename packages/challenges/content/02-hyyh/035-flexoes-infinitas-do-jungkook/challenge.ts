import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 35,
  slug: 'flexoes-infinitas-do-jungkook',
  title: 'O Desafio Infinito de Flexões do Jungkook',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'recursion',
  secondaryTopics: ['math'],
  mechanic: 'fast-modular-exponentiation',

  story: `
Num episódio de "Run BTS", o Jungkook inventou um desafio absurdo: no dia 1 ele faz \`base\` flexões; a cada dia seguinte, faz
\`base\` vezes mais que no dia anterior. No dia \`days\`, seriam \`base^days\` flexões — um número tão grande que o
app de treino travou ao tentar mostrar.

O RM sugeriu mostrar só o **resto da divisão por \`mod\`** ("é o que os matemáticos fazem com números
gigantes"). O problema: multiplicar \`base\` por ele mesmo \`days\` vezes, com \`days\` na casa do bilhão, leva uma
eternidade. O Suga, que odeia trabalho repetido, lembrou um truque: \`base^10 = (base^5)²\`. Metade do trabalho de
uma vez só.
`,

  statement: `
Você recebe \`base\`, \`days\` e \`mod\`. Retorne \`base^days mod mod\`.

Não use \`pow(base, days, mod)\` nem o operador \`**\` com expoentes grandes: implemente a **exponenciação rápida
recursiva**. (O validador não proíbe, mas o objetivo é aprender o algoritmo.)

Convenção: \`base^0 = 1\`, e o resultado deve estar em \`[0, mod)\` (com \`mod = 1\`, a resposta é sempre 0).
`,

  inputDescription: '`base`, `days` e `mod`: inteiros.',
  outputDescription: '`base^days mod mod`, um inteiro entre 0 e `mod − 1`.',
  constraints: ['0 ≤ base ≤ 10⁹', '0 ≤ days ≤ 10¹⁸', '1 ≤ mod ≤ 10⁹ + 7'],
  learningObjectives: [
    'Dividir o problema pela metade a cada chamada recursiva (log n chamadas).',
    'Tratar expoente par e ímpar separadamente.',
    'Aplicar o resto em cada passo para manter os números pequenos.',
  ],

  examples: [
    { args: { base: 2, days: 10, mod: 1000 }, output: 24, explanation: '2¹⁰ = 1024, e 1024 mod 1000 = 24.' },
    { args: { base: 3, days: 0, mod: 7 }, output: 1, explanation: 'Qualquer número elevado a 0 é 1.' },
    { args: { base: 7, days: 1000000000000, mod: 13 }, output: 9, explanation: 'Com exponenciação rápida, um expoente de 10¹² precisa de só ~40 chamadas.' },
  ],

  hints: [
    'Multiplicar `days` vezes é O(days) — impossível para 10¹⁸.',
    'Se `days` é par, `base^days = (base^(days/2))²`. Se é ímpar, `base^days = base · base^(days−1)`.',
    'Escreva `power(b, e)`: caso base `e == 0 → 1 % mod`. Calcule `half = power(b, e // 2)` uma vez só, eleve ao quadrado e, se `e` for ímpar, multiplique por `b`. Aplique `% mod` sempre.',
  ],

  signature: {
    functionName: 'pushups_mod',
    params: [
      { name: 'base', type: 'int' },
      { name: 'days', type: 'int' },
      { name: 'mod', type: 'int' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
A ideia é **dividir para conquistar**: em vez de \`days\` multiplicações, resolvemos o problema com metade do
expoente e reaproveitamos o resultado.

\`\`\`python
def pushups_mod(base, days, mod):
    def power(e):
        if e == 0:
            return 1 % mod
        half = power(e // 2)          # calculado UMA vez
        result = half * half % mod
        if e % 2 == 1:
            result = result * base % mod
        return result
    return power(days)
\`\`\`

Cuidado com o erro clássico: chamar \`power(e // 2) * power(e // 2)\` faz duas chamadas por nível e volta a ser
O(days). Guardar \`half\` é o que torna o algoritmo O(log days). Aplicar \`% mod\` em cada passo mantém os números
pequenos. Esse algoritmo é a base da criptografia RSA.

**Complexidade:** O(log days) de tempo e de profundidade de recursão.
`,
  timeComplexity: 'O(log days)',
  spaceComplexity: 'O(log days)',
});
