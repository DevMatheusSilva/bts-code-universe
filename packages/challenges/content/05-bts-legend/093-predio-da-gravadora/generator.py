def building(rng, F, R, C, p):
    b = [[["#" if rng.random() < p else "." for _ in range(C)] for _ in range(R)] for _ in range(F)]
    cells = [(f, r, c) for f in range(F) for r in range(R) for c in range(C)]
    s, e = rng.sample(cells, 2)
    b[s[0]][s[1]][s[2]] = "S"
    b[e[0]][e[1]][e[2]] = "E"
    return [["".join(row) for row in fl] for fl in b]


def generate(rng):
    cases = [
        {"args": {"floors": [["SE"]]}, "note": "vizinhos"},
        {"args": {"floors": [["S"], ["E"]]}, "note": "só escada"},
        {"args": {"floors": [["S#"], ["##"], ["#E"]]}, "note": "bloqueado"},
    ]
    for _ in range(12):
        F, R, C = rng.randint(1, 5), rng.randint(1, 5), rng.randint(1, 5)
        if F * R * C < 2:
            C = 2
        cases.append({"args": {"floors": building(rng, F, R, C, rng.choice([0.1, 0.3, 0.45]))}})
    cases.append({"args": {"floors": building(rng, 30, 30, 30, 0.3)}, "note": "máximo", "skip_brute": True})
    return cases
