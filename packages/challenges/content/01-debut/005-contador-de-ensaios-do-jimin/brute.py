# Força-bruta: recalcula a soma do zero para cada dia (O(n²)).
def goal_day(reps, goal):
    for d in range(1, len(reps) + 1):
        if sum(reps[:d]) >= goal:
            return d
    return -1
