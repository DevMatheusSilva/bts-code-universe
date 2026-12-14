# Força-bruta: simulação literal com deque.
from collections import deque


def exit_time(boxes, k):
    q = deque((i, b) for i, b in enumerate(boxes))
    t = 0
    while True:
        i, b = q.popleft()
        t += 1
        if b == 1:
            if i == k:
                return t
        else:
            q.append((i, b - 1))
