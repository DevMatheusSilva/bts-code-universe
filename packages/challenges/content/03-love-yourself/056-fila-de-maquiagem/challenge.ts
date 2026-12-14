import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 56,
  slug: 'fila-de-maquiagem',
  title: 'A Cadeira de Maquiagem dos Bastidores',
  level: 'love-yourself',
  difficulty: 'medium',
  primaryTopic: 'heaps',
  secondaryTopics: ['simulation', 'sorting'],
  mechanic: 'shortest-job-first',

  story: `
Nos bastidores do show só existe **uma cadeira de maquiagem**. Cada integrante chega num instante diferente e
precisa de um tempo diferente de maquiagem (o Jin: 40 minutos de skincare; o Suga: "o mínimo possível"). A
maquiadora-chefe adotou uma regra para reduzir a espera média: quando a cadeira fica livre, chama, **entre os que
já chegaram**, quem precisa de **menos tempo**. Empate? Quem chegou primeiro; empate de novo, o menor índice.

Se a cadeira fica livre e ninguém chegou ainda, ela espera o próximo a chegar. O Jungkook quer saber a **ordem**
em que todos vão ser maquiados, para planejar o aquecimento vocal.
`,

  statement: `
Você recebe \`arrivals\` e \`durations\`, ambas de tamanho \`n\`: a pessoa \`i\` chega no instante \`arrivals[i]\` e
precisa de \`durations[i]\` minutos na cadeira. Uma pessoa, uma vez sentada, só sai quando termina.

Sempre que a cadeira fica livre no instante \`t\`, escolha entre as pessoas com \`arrivals[i] ≤ t\` que ainda não
foram atendidas a de menor \`durations[i]\` (desempates: menor \`arrivals[i]\`, depois menor \`i\`). Se ninguém
chegou, avance \`t\` até a próxima chegada.

Retorne a ordem de atendimento (lista de índices). A cadeira começa livre no instante 0.
`,

  inputDescription: '`arrivals`: instantes de chegada. `durations`: tempo de maquiagem de cada pessoa.',
  outputDescription: 'Os índices das pessoas na ordem em que sentam na cadeira.',
  constraints: ['1 ≤ n ≤ 2 · 10⁴', '0 ≤ arrivals[i] ≤ 10⁶', '1 ≤ durations[i] ≤ 10³'],
  learningObjectives: [
    'Usar uma fila de prioridade (`heapq`) para escolher repetidamente o menor elemento disponível.',
    'Combinar um heap com uma lista ordenada por chegada para liberar candidatos no momento certo.',
    'Codificar desempates como tuplas comparáveis.',
  ],

  examples: [
    { args: { arrivals: [0, 1, 2, 3], durations: [5, 3, 1, 2] }, output: [0, 2, 3, 1], explanation: 'Em t=0 só o 0 chegou (até t=5). Em t=5, disponíveis: 1 (3 min), 2 (1 min), 3 (2 min). Vai o 2, depois o 3, depois o 1.' },
    { args: { arrivals: [10, 0], durations: [1, 2] }, output: [1, 0], explanation: 'O 1 chega primeiro e termina em t=2; a cadeira espera até t=10 pelo 0.' },
  ],

  hints: [
    'Ordene as pessoas por chegada. Mantenha um heap com as que **já chegaram** e ainda esperam.',
    'Enquanto houver gente: coloque no heap todas com `arrival ≤ t`. Se o heap estiver vazio, pule `t` para a próxima chegada e repita.',
    'Tire do heap a tupla `(duração, chegada, índice)` — a comparação de tuplas faz os desempates — e avance `t` pela duração.',
  ],

  signature: {
    functionName: 'makeup_order',
    params: [
      { name: 'arrivals', type: 'list[int]' },
      { name: 'durations', type: 'list[int]' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Um **heap** dá o menor elemento em O(log n) e aceita inserções em O(log n): perfeito para "o próximo mais curto
entre os disponíveis".

\`\`\`python
import heapq

def makeup_order(arrivals, durations):
    people = sorted(range(len(arrivals)), key=lambda i: (arrivals[i], i))
    heap, order, t, k = [], [], 0, 0
    while len(order) < len(people):
        while k < len(people) and arrivals[people[k]] <= t:
            i = people[k]
            heapq.heappush(heap, (durations[i], arrivals[i], i))
            k += 1
        if not heap:
            t = arrivals[people[k]]     # cadeira ociosa: pula para a próxima chegada
            continue
        d, _, i = heapq.heappop(heap)
        order.append(i)
        t += d
    return order
\`\`\`

Esse é o escalonador **Shortest Job First**, usado em sistemas operacionais para minimizar a espera média.
Tuplas como chave do heap resolvem desempates em cascata sem código extra.

**Complexidade:** O(n log n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
});
