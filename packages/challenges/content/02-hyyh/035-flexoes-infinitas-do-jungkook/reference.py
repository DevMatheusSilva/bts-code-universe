def pushups_mod(base: int, days: int, mod: int) -> int:
    def power(e):
        if e == 0:
            return 1 % mod
        half = power(e // 2)
        result = half * half % mod
        if e % 2 == 1:
            result = result * base % mod
        return result

    return power(days)
