from collections import Counter


def shopping_priority(lists: list[list[str]], k: int) -> list[str]:
    mentions = Counter()
    for member_list in lists:
        mentions.update(set(member_list))
    chosen = [item for item, c in mentions.items() if c >= k]
    return sorted(chosen, key=lambda item: (-mentions[item], item))
