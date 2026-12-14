def split_snack_bill(prices: list[int]) -> list[int]:
    totals = [0] * 7
    for i, price in enumerate(prices):
        totals[i % 7] += price
    return totals
