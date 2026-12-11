def missing_photocards(official: list[int], owned: list[int]) -> list[int]:
    have = set(owned)
    return [card for card in official if card not in have]
