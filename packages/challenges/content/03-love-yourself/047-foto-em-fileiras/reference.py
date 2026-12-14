from collections import deque


def photo_rows(root: Optional[TreeNode]) -> list[list[int]]:
    if root is None:
        return []
    rows, q = [], deque([root])
    while q:
        row = []
        for _ in range(len(q)):
            node = q.popleft()
            row.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        rows.append(row)
    return rows
