from gentools import random_edges


def generate(rng):
    cases = [
        {"args": {"n": 1, "tracks": [], "start": 0, "goal": 0}, "note": "mesma estação"},
        {"args": {"n": 2, "tracks": [], "start": 0, "goal": 1}, "note": "sem trilhos"},
        {"args": {"n": 5, "tracks": [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4]], "start": 0, "goal": 3}, "note": "anel"},
    ]
    for _ in range(12):
        n = rng.randint(2, 40)
        cases.append({"args": {"n": n, "tracks": random_edges(rng, n, rng.randint(0, 2 * n)), "start": rng.randrange(n), "goal": rng.randrange(n)}})
    n = 12000
    line = [[i, i + 1] for i in range(n - 1)]
    rng.shuffle(line)
    cases.append({"args": {"n": n, "tracks": line, "start": 0, "goal": n - 1}, "note": "linha longa", "skip_brute": True})
    cases.append({"args": {"n": n, "tracks": random_edges(rng, n, 14000), "start": 1, "goal": 2}, "note": "aleatório grande", "skip_brute": True})
    return cases
