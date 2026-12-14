from gentools import random_grid


def place(rng, grid):
    g = [list(row) for row in grid]
    cells = [(r, c) for r in range(len(g)) for c in range(len(g[0]))]
    s, e = rng.sample(cells, 2)
    g[s[0]][s[1]] = "S"
    g[e[0]][e[1]] = "E"
    return ["".join(row) for row in g]


def serpentine(R, C):
    g = []
    for r in range(R):
        if r % 2 == 0:
            g.append("." * C)
        elif r % 4 == 1:
            g.append("#" * (C - 1) + ".")
        else:
            g.append("." + "#" * (C - 1))
    g[0] = "S" + g[0][1:]
    last = g[-1]
    g[-1] = last[:-1] + "E" if last[-1] == "." else "E" + last[1:]
    return g


def generate(rng):
    cases = [
        {"args": {"grid": ["SE"]}, "note": "vizinhos"},
        {"args": {"grid": ["S", ".", "E"]}, "note": "coluna"},
        {"args": {"grid": ["S#", "#E"]}, "note": "diagonal bloqueada"},
    ]
    for _ in range(10):
        R, C = rng.randint(1, 12), rng.randint(2, 12)
        cases.append({"args": {"grid": place(rng, random_grid(rng, R, C, rng.choice([0.1, 0.25, 0.4])))}})
    cases.append({"args": {"grid": place(rng, random_grid(rng, 150, 150, 0.3))}, "note": "grande aleatório", "skip_brute": True})
    cases.append({"args": {"grid": serpentine(149, 150)}, "note": "serpentina", "skip_brute": True})
    return cases
