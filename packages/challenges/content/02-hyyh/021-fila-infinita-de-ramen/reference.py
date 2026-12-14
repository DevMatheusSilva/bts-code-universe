def hungry_left(queue_prefs: list[int], bowls: list[int]) -> int:
    want = [queue_prefs.count(0), queue_prefs.count(1)]
    for bowl in bowls:
        if want[bowl] == 0:
            return want[0] + want[1]
        want[bowl] -= 1
    return 0
