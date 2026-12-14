from collections import deque


def escape_steps(hall: list[str], k: int) -> int:
    R, C = len(hall), len(hall[0])
    if k >= R + C - 3:
        return R + C - 2
    seen = [[[False] * (k + 1) for _ in range(C)] for _ in range(R)]
    seen[0][0][0] = True
    q = deque([(0, 0, 0, 0)])
    while q:
        r, c, used, steps = q.popleft()
        if r == R - 1 and c == C - 1:
            return steps
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < R and 0 <= nc < C:
                nu = used + (hall[nr][nc] == "#")
                if nu <= k and not seen[nr][nc][nu]:
                    seen[nr][nc][nu] = True
                    q.append((nr, nc, nu, steps + 1))
    return -1
