import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 33,
  slug: 'producao-desfazivel-do-suga',
  title: 'A Calculadora de Mixagem do Suga',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'stacks',
  secondaryTopics: ['strings', 'math'],
  mechanic: 'postfix-evaluation',

  story: `
O software de mixagem do Suga tem um recurso que só ele usa: uma **calculadora pós-fixa** para ajustar ganhos.
Em vez de escrever \`(3 + 4) * 2\`, ele digita \`3 4 + 2 *\` — os números primeiro, a operação depois. Ele jura que
é mais rápido ("sem parênteses, sem drama"), e que foi assim que produziu metade de "Agust D".

O RM ficou intrigado e quer entender como a máquina calcula isso. O segredo está numa **pilha**: cada número
vai para o topo; cada operação tira os dois do topo, calcula e devolve o resultado para a pilha.
`,

  statement: `
Você recebe \`tokens\`, uma expressão em **notação pós-fixa** (notação polonesa reversa). Cada token é um inteiro
(possivelmente negativo, como \`"-3"\`) ou um dos operadores \`"+"\`, \`"-"\`, \`"*"\`, \`"/"\`.

Avalie a expressão e retorne o resultado. A divisão é **inteira, truncada em direção a zero** (\`7 / -2 = -3\`, e
não \`-4\`). A expressão é sempre válida e nunca divide por zero; todos os resultados intermediários cabem em
inteiros de 32 bits.

Para \`a b op\`, o cálculo é \`a op b\` (o primeiro a sair da pilha é o operando da **direita**).
`,

  inputDescription: '`tokens`: lista de strings (inteiros ou operadores `+ - * /`) formando uma expressão pós-fixa válida.',
  outputDescription: 'O valor inteiro da expressão.',
  constraints: ['1 ≤ len(tokens) ≤ 2 · 10⁴', 'Números entre −200 e 200.', 'Resultados intermediários entre −2³¹ e 2³¹ − 1.'],
  learningObjectives: [
    'Avaliar expressões com uma pilha.',
    'Respeitar a ordem dos operandos em operações não comutativas (`-` e `/`).',
    'Implementar divisão truncada em direção a zero (diferente do `//` do Python).',
  ],

  examples: [
    { args: { tokens: ['3', '4', '+', '2', '*'] }, output: 14, explanation: '3 + 4 = 7, depois 7 * 2 = 14.' },
    { args: { tokens: ['7', '-2', '/'] }, output: -3, explanation: '7 / -2 = -3,5, truncado em direção a zero dá -3.' },
    { args: { tokens: ['10', '3', '-'] }, output: 7, explanation: 'A ordem importa: 10 - 3, e não 3 - 10.' },
  ],

  hints: [
    'Percorra os tokens. Número? Empilhe `int(token)`. Operador? Desempilhe dois valores.',
    'O primeiro valor desempilhado é o da **direita**: `b = stack.pop()`, depois `a = stack.pop()`, e calcule `a op b`.',
    'Cuidado: `//` arredonda para baixo (`-7 // 2 == -4`). Para truncar em direção a zero use `int(a / b)` (seguro aqui) ou ajuste o sinal manualmente.',
  ],

  signature: {
    functionName: 'eval_mix',
    params: [{ name: 'tokens', type: 'list[str]' }],
    returnType: 'int',
  },

  solutionExplanation: `
Na notação pós-fixa, o operador sempre atua sobre os **dois resultados mais recentes** — exatamente o que uma pilha
oferece:

\`\`\`python
def eval_mix(tokens):
    stack = []
    for tok in tokens:
        if tok in "+-*/" and len(tok) == 1:
            b = stack.pop(); a = stack.pop()
            if tok == "+": stack.append(a + b)
            elif tok == "-": stack.append(a - b)
            elif tok == "*": stack.append(a * b)
            else:
                q = abs(a) // abs(b)
                stack.append(q if (a >= 0) == (b > 0) else -q)
        else:
            stack.append(int(tok))
    return stack[0]
\`\`\`

O teste \`len(tok) == 1\` evita confundir o número \`"-3"\` com o operador \`"-"\`. A divisão é feita com valores
absolutos e o sinal é aplicado depois — assim o truncamento é sempre em direção a zero, sem depender de \`float\`.

**Complexidade:** O(n) de tempo e espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
