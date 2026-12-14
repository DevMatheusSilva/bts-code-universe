from collections import deque


def final_path_effort(crowd: list[list[int]]) -> int:
    R, C = len(crowd), len(crowd[0])

    def can_pass(limit):
        if crowd[0][0] > limit:
            return False
        seen = [[False] * C for _ in range(R)]
        seen[0][0] = True
        q = deque([(0, 0)])
        while q:
            r, c = q.popleft()
            if r == R - 1 and c == C - 1:
                return True
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < R and 0 <= nc < C and not seen[nr][nc] and crowd[nr][nc] <= limit:
                    seen[nr][nc] = True
                    q.append((nr, nc))
        return False

    values = sorted({v for row in crowd for v in row})
    lo, hi = 0, len(values) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if can_pass(values[mid]):
            hi = mid
        else:
            lo = mid + 1
    return values[lo]
