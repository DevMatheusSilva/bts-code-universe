# Força-bruta: testa potências em ordem crescente (só para valores pequenos).
import math


def min_stove_power(pots, minutes):
    p = 1
    while True:
        if sum(math.ceil(x / p) for x in pots) <= minutes:
            return p
        p += 1
