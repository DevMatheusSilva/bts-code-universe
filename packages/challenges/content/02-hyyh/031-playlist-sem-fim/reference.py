def loop_size(next_song: list[int]) -> int:
    def step(i):
        return next_song[i] if i != -1 else -1

    slow = fast = 0
    while True:
        slow = step(slow)
        fast = step(step(fast))
        if fast == -1 or slow == -1:
            return 0
        if slow == fast:
            break
    size, cur = 1, next_song[slow]
    while cur != slow:
        cur = next_song[cur]
        size += 1
    return size
