import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 31,
  slug: 'playlist-sem-fim',
  title: 'A Playlist Que Nunca Termina',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'linked-lists',
  secondaryTopics: ['two-pointers'],
  mechanic: 'cycle-length-functional-graph',

  story: `
O Jungkook criou uma playlist "inteligente" para a sala de ensaio: cada música sabe **qual toca depois dela**
(\`next_song[i]\`), ou \`-1\` se a playlist acaba ali. Ele montou isso às 4 da manhã e agora desconfia que errou
alguma ligação: depois de 6 horas de ensaio, "Butter" tocou pela 19ª vez.

O RM explicou: se alguma música aponta para uma que **já tocou**, a playlist entra num **laço infinito**. O
Jungkook quer saber quantas músicas existem nesse laço — para saber quantas vezes ainda vai ouvir "Butter" antes
do fim do ensaio. Se a playlist termina normalmente, ótimo: a resposta é 0.
`,

  statement: `
Você recebe \`next_song\`, onde \`next_song[i]\` é o índice da música que toca depois da música \`i\`, ou \`-1\` se
nada toca depois dela. A reprodução começa na música \`0\`.

Seguindo as ligações a partir de \`0\`: se a reprodução termina (chega a uma música com \`-1\`), retorne \`0\`.
Se ela entra num laço, retorne a **quantidade de músicas distintas no laço**.

Isso é uma lista ligada representada por índices: \`next_song[i]\` faz o papel de \`node.next\`.
`,

  inputDescription: '`next_song`: lista de inteiros; cada valor é um índice válido ou `-1`.',
  outputDescription: 'O tamanho do ciclo alcançado a partir da música 0, ou 0 se a reprodução termina.',
  constraints: ['1 ≤ len(next_song) ≤ 3 · 10⁴', '−1 ≤ next_song[i] < len(next_song)'],
  learningObjectives: [
    'Detectar ciclos com os ponteiros lento e rápido (algoritmo de Floyd).',
    'Medir o tamanho do ciclo depois de encontrar um ponto dentro dele.',
    'Comparar com a solução que usa um conjunto de visitados (O(n) de memória).',
  ],

  examples: [
    { args: { next_song: [1, 2, 3, 1] }, output: 3, explanation: '0 → 1 → 2 → 3 → 1 → … O laço é 1 → 2 → 3, com 3 músicas.' },
    { args: { next_song: [1, 2, -1] }, output: 0, explanation: '0 → 1 → 2 → fim. Ensaio encerrado.' },
    { args: { next_song: [0] }, output: 1, explanation: 'A música 0 aponta para ela mesma: um laço de 1 (Butter, de novo).' },
  ],

  hints: [
    'Uma solução simples: guarde num dicionário em que passo cada música tocou. Quando uma repetir, a diferença de passos é o tamanho do laço.',
    'Sem memória extra: dois ponteiros a partir de 0, um anda 1 passo e o outro 2. Se o rápido encontrar -1, não há laço.',
    'Se os dois se encontrarem, estão dentro do laço. A partir dali, ande com um deles até voltar ao mesmo ponto, contando os passos.',
  ],

  signature: {
    functionName: 'loop_size',
    params: [{ name: 'next_song', type: 'list[int]' }],
    returnType: 'int',
  },

  solutionExplanation: `
O algoritmo de Floyd ("lebre e tartaruga"): se existe um laço, o ponteiro rápido entra nele e, ganhando um passo
por rodada, inevitavelmente alcança o lento.

\`\`\`python
def loop_size(next_song):
    def step(i):
        return next_song[i] if i != -1 else -1
    slow = fast = 0
    while True:
        slow = step(slow)
        fast = step(step(fast))
        if fast == -1 or slow == -1:
            return 0                 # a playlist termina
        if slow == fast:
            break                    # encontro dentro do laço
    size, cur = 1, next_song[slow]
    while cur != slow:
        cur = next_song[cur]
        size += 1
    return size
\`\`\`

A alternativa com um dicionário \`{música: passo}\` também é O(n) de tempo, mas usa O(n) de memória. Floyd usa
O(1) — útil quando a "lista" é enorme ou é gerada sob demanda.

**Complexidade:** O(n) de tempo, O(1) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
});
