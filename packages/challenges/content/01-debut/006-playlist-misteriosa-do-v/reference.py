def compress_humming(hum: str) -> str:
    if not hum:
        return ""
    parts = []
    current, count = hum[0], 1
    for ch in hum[1:]:
        if ch == current:
            count += 1
        else:
            parts.append(current + str(count))
            current, count = ch, 1
    parts.append(current + str(count))
    return "".join(parts)
