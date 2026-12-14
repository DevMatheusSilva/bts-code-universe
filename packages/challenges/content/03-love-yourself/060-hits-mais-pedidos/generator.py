SONGS = ["butter", "dynamite", "idol", "fake-love", "dope", "on", "spring-day", "fire", "dna", "mic-drop", "blood-sweat-tears", "life-goes-on", "permission-to-dance", "black-swan", "boy-with-luv", "save-me", "run", "i-need-u", "euphoria", "serendipity", "singularity", "airplane-pt2", "zero-oclock", "magic-shop", "anpanman"]


def generate(rng):
    cases = [
        {"args": {"requests": ["butter"], "k": 1}, "note": "um pedido"},
        {"args": {"requests": ["on", "idol", "dope"], "k": 3}, "note": "todas empatadas"},
        {"args": {"requests": ["run", "run", "fire", "fire", "dna"], "k": 1}, "note": "empate no topo"},
    ]
    for _ in range(10):
        pool = rng.sample(SONGS, rng.randint(2, len(SONGS)))
        req = [rng.choice(pool[: rng.randint(1, len(pool))]) for _ in range(rng.randint(1, 80))]
        k = rng.randint(1, len(set(req)))
        cases.append({"args": {"requests": req, "k": k}})
    letters = "abcdefghij"
    big_pool = ["".join(rng.choice(letters) for _ in range(6)) for _ in range(3000)]
    big_pool = sorted(set(big_pool))
    req = [big_pool[min(int(rng.paretovariate(1.2)) - 1, len(big_pool) - 1)] if rng.random() < 0.5 else rng.choice(big_pool) for _ in range(30000)]
    cases.append({"args": {"requests": req, "k": 50}, "note": "grande", "skip_brute": True})
    return cases
