def generate(rng):
    cases = [{"args": {"n": n}} for n in [2, 5, 6, 7, 8]]
    cases += [{"args": {"n": n}, "skip_brute": True} for n in [9, 10, 11]]
    return cases
