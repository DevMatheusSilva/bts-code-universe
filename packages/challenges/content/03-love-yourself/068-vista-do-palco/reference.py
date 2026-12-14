def side_camera(root: Optional[TreeNode]) -> list[int]:
    view, level = [], ([root] if root else [])
    while level:
        view.append(level[-1].val)
        level = [c for n in level for c in (n.left, n.right) if c]
    return view
