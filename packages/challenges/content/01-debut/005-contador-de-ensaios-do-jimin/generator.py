def generate(rng):
    cases = [
        {"args": {"reps": [], "goal": 1}, "note": "caderninho vazio"},
        {"args": {"reps": [0, 0, 0], "goal": 1}, "note": "só zeros"},
        {"args": {"reps": [0, 0, 7], "goal": 7}, "note": "exatamente no último dia"},
        {"args": {"reps": [10000], "goal": 1}, "note": "primeiro dia"},
    ]
    for _ in range(10):
        reps = [rng.choice([0, rng.randint(0, 60)]) for _ in range(rng.randint(1, 80))]
        total = sum(reps)
        goal = rng.randint(1, max(1, total + rng.choice([-5, 0, 5, 30])))
        cases.append({"args": {"reps": reps, "goal": max(1, goal)}})
    big = [rng.randint(0, 10000) for _ in range(30000)]
    cases.append({"args": {"reps": big, "goal": sum(big) - 3}, "note": "máximo, perto do fim", "skip_brute": True})
    small = [rng.randint(0, 3) for _ in range(30000)]
    cases.append({"args": {"reps": small, "goal": 10 ** 9}, "note": "máximo, nunca atinge", "skip_brute": True})
    return cases
