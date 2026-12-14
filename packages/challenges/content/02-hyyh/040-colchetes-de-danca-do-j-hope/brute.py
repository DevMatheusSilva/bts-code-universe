# Força-bruta independente: remove pares adjacentes repetidamente até não mudar mais.
def is_safe_choreo(moves):
    s = moves
    while True:
        t = s.replace("()", "").replace("[]", "").replace("{}", "")
        if t == s:
            return s == ""
        s = t
