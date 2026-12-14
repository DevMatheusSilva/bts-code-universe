def max_ramen_bowls(recipe: list[int], pantry: list[int]) -> int:
    return min(have // need for need, have in zip(recipe, pantry))
