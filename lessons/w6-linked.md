Arrays store items side by side, which gives fast indexing but slow insertion in the middle. **Linked lists** make the opposite trade-off. **Stacks** and **queues** are *abstract data types* (ADTs): they're defined by their operations, not their implementation, and they appear everywhere from browser history to the call stack.

## Linked lists

Each **node** holds a value and a pointer to the next node:

```text
head → [3 | •] → [7 | •] → [9 | None]
```

```python
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

class LinkedList:
    def __init__(self):
        self.head = None
        self.size = 0

    def push_front(self, value):          # O(1)
        self.head = Node(value, self.head)
        self.size += 1

    def find(self, value):                # O(n): must walk the chain
        node = self.head
        while node is not None:
            if node.value == value:
                return node
            node = node.next
        return None

    def remove(self, value):              # O(n) to find, O(1) to unlink
        prev, node = None, self.head
        while node is not None and node.value != value:
            prev, node = node, node.next
        if node is None:
            return False
        if prev is None:
            self.head = node.next         # removing the head is a special case
        else:
            prev.next = node.next         # skip over the node
        self.size -= 1
        return True

    def __iter__(self):
        node = self.head
        while node:
            yield node.value
            node = node.next
```

In C (week 5 style), a node is a struct allocated with malloc:

```c
typedef struct node
{
    int value;
    struct node *next;
} node;

node *n = malloc(sizeof(node));
n->value = 3;
n->next = list;     // point to the old first node
list = n;           // the new node becomes the head
```

…and you must `free` every node when you're done, walking the list with a temporary pointer so you don't lose the rest of it.

### Array vs linked list

| Operation | Dynamic array | Linked list |
|---|---|---|
| Get the i-th item | **O(1)** | O(n) |
| Insert or delete at the front | O(n) | **O(1)** |
| Insert after a known node | O(n) | **O(1)** |
| Append at the end | O(1) amortized | O(1) with a tail pointer |
| Memory | compact, cache-friendly | extra pointer per item, scattered |

A **doubly linked list** adds a `prev` pointer, so you can remove a node in O(1) given just the node. It's used in LRU caches and in your editor's undo history.

## Stacks: last in, first out (LIFO)

Think of a stack of plates. The operations are `push` (add on top), `pop` (remove from the top) and `peek`. All are O(1).

```python
stack = []
stack.append(1)    # push
stack.append(2)
stack.pop()        # 2: last in, first out
```

Stacks are everywhere: the **call stack** (week 5), undo/redo, the browser Back button, and depth-first search (week 7).

### Classic use: balanced brackets

```python
def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack            # leftover openers mean unbalanced

balanced("{[()]}")   # True
balanced("([)]")     # False
```

Your code editor and Python's own parser do exactly this.

## Queues: first in, first out (FIFO)

Like a line at a shop: `enqueue` at the back, `dequeue` from the front.

```python
from collections import deque
q = deque()
q.append("a")      # enqueue
q.append("b")
q.popleft()        # 'a': first in, first out, O(1)
```

:::warn
Don't use `list.pop(0)` as a queue. It's O(n). `deque` is O(1) at both ends.
:::

Queues are used for print jobs, web server request handling, message queues and **breadth-first search** (week 7).

## ADT vs data structure

"Stack" says *what* operations exist. You can implement it with a dynamic array *or* a linked list, and both give O(1) push and pop. Separating the interface from the implementation is the abstraction idea from week 4 again.

:::takeaways
- Linked lists: O(1) insertion and removal at known positions, O(n) access by index.
- Stack = LIFO (list append and pop). Queue = FIFO (`deque` append and popleft).
- Brackets, undo and the call stack use stacks. Scheduling and BFS use queues.
- An ADT defines operations. Many data structures can implement it.
:::

## Check yourself

??? Why is reading the 1000th item of a linked list O(n)?
There's no arithmetic shortcut. You must follow 999 next-pointers from the head.

??? Which ADT suits a browser's Back button, and why?
A stack. The most recently visited page is the first one you go back to.

??? What does `balanced("(()")` return?
False. One "(" is left on the stack at the end.
