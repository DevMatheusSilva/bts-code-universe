# Força-bruta independente: junta os valores e ordena.
def merge_playlists(a, b):
    vals = []
    for node in (a, b):
        while node:
            vals.append(node.val)
            node = node.next
    vals.sort()
    head = None
    for v in reversed(vals):
        head = ListNode(v, head)
    return head
