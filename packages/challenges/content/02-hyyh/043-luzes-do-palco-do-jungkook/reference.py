def light_sequence(n: int) -> list[int]:
    if n == 0:
        return [0]
    prev = light_sequence(n - 1)
    high = 1 << (n - 1)
    return prev + [x | high for x in reversed(prev)]
