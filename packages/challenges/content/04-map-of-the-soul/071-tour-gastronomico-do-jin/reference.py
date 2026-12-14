def best_food_tour(flavor: list[int]) -> int:
    take, skip = 0, 0
    for f in flavor:
        take, skip = skip + f, max(take, skip)
    return max(take, skip)
