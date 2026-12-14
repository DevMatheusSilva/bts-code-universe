def find_missing_book(n: int, shelf: list[int]) -> int:
    return n * (n + 1) // 2 - sum(shelf)
