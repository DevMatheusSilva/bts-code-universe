from collections import Counter


def normalize(text):
    return text.replace(" ", "").lower()


def count_tribute_banners(target: str, banners: list[str]) -> int:
    signature = Counter(normalize(target))
    return sum(1 for b in banners if Counter(normalize(b)) == signature)
