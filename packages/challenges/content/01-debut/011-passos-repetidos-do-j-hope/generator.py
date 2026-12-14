import string


def name(rng):
    return "".join(rng.choice(string.ascii_lowercase) for _ in range(rng.randint(2, 8)))


def generate(rng):
    cases = [
        {"args": {"moves": []}, "note": "vazia"},
        {"args": {"moves": ["a"]}, "note": "um passo"},
        {"args": {"moves": ["a", "b", "c", "a", "b"]}, "note": "primeiro repetido também é a primeira repetição"},
        {"args": {"moves": ["a", "b", "b", "a"]}, "note": "armadilha"},
    ]
    for _ in range(10):
        pool = sorted({name(rng) for _ in range(rng.randint(2, 40))})
        k = rng.randint(1, 60)
        cases.append({"args": {"moves": [rng.choice(pool) for _ in range(k)]}})
    distinct = sorted({name(rng) + str(i) for i in range(20000)})[:19999]
    rng.shuffle(distinct)
    cases.append({"args": {"moves": distinct}, "note": "grande, sem repetição", "skip_brute": True})
    cases.append({"args": {"moves": distinct[:15000] + [distinct[14000]]}, "note": "grande, repete no fim", "skip_brute": True})
    return cases
