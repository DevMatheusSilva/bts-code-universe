# Força-bruta independente: copia os valores numa lista Python e reconstrói nós novos.
def reverse_playlist(head):
    vals = []
    while head:
        vals.append(head.val)
        head = head.next
    new_head = None
    for v in vals:
        new_head = ListNode(v, new_head)
    return new_head
