# Força-bruta: simulação literal com deque, detectando uma volta inteira sem progresso.
from collections import deque


def hungry_left(queue_prefs, bowls):
    q = deque(queue_prefs)
    top = 0
    misses = 0
    while q and misses < len(q):
        person = q.popleft()
        if person == bowls[top]:
            top += 1
            misses = 0
        else:
            q.append(person)
            misses += 1
    return len(q)
