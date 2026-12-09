BFS finds the path with the **fewest edges**, but on a road map the edges have **weights** (kilometres or minutes). Three short roads may beat one long one. **Dijkstra's algorithm** (1956, reportedly designed in 20 minutes at a café) finds the cheapest paths when all weights are non-negative.

## The idea

Keep a tentative distance for every vertex: 0 for the start, ∞ for the rest. Repeatedly:

1. Take the **unfinished vertex with the smallest tentative distance** (use a min-heap!). Its distance is now **final**.
2. **Relax** each outgoing edge: if going through this vertex gives a neighbor a shorter distance, update it.

Why can the closest vertex be finalized? Any other route to it would have to pass through a vertex that's at least as far away, and then add non-negative edges, so it can't be shorter.

## Code

```python
import heapq

def dijkstra(graph, start):
    """graph: {u: [(v, weight), ...]}. Returns (dist, prev)."""
    dist = {start: 0}
    prev = {start: None}
    heap = [(0, start)]
    done = set()
    while heap:
        d, u = heapq.heappop(heap)
        if u in done:
            continue                     # stale heap entry: we already finalized u
        done.add(u)
        for v, w in graph.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd             # relax the edge
                prev[v] = u
                heapq.heappush(heap, (nd, v))
    return dist, prev

def path_to(prev, goal):
    path = []
    while goal is not None:
        path.append(goal)
        goal = prev.get(goal)
    return path[::-1]
```

Instead of a "decrease-key" operation, we push duplicates and skip stale entries. It's simple and fast in practice.

## Worked example

```python
roads = {
    "A": [("B", 4), ("C", 1)],
    "C": [("B", 2), ("D", 7)],
    "B": [("D", 1)],
    "D": [],
}
dist, prev = dijkstra(roads, "A")
dist["D"]            # 4
path_to(prev, "D")   # ['A', 'C', 'B', 'D']   (1 + 2 + 1 = 4 beats A→B→D = 5)
```

| Step | Pop | Finalized | Updates |
|---|---|---|---|
| 1 | A (0) | A | B=4, C=1 |
| 2 | C (1) | C | B=min(4, 1+2)=3, D=8 |
| 3 | B (3) | B | D=min(8, 3+1)=4 |
| 4 | D (4) | D | none |

## Complexity

With a binary heap it's **O((V + E) log V)**. A map with 10⁶ junctions is handled in about a second.

## When Dijkstra fails: negative edges

```text
A → B  (2)
A → C  (3)
C → B  (−2)
```

Dijkstra finalizes B at distance 2, but A→C→B costs 1. A negative edge breaks the "nothing can be shorter later" argument. Use **Bellman–Ford** instead: O(V·E), it handles negative edges and also detects negative cycles.

## Related algorithms

| Problem | Algorithm |
|---|---|
| Unweighted shortest path | BFS, O(V + E) |
| Non-negative weights | Dijkstra, O((V + E) log V) |
| Negative weights | Bellman–Ford, O(V·E) |
| All pairs, small graphs | Floyd–Warshall, O(V³) |
| One target plus a good distance estimate | **A\***: Dijkstra plus a heuristic that guides the search toward the goal. Used in games and maps. |

## Modelling is half the job

Many problems don't look like graphs at first: word ladders (cold → cord → card → ward → warm), currency exchange, puzzle states, flight connections with layover times. Ask yourself: *what are the vertices? What are the edges? What do the weights mean?* Then pick an algorithm from the table.

:::takeaways
- Dijkstra: pop the closest unfinished vertex from a min-heap, then relax its edges.
- It works only with non-negative weights. Use Bellman–Ford for negative ones.
- O((V + E) log V) with a heap. Record `prev` to rebuild the path.
- Turn problems into graphs: define vertices, edges and weights.
:::

## Check yourself

??? Why do we skip a popped vertex that's already in `done`?
It's a stale duplicate entry. A shorter distance was already finalized.

??? With all edge weights equal to 1, what does Dijkstra reduce to?
Essentially BFS. Distance is then just the number of edges.

??? Why can a negative edge break Dijkstra?
A vertex finalized early could later be reached more cheaply through the negative edge, which breaks the guarantee.
