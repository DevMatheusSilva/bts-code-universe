def remaining_stock(delivered: list[str], drunk: list[str]) -> dict[str, int]:
    stock = {}
    for flavor in delivered:
        stock[flavor] = stock.get(flavor, 0) + 1
    for flavor in drunk:
        if stock.get(flavor, 0) > 0:
            stock[flavor] -= 1
    return {flavor: count for flavor, count in stock.items() if count > 0}
