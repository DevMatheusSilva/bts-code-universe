def plan(rng, R, C, p_wall, p_router):
    rows = []
    for _ in range(R):
        row = []
        for _ in range(C):
            x = rng.random()
            row.append("#" if x < p_wall else "R" if x < p_wall + p_router else ".")
        rows.append("".join(row))
    return rows


def generate(rng):
    cases = [
        {"args": {"plan": ["."]}, "note": "sem roteador"},
        {"args": {"plan": ["R"]}, "note": "só roteador"},
        {"args": {"plan": ["#"]}, "note": "só parede"},
        {"args": {"plan": ["....", "....", "...R"]}, "note": "um roteador no canto"},
    ]
    for _ in range(10):
        cases.append({"args": {"plan": plan(rng, rng.randint(1, 12), rng.randint(1, 12), 0.2, rng.choice([0.02, 0.08, 0.2]))}})
    cases.append({"args": {"plan": plan(rng, 120, 120, 0.25, 0.002)}, "note": "grande", "skip_brute": True})
    return cases
