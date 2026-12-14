import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 84,
  slug: 'sequencia-sem-repetir-musica',
  title: 'A Maratona Sem Repetir Música',
  level: 'map-of-the-soul',
  difficulty: 'medium',
  primaryTopic: 'sliding-window',
  secondaryTopics: ['hash-maps', 'strings'],
  mechanic: 'longest-unique-window',

  story: `
Num vídeo de bastidores, o Jimin mostrou o histórico do app de música dele. O app registra cada música tocada
com uma letra (um código interno), e a ARMY reparou em longos trechos em que ele ouve **sem repetir nenhuma
música**. Para a
retrospectiva do ano, o Jimin quer saber o tamanho do **maior trecho contínuo** do histórico **sem músicas
repetidas**.

O histórico é enorme (ele ouve música até dormindo). Testar todo trecho possível levaria uma eternidade.
`,

  statement: `
Você recebe \`history\`, uma string em que cada caractere é o código de uma música tocada. Retorne o comprimento da
maior **substring** (trecho contínuo) sem caracteres repetidos.
`,

  inputDescription: '`history`: string com letras, dígitos e símbolos.',
  outputDescription: 'O tamanho do maior trecho sem repetição.',
  constraints: ['0 ≤ len(history) ≤ 5 · 10⁴'],
  learningObjectives: [
    'Usar uma janela deslizante de tamanho **variável** com dois ponteiros.',
    'Guardar a última posição de cada caractere para mover o início da janela de uma vez.',
  ],

  examples: [
    { args: { history: 'abcabcbb' }, output: 3, explanation: '"abc" é o maior trecho sem repetição.' },
    { args: { history: 'pwwkew' }, output: 3, explanation: '"wke". Note que "pwke" não vale: não é contínuo.' },
    { args: { history: '' }, output: 0, explanation: 'Histórico vazio.' },
  ],

  hints: [
    'Mantenha uma janela `[left, right]` sem repetições. A cada passo, `right` avança uma posição.',
    'Se o caractere novo já está na janela, mova `left` para depois da ocorrência anterior dele.',
    'Um dicionário `last[ch]` com a última posição vista resolve isso em O(1): `left = max(left, last[ch] + 1)`.',
  ],

  signature: {
    functionName: 'longest_fresh_streak',
    params: [{ name: 'history', type: 'str' }],
    returnType: 'int',
  },

  solutionExplanation: `
Janela deslizante **variável**: a ponta direita sempre avança; a esquerda só avança quando necessário.

\`\`\`python
def longest_fresh_streak(history):
    last = {}
    left = best = 0
    for right, ch in enumerate(history):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
\`\`\`

O teste \`last[ch] >= left\` ignora ocorrências que já ficaram para trás da janela. Cada ponteiro só anda para
frente, então o total é linear.

**Complexidade:** O(n) de tempo, O(tamanho do alfabeto) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(σ)',
});
