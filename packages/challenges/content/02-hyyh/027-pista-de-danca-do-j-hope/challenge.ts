import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 27,
  slug: 'pista-de-danca-do-j-hope',
  title: 'O Medidor de Energia da Pista do J-Hope',
  level: 'hyyh',
  difficulty: 'easy',
  primaryTopic: 'queues',
  secondaryTopics: ['simulation'],
  mechanic: 'recent-window-counter',

  story: `
O J-Hope instalou um **medidor de energia** na pista do estúdio: cada vez que alguém acerta um passo, o sensor
registra o instante em milissegundos. A tela mostra, a cada novo acerto, **quantos acertos aconteceram nos
últimos 3 segundos** — incluindo o atual. Se o número for alto, as luzes ficam roxas e toca "Hope World".

O sensor só manda instantes **crescentes**, mas o Jimin dança tão rápido que são milhares de registros por
minuto. O V sugeriu jogar fora os registros "velhos demais" assim que eles saem da janela de 3 segundos.
`,

  statement: `
Você recebe \`times\`, uma lista de instantes **estritamente crescentes** (em ms). Para cada instante \`t\`, conte
quantos registros (incluindo o próprio) têm instante no intervalo **fechado** \`[t - 3000, t]\`.

Retorne a lista com essas contagens, na mesma ordem.
`,

  inputDescription: '`times`: lista de instantes em milissegundos, estritamente crescente.',
  outputDescription: 'Para cada instante, quantos registros caem em `[t − 3000, t]`.',
  constraints: ['0 ≤ len(times) ≤ 3 · 10⁴', '1 ≤ times[i] ≤ 10⁹', '`times` é estritamente crescente.'],
  learningObjectives: [
    'Usar uma fila para manter só os eventos "recentes".',
    'Remover da frente os eventos que saíram da janela de tempo.',
  ],

  examples: [
    { args: { times: [1, 100, 3001, 3002] }, output: [1, 2, 3, 3], explanation: 'Em 3001, a janela é [1, 3001]: os três primeiros contam. Em 3002, a janela [2, 3002] já não inclui o 1.' },
    { args: { times: [5000, 9000] }, output: [1, 1], explanation: 'Os dois acertos estão a mais de 3 segundos de distância.' },
  ],

  hints: [
    'Para cada instante, contar olhando a lista inteira custa O(n²).',
    'Mantenha uma fila com os instantes dentro da janela. Ao chegar um novo `t`, adicione-o no fim.',
    'Depois remova da frente todos os instantes `< t - 3000`. O tamanho da fila é a resposta.',
  ],

  signature: {
    functionName: 'energy_meter',
    params: [{ name: 'times', type: 'list[int]' }],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Como os instantes só crescem, um registro que saiu da janela **nunca mais volta**. Uma fila guarda os registros
recentes em ordem: entra pelo fim, sai pela frente.

\`\`\`python
from collections import deque

def energy_meter(times):
    window = deque()
    out = []
    for t in times:
        window.append(t)
        while window[0] < t - 3000:
            window.popleft()
        out.append(len(window))
    return out
\`\`\`

Cada instante entra e sai da fila uma vez só — O(n) no total. Esse é o embrião da **janela deslizante**, que
você vai explorar a fundo no Nível 4.

**Complexidade:** O(n) de tempo, O(n) de espaço no pior caso.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
