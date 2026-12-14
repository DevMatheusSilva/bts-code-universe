SECTIONS = ["pista", "camarote", "cadeira-a", "cadeira-b", "arquibancada", "vip", "purple-zone"]


def generate(rng):
    cases = [
        {"args": {"capacity": {"pista": 0}, "sections": ["pista"], "amounts": [1]}, "note": "começa esgotado"},
        {"args": {"capacity": {"pista": 3}, "sections": [], "amounts": []}, "note": "sem pedidos"},
        {"args": {"capacity": {"a": 1, "b": 1}, "sections": ["b", "a"], "amounts": [1, 1]}, "note": "ordem dos eventos"},
        {"args": {"capacity": {"a": 4}, "sections": ["a", "a", "a"], "amounts": [5, 4, 1]}, "note": "recusa e depois esgota"},
    ]
    for _ in range(10):
        secs = rng.sample(SECTIONS, rng.randint(1, len(SECTIONS)))
        cap = {s: rng.randint(0, 30) for s in secs[:-1] or secs}
        n = rng.randint(1, 60)
        cases.append({"args": {"capacity": cap, "sections": [rng.choice(SECTIONS) for _ in range(n)], "amounts": [rng.randint(1, 8) for _ in range(n)]}})
    cap = {"setor-%d" % i: rng.randint(0, 3000) for i in range(100)}
    n = 20000
    cases.append({"args": {"capacity": cap, "sections": ["setor-%d" % rng.randint(0, 110) for _ in range(n)], "amounts": [rng.randint(1, 60) for _ in range(n)]}, "note": "máximo", "skip_brute": True})
    return cases
