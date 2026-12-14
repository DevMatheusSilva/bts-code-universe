import heapq


def makeup_order(arrivals: list[int], durations: list[int]) -> list[int]:
    people = sorted(range(len(arrivals)), key=lambda i: (arrivals[i], i))
    heap, order, t, k = [], [], 0, 0
    while len(order) < len(people):
        while k < len(people) and arrivals[people[k]] <= t:
            i = people[k]
            heapq.heappush(heap, (durations[i], arrivals[i], i))
            k += 1
        if not heap:
            t = arrivals[people[k]]
            continue
        d, _, i = heapq.heappop(heap)
        order.append(i)
        t += d
    return order
