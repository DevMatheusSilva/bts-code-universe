import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 44,
  slug: 'fila-vip-do-fansign',
  title: 'A Fila do Fansign do Jin',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'queues',
  secondaryTopics: ['simulation', 'stacks'],
  mechanic: 'deque-operations',

  story: `
Dia de fansign! O Jin ficou responsável pela fila (e por fazer piadas para quem está esperando). As regras do
evento:

- uma ARMY comum que chega vai para o **fim** da fila;
- uma ARMY com passe **VIP** vai direto para o **início**;
- quando o Jin chama "próxima!", a pessoa do **início** é atendida;
- às vezes a última pessoa da fila **desiste** (o ônibus vai partir) e sai pelo fim.

O Jin quer o registro de **quem foi atendido**, na ordem, para mandar as fotos autografadas certas.
`,

  statement: `
Você recebe \`events\`, uma lista de comandos em texto:

- \`"arrive NOME"\`: NOME entra no fim da fila;
- \`"vip NOME"\`: NOME entra no início da fila;
- \`"serve"\`: a pessoa do início é atendida (se a fila estiver vazia, nada acontece);
- \`"leave"\`: a pessoa do fim sai sem ser atendida (se a fila estiver vazia, nada acontece).

Retorne a lista de nomes atendidos, na ordem em que foram atendidos.
`,

  inputDescription: '`events`: lista de comandos no formato descrito. Nomes não têm espaços.',
  outputDescription: 'Os nomes atendidos, em ordem.',
  constraints: ['0 ≤ len(events) ≤ 3 · 10⁴', 'Nomes com 1 a 12 caracteres, sem espaços.'],
  learningObjectives: [
    'Usar uma fila de duas pontas (`deque`) com inserções e remoções nas duas extremidades em O(1).',
    'Interpretar comandos de texto com `split`.',
  ],

  examples: [
    { args: { events: ['arrive Ana', 'arrive Bia', 'vip Caio', 'serve', 'leave', 'serve'] }, output: ['Caio', 'Ana'], explanation: 'Fila: [Ana, Bia] → [Caio, Ana, Bia]. Atende Caio; Bia desiste; atende Ana.' },
    { args: { events: ['serve', 'arrive Dani', 'leave', 'serve'] }, output: [], explanation: 'Atendimento com fila vazia não faz nada; Dani desistiu antes de ser chamada.' },
  ],

  hints: [
    'Uma lista Python faz `insert(0, x)` e `pop(0)` em O(n): com 30 000 eventos, isso pode ficar lento.',
    '`collections.deque` tem `append`, `appendleft`, `pop` e `popleft`, todos O(1).',
    'Use `cmd, *rest = event.split()` para separar o comando do nome.',
  ],

  signature: {
    functionName: 'fansign_log',
    params: [{ name: 'events', type: 'list[str]' }],
    returnType: 'list[str]',
  },

  solutionExplanation: `
Uma fila de duas pontas (*deque*) é exatamente essa fila: entra e sai pelos dois lados.

\`\`\`python
from collections import deque

def fansign_log(events):
    q = deque()
    served = []
    for ev in events:
        parts = ev.split()
        if parts[0] == "arrive":
            q.append(parts[1])
        elif parts[0] == "vip":
            q.appendleft(parts[1])
        elif parts[0] == "serve" and q:
            served.append(q.popleft())
        elif parts[0] == "leave" and q:
            q.pop()
    return served
\`\`\`

A \`deque\` generaliza tanto a pilha (só um lado) quanto a fila (entra por um, sai pelo outro). Saber escolher a
estrutura certa transforma O(n²) em O(n).

**Complexidade:** O(n) de tempo, O(n) de espaço.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
});
