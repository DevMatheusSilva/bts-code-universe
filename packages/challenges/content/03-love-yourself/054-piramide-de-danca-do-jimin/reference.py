def is_balanced_formation(root: Optional[TreeNode]) -> bool:
    height = {None: 0}
    stack = [(root, False)] if root else []
    while stack:
        node, ready = stack.pop()
        if ready:
            hl, hr = height[node.left], height[node.right]
            if abs(hl - hr) > 1:
                return False
            height[node] = 1 + max(hl, hr)
        else:
            stack.append((node, True))
            if node.left:
                stack.append((node.left, False))
            if node.right:
                stack.append((node.right, False))
    return True
