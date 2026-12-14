# Validação independente: DP de combinações por valor (cada lista guardada ordenada).
def beat_combos(loops, target):
    ways = [[] for _ in range(target + 1)]
    ways[0] = [[]]
    for x in sorted(loops):
        for t in range(x, target + 1):
            for combo in ways[t - x]:
                ways[t].append(combo + [x])
    return ways[target]
