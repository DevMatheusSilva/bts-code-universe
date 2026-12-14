def fewest_tokens(coins: list[int], amount: int) -> int:
    INF = float("inf")
    best = [0] + [INF] * amount
    for v in range(1, amount + 1):
        b = INF
        for c in coins:
            if c <= v and best[v - c] + 1 < b:
                b = best[v - c] + 1
        best[v] = b
    return best[amount] if best[amount] != INF else -1
