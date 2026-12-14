NAMES = ["supino", "agachamento", "boxe", "remada", "flexao", "corrida", "prancha", "barra-fixa", "levantamento-terra", "abdominal"]


def generate(rng):
    cases = [
        {"args": {"exercises": ["boxe"]}, "note": "um"},
        {"args": {"exercises": ["z", "y", "x"]}, "note": "todos empatados"},
        {"args": {"exercises": ["b", "a", "b", "a"]}, "note": "empate a/b"},
        {"args": {"exercises": ["supino"] * 5 + ["abdominal"] * 4}, "note": "vence o maior, não o alfabético"},
    ]
    for _ in range(10):
        pool = rng.sample(NAMES, rng.randint(1, len(NAMES)))
        cases.append({"args": {"exercises": [rng.choice(pool) for _ in range(rng.randint(1, 60))]}})
    big = [rng.choice(NAMES) for _ in range(20000)]
    cases.append({"args": {"exercises": big}, "note": "máximo", "skip_brute": True})
    return cases
