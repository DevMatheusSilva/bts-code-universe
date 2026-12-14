/** Dados de exemplo no formato exato da API (tipos de @bts/shared). Usados só nos testes. */
import type {
  AchievementView,
  MusicSearchResult,
  YoutubeSettingsView,
  ChallengeDetail,
  ChallengeSummary,
  ExecutionResultView,
  LevelProgress,
  ProgressSummary,
  SubmitResultView,
} from '@bts/shared';

const debut = { slug: 'debut', name: 'Debut Era', order: 1 } as const;

export const summaries: ChallengeSummary[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    number: 1,
    slug: 'estoque-de-leite-de-banana',
    title: 'O Estoque de Leite de Banana do Jungkook',
    difficulty: 'easy',
    primaryTopic: { id: 'hash-maps', label: 'Hash Maps' },
    secondaryTopics: [{ id: 'loops', label: 'Laços' }],
    level: debut,
    order: 1,
    summary: 'Você recebe duas listas de strings.',
    progress: { status: 'completed', attempts: 2, completedAt: '2026-12-13T10:00:00.000Z' },
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    number: 2,
    slug: 'colecao-de-photocards',
    title: 'A Coleção de Photocards',
    difficulty: 'easy',
    primaryTopic: { id: 'hash-sets', label: 'Hash Sets' },
    secondaryTopics: [],
    level: debut,
    order: 2,
    summary: 'Encontre os photocards que faltam.',
    progress: { status: 'not_started', attempts: 0, completedAt: null },
  },
];

export const levels: LevelProgress[] = [
  { ...debut, description: 'O começo de tudo.', totalChallenges: 20, publishedChallenges: 2, completedChallenges: 1, status: 'in_progress' },
  { slug: 'hyyh', name: 'HYYH Era', order: 2, description: 'Listas ligadas e pilhas.', totalChallenges: 25, publishedChallenges: 0, completedChallenges: 0, status: 'not_started' },
  { slug: 'love-yourself', name: 'Love Yourself Era', order: 3, description: 'Árvores e grafos.', totalChallenges: 25, publishedChallenges: 0, completedChallenges: 0, status: 'not_started' },
  { slug: 'map-of-the-soul', name: 'Map of the Soul Era', order: 4, description: 'Programação dinâmica.', totalChallenges: 20, publishedChallenges: 0, completedChallenges: 0, status: 'not_started' },
  { slug: 'bts-legend', name: 'BTS Legend', order: 5, description: 'O nível lendário.', totalChallenges: 10, publishedChallenges: 0, completedChallenges: 0, status: 'not_started' },
];

export const progressSummary: ProgressSummary = {
  totalChallenges: 100,
  publishedChallenges: 2,
  completedChallenges: 1,
  inProgressChallenges: 0,
  completionPercentage: 1,
  currentLevel: debut,
  successfulSubmissions: 1,
  totalSubmissions: 2,
  streakDays: 3,
  nextChallenge: summaries[1]!,
  recentCompletions: [{ challenge: { slug: summaries[0]!.slug, number: 1, title: summaries[0]!.title, difficulty: 'easy' }, completedAt: '2026-12-13T10:00:00.000Z' }],
  levels,
};

export const detail: ChallengeDetail = {
  ...summaries[1]!,
  story: 'RM organiza a **coleção** de photocards da turma.',
  statement: 'Dada a lista `owned`, retorne os números que faltam entre 1 e `n`.',
  inputDescription: '`owned`: lista de inteiros. `n`: inteiro.',
  outputDescription: 'Lista ordenada dos números ausentes.',
  constraints: ['1 ≤ n ≤ 10⁴'],
  learningObjectives: ['Usar um conjunto para consultas rápidas.'],
  examples: [
    { args: { owned: [1, 3], n: 3 }, output: [2], explanation: 'Falta o 2.' },
    { args: { owned: [], n: 2 }, output: [1, 2], explanation: 'Faltam todos.' },
  ],
  signature: { functionName: 'missing_photocards', params: [{ name: 'owned', type: 'list[int]' }, { name: 'n', type: 'int' }], returnType: 'list[int]' },
  languages: ['python'],
  starterCode: { python: 'def missing_photocards(owned: list[int], n: int) -> list[int]:\n    # Escreva sua solução aqui\n    pass\n' },
  timeLimitSeconds: 2,
  hintCount: 3,
  revealedHints: [],
  solution: null,
  prerequisiteWarning: null,
  previous: { slug: summaries[0]!.slug, number: 1, title: summaries[0]!.title },
  next: null,
};

