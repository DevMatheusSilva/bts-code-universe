def srt(rng, n, hi):
    return sorted(rng.randint(1, hi) for _ in range(n))


def generate(rng):
    cases = [
        {"args": {"a": [], "b": []}, "note": "duas vazias"},
        {"args": {"a": [1, 2, 3], "b": []}, "note": "b vazia"},
        {"args": {"a": [5, 5], "b": [5, 5]}, "note": "tudo igual"},
        {"args": {"a": [1, 2], "b": [3, 4]}, "note": "sem intercalar"},
    ]
    for _ in range(10):
        cases.append({"args": {"a": srt(rng, rng.randint(0, 40), 100), "b": srt(rng, rng.randint(0, 40), 100)}})
    cases.append({"args": {"a": srt(rng, 15000, 10 ** 6), "b": srt(rng, 15000, 10 ** 6)}, "note": "máximo", "skip_brute": True})
    return cases
