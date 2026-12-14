def generate(rng):
    cases = [
        {"args": {"hum": ""}, "note": "vazia"},
        {"args": {"hum": "z" * 12}, "note": "um grupo com 2 dígitos"},
        {"args": {"hum": "abcdef"}, "note": "nenhuma repetição"},
        {"args": {"hum": "aabbaa"}, "note": "mesma letra em grupos distintos"},
    ]
    for _ in range(10):
        parts = []
        for _ in range(rng.randint(1, 15)):
            parts.append(rng.choice("mhavjk") * rng.randint(1, 13))
        cases.append({"args": {"hum": "".join(parts)}})
    big = "".join(rng.choice("abc") * rng.randint(1, 120) for _ in range(330))[:20000]
    cases.append({"args": {"hum": big}, "note": "grande", "skip_brute": True})
    return cases
