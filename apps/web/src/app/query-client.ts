import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/services/api-client';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Não insiste em erros 4xx; tenta de novo em falhas de rede/servidor.
        retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
      },
    },
  });
}
