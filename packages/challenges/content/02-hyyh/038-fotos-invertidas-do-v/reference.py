def flashback_album(head: ListNode, left: int, right: int) -> ListNode:
    dummy = ListNode(0, head)
    before = dummy
    for _ in range(left - 1):
        before = before.next
    start = before.next
    prev, cur = None, start
    for _ in range(right - left + 1):
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    before.next = prev
    start.next = cur
    return dummy.next
