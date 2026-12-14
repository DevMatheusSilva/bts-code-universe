# Força-bruta: todos os trechos com somas de prefixo (O(n²)).
def golden_era(changes):
    pre = [0]
    for x in changes:
        pre.append(pre[-1] + x)
    n = len(changes)
    return max(pre[j] - pre[i] for i in range(n) for j in range(i + 1, n + 1))
