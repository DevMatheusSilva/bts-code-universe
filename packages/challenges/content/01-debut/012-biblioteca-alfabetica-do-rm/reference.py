ARTICLES = {"the", "a", "an", "o", "os", "as"}


def catalog_key(title):
    low = title.lower()
    parts = low.split(" ", 1)
    if len(parts) == 2 and parts[0] in ARTICLES:
        return parts[1]
    return low


def catalog_order(titles: list[str]) -> list[str]:
    return sorted(titles, key=catalog_key)
