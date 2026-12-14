import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 98,
  slug: 'cobertura-das-cameras',
  title: 'As Câmeras da Transmissão Mundial',
  level: 'bts-legend',
  difficulty: 'hard',
  primaryTopic: 'mixed-algorithms',
  secondaryTopics: ['greedy', 'intervals', 'sorting'],
  mechanic: 'min-interval-cover',

  story: `
A transmissão mundial do show final vai do minuto \`0\` ao minuto \`end_minute\`, e **cada minuto** precisa estar coberto por
pelo menos uma câmera ao vivo. A equipe tem uma lista de **operadores de câmera**, cada um disponível num intervalo
\`[start, end]\` de minutos. Cada operador ativado custa caro (e o Jin quer economizar para o after-party).

O Jungkook, diretor de imagem do dia, quer ativar o **menor número de operadores** que cubra toda a transmissão,
sem buracos. Se algum trecho ficar sem ninguém disponível, a resposta é \`-1\` — e a ARMY vai ver a tela preta.
`,

  statement: `
Você recebe \`end_minute\` e \`cameras\`, uma lista de intervalos \`[start, end]\` (com \`start < end\`). Escolha o menor número
de intervalos cuja **união cubra \`[0, end_minute]\`** — intervalos que encostam (\`[0, 5]\` e \`[5, 9]\`) cobrem sem buraco.

Retorne a quantidade mínima, ou \`-1\` se for impossível.
`,

  inputDescription: '`end_minute`: fim da transmissão. `cameras`: intervalos de disponibilidade.',
  outputDescription: 'O menor número de câmeras que cobre `[0, end_minute]`, ou `-1`.',
  constraints: ['1 ≤ end_minute ≤ 10⁹', '0 ≤ len(cameras) ≤ 2 · 10⁴', '0 ≤ start < end ≤ 10⁹'],
  learningObjectives: [
    'Aplicar o guloso de cobertura: entre os intervalos que começam até o ponto coberto, escolha o que vai mais longe.',
    'Combinar ordenação com uma varredura em "camadas" (parecida com o Desafio 74).',
  ],

  examples: [
    { args: { end_minute: 10, cameras: [[0, 4], [2, 6], [3, 8], [6, 10], [7, 9]] }, output: 3, explanation: '[0,4] → [3,8] → [6,10]. Duas câmeras não alcançam do 0 ao 10.' },
    { args: { end_minute: 5, cameras: [[0, 2], [3, 5]] }, output: -1, explanation: 'O trecho entre 2 e 3 fica descoberto.' },
  ],

  hints: [
    'Mantenha `covered`: até onde a transmissão já está coberta (começa em 0).',
    'Entre as câmeras com `start ≤ covered`, a melhor escolha é a que tem o maior `end`. Ela nunca é pior que as outras.',
    'Ordene por `start` e avance um ponteiro. Se nenhuma câmera nova estende `covered`, há um buraco: retorne −1.',
  ],

  signature: {
    functionName: 'min_cameras',
    params: [
      { name: 'end_minute', type: 'int' },
      { name: 'cameras', type: 'list[list[int]]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
O guloso de **cobertura de intervalos**: a cada passo, entre as câmeras que conseguem "pegar o bastão" no ponto
coberto, escolha a que vai mais longe.

\`\`\`python
def min_cameras(end_minute, cameras):
    cams = sorted(cameras)
    covered, count, i = 0, 0, 0
    while covered < end_minute:
        best = covered
        while i < len(cams) and cams[i][0] <= covered:
            best = max(best, cams[i][1])
            i += 1
        if best == covered:
            return -1                # ninguém estende a cobertura: buraco
        covered = best
        count += 1
    return count
\`\`\`

**Argumento de troca:** qualquer solução ótima precisa de uma câmera que comece até \`covered\`; trocar essa câmera
pela de maior \`end\` só aumenta a cobertura, sem piorar o resto.

**Complexidade:** O(n log n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
