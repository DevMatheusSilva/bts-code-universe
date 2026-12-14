import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 13,
  slug: 'mensagem-secreta-do-v',
  title: 'A Mensagem Secreta do V',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'strings',
  secondaryTopics: ['math', 'loops'],
  mechanic: 'caesar-decode',

  story: `
V adora mistério. Para avisar os integrantes sobre a festa surpresa de aniversário do Jin, ele inventou um código:
cada letra da mensagem é **empurrada para a frente** no alfabeto um certo número de casas — o número do dia do
mês. Com 3, \`"bolo"\` vira \`"eror"\`. Letras perto do fim dão a volta: \`z\` vira \`c\`.

O plano era perfeito, exceto que o Jimin não lembra como decodificar e o J-Hope já leu "festa" como "ihvwd" e
achou que era o nome de um restaurante. Escreva o decodificador antes que o Jin descubra tudo.
`,

  statement: `
Você recebe a mensagem codificada \`message\` e o deslocamento \`shift\` usado para codificar.

Para decodificar, cada **letra** deve ser movida \`shift\` posições **para trás** no alfabeto de 26 letras,
dando a volta quando necessário (antes de \`a\` vem \`z\`). Maiúsculas continuam maiúsculas e minúsculas continuam
minúsculas. Qualquer caractere que não seja letra de \`a\`–\`z\`/\`A\`–\`Z\` (espaços, números, pontuação) fica igual.

Retorne a mensagem decodificada.

> 💡 \`ord("c") - ord("a")\` dá a posição de "c" no alfabeto (2), e \`chr(ord("a") + 2)\` volta para "c".
`,

  inputDescription: '`message`: string codificada. `shift`: deslocamento usado na codificação.',
  outputDescription: 'A mensagem original, com cada letra deslocada `shift` posições para trás.',
  constraints: ['0 ≤ len(message) ≤ 2 · 10⁴', '0 ≤ shift ≤ 10⁹', '`message` tem apenas caracteres ASCII imprimíveis.'],
  learningObjectives: [
    'Converter entre caracteres e números com `ord` e `chr`.',
    'Usar `%` para "dar a volta" no alfabeto, inclusive com deslocamentos enormes.',
    'Tratar maiúsculas, minúsculas e outros caracteres separadamente.',
  ],

  examples: [
    { args: { message: 'Ihvwd gr Mlq!', shift: 3 }, output: 'Festa do Jin!', explanation: 'Cada letra volta 3 casas: I→F, h→e, v→s… Espaços e "!" ficam iguais.' },
    { args: { message: 'cde', shift: 28 }, output: 'abc', explanation: 'Andar 28 casas é o mesmo que andar 2 (28 % 26 = 2).' },
    { args: { message: 'Abz 7', shift: 0 }, output: 'Abz 7', explanation: 'Deslocamento zero: nada muda.' },
  ],

  hints: [
    'Trate cada caractere separadamente e monte o resultado numa lista.',
    'Para uma minúscula `c`: posição `p = ord(c) - ord("a")`; nova posição `(p - shift) % 26`; volte com `chr`.',
    'Faça o mesmo para maiúsculas com `ord("A")`. O `%` do Python já devolve um valor entre 0 e 25 mesmo quando `p - shift` é negativo.',
  ],

  signature: {
    functionName: 'decode_message',
    params: [
      { name: 'message', type: 'str' },
      { name: 'shift', type: 'int' },
    ],
    returnType: 'str',
  },

  solutionExplanation: `
Isso é a **cifra de César**, uma das mais antigas da história. Numeramos as letras de 0 a 25 e fazemos aritmética
**modular**: andar para trás \`shift\` casas é \`(p - shift) % 26\`.

\`\`\`python
def decode_message(message, shift):
    out = []
    for ch in message:
        if "a" <= ch <= "z":
            out.append(chr((ord(ch) - ord("a") - shift) % 26 + ord("a")))
        elif "A" <= ch <= "Z":
            out.append(chr((ord(ch) - ord("A") - shift) % 26 + ord("A")))
        else:
            out.append(ch)
    return "".join(out)
\`\`\`

Em Python, \`%\` com divisor positivo sempre devolve um resultado entre 0 e 25, mesmo para números negativos —
por isso deslocamentos gigantes (10⁹) funcionam sem laço nenhum.

**Complexidade:** O(n) de tempo e espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
