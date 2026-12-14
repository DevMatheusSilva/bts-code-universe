def flavor_score(bowl: str) -> int:
    def parse(i, depth):
        total = 0
        while bowl[i] != "]":
            if bowl[i] == "[":
                inner, i = parse(i + 1, depth + 1)
                total += inner
            elif bowl[i] == ",":
                i += 1
            else:
                j = i + 1
                while bowl[j] not in ",]":
                    j += 1
                total += int(bowl[i:j]) * depth
                i = j
        return total, i + 1

    return parse(1, 1)[0]
