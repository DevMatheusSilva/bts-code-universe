# Força-bruta: simula a volta a partir de cada cidade.
def tour_start(fuel, cost):
    n = len(fuel)
    for s in range(n):
        tank = 0
        ok = True
        for k in range(n):
            i = (s + k) % n
            tank += fuel[i] - cost[i]
            if tank < 0:
                ok = False
                break
        if ok:
            return s
    return -1
