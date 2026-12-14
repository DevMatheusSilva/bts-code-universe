# Força-bruta: conta com list.count e ordena tudo.
def top_requests(requests, k):
    distinct = sorted(set(requests))
    counts = {s: requests.count(s) for s in distinct}
    return sorted(distinct, key=lambda s: (-counts[s], s))[:k]
