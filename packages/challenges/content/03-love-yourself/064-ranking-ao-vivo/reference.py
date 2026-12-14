import heapq


def podium_cut(k: int, scores: list[int]) -> list[int]:
    heap, out = [], []
    for s in scores:
        if len(heap) < k:
            heapq.heappush(heap, s)
        elif s > heap[0]:
            heapq.heapreplace(heap, s)
        out.append(heap[0] if len(heap) == k else -1)
    return out
