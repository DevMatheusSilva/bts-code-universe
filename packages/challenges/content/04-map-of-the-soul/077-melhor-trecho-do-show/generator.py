def generate(rng):
    cases = [
        {"args": {"volume": [7], "k": 1}, "note": "um minuto"},
        {"args": {"volume": [1, 2, 3], "k": 3}, "note": "janela inteira"},
        {"args": {"volume": [0, 0, 0, 0], "k": 2}, "note": "tudo zero"},
        {"args": {"volume": [1, 9, 1, 1, 9, 1], "k": 2}, "note": "empate"},
    ]
    for _ in range(12):
        n = rng.randint(1, 80)
        cases.append({"args": {"volume": [rng.randint(0, 20) for _ in range(n)], "k": rng.randint(1, n)}})
    cases.append({"args": {"volume": [rng.randint(0, 10000) for _ in range(30000)], "k": 777}, "note": "máximo", "skip_brute": True})
    return cases
