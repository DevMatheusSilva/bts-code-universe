# Força-bruta independente: simulação literal com deque, viagem a viagem.
from collections import deque


def elevator_trips(weights, capacity):
    q = deque(weights)
    trips = 0
    while q:
        load = 0
        while q and load + q[0] <= capacity:
            load += q.popleft()
        trips += 1
    return trips
