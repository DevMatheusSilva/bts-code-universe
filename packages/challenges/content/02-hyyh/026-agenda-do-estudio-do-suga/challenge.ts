import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 26,
  slug: 'agenda-do-estudio-do-suga',
  title: 'O Rodízio do Estúdio do Suga',
  level: 'hyyh',
  difficulty: 'medium',
  primaryTopic: 'queues',
  secondaryTopics: ['simulation'],
  mechanic: 'round-robin-quantum',

  story: `
Na semana do comeback, todo mundo quer o estúdio do Suga ao mesmo tempo: o RM precisa gravar um verso, o V quer
refazer um falsete, o Jungkook "só mais uma tentativa" (a 47ª). Para ninguém monopolizar a cabine, o Suga
instituiu o **rodízio**: cada pessoa usa no máximo \`quantum\` minutos por vez. Se não terminar, volta para o
**fim da fila** e espera a próxima rodada.

O Suga — que já foi chamado de "o sistema operacional do BTS" — quer saber **em que ordem** as gravações vão
terminar, para avisar quem pode ir dormir primeiro.
`,

  statement: `
Você recebe \`needs\`, onde \`needs[i]\` é quantos minutos a gravação \`i\` precisa no total, e \`quantum\`.

Todas as gravações começam na fila, na ordem dos índices. Repetidamente, a gravação da frente usa a cabine por
\`min(quantum, restante)\` minutos. Se terminar, sai da fila; senão, volta para o fim com o tempo que falta.

Retorne a lista de **índices na ordem em que as gravações terminam**.
`,

  inputDescription: '`needs`: minutos necessários por gravação. `quantum`: minutos máximos por vez na cabine.',
  outputDescription: 'Os índices das gravações na ordem de conclusão.',
  constraints: ['0 ≤ len(needs) ≤ 2000', '1 ≤ needs[i] ≤ 10⁴', '1 ≤ quantum ≤ 10⁴'],
  learningObjectives: [
    'Simular escalonamento round-robin com uma fila (`deque`).',
    'Guardar pares (índice, restante) na fila.',
  ],

  examples: [
    { args: { needs: [5, 2, 7], quantum: 3 }, output: [1, 0, 2], explanation: 'Rodada 1: #0 usa 3 (faltam 2), #1 usa 2 e termina, #2 usa 3 (faltam 4). Rodada 2: #0 usa 2 e termina, #2 usa 3 (falta 1). Rodada 3: #2 termina.' },
    { args: { needs: [4, 4], quantum: 10 }, output: [0, 1], explanation: 'Com quantum grande, todos terminam na primeira vez, na ordem da fila.' },
  ],

  hints: [
    'Coloque pares `(índice, minutos_restantes)` numa `collections.deque`.',
    'Tire da frente com `popleft()`, desconte `min(quantum, restante)`. Terminou? Registre o índice. Senão, `append` de volta.',
    'Repita até a fila esvaziar. Cada volta reduz o restante de alguém, então o laço termina.',
  ],

  signature: {
    functionName: 'finish_order',
    params: [
      { name: 'needs', type: 'list[int]' },
      { name: 'quantum', type: 'int' },
    ],
    returnType: 'list[int]',
  },

  solutionExplanation: `
Round-robin é o escalonador clássico de sistemas operacionais — e uma **fila** é a estrutura natural para ele:

\`\`\`python
from collections import deque

def finish_order(needs, quantum):
    q = deque(enumerate(needs))
    done = []
    while q:
        i, left = q.popleft()
        left -= min(quantum, left)
        if left == 0:
            done.append(i)
        else:
            q.append((i, left))
    return done
\`\`\`

Use \`deque\`, não \`list.pop(0)\`: remover do início de uma lista Python desloca todos os elementos (O(n)),
enquanto \`deque.popleft()\` é O(1).

**Complexidade:** O(Σ ⌈needs[i] / quantum⌉) de tempo — o número total de turnos na cabine — e O(n) de espaço.
`,
  timeComplexity: 'O(Σ needs[i] / quantum)',
  spaceComplexity: 'O(n)',
});
