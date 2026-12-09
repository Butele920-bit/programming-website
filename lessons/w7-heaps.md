Sometimes you don't need everything sorted. You just need to keep pulling out **the smallest (or most urgent) item**, fast, while new items keep arriving. That's a **priority queue**, and the **binary heap** implements it beautifully with nothing but an array.

## The heap property

A **min-heap** is a binary tree where:
1. Every parent ≤ its children, so **the minimum is always at the root**.
2. The tree is **complete**: every level is full except possibly the last, which fills from left to right.

```text
            1
          /   \
         3     2
        / \   /
       7   4 5
```

Note that siblings aren't ordered (3 and 2). A heap is "sorted enough" for its job, and that's why it's cheaper than sorting.

## Stored as an array

Because the tree is complete, you can store it level by level in a list, with no pointers:

```text
index:  0  1  2  3  4  5
value: [1, 3, 2, 7, 4, 5]
```

For the node at index i:
- left child = `2*i + 1`
- right child = `2*i + 2`
- parent = `(i - 1) // 2`

## Push: add at the end, then sift up

```python
def push(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i > 0:
        parent = (i - 1) // 2
        if heap[i] >= heap[parent]:
            break
        heap[i], heap[parent] = heap[parent], heap[i]   # swap upward
        i = parent
```

## Pop: take the root, move the last item to the top, sift down

```python
def pop(heap):
    top = heap[0]
    last = heap.pop()
    if heap:
        heap[0] = last
        i, n = 0, len(heap)
        while True:
            l, r, smallest = 2*i + 1, 2*i + 2, i
            if l < n and heap[l] < heap[smallest]: smallest = l
            if r < n and heap[r] < heap[smallest]: smallest = r
            if smallest == i:
                break
            heap[i], heap[smallest] = heap[smallest], heap[i]
            i = smallest
    return top
```

Both walk one root-to-leaf path, and a complete tree has height log n, so push and pop are **O(log n)**. Peeking at the minimum is **O(1)**.

## Python's heapq

```python
import heapq
h = []
heapq.heappush(h, 5)
heapq.heappush(h, 1)
heapq.heappush(h, 3)
heapq.heappop(h)            # 1
heapq.heapify(xs)           # turn a list into a heap in O(n)!
heapq.nsmallest(3, xs)
```

`heapq` is a **min**-heap. For a max-heap, push negated values (`-x`). For priorities, push tuples: `(priority, item)`.

## Heapsort

Heapify (O(n)), then pop n times (O(n log n)). It's O(n log n) in the worst case and in place, but in practice it's usually slower than merge sort or quicksort because of poor cache behavior.

## Top-k from a stream

To find the k largest numbers in a stream of a billion, don't sort a billion. Keep a **min-heap of size k**:

```python
def k_largest(stream, k):
    h = []
    for x in stream:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:                 # bigger than the smallest of our top k?
            heapq.heapreplace(h, x)    # pop the min and push x
    return sorted(h, reverse=True)
```

That's O(n log k) time and O(k) memory. For k = 10 and n = 10⁹, it's fast and uses almost no memory.

## Where heaps show up

- **Dijkstra's shortest paths** (next lessons) always expands the closest unvisited node.
- **Schedulers**: operating systems and job queues run the highest-priority task.
- **Merging k sorted lists**: keep one item per list in a heap.
- **Event simulations**: process events in time order.

:::takeaways
- Min-heap: parent ≤ children, complete tree, stored in an array.
- Children of i are at 2i+1 and 2i+2, and its parent is at (i−1)//2.
- push and pop are O(log n), peek is O(1), and heapify is O(n).
- For top-k from a stream, use a size-k min-heap: O(n log k).
:::

## Check yourself

??? In the heap array [1, 3, 2, 7, 4, 5], what are the children of 3?
3 is at index 1, so its children are at indexes 3 and 4: the values 7 and 4.

??? Why is a heap cheaper than keeping a fully sorted list?
Inserting into a sorted list is O(n) because items shift. A heap only fixes one path, which is O(log n).

??? How do you get max-heap behavior from heapq?
Push negated values and negate them again when you pop.
