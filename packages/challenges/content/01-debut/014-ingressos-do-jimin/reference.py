def sold_out_order(capacity: dict[str, int], sections: list[str], amounts: list[int]) -> list[str]:
    left = dict(capacity)
    order = []
    for section, amount in zip(sections, amounts):
        if section in left and left[section] >= amount:
            left[section] -= amount
            if left[section] == 0:
                order.append(section)
    return order
