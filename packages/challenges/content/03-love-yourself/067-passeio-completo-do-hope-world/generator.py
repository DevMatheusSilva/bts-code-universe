from gentools import dedupe


def make(rng, R, C, p_wall):
    cells = [(r, c) for r in range(R) for c in range(C)]
    g = [["#" if rng.random() < p_wall else "." for _ in range(C)] for _ in range(R)]
    s, e = rng.sample(cells, 2)
    g[s[0]][s[1]] = "S"
    g[e[0]][e[1]] = "E"
    return ["".join(row) for row in g]


def generate(rng):
    cases = [
        {"args": {"stage": ["SE"]}, "note": "dois vizinhos"},
        {"args": {"stage": ["S#E"]}, "note": "bloqueado"},
        {"args": {"stage": ["S...", "....", "...E"]}, "note": "3x4 cheio"},
        {"args": {"stage": ["S...", "....", "....", "...E"]}, "note": "4x4 cheio, paridade impede"},
        {"args": {"stage": ["S....", ".....", ".....", "....E"]}, "note": "4x5 cheio"},
    ]
    shapes = [(2, 3), (3, 3), (2, 5), (3, 4), (4, 4), (4, 5), (2, 10), (5, 4), (1, 6)]
    for _ in range(14):
        R, C = rng.choice(shapes)
        cases.append({"args": {"stage": make(rng, R, C, rng.choice([0.0, 0.1, 0.2]))}})
    return dedupe(cases)
