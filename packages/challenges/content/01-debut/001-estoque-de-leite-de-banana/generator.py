FLAVORS = ["banana", "morango", "melao", "chocolate", "baunilha", "cafe", "uva", "coco"]


def rand_list(rng, n, pool):
    return [rng.choice(pool) for _ in range(n)]


def generate(rng):
    cases = [
        {"args": {"delivered": [], "drunk": []}, "note": "tudo vazio"},
        {"args": {"delivered": ["banana"], "drunk": []}, "note": "nada bebido"},
        {"args": {"delivered": [], "drunk": ["banana", "uva"]}, "note": "geladeira vazia"},
        {"args": {"delivered": ["banana", "banana"], "drunk": ["banana", "banana", "banana"]}, "note": "beber mais do que existe"},
        {"args": {"delivered": ["a", "b", "c"], "drunk": ["c", "b", "a"]}, "note": "tudo bebido"},
        {"args": {"delivered": ["banana", "uva"], "drunk": ["uva", "uva", "banana", "melao"]}, "note": "sabores inexistentes"},
        {"args": {"delivered": ["z" * 20, "z" * 20], "drunk": ["z" * 20]}, "note": "nome com 20 letras"},
    ]
    for _ in range(8):
        pool = FLAVORS[: rng.randint(1, len(FLAVORS))]
        cases.append({"args": {"delivered": rand_list(rng, rng.randint(0, 40), pool), "drunk": rand_list(rng, rng.randint(0, 40), FLAVORS)}})
    # Grandes: força-bruta (O(n·m)) pulada.
    cases.append({"args": {"delivered": rand_list(rng, 10000, FLAVORS), "drunk": rand_list(rng, 10000, FLAVORS)}, "note": "máximo", "skip_brute": True})
    cases.append({"args": {"delivered": ["banana"] * 10000, "drunk": ["banana"] * 9999}, "note": "um sabor, sobra 1", "skip_brute": True})
    return cases
