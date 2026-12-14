def generate(rng):
    cases = [
        {"args": {"thickness": []}, "note": "vazia"},
        {"args": {"thickness": [10]}, "note": "um livro"},
        {"args": {"thickness": [5, 5, 5]}, "note": "iguais (estritamente maior)"},
        {"args": {"thickness": list(range(1, 40))}, "note": "crescente"},
        {"args": {"thickness": [9, 1, 1, 1, 1, 10]}, "note": "espera longa"},
    ]
    for _ in range(10):
        cases.append({"args": {"thickness": [rng.randint(1, 50) for _ in range(rng.randint(1, 80))]}})
    big = list(range(1000, 0, -1)) * 29 + [1000]
    cases.append({"args": {"thickness": big}, "note": "dentes de serra (pior caso do ingênuo)", "skip_brute": True})
    cases.append({"args": {"thickness": [rng.randint(1, 1000) for _ in range(30000)]}, "note": "máximo aleatório", "skip_brute": True})
    return cases
