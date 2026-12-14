def generate(rng):
    cases = [
        {"args": {"end_minute": 5, "cameras": []}, "note": "sem câmeras"},
        {"args": {"end_minute": 5, "cameras": [[0, 5]]}, "note": "uma cobre tudo"},
        {"args": {"end_minute": 5, "cameras": [[1, 5]]}, "note": "começo descoberto"},
        {"args": {"end_minute": 6, "cameras": [[0, 2], [2, 4], [4, 6]]}, "note": "encostadas"},
    ]
    for _ in range(12):
        T = rng.randint(1, 60)
        cams = []
        for _ in range(rng.randint(1, 25)):
            s = rng.randint(0, T)
            cams.append([s, s + rng.randint(1, rng.choice([3, 10, 30]))])
        cases.append({"args": {"end_minute": T, "cameras": cams}})
    T = 10 ** 9
    cams = []
    x = 0
    while x < T and len(cams) < 15000:
        e = min(T + 5, x + rng.randint(50000, 200000))
        cams.append([max(0, x - rng.randint(0, 40000)), e])
        x = e
    cams += [[s, s + rng.randint(1, 100000)] for s in (rng.randint(0, T) for _ in range(5000))]
    rng.shuffle(cams)
    cases.append({"args": {"end_minute": T, "cameras": cams}, "note": "grande", "skip_brute": True})
    return cases
