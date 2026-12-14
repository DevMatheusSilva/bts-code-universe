def out_of_place(heights: list[int]) -> int:
    expected = sorted(heights)
    return sum(1 for a, b in zip(heights, expected) if a != b)
