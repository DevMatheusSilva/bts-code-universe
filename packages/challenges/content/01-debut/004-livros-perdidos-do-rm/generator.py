def generate(rng):
    cases = [
        {"args": {"n": 2, "shelf": [1]}, "note": "falta o último"},
        {"args": {"n": 3, "shelf": [3, 2]}, "note": "falta o primeiro"},
        {"args": {"n": 6, "shelf": [6, 5, 4, 2, 1]}, "note": "ordem decrescente"},
    ]
    for _ in range(8):
        n = rng.randint(2, 300)
        books = list(range(1, n + 1))
        books.remove(rng.randint(1, n))
        rng.shuffle(books)
        cases.append({"args": {"n": n, "shelf": books}})
    n = 30000
    books = list(range(1, n + 1))
    books.remove(rng.randint(1, n))
    rng.shuffle(books)
    cases.append({"args": {"n": n, "shelf": books}, "note": "máximo", "skip_brute": True})
    return cases
