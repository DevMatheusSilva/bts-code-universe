def generate(rng):
    cases = [
        {"args": {"weights": [], "capacity": 100}, "note": "fila vazia"},
        {"args": {"weights": [50], "capacity": 50}, "note": "uma pessoa, exato"},
        {"args": {"weights": [10] * 10, "capacity": 100}, "note": "todos numa viagem"},
        {"args": {"weights": [60, 50, 60, 50], "capacity": 100}, "note": "ninguém junta"},
    ]
    for _ in range(10):
        cap = rng.randint(50, 300)
        cases.append({"args": {"weights": [rng.randint(1, cap) for _ in range(rng.randint(1, 60))], "capacity": cap}})
    cases.append({"args": {"weights": [rng.randint(1, 10000) for _ in range(30000)], "capacity": 10000}, "note": "máximo", "skip_brute": True})
    return cases
