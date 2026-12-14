from bisect import bisect_left


def longest_growth(notes: list[int]) -> int:
    tails = []
    for x in notes:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
