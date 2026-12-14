from collections import defaultdict, deque


def ladder_length(begin: str, end: str, words: list[str]) -> int:
    if end not in set(words):
        return 0
    L = len(begin)
    buckets = defaultdict(list)
    for w in words:
        for i in range(L):
            buckets[w[:i] + "*" + w[i + 1:]].append(w)
    dist = {begin: 1}
    q = deque([begin])
    while q:
        w = q.popleft()
        if w == end:
            return dist[w]
        for i in range(L):
            key = w[:i] + "*" + w[i + 1:]
            for nxt in buckets[key]:
                if nxt not in dist:
                    dist[nxt] = dist[w] + 1
                    q.append(nxt)
            buckets[key] = []
    return 0
