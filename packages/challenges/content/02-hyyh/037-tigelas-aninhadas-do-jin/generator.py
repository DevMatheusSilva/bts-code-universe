import json


def build(rng, depth, max_depth, budget):
    items = []
    for _ in range(rng.randint(0, 4)):
        if budget[0] <= 0:
            break
        budget[0] -= 1
        if depth < max_depth and rng.random() < 0.4:
            items.append(build(rng, depth + 1, max_depth, budget))
        else:
            items.append(rng.randint(-100, 100))
    return items


def dump(x):
    return json.dumps(x, separators=(",", ":"))


def generate(rng):
    cases = [
        {"args": {"bowl": "[]"}, "note": "vazia"},
        {"args": {"bowl": "[[[[]]]]"}, "note": "só tigelas vazias"},
        {"args": {"bowl": "[-100]"}, "note": "negativo"},
        {"args": {"bowl": dump([[[[[[[[[[7]]]]]]]]]])}, "note": "fundo"},
    ]
    seen = {c["args"]["bowl"] for c in cases}
    while len(cases) < 14:
        text = dump(build(rng, 1, rng.randint(1, 6), [rng.randint(3, 40)]))
        if text not in seen:
            seen.add(text)
            cases.append({"args": {"bowl": text}})
    deep = 7
    for _ in range(49):
        deep = [rng.randint(-100, 100), deep]
    cases.append({"args": {"bowl": dump(deep)}, "note": "profundidade 50"})
    big = build(rng, 1, 8, [4000])
    while len(dump(big)) < 15000:
        big.append(build(rng, 2, 8, [400]))
    cases.append({"args": {"bowl": dump(big)}, "note": "grande", "skip_brute": True})
    return cases
