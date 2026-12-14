# Força-bruta independente: converte para lista Python, fatia, e reconstrói.
def flashback_album(head, left, right):
    vals = []
    while head:
        vals.append(head.val)
        head = head.next
    vals[left - 1:right] = vals[left - 1:right][::-1]
    out = None
    for v in reversed(vals):
        out = ListNode(v, out)
    return out
