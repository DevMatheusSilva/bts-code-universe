import { defineChallenge } from '../../../src/schema.js';

export default defineChallenge({
  number: 3,
  slug: 'espelho-worldwide-handsome',
  title: 'O Espelho Worldwide Handsome do Jin',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'strings',
  secondaryTopics: ['two-pointers', 'loops'],
  mechanic: 'normalized-palindrome',

  story: `
Jin comprou um **espelho mágico** numa loja de antiguidades em Gwacheon. O vendedor garantiu que o espelho só
elogia quem fala frases "perfeitamente simétricas". Jin, naturalmente, passa o dia inteiro na frente dele
testando frases — o espelho é exigente, mas ignora espaços, pontuação e se a letra é maiúscula ou minúscula.

"Socorro, sou um Jin!" não funcionou. "Ame a ema" funcionou e o espelho disse *"Worldwide Handsome!"* com voz
de apresentador de rádio. Agora o Jungkook quer automatizar o teste, para o Jin parar de bloquear o banheiro
por quarenta minutos toda manhã.
`,

  statement: `
Dada uma string \`phrase\`, determine se ela é um **palíndromo** considerando **apenas letras e dígitos** e
**ignorando maiúsculas/minúsculas**.

Um palíndromo é uma sequência que se lê igual da esquerda para a direita e da direita para a esquerda.
Espaços, pontuação e qualquer outro caractere que não seja letra ou dígito são descartados antes da comparação.
Uma frase sem nenhuma letra ou dígito é considerada simétrica.

> 💡 **String** é uma sequência de caracteres. Em Python você pode acessar o caractere na posição \`i\` com
> \`phrase[i]\` (começando em 0) e \`phrase[-1]\` é o último. \`c.isalnum()\` diz se \`c\` é letra ou dígito, e
> \`c.lower()\` converte para minúscula.
`,

  inputDescription: '`phrase`: a frase dita ao espelho (caracteres ASCII imprimíveis).',
  outputDescription: '`True` se, após manter só letras e dígitos em minúsculas, a frase for um palíndromo; caso contrário, `False`.',
  constraints: ['0 ≤ len(phrase) ≤ 2 · 10⁵', '`phrase` contém apenas caracteres ASCII imprimíveis.'],
  learningObjectives: [
    'Percorrer e filtrar caracteres de uma string.',
    'Comparar posições simétricas usando dois índices (dois ponteiros).',
    'Normalizar dados (minúsculas, remover pontuação) antes de compará-los.',
  ],

  examples: [
    {
      args: { phrase: 'Ame a ema' },
      output: true,
      explanation: 'Mantendo só letras em minúsculas temos "ameaema", que é igual lido ao contrário.',
    },
    {
      args: { phrase: 'Socorro, sou um Jin!' },
      output: false,
      explanation: 'Normalizada, a frase vira "socorrosouumjin". Ao contrário: "nijmuuosorrocos" — diferente.',
    },
    {
      args: { phrase: 'No 1 X 1 on' },
      output: true,
      explanation: 'Dígitos contam: "no1x1on" é um palíndromo.',
    },
    {
      args: { phrase: '?!  ' },
      output: true,
      explanation: 'Não sobra nenhum caractere relevante, e a frase vazia é simétrica.',
    },
  ],

  hints: [
    'Primeiro descubra quais caracteres realmente importam. Como você descartaria espaços e pontuação?',
    'Uma forma simples: monte uma string limpa só com `c.lower()` dos caracteres `c.isalnum()` e compare com ela invertida (`s[::-1]`).',
    'Para economizar memória, use dois índices: um começando no início e outro no fim. Pule os caracteres irrelevantes e compare os dois em minúsculas, aproximando-os até se cruzarem.',
  ],

  signature: {
    functionName: 'is_mirror_phrase',
    params: [{ name: 'phrase', type: 'str' }],
    returnType: 'bool',
    comparator: 'exact',
  },

  solutionExplanation: `
**Abordagem 1 — limpar e inverter.** Construímos \`clean = "".join(c.lower() for c in phrase if c.isalnum())\` e
retornamos \`clean == clean[::-1]\`. É clara e roda em O(n), mas cria uma cópia da string (O(n) de espaço extra).

**Abordagem 2 — dois ponteiros.** Mantemos \`left = 0\` e \`right = len(phrase) - 1\`:

1. avançamos \`left\` enquanto \`phrase[left]\` não for alfanumérico (o mesmo para \`right\`, recuando);
2. comparamos \`phrase[left].lower()\` com \`phrase[right].lower()\`; se forem diferentes, não é palíndromo;
3. aproximamos os dois e repetimos até \`left >= right\`.

Cada caractere é visitado no máximo uma vez, então o tempo é **O(n)** e o espaço extra é **O(1)**.
A técnica de **dois ponteiros** aparecerá muitas vezes na trilha: sempre que precisamos comparar extremidades
de uma sequência ou encontrar pares, ela evita estruturas auxiliares.
`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1) com dois ponteiros',
});
