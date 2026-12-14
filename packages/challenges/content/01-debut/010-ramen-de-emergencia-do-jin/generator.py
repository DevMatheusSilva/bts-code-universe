def generate(rng):
    cases = [
        {"args": {"recipe": [1], "pantry": [0]}, "note": "despensa vazia"},
        {"args": {"recipe": [7, 7], "pantry": [49, 48]}, "note": "por um ingrediente"},
        {"args": {"recipe": [1, 1, 1], "pantry": [5, 5, 5]}, "note": "tudo igual"},
        {"args": {"recipe": [10000], "pantry": [9999]}, "note": "quase uma"},
    ]
    for _ in range(10):
        n = rng.randint(1, 8)
        recipe = [rng.randint(1, 6) for _ in range(n)]
        pantry = [rng.randint(0, 120) for _ in range(n)]
        cases.append({"args": {"recipe": recipe, "pantry": pantry}})
    n = 20000
    cases.append({"args": {"recipe": [rng.randint(1, 10000) for _ in range(n)], "pantry": [rng.randint(10 ** 8, 10 ** 9) for _ in range(n)]}, "note": "máximo", "skip_brute": True})
    cases.append({"args": {"recipe": [1, 1], "pantry": [10 ** 9, 10 ** 9]}, "note": "muitas tigelas", "skip_brute": True})
    return cases
