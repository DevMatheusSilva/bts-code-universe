import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 34,
  slug: 'coreografia-recursiva-do-jimin',
  title: 'A Coreografia Compactada do Jimin',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'recursion',
  secondaryTopics: ['strings', 'stacks'],
  mechanic: 'nested-repeat-decode',

  story: `
O Jimin anota coreografias num caderno minúsculo, então inventou uma taquigrafia: \`3[gd]\` significa "giro,
deslize" três vezes seguidas; \`2[a3[b]]\` significa um "a" seguido de três "b", tudo isso duas vezes. Cada letra é
um passo. Repetições podem ficar **dentro** de repetições — a ponte de "Filter" tem quatro níveis de colchetes.

O J-Hope precisa da coreografia **por extenso** para ensinar aos dançarinos de apoio, que não leem a taquigrafia
do Jimin (ninguém lê, na verdade).
`,

  statement: `
Você recebe \`notes\`, uma string com letras minúsculas, dígitos e colchetes, no formato:

- uma letra é um passo e aparece como está;
- \`k[...]\` significa: o conteúdo entre colchetes repetido \`k\` vezes (\`k\` é um inteiro positivo, possivelmente
  com vários dígitos). O conteúdo pode ter outras repetições aninhadas.

A string é sempre bem formada: todo número é seguido de \`[\`, e os colchetes são balanceados. Retorne a
coreografia expandida.
`,

  inputDescription: '`notes`: string bem formada com letras minúsculas, dígitos, `[` e `]`.',
  outputDescription: 'A string totalmente expandida.',
  constraints: ['1 ≤ len(notes) ≤ 100', 'O resultado tem no máximo 10⁵ caracteres.', '1 ≤ k ≤ 300'],
  learningObjectives: [
    'Resolver uma estrutura aninhada com recursão: cada `[` abre um subproblema do mesmo tipo.',
    'Ler números de vários dígitos caractere a caractere.',
    'Controlar a posição de leitura compartilhada entre chamadas recursivas.',
  ],

  examples: [
    { args: { notes: '3[gd]' }, output: 'gdgdgd', explanation: '"gd" três vezes.' },
    { args: { notes: '2[a3[b]]c' }, output: 'abbbabbbc', explanation: 'Dentro: "a" + "bbb" = "abbb". Isso duas vezes, e depois "c".' },
    { args: { notes: 'x10[y]' }, output: 'xyyyyyyyyyy', explanation: 'O número pode ter mais de um dígito: dez "y".' },
  ],

  hints: [
    'O conteúdo de `k[...]` é, ele mesmo, uma coreografia compactada. Isso pede uma função que chama a si mesma.',
    'Escreva `parse(i)` que lê a partir da posição `i` até achar `]` (ou o fim) e retorna `(texto_expandido, próxima_posição)`.',
    'Dentro de `parse`: letra → adiciona; dígito → leia o número inteiro, pule o `[`, chame `parse` recursivamente e repita o resultado `k` vezes; `]` → retorne.',
  ],

  signature: {
    functionName: 'expand_choreo',
    params: [{ name: 'notes', type: 'str' }],
    returnType: 'str',
  },

  solutionExplanation: `
Cada par de colchetes contém um problema **idêntico ao original, só que menor** — a definição de recursão.
A função lê da posição \`i\` e devolve o texto e onde parou:

\`\`\`python
def expand_choreo(notes):
    def parse(i):
        parts = []
        while i < len(notes) and notes[i] != "]":
            if notes[i].isdigit():
                k = 0
                while notes[i].isdigit():
                    k = k * 10 + int(notes[i]); i += 1
                inner, i = parse(i + 1)    # pula "[" e resolve o subproblema
                parts.append(inner * k)
                i += 1                      # pula "]"
            else:
                parts.append(notes[i]); i += 1
        return "".join(parts), i
    return parse(0)[0]
\`\`\`

O caso base é encontrar \`]\` ou o fim da string. A mesma ideia pode ser feita com uma **pilha** explícita (empilhando
o texto parcial e o \`k\` a cada \`[\`) — recursão e pilha são duas faces da mesma moeda.

**Complexidade:** O(tamanho da saída) de tempo; O(profundidade de aninhamento) de pilha de chamadas.
`,
  timeComplexity: 'O(tamanho da saída)',
  spaceComplexity: 'O(tamanho da saída)',
});
