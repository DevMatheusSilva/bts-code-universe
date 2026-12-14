# Força-bruta independente: recalcula o vendido de cada setor a partir do histórico aceito.
def sold_out_order(capacity, sections, amounts):
    accepted = []
    order = []
    for i in range(len(sections)):
        s, a = sections[i], amounts[i]
        if s not in capacity:
            continue
        sold = sum(amounts[j] for j in accepted if sections[j] == s)
        if capacity[s] - sold >= a:
            accepted.append(i)
            if capacity[s] - sold - a == 0:
                order.append(s)
    return order
