# Validação independente: Dijkstra minimax (relaxa com max em vez de soma).
import heapq


def final_path_effort(crowd):
    R, C = len(crowd), len(crowd[0])
    best = [[float("inf")] * C for _ in range(R)]
    best[0][0] = crowd[0][0]
    heap = [(crowd[0][0], 0, 0)]
    while heap:
        e, r, c = heapq.heappop(heap)
        if e > best[r][c]:
            continue
        if (r, c) == (R - 1, C - 1):
            return e
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < R and 0 <= nc < C:
                ne = max(e, crowd[nr][nc])
                if ne < best[nr][nc]:
                    best[nr][nc] = ne
                    heapq.heappush(heap, (ne, nr, nc))
    return best[R - 1][C - 1]
