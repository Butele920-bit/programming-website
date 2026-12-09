Lists are linear: every item has one item after it. A **tree** branches. Each node can have several children. Trees model hierarchies (folders, the HTML DOM, company org charts), and a **binary search tree** gives you fast search, insert and delete while also keeping the data sorted.

## Vocabulary

```text
            8          ← root (no parent)
          /   \
         3     10      ← 3 is the parent of 1 and 6
        / \      \
       1   6      14   ← 1, 6 and 14 are leaves (no children)
          / \    /
         4   7  13
```

- **Binary tree**: each node has at most 2 children (left, right).
- **Height**: the number of edges on the longest path from the root to a leaf (here, 3).
- **Subtree**: any node together with all its descendants. Every subtree is itself a tree, which is why trees are naturally **recursive**.

## Binary search tree (BST)

The BST property says that, for every node, **everything in its left subtree is smaller and everything in its right subtree is larger**.

```python
class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

def insert(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    return node                      # duplicates are ignored

def search(node, key):
    while node and node.key != key:
        node = node.left if key < node.key else node.right
    return node
```

Each step goes down one level, so search and insert cost **O(height)**.

## Height is everything

- A **balanced** tree with n nodes has height ≈ log₂ n, giving O(log n) operations. A million keys means about 20 steps.
- Insert already-sorted keys (1, 2, 3, 4…) and every node goes to the right. The tree becomes a linked list with height n, so operations are **O(n)**.

**Self-balancing** trees (AVL trees, red-black trees) rotate nodes after inserts to keep the height O(log n). Databases use a related structure, the **B-tree**, for their indexes (week 10).

## Traversals

```python
def inorder(n):       # left, node, right → keys in SORTED order!
    if n:
        yield from inorder(n.left)
        yield n.key
        yield from inorder(n.right)

def preorder(n):      # node, left, right → useful for copying or serializing a tree
    if n:
        yield n.key
        yield from preorder(n.left)
        yield from preorder(n.right)

def postorder(n):     # left, right, node → useful for deleting or computing sizes
    if n:
        yield from postorder(n.left)
        yield from postorder(n.right)
        yield n.key
```

For the tree above: inorder = 1 3 4 6 7 8 10 13 14, and preorder = 8 3 1 6 4 7 10 14 13.

**Level-order** (breadth-first) visits the tree level by level and uses a **queue**:

```python
from collections import deque
def level_order(root):
    q = deque([root] if root else [])
    while q:
        n = q.popleft()
        yield n.key
        if n.left:  q.append(n.left)
        if n.right: q.append(n.right)
```

## Height, recursively

```python
def height(n):
    if n is None:
        return -1                    # an empty tree; a single node then has height 0
    return 1 + max(height(n.left), height(n.right))
```

Almost every tree function has this shape: **handle None, recurse on the children, combine the results**.

## Deleting from a BST (the tricky one)

There are three cases:
1. **A leaf**: just remove it.
2. **One child**: replace the node with its child.
3. **Two children**: find the **in-order successor** (the smallest key in the right subtree), copy its key into this node, then delete the successor from the right subtree. The successor has no left child, so that deletion is case 1 or 2.

```python
def delete(n, key):
    if n is None:
        return None
    if key < n.key:
        n.left = delete(n.left, key)
    elif key > n.key:
        n.right = delete(n.right, key)
    else:
        if n.left is None:  return n.right
        if n.right is None: return n.left
        succ = n.right
        while succ.left:
            succ = succ.left
        n.key = succ.key
        n.right = delete(n.right, succ.key)
    return n
```

:::takeaways
- Trees are recursive: a node plus subtrees. Handle None, recurse, combine.
- BST: left < node < right. Operations cost O(height).
- Balanced height is log n. Sorted inserts give height n (the worst case).
- An inorder traversal of a BST yields sorted keys. Level-order uses a queue.
:::

## Check yourself

??? What's the inorder traversal of a BST built by inserting 5, 2, 8, 1?
1 2 5 8. Inorder of a BST is always sorted.

??? What shape does a BST have after inserting 1, 2, 3, 4, 5 in order?
A right-leaning chain (like a linked list) of height 4, so searches are O(n).

??? When deleting a node with two children, why use the in-order successor?
It's the next larger key, so putting it in the node's place keeps the BST property.
