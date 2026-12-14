import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 17,
  slug: 'fas-do-worldwide-handsome',
  title: 'As Faixas Embaralhadas do Worldwide Handsome',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'frequency-counting',
  secondaryTopics: ['hash-maps', 'strings'],
  mechanic: 'count-anagrams-of-target',

  story: `
No fansign, o Jin recebeu uma pilha de faixas escritas pelas ARMYs. Algumas foram montadas com **letras
adesivas que descolaram no caminho** e foram recolocadas às pressas, em qualquer ordem: "WORLDWIDE HANDSOME"
virou "MESHANDO WORLDWIDE", "DROWL WIDE HANDSOME"… O Jin, emocionado, garante que **toda faixa com exatamente as
mesmas letras** é uma homenagem a ele.

O Suga, cético, exige uma contagem oficial: quantas faixas são realmente **anagramas** do apelido do Jin?
Espaços não contam e maiúsculas/minúsculas são a mesma letra — mas cada letra precisa aparecer exatamente o mesmo
número de vezes.
`,

  statement: `
Você recebe a frase-alvo \`target\` e a lista \`banners\`. Para comparar, **normalize** cada texto: remova todos os
espaços e converta para minúsculas.

Uma faixa é um **anagrama** do alvo se, depois de normalizada, tem exatamente as mesmas letras que o alvo
normalizado, com as mesmas quantidades (a ordem não importa). Retorne **quantas** faixas são anagramas do alvo.
Uma faixa idêntica ao alvo também conta.
`,

  inputDescription: '`target`: frase com letras e espaços. `banners`: lista de frases com letras e espaços.',
  outputDescription: 'O número de faixas que são anagramas de `target` (ignorando espaços e maiúsculas).',
  constraints: ['1 ≤ len(target) ≤ 40', '0 ≤ len(banners) ≤ 2000', '1 ≤ len(banners[i]) ≤ 40', 'Apenas letras de A a Z (maiúsculas ou minúsculas) e espaços.'],
  learningObjectives: [
    'Normalizar strings antes de comparar.',
    'Comparar duas tabelas de frequência (dois `Counter` são iguais se têm as mesmas contagens).',
    'Calcular a "assinatura" do alvo uma única vez, fora do laço.',
  ],

  examples: [
    {
      args: { target: 'Worldwide Handsome', banners: ['meshando worldwide', 'WORLDWIDE HANDSOME', 'worldwide handsom', 'handsome worldwidee'] },
      output: 2,
      explanation: 'As duas primeiras têm exatamente as mesmas letras. A terceira tem um "e" a menos e a quarta um "e" a mais.',
    },
    { args: { target: 'Jin', banners: ['nij', 'J I N', 'jinn', 'jim'] }, output: 2, explanation: '"nij" e "J I N" (sem espaços: "jin") são anagramas; "jinn" tem um "n" a mais; "jim" tem outra letra.' },
  ],

  hints: [
    'Escreva uma função que normaliza: `texto.replace(" ", "").lower()`.',
    'Dois textos são anagramas se têm a mesma contagem de cada letra. `Counter(a) == Counter(b)` compara isso.',
    'Calcule a contagem do alvo uma vez só e compare com a de cada faixa. (Ordenar as letras com `sorted` também funciona.)',
  ],

  signature: {
    functionName: 'count_tribute_banners',
    params: [
      { name: 'target', type: 'str' },
      { name: 'banners', type: 'list[str]' },
    ],
    returnType: 'int',
  },

  solutionExplanation: `
Dois textos são anagramas exatamente quando suas **tabelas de frequência** são iguais. Calculamos a do alvo uma
vez e comparamos com a de cada faixa:

\`\`\`python
from collections import Counter

def normalize(text):
    return text.replace(" ", "").lower()

def count_tribute_banners(target, banners):
    signature = Counter(normalize(target))
    return sum(1 for b in banners if Counter(normalize(b)) == signature)
\`\`\`

Uma alternativa é comparar \`sorted(normalize(b))\` com \`sorted(normalize(target))\` — também correta, mas
ordenar custa O(L log L) por faixa, enquanto contar custa O(L).

**Complexidade:** O(n · L) de tempo, onde L é o tamanho das frases; O(1) de espaço extra por comparação
(no máximo 26 letras).
`,
  timeComplexity: 'O(n · L)',
  spaceComplexity: 'O(1)',
});
