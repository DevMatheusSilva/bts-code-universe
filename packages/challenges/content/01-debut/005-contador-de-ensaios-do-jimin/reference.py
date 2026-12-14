def goal_day(reps: list[int], goal: int) -> int:
    total = 0
    for day, count in enumerate(reps, start=1):
        total += count
        if total >= goal:
            return day
    return -1
