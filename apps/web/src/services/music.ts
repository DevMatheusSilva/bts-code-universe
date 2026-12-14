import type { MusicFavoriteItem, MusicHistoryItem, MusicSearchResult, MusicVideo, YoutubeSettingsView } from '@bts/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api-client';

export const musicKeys = {
  settings: ['settings', 'youtube'] as const,
  search: (q: string) => ['music', 'search', q.trim().toLowerCase()] as const,
  favorites: ['music', 'favorites'] as const,
  history: ['music', 'history'] as const,
};

export function useYoutubeSettings() {
  return useQuery({ queryKey: musicKeys.settings, queryFn: () => api.get<YoutubeSettingsView>('/settings/youtube') });
}

export function useSaveYoutubeKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (apiKey: string) => api.put<YoutubeSettingsView>('/settings/youtube', { apiKey }),
    onSuccess: (view) => {
      qc.setQueryData(musicKeys.settings, view);
      void qc.invalidateQueries({ queryKey: ['health'] });
    },
  });
}

export function useClearYoutubeKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete<YoutubeSettingsView>('/settings/youtube'),
    onSuccess: (view) => {
      qc.setQueryData(musicKeys.settings, view);
      void qc.invalidateQueries({ queryKey: ['health'] });
    },
  });
}

/**
 * Busca só quando a pessoa envia (Enter/botão), nunca a cada tecla (PRD §10.3). Sem novas tentativas
 * automáticas e sem refetch: cada ida ao YouTube gasta uma das pesquisas do dia.
 */
export function useMusicSearch(query: string | null) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: musicKeys.search(query ?? ''),
    queryFn: async () => {
      const result = await api.get<MusicSearchResult>(`/music/search?q=${encodeURIComponent(query!)}`);
      qc.setQueryData<YoutubeSettingsView>(musicKeys.settings, (old) => (old ? { ...old, usage: result.usage } : old));
      return result;
    },
    enabled: Boolean(query),
    staleTime: Infinity,
    gcTime: 60 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useResolveLink() {
  return useMutation({ mutationFn: (url: string) => api.post<MusicVideo>('/music/resolve', { url }) });
}

export function useFavorites() {
  return useQuery({ queryKey: musicKeys.favorites, queryFn: () => api.get<MusicFavoriteItem[]>('/music/favorites') });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ video, favorite }: { video: MusicVideo; favorite: boolean }) => {
      if (favorite) await api.post('/music/favorites', toBody(video));
      else await api.delete(`/music/favorites/${video.videoId}`);
    },
    onMutate: async ({ video, favorite }) => {
      await qc.cancelQueries({ queryKey: musicKeys.favorites });
      const previous = qc.getQueryData<MusicFavoriteItem[]>(musicKeys.favorites);
      qc.setQueryData<MusicFavoriteItem[]>(musicKeys.favorites, (old = []) =>
        favorite ? [{ ...video, createdAt: new Date().toISOString() }, ...old.filter((f) => f.videoId !== video.videoId)] : old.filter((f) => f.videoId !== video.videoId),
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => qc.setQueryData(musicKeys.favorites, ctx?.previous),
    onSettled: () => void qc.invalidateQueries({ queryKey: musicKeys.favorites }),
  });
}

export function useHistory() {
  return useQuery({ queryKey: musicKeys.history, queryFn: () => api.get<MusicHistoryItem[]>('/music/history') });
}

export function useRecordPlay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (video: MusicVideo) => api.post('/music/history', toBody(video)),
    onSuccess: () => void qc.invalidateQueries({ queryKey: musicKeys.history }),
  });
}

const toBody = (v: MusicVideo): MusicVideo => ({ videoId: v.videoId, title: v.title, channelTitle: v.channelTitle, thumbnailUrl: v.thumbnailUrl });
