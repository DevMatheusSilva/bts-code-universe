import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 43,
  slug: 'luzes-do-palco-do-jungkook',
  title: 'O Painel de Luzes do Jungkook',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'recursion',
  secondaryTopics: ['math'],
  mechanic: 'gray-code',

  story: `
O Jungkook ganhou a missão de programar o painel de luzes do solo dele: são \`n\` refletores, cada um aceso (1) ou
apagado (0). Ele quer mostrar **todas as 2ⁿ combinações** durante a música, começando com tudo apagado. Mas o
técnico avisou: trocar vários refletores ao mesmo tempo provoca um pico de energia — a cada batida, **só um**
refletor pode mudar de estado.

O RM reconheceu o problema: é o **código de Gray**, inventado para evitar exatamente esse tipo de "salto". E a
construção é recursiva: a sequência para \`n\` refletores sai da sequência para \`n − 1\`.
`,

  statement: `
Retorne uma lista com os \`2ⁿ\` números de \`0\` a \`2ⁿ − 1\` (cada número representa os \`n\` refletores em binário)
tal que:

- o primeiro número é \`0\`;
- números consecutivos diferem em **exatamente um bit**.

Use a **construção refletida**: a sequência de \`n\` bits é a sequência de \`n − 1\` bits, seguida da mesma
sequência **invertida** com o bit \`n − 1\` aceso. Com essa regra, a resposta é única.
`,

  inputDescription: '`n`: quantidade de refletores.',
  outputDescription: 'A sequência de Gray refletida, com 2ⁿ inteiros.',
  constraints: ['0 ≤ n ≤ 14'],
  learningObjectives: [
    'Construir a solução de tamanho n a partir da de tamanho n − 1.',
    'Manipular bits com `1 << k` e `|`.',
  ],

  examples: [
    { args: { n: 2 }, output: [0, 1, 3, 2], explanation: 'Em binário: 00, 01, 11, 10 — cada passo muda um refletor só.' },
    { args: { n: 1 }, output: [0, 1], explanation: 'Um refletor: apagado, aceso.' },
    { args: { n: 0 }, output: [0], explanation: 'Sem refletores, existe uma única combinação: a vazia.' },
  ],

  hints: [
    'Para n = 0 a resposta é `[0]`. Tente montar n = 1 e n = 2 a partir dela.',
    'Pegue a sequência de `n − 1`. Copie-a **de trás para frente** e acenda o bit novo (`x | (1 << (n − 1))`) em cada elemento da cópia.',
    'A junção funciona porque o último da primeira metade e o primeiro da segunda são o mesmo número, diferindo só pelo bit novo.',
  ],

  signature: {
    functionName: 'light_sequence',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'list[int]',
  },

  solutionExplanation: `
A construção refletida é recursiva por natureza:

\`\`\`python
def light_sequence(n):
    if n == 0:
        return [0]
    prev = light_sequence(n - 1)
    high = 1 << (n - 1)
    return prev + [x | high for x in reversed(prev)]
\`\`\`

Por que funciona? Dentro de cada metade, vizinhos já diferem em um bit (hipótese da recursão; a segunda metade é a
primeira espelhada, com o mesmo bit extra em todos). Na **junção**, o último da primeira metade e o primeiro da
segunda são o mesmo número — só o bit novo muda. Existe até uma fórmula direta: o i-ésimo código é \`i ^ (i >> 1)\`.

**Complexidade:** O(2ⁿ) de tempo e espaço (o tamanho da resposta).
`,
  timeComplexity: 'O(2ⁿ)',
  spaceComplexity: 'O(2ⁿ)',
});
