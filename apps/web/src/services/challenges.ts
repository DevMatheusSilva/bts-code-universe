import type {
  ChallengeDetail,
  ChallengeSummary,
  Difficulty,
  LevelProgress,
  LevelSlug,
  ProgressStatus,
  ProgressSummary,
  RevealedHint,
} from '@bts/shared';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api-client';
import { queryKeys } from './query-keys';

export interface ChallengeFilters {
  level?: LevelSlug;
  difficulty?: Difficulty;
  topic?: string;
  status?: ProgressStatus;
  q?: string;
}

function toQuery(filters: ChallengeFilters): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v) params.set(k, String(v));
  const s = params.toString();
  return s ? `?${s}` : '';
}

export function useChallenges(filters: ChallengeFilters = {}) {
  return useQuery({
    queryKey: queryKeys.challenges(filters),
    queryFn: () => api.get<ChallengeSummary[]>(`/challenges${toQuery(filters)}`),
    placeholderData: keepPreviousData,
  });
}

export function useChallenge(slug: string) {
  return useQuery({
    queryKey: queryKeys.challenge(slug),
    queryFn: () => api.get<ChallengeDetail>(`/challenges/${encodeURIComponent(slug)}`),
  });
}

export function useLevels() {
  return useQuery({ queryKey: queryKeys.levels, queryFn: () => api.get<LevelProgress[]>('/levels') });
}

export function useProgress() {
  return useQuery({ queryKey: queryKeys.progress, queryFn: () => api.get<ProgressSummary>('/progress') });
}

export function useRevealHint(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (index: number) => api.post<RevealedHint>(`/challenges/${encodeURIComponent(slug)}/hints/${index}`),
    onSuccess: (hint) => {
      qc.setQueryData<ChallengeDetail>(queryKeys.challenge(slug), (old) =>
        old && !old.revealedHints.some((h) => h.index === hint.index)
          ? { ...old, revealedHints: [...old.revealedHints, hint].sort((a, b) => a.index - b.index) }
          : old,
      );
    },
  });
}
