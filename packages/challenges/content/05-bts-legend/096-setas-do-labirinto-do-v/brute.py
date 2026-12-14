# Validação independente: Dijkstra com heap.
import heapq


def min_rotations(board):
    R, C = len(board), len(board[0])
    dirs = {">": (0, 1), "<": (0, -1), "v": (1, 0), "^": (-1, 0)}
    dist = {(0, 0): 0}
    heap = [(0, 0, 0)]
    while heap:
        d, r, c = heapq.heappop(heap)
        if d > dist.get((r, c), float("inf")):
            continue
        if (r, c) == (R - 1, C - 1):
            return d
        for ch, (dr, dc) in dirs.items():
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C:
                nd = d + (0 if board[r][c] == ch else 1)
                if nd < dist.get((nr, nc), float("inf")):
                    dist[(nr, nc)] = nd
                    heapq.heappush(heap, (nd, nr, nc))
    return dist[(R - 1, C - 1)]
