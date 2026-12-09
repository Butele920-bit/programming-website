**Dynamic programming (DP)** sounds scary, but it's what you did with memoized `fib` in week 3: **solve each subproblem once, store the answer, and reuse it**. It turns exponential algorithms into polynomial ones, and it's the most common topic in hard interview questions.

## When does DP apply?

1. **Optimal substructure**: the best answer can be built from the best answers to smaller subproblems.
2. **Overlapping subproblems**: the same subproblems come up again and again.

If subproblems don't overlap (as in merge sort), it's plain divide and conquer.

## The 5-step recipe

1. **Define the subproblem** in words: "`dp[i]` = the number of ways to reach step i".
2. **Recurrence**: how `dp[i]` depends on smaller subproblems.
3. **Base cases**.
4. **Order**: compute subproblems so their dependencies are ready (or use memoization).
5. **Answer**: which subproblem holds the final result?

Most of the difficulty is in step 1.

## Example 1: climbing stairs

You can climb 1 or 2 steps at a time. How many ways are there to climb n steps?

- Subproblem: `ways[i]` = the number of ways to reach step i.
- Recurrence: the last move was 1 step (from i−1) or 2 steps (from i−2), so `ways[i] = ways[i−1] + ways[i−2]`.
- Base cases: `ways[0] = 1` and `ways[1] = 1`.

```python
def climb(n):
    ways = [0] * (n + 1)
    ways[0] = ways[1] = 1
    for i in range(2, n + 1):           # bottom-up "tabulation"
        ways[i] = ways[i - 1] + ways[i - 2]
    return ways[n]
```

That's O(n) instead of O(2ⁿ). (It's Fibonacci in disguise.)

## Memoization vs tabulation

- **Top-down (memoization)**: write the natural recursion and add a cache (`@lru_cache`). Only the needed subproblems are computed, and it's easy to write.
- **Bottom-up (tabulation)**: fill a table in dependency order with loops. There's no recursion-depth limit, and it's often easier to reduce memory.

Both have the same complexity: **(number of subproblems) × (work per subproblem)**.

## Example 2: coin change (fewest coins)

Given coins `[1, 5, 12]`, what's the fewest number of coins that makes 15? Greedy (12 + 1 + 1 + 1 = 4 coins) is wrong: 5 + 5 + 5 = 3 coins.

```python
def min_coins(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount            # dp[a] = fewest coins that make a
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1    # use coin c last
    return dp[amount] if dp[amount] != INF else -1
```

That's O(amount × number of coins). The insight: whatever the optimal solution looks like, its last coin is *some* c, and the rest must be an optimal solution for `a − c`.

## Example 3: longest common subsequence (LCS)

What's the longest sequence of characters that appears in order (not necessarily side by side) in both strings? This is the core of `diff` and Git!

- Subproblem: `L[i][j]` = the LCS length of `a[:i]` and `b[:j]`.
- Recurrence: if `a[i-1] == b[j-1]`, then `L[i][j] = L[i-1][j-1] + 1`. Otherwise `L[i][j] = max(L[i-1][j], L[i][j-1])`.

```python
def lcs(a, b):
    L = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                L[i][j] = L[i - 1][j - 1] + 1
            else:
                L[i][j] = max(L[i - 1][j], L[i][j - 1])
    return L[-1][-1]

lcs("ABCBDAB", "BDCABA")   # 4  ("BCBA")
```

That's O(len(a) × len(b)). Walk back through the table to recover the subsequence itself.

## Example 4: 0/1 knapsack

Items have weights and values, and the bag holds weight W. Each item is used at most once. What's the maximum value?

```python
def knapsack(items, W):            # items: [(weight, value), ...]
    best = [0] * (W + 1)           # best[w] = max value with capacity w
    for wt, val in items:
        for w in range(W, wt - 1, -1):     # go BACKWARD so each item is used once
            best[w] = max(best[w], best[w - wt] + val)
    return best[W]
```

That's O(n × W). For each item and each capacity, the choice is: **skip** the item, or **take** it and add its value to the best answer for the remaining capacity. The backward loop is a subtle detail: going forward would let the same item be reused.

:::tip
Practise by drawing the table on paper for a tiny input. If you can fill it by hand, you can code it.
:::

:::takeaways
- DP = optimal substructure + overlapping subproblems, solved once each.
- Recipe: define the subproblem → recurrence → base cases → order → answer.
- Memoization (top-down) and tabulation (bottom-up) have the same complexity.
- Time = number of subproblems × work per subproblem.
:::

## Check yourself

??? Why does greedy fail for coin change with coins [1, 5, 12] and amount 15?
Greedy picks 12 first and needs 1 + 1 + 1 (4 coins). 5 + 5 + 5 uses only 3.

??? What's the time complexity of LCS for strings of lengths m and n?
O(m × n): one constant-time table cell per (i, j) pair.

??? In the 1-D knapsack, why iterate capacities from high to low?
So that `best[w − wt]` still holds the value from *before* this item, which ensures each item is used at most once.
