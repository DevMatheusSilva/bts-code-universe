def random_parents(rng, n, mode="random"):
    # rótulos embaralhados para que o pai não seja sempre menor que o filho
    labels = list(range(1, n))
    rng.shuffle(labels)
    order = [0] + labels
    boss = [-1] * n
    for i in range(1, n):
        if mode == "chain":
            p = order[i - 1]
        elif mode == "star":
            p = 0
        else:
            p = order[rng.randrange(max(0, i - 8) if rng.random() < 0.5 else 0, i)]
        boss[order[i]] = p
    return boss


def generate(rng):
    cases = [
        {"args": {"boss": [-1]}, "note": "só a raiz"},
        {"args": {"boss": random_parents(rng, 8, "star")}, "note": "estrela"},
        {"args": {"boss": random_parents(rng, 8, "chain")}, "note": "corrente"},
    ]
    for _ in range(10):
        cases.append({"args": {"boss": random_parents(rng, rng.randint(1, 60))}})
    cases.append({"args": {"boss": random_parents(rng, 30000)}, "note": "grande", "skip_brute": True})
    cases.append({"args": {"boss": random_parents(rng, 30000, "chain")}, "note": "corrente gigante", "skip_brute": True})
    return cases
