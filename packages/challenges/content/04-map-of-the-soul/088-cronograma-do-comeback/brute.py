# Força-bruta: a cada passo, varre todas as tarefas procurando a menor livre (O(n²)).
def comeback_schedule(n, deps):
    pending = [set() for _ in range(n)]
    for a, b in deps:
        pending[b].add(a)
    done = [False] * n
    order = []
    for _ in range(n):
        pick = -1
        for v in range(n):
            if not done[v] and all(done[p] for p in pending[v]):
                pick = v
                break
        if pick == -1:
            return []
        done[pick] = True
        order.append(pick)
    return order
