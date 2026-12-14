import type { AchievementView } from '@bts/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from './api-client';

export const achievementKeys = { all: ['achievements'] as const, unlocked: ['achievements', 'unlocked'] as const };

export function useAchievements() {
  return useQuery({ queryKey: achievementKeys.all, queryFn: () => api.get<AchievementView[]>('/achievements') });
}

export function useUnlockedAchievements() {
  return useQuery({ queryKey: achievementKeys.unlocked, queryFn: () => api.get<AchievementView[]>('/achievements/unlocked') });
}
