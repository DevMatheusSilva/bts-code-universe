import { LEVELS } from '@bts/shared';

/** Descrições dos níveis (PRD §8). Nomes, ordem e contagens vêm do contrato em @bts/shared. */
const DESCRIPTIONS: Record<(typeof LEVELS)[number]['slug'], string> = {
  debut:
    'O começo de tudo. Lógica de programação, listas, strings, dicionários, ordenação e os primeiros dois ponteiros.',
  hyyh:
    'Os anos mais bonitos da vida (e das estruturas de dados): listas ligadas, pilhas, filas, busca binária e recursão.',
  'love-yourself':
    'Estruturas hierárquicas e conexões: árvores, árvores de busca, heaps, grafos, BFS e DFS.',
  'map-of-the-soul':
    'Otimização e autoconhecimento algorítmico: programação dinâmica, guloso, backtracking, janela deslizante e caminhos mínimos.',
  'bts-legend':
    'O nível lendário. Problemas que combinam tudo o que você aprendeu, com trade-offs e otimizações avançadas.',
};

export const LEVEL_SEED = LEVELS.map((l) => ({ ...l, description: DESCRIPTIONS[l.slug] }));
