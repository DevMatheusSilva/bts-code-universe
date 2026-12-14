def build(rng, n, tail, cycle):
    # caminho 0 -> ... (tail nós) -> ciclo de tamanho `cycle` (0 = termina); demais nós com ligações aleatórias
    order = list(range(1, n))
    rng.shuffle(order)
    path = [0] + order[: tail + cycle - 1] if tail + cycle >= 1 else [0]
    nxt = [-1] * n
    for i in range(len(path) - 1):
        nxt[path[i]] = path[i + 1]
    if cycle > 0:
        nxt[path[-1]] = path[tail]
    else:
        nxt[path[-1]] = -1
    on_path = set(path)
    for v in range(n):
        if v not in on_path:
            nxt[v] = rng.choice([-1, rng.randrange(n)])
    return nxt


def generate(rng):
    cases = [
        {"args": {"next_song": [-1]}, "note": "uma música, termina"},
        {"args": {"next_song": [0]}, "note": "auto-laço"},
        {"args": {"next_song": [1, 0]}, "note": "laço de 2"},
        {"args": {"next_song": [1, 2, 2]}, "note": "auto-laço no fim"},
    ]
    for _ in range(10):
        n = rng.randint(2, 60)
        tail = rng.randint(0, n // 2)
        cycle = rng.choice([0, rng.randint(1, n - tail)])
        if tail + cycle > n:
            cycle = n - tail
        if tail + cycle == 0:
            tail = 1
        cases.append({"args": {"next_song": build(rng, n, tail, cycle)}})
    n = 30000
    cases.append({"args": {"next_song": build(rng, n, 10000, 19999)}, "note": "máximo com laço", "skip_brute": True})
    cases.append({"args": {"next_song": build(rng, n, 29999, 0)}, "note": "máximo sem laço", "skip_brute": True})
    return cases
