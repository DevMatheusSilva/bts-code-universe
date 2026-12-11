def generate(rng):
    cases = [
        {"args": {"official": [], "owned": []}, "note": "vazios"},
        {"args": {"official": [], "owned": [1, 2, 3]}, "note": "lista oficial vazia"},
        {"args": {"official": [5], "owned": [5, 5, 5]}, "note": "repetidos, completo"},
        {"args": {"official": [10, 9, 8, 7], "owned": [7, 8]}, "note": "ordem decrescente preservada"},
        {"args": {"official": [1000000, 1], "owned": [1]}, "note": "valores extremos"},
        {"args": {"official": [4, 2, 6], "owned": [100, 200]}, "note": "nenhum em comum"},
    ]
    for _ in range(8):
        n = rng.randint(1, 60)
        official = rng.sample(range(1, 200), n)
        owned = [rng.randint(1, 220) for _ in range(rng.randint(0, 80))]
        cases.append({"args": {"official": official, "owned": owned}})
    big_official = rng.sample(range(1, 10 ** 6 + 1), 20000)
    big_owned = [rng.choice(big_official) for _ in range(10000)] + [rng.randint(1, 10 ** 6) for _ in range(10000)]
    cases.append({"args": {"official": big_official, "owned": big_owned}, "note": "máximo", "skip_brute": True})
    return cases
