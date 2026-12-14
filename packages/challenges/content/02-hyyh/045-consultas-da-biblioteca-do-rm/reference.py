from bisect import bisect_left, bisect_right


def count_in_ranges(pages: list[int], queries: list[list[int]]) -> list[int]:
    s = sorted(pages)
    return [bisect_right(s, hi) - bisect_left(s, lo) for lo, hi in queries]
