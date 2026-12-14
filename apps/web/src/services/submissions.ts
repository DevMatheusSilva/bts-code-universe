import type { ExecutionRequest, ExecutionResultView, SubmissionDetail, SubmissionHistoryItem, SubmitResultView } from '@bts/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api-client';
import { achievementKeys } from './achievements';
import { queryKeys } from './query-keys';

export function useRunCode() {
  return useMutation({
    mutationFn: (req: ExecutionRequest) => api.post<ExecutionResultView>('/submissions/run', req),
  });
}

export function useSubmitCode(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (req: ExecutionRequest) => api.post<SubmitResultView>('/submissions/submit', req),
    onSuccess: (_result, req) => {
      void qc.invalidateQueries({ queryKey: queryKeys.submissions(req.challengeId) });
      void qc.invalidateQueries({ queryKey: queryKeys.challenge(slug) });
      void qc.invalidateQueries({ queryKey: queryKeys.challengesAll });
      void qc.invalidateQueries({ queryKey: queryKeys.levels });
      void qc.invalidateQueries({ queryKey: queryKeys.progress });
      void qc.invalidateQueries({ queryKey: achievementKeys.all });
    },
  });
}

export function useSubmissionHistory(challengeId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.submissions(challengeId ?? ''),
    queryFn: () => api.get<SubmissionHistoryItem[]>(`/challenges/${challengeId}/submissions`),
    enabled: Boolean(challengeId),
  });
}

export function fetchSubmission(id: string) {
  return api.get<SubmissionDetail>(`/submissions/${id}`);
}
