def walk_words(rng, start, steps, alphabet):
    w = start
    out = [w]
    for _ in range(steps):
        i = rng.randrange(len(w))
        w = w[:i] + rng.choice(alphabet) + w[i + 1:]
        out.append(w)
    return out


def generate(rng):
    cases = [
        {"args": {"begin": "a", "end": "c", "words": ["a", "b", "c"]}, "note": "uma letra"},
        {"args": {"begin": "hit", "end": "cog", "words": ["hot", "dot", "dog", "lot", "log", "cog"]}, "note": "clássico"},
        {"args": {"begin": "abc", "end": "abd", "words": ["abd"]}, "note": "vizinho direto"},
        {"args": {"begin": "aaa", "end": "bbb", "words": ["bbb"]}, "note": "sem caminho"},
    ]
    for _ in range(10):
        L = rng.randint(2, 4)
        alphabet = "abcdefgh"[: rng.randint(3, 8)]
        begin = "".join(rng.choice(alphabet) for _ in range(L))
        pool = set()
        for _ in range(rng.randint(1, 6)):
            pool.update(walk_words(rng, begin, rng.randint(2, 10), alphabet))
        for _ in range(rng.randint(0, 20)):
            pool.add("".join(rng.choice(alphabet) for _ in range(L)))
        pool.discard(begin)
        words = sorted(pool)
        if not words:
            words = ["".join(rng.choice(alphabet) for _ in range(L))]
        end = rng.choice(words)
        if end == begin:
            continue
        if rng.random() < 0.15:
            words = [w for w in words if w != end]
            words.append(end[::-1] if end[::-1] != begin else words[0])
            words = sorted(set(words))
        cases.append({"args": {"begin": begin, "end": end, "words": words}})
    alphabet = "abcdefghijklmnop"
    pool = set()
    begin = "lovesk"
    while len(pool) < 5000:
        pool.update(walk_words(rng, rng.choice(sorted(pool)) if pool else begin, 30, alphabet))
    pool.discard(begin)
    words = sorted(pool)[:5000]
    cases.append({"args": {"begin": begin, "end": words[-1], "words": words}, "note": "grande", "skip_brute": True})
    return cases
