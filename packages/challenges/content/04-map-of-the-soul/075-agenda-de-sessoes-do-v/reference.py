def max_sessions(sessions: list[list[int]]) -> int:
    count, last_end = 0, float("-inf")
    for start, end in sorted(sessions, key=lambda s: s[1]):
        if start >= last_end:
            count += 1
            last_end = end
    return count
