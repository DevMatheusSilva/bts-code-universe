def generate(rng):
    cases = [
        {"args": {"queue_prefs": [], "bowls": []}, "note": "vazio"},
        {"args": {"queue_prefs": [0], "bowls": [1]}, "note": "um, trava"},
        {"args": {"queue_prefs": [1, 0], "bowls": [0, 1]}, "note": "gira uma vez"},
        {"args": {"queue_prefs": [0, 0, 0], "bowls": [0, 0, 0]}, "note": "todos iguais"},
    ]
    for _ in range(10):
        n = rng.randint(1, 60)
        cases.append({"args": {"queue_prefs": [rng.randint(0, 1) for _ in range(n)], "bowls": [rng.randint(0, 1) for _ in range(n)]}})
    n = 3000
    cases.append({"args": {"queue_prefs": [rng.randint(0, 1) for _ in range(n)], "bowls": [rng.randint(0, 1) for _ in range(n)]}, "note": "médio, simulável"})
    n = 30000
    cases.append({"args": {"queue_prefs": [rng.randint(0, 1) for _ in range(n)], "bowls": [rng.randint(0, 1) for _ in range(n)]}, "note": "máximo", "skip_brute": True})
    return cases
