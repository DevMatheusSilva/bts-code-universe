# Força-bruta independente: guarda todos os nós numa lista e indexa.
def center_dancer(head):
    nodes = []
    while head:
        nodes.append(head)
        head = head.next
    return nodes[len(nodes) // 2]
