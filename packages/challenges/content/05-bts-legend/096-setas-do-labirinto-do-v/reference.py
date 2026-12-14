from collections import deque


def min_rotations(board: list[str]) -> int:
    R, C = len(board), len(board[0])
    dirs = ((">", 0, 1), ("<", 0, -1), ("v", 1, 0), ("^", -1, 0))
    INF = float("inf")
    dist = [[INF] * C for _ in range(R)]
    dist[0][0] = 0
    dq = deque([(0, 0)])
    while dq:
        r, c = dq.popleft()
        d = dist[r][c]
        here = board[r][c]
        for ch, dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C:
                w = 0 if here == ch else 1
                if d + w < dist[nr][nc]:
                    dist[nr][nc] = d + w
                    if w == 0:
                        dq.appendleft((nr, nc))
                    else:
                        dq.append((nr, nc))
    return dist[R - 1][C - 1]
