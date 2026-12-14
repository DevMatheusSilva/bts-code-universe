/** Chaves do TanStack Query num só lugar, para invalidações consistentes. */
export const queryKeys = {
  challenges: (filters?: object) => ['challenges', filters ?? {}] as const,
  challengesAll: ['challenges'] as const,
  challenge: (slug: string) => ['challenge', slug] as const,
  challengeAll: ['challenge'] as const,
  levels: ['levels'] as const,
  progress: ['progress'] as const,
  draft: (challengeId: string, language: string) => ['draft', challengeId, language] as const,
  submissions: (challengeId: string) => ['submissions', challengeId] as const,
};
