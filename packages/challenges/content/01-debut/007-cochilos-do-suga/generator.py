def unique_naps(rng, k, max_dur):
    seen = set()
    out = []
    while len(out) < k:
        nap = (rng.randint(0, 1439), rng.randint(1, max_dur))
        if nap not in seen:
            seen.add(nap)
            out.append([nap[0], nap[1]])
    return out


def generate(rng):
    cases = [
        {"args": {"naps": []}, "note": "vazio"},
        {"args": {"naps": [[5, 30], [3, 30], [1, 30]]}, "note": "todos com a mesma duração"},
        {"args": {"naps": [[0, 1], [1, 2], [2, 3]]}, "note": "ordem inversa"},
        {"args": {"naps": [[1439, 600], [0, 600]]}, "note": "extremos"},
    ]
    for _ in range(10):
        cases.append({"args": {"naps": unique_naps(rng, rng.randint(1, 60), rng.choice([5, 60, 600]))}})
    cases.append({"args": {"naps": unique_naps(rng, 20000, 600)}, "note": "máximo", "skip_brute": True})
    return cases
