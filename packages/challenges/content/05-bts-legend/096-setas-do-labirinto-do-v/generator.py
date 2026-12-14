def board(rng, R, C):
    return ["".join(rng.choice("><^v") for _ in range(C)) for _ in range(R)]


def generate(rng):
    cases = [
        {"args": {"board": [">"]}, "note": "uma célula"},
        {"args": {"board": ["<<<<"]}, "note": "uma linha, tudo errado"},
        {"args": {"board": [">" * 6] * 6}, "note": "só direita"},
    ]
    for _ in range(12):
        cases.append({"args": {"board": board(rng, rng.randint(1, 15), rng.randint(1, 15))}})
    cases.append({"args": {"board": board(rng, 120, 120)}, "note": "máximo", "skip_brute": True})
    return cases
