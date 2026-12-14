def generations(root: Optional[TreeNode]) -> int:
    level, depth = ([root] if root else []), 0
    while level:
        depth += 1
        level = [c for n in level for c in (n.left, n.right) if c]
    return depth