export const runAccepted: ExecutionResultView = {
  mode: 'run',
  status: 'accepted',
  passed: 2,
  total: 2,
  tests: [
    { index: 0, hidden: false, verdict: 'passed', args: { owned: [1, 3], n: 3 }, expected: [2], actual: [2], timeMs: 0.1 },
    { index: 1, hidden: false, verdict: 'passed', args: { owned: [], n: 2 }, expected: [1, 2], actual: [1, 2], timeMs: 0.1 },
  ],
  setupError: null,
  timeMs: 1,
  memoryKb: 9000,
  feedback: 'Todos os 2 exemplos passaram! Agora envie para testar também os casos ocultos.',
};

export const submitWrong: SubmitResultView = {
  mode: 'submit',
  status: 'wrong_answer',
  passed: 3,
  total: 4,
  tests: [
    { index: 0, hidden: false, verdict: 'passed', args: { owned: [1, 3], n: 3 }, expected: [2], actual: [2] },
    { index: 1, hidden: false, verdict: 'passed', args: { owned: [], n: 2 }, expected: [1, 2], actual: [1, 2] },
    { index: 2, hidden: true, verdict: 'passed' },
    { index: 3, hidden: true, verdict: 'wrong_answer' },
  ],
  setupError: null,
  timeMs: 3,
  memoryKb: 9000,
  feedback: '3 / 4 testes passaram. Você está chegando perto!',
  submission: {
    submissionId: '33333333-3333-4333-8333-333333333333',
    firstCompletion: false,
    progress: { status: 'in_progress', attempts: 1, completedAt: null },
    solution: null,
    nextChallenge: null,
    celebration: null,
  },
};

export const submitAccepted: SubmitResultView = {
  ...submitWrong,
  status: 'accepted',
  passed: 4,
  tests: submitWrong.tests.map((t) => ({ ...t, verdict: 'passed' as const })),
  feedback: 'Aceito! Os 4 testes passaram. Que orgulho! 💜',
  submission: {
    submissionId: '44444444-4444-4444-8444-444444444444',
    firstCompletion: true,
    progress: { status: 'completed', attempts: 2, completedAt: '2026-12-14T10:00:00.000Z' },
    solution: { explanation: 'Use um **set**.', timeComplexity: 'O(n)', spaceComplexity: 'O(n)' },
    nextChallenge: { slug: 'proximo', number: 3, title: 'O Próximo' },
    celebration: {
      challengeTitle: 'A Coleção de Photocards',
      completedCount: 1,
      totalChallenges: 100,
      milestones: [{ kind: 'first_challenge' }],
      nextMilestone: { target: 5, current: 1 },
      newAchievements: [
        { slug: 'first-purple-note', name: 'Primeira Nota Roxa', description: 'Conclua seu primeiro desafio.', icon: 'music', unlocked: true, unlockedAt: '2026-12-14T10:00:00.000Z', progress: { current: 1, target: 1 } },
      ],
    },
  },
};

export const achievements: AchievementView[] = [
  { slug: 'first-purple-note', name: 'Primeira Nota Roxa', description: 'Conclua seu primeiro desafio.', icon: 'music', unlocked: true, unlockedAt: '2026-12-13T10:00:00.000Z', progress: { current: 1, target: 1 } },
  { slug: 'army-beginner', name: 'ARMY Iniciante', description: 'Conclua 5 desafios.', icon: 'sparkles', unlocked: false, unlockedAt: null, progress: { current: 1, target: 5 } },
  { slug: 'debugging-queen', name: 'Debugging Queen', description: 'Seja aprovada num desafio em que você já tinha sido reprovada.', icon: 'bug', unlocked: true, unlockedAt: '2026-12-13T11:00:00.000Z', progress: { current: 1, target: 1 } },
];

export const usage = { used: 2, limit: 80, remaining: 78, resetsAt: '2026-12-15T08:00:00.000Z' };
export const youtubeOff: YoutubeSettingsView = { configured: false, source: null, keyHint: null, usage: { ...usage, used: 0, remaining: 80 } };
export const youtubeOn: YoutubeSettingsView = { configured: true, source: 'app', keyHint: '••••abcd', usage };

export const searchResult: MusicSearchResult = {
  query: 'spring day',
  effectiveQuery: 'BTS spring day',
  cached: false,
  usage: { ...usage, used: 3, remaining: 77 },
  results: [
    { videoId: 'aaaaaaaaaa1', title: 'Spring Day MV', channelTitle: 'HYBE LABELS', thumbnailUrl: 'https://i.ytimg.com/vi/aaaaaaaaaa1/mqdefault.jpg' },
    { videoId: 'bbbbbbbbbb2', title: 'Spring Day ao vivo', channelTitle: 'BANGTANTV', thumbnailUrl: 'https://i.ytimg.com/vi/bbbbbbbbbb2/mqdefault.jpg' },
  ],
};
