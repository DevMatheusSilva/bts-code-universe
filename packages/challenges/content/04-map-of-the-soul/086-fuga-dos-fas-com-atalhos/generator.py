def hall(rng, R, C, p):
    g = [["#" if rng.random() < p else "." for _ in range(C)] for _ in range(R)]
    g[0][0] = "."
    g[R - 1][C - 1] = "."
    return ["".join(r) for r in g]


def generate(rng):
    cases = [
        {"args": {"hall": ["."], "k": 0}, "note": "já está na van"},
        {"args": {"hall": [".#."], "k": 0}, "note": "bloqueado sem remoções"},
        {"args": {"hall": [".#."], "k": 1}, "note": "remove uma"},
        {"args": {"hall": ["." * 10] * 10, "k": 0}, "note": "livre"},
    ]
    for _ in range(12):
        R, C = rng.randint(1, 12), rng.randint(1, 12)
        cases.append({"args": {"hall": hall(rng, R, C, rng.choice([0.3, 0.5, 0.7])), "k": rng.randint(0, 6)}})
    cases.append({"args": {"hall": hall(rng, 40, 40, 0.55), "k": 10}, "note": "grande", "skip_brute": True})
    cases.append({"args": {"hall": hall(rng, 40, 40, 0.7), "k": 40}, "note": "k grande", "skip_brute": True})
    return cases
