def generate(rng):
    cases = [
        {"args": {"ops": []}, "note": "vazio"},
        {"args": {"ops": ["add 5"]}, "note": "um add"},
        {"args": {"ops": ["add 1", "add 2", "undo", "undo", "redo", "redo", "redo"]}, "note": "redo completo"},
        {"args": {"ops": ["add 1", "undo", "add 2", "redo"]}, "note": "add apaga redo"},
    ]
    for _ in range(10):
        ops = []
        for _ in range(rng.randint(1, 60)):
            r = rng.random()
            ops.append("undo" if r < 0.3 else "redo" if r < 0.5 else "add %d" % rng.randint(1, 100))
        cases.append({"args": {"ops": ops}})
    ops = []
    for _ in range(30000):
        r = rng.random()
        ops.append("undo" if r < 0.3 else "redo" if r < 0.45 else "add %d" % rng.randint(1, 10000))
    cases.append({"args": {"ops": ops}, "note": "máximo", "skip_brute": True})
    return cases
