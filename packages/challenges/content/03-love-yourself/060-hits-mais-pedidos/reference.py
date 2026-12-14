import heapq
from collections import Counter


def top_requests(requests: list[str], k: int) -> list[str]:
    cnt = Counter(requests)
    return heapq.nsmallest(k, cnt, key=lambda s: (-cnt[s], s))
