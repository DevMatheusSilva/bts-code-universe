def elevator_trips(weights: list[int], capacity: int) -> int:
    trips, load = 0, 0
    for w in weights:
        if trips == 0 or load + w > capacity:
            trips += 1
            load = w
        else:
            load += w
    return trips
