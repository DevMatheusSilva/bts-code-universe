import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 40,
  slug: 'colchetes-de-danca-do-j-hope',
  title: 'Os Movimentos Equilibrados do J-Hope',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'stacks',
  secondaryTopics: ['strings'],
  mechanic: 'balanced-brackets',

  story: `
O J-Hope escreve as coreografias com símbolos: \`(\` é "abre os braços" e \`)\` é "fecha os braços"; \`[\` é "sobe
no palco" e \`]\` é "desce"; \`{\` é "entra a fumaça" e \`}\` é "sai a fumaça". Uma coreografia só é **segura** se
cada movimento aberto for fechado **pelo movimento certo** e **na ordem certa** — não dá para descer do palco
com os braços ainda abertos de um movimento que começou lá em cima.

O Jungkook escreveu algumas sequências durante a madrugada e o J-Hope quer verificar quais são válidas antes do
ensaio, para ninguém cair do palco no meio da fumaça.
`,

  statement: `
Você recebe \`moves\`, uma string formada apenas pelos caracteres \`()[]{}\`. Retorne \`True\` se ela é
**equilibrada**:

- todo símbolo de abertura é fechado pelo símbolo correspondente do mesmo tipo;
- os fechamentos acontecem na ordem inversa das aberturas (o último aberto é o primeiro fechado).

A string vazia é equilibrada.
`,

  inputDescription: '`moves`: string com os caracteres `( ) [ ] { }`.',
  outputDescription: '`True` se a sequência é equilibrada; `False` caso contrário.',
  constraints: ['0 ≤ len(moves) ≤ 3 · 10⁴'],
  learningObjectives: [
    'Usar uma pilha para casar aberturas e fechamentos.',
    'Identificar os três jeitos de falhar: fechamento sem abertura, tipo errado e abertura sobrando.',
  ],

  examples: [
    { args: { moves: '{[()]}()' }, output: true, explanation: 'Cada abertura é fechada na ordem inversa e pelo tipo certo.' },
    { args: { moves: '([)]' }, output: false, explanation: 'O "[" foi aberto por último, mas o ")" tenta fechar antes dele.' },
    { args: { moves: '((' }, output: false, explanation: 'Sobraram movimentos abertos.' },
  ],

  hints: [
    'O fechamento precisa casar com a abertura **mais recente** ainda aberta. Que estrutura dá acesso ao mais recente?',
    'Empilhe as aberturas. Num fechamento, a pilha não pode estar vazia e o topo precisa ser o par correspondente.',
    'No fim, a pilha precisa estar vazia. Um dicionário `{")": "(", "]": "[", "}": "{"}` ajuda a achar o par.',
  ],

  signature: {
    functionName: 'is_safe_choreo',
    params: [{ name: 'moves', type: 'str' }],
    returnType: 'bool',
  },

  solutionExplanation: `
A pilha guarda as aberturas pendentes. A mais recente fica no topo — exatamente a que deve ser fechada primeiro:

\`\`\`python
def is_safe_choreo(moves):
    pair = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in moves:
        if ch in pair:
            if not stack or stack.pop() != pair[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
\`\`\`

Os três jeitos de falhar estão cobertos: fechamento com a pilha vazia, topo de outro tipo e pilha não vazia no fim.
Compiladores e editores de código fazem essa mesma verificação para destacar o parêntese que falta.

**Complexidade:** O(n) de tempo e espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
