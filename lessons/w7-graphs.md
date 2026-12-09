A **graph** is a set of **vertices** (nodes) connected by **edges**. Road maps, social networks, the web, course prerequisites, dependencies between npm packages: all graphs. Two simple traversal algorithms, **BFS** and **DFS**, solve a remarkable number of problems.

## Kinds of graphs

- **Undirected** (friendship: A–B both ways) vs **directed** (following someone: A→B).
- **Weighted** (edges have costs, like road distances) vs **unweighted**.
- **Cyclic** vs **acyclic**. A directed acyclic graph is called a **DAG**.

## Representations

```python
# Adjacency list: each vertex maps to its neighbors. The usual choice.
graph = {
    "A": ["B", "C"],
    "B": ["A", "D"],
    "C": ["A", "D"],
    "D": ["B", "C", "E"],
    "E": ["D"],
}
```

| | Adjacency list | Adjacency matrix (V×V grid of 0/1) |
|---|---|---|
| Space | O(V + E) | O(V²) |
| "Is A connected to B?" | O(degree) | **O(1)** |
| List the neighbors | **O(degree)** | O(V) |

Most real graphs are **sparse** (few edges per vertex), so lists win.

## Breadth-first search (BFS): explore in rings

BFS visits everything 1 edge away, then 2 edges away, and so on, using a **queue**. In an unweighted graph it finds the **shortest path** (fewest edges).

```python
from collections import deque

def bfs_path(graph, start, goal):
    prev = {start: None}             # also serves as the "visited" set
    q = deque([start])
    while q:
        v = q.popleft()
        if v == goal:
            path = []
            while v is not None:     # walk back through prev to rebuild the path
                path.append(v)
                v = prev[v]
            return path[::-1]
        for w in graph[v]:
            if w not in prev:        # mark when ENQUEUED, not when dequeued
                prev[w] = v
                q.append(w)
    return None

bfs_path(graph, "A", "E")   # ['A', 'B', 'D', 'E']
```

Every vertex and edge is handled once, so it's **O(V + E)**.

## Depth-first search (DFS): go deep, then backtrack

DFS follows one path as far as possible before backing up. It uses a **stack**, or just recursion (the call stack!).

```python
def dfs(graph, v, visited=None):
    if visited is None:
        visited = set()
    visited.add(v)
    for w in graph[v]:
        if w not in visited:
            dfs(graph, w, visited)
    return visited
```

It's also O(V + E). DFS does **not** find shortest paths, but it's the tool for structure: connectivity, cycles and ordering.

:::warn
Forgetting the `visited` set makes BFS and DFS loop forever on any graph with a cycle.
:::

## Applications

**Connected components** (islands, friend groups): run DFS from each vertex you haven't visited yet. Each run discovers one component.

**Grids are graphs.** A maze cell is a vertex, and its up/down/left/right open neighbors are its edges:

```python
def neighbors(grid, r, c):
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] != "#":
            yield nr, nc
```

Plug this into BFS to get the shortest route through the maze.

**Topological sort** (an order for tasks with prerequisites, in a DAG): run DFS, add each vertex to a list *after* finishing all its descendants (postorder), then reverse the list. It's used by build tools, package managers and course planners.

**Cycle detection in a directed graph**: during DFS, track vertices on the *current path* ("in progress"). Reaching a vertex that's still in progress means a cycle, for example a circular dependency.

## BFS or DFS?

| Need | Use |
|---|---|
| Shortest path in an unweighted graph | **BFS** |
| Does a path exist? Connected components | Either |
| Topological order, cycle detection | **DFS** |
| Exploring all configurations (puzzles, backtracking) | **DFS** |

:::takeaways
- Graph = vertices + edges. Store sparse graphs as adjacency lists.
- BFS uses a queue and finds shortest paths in unweighted graphs.
- DFS uses a stack or recursion. It's good for cycles, components and topological sort.
- Both are O(V + E). Always track visited vertices.
:::

## Check yourself

??? Why does BFS find the fewest-edge path?
It explores in order of distance: every vertex at distance k is visited before any vertex at distance k+1.

??? In a 100×100 grid maze, what are V and E roughly?
V = 10,000 cells and E ≤ about 4 per cell, so BFS does roughly tens of thousands of steps.

??? What does topological sort require of the graph?
It must be a directed acyclic graph (DAG). With a cycle, no valid order exists.
