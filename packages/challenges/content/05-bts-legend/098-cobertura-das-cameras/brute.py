# Validação independente: BFS sobre "ponto coberto" (cada câmera é uma aresta covered → end).
from collections import deque


def min_cameras(end_minute, cameras):
    dist = {0: 0}
    q = deque([0])
    while q:
        x = q.popleft()
        if x >= end_minute:
            return dist[x]
        for s, e in cameras:
            if s <= x < e and e not in dist:
                dist[e] = dist[x] + 1
                q.append(e)
    return -1
