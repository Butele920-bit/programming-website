Python's `dict` and `set` give O(1) average lookups. In this lesson you'll see exactly how, and build a **hash table** yourself (CS50's Speller asks you to do it in C, as fast as you can).

## The idea

Use an **array of buckets**. To store a key:

1. Compute `h = hash(key)`, a number derived from the key.
2. Compute `index = h % number_of_buckets`.
3. Store the key there.

To look it up, do the same computation and go **straight** to that bucket. There's no searching, as long as each bucket holds only a few items.

## Hash functions

A good hash function is:
- **Deterministic**: the same key always gives the same hash.
- **Fast** to compute.
- **Uniform**: it spreads keys evenly across the buckets.

A bad one: the first letter of a word. Everything starting with "s" lands in the same bucket. A good classic for strings is **djb2**:

```c
unsigned long hash(const char *word)
{
    unsigned long h = 5381;
    int c;
    while ((c = *word++))
    {
        h = ((h << 5) + h) + tolower(c);   // h * 33 + c
    }
    return h;
}
```

`h << 5` shifts the bits left by 5, which is multiplying by 32. Every character affects the result, and similar words get very different hashes.

## Collisions are unavoidable

With more possible keys than buckets, two keys *will* map to the same index. That's the **pigeonhole principle**. There are two main fixes.

### 1. Separate chaining

Each bucket holds a **linked list** (week 6!) of every key that hashed there.

```python
class HashSet:
    def __init__(self, buckets=8):
        self.table = [[] for _ in range(buckets)]   # NOT [[]] * buckets (week 3!)
        self.count = 0

    def _bucket(self, key):
        return self.table[hash(key) % len(self.table)]

    def add(self, key):
        b = self._bucket(key)
        if key not in b:
            b.append(key)
            self.count += 1
            if self.count / len(self.table) > 0.75:  # load factor too high?
                self._resize()

    def __contains__(self, key):
        return key in self._bucket(key)

    def _resize(self):
        old = [k for bucket in self.table for k in bucket]
        self.table = [[] for _ in range(len(self.table) * 2)]
        self.count = 0
        for k in old:
            self.add(k)          # re-hash into the bigger table
```

### 2. Open addressing (linear probing)

All keys live in the array itself. If the slot is taken, try the next one, and the next… Lookups follow the same probe sequence. It's cache-friendly, but deletion is tricky and performance drops sharply once the table is nearly full. Python's dict uses a form of open addressing.

## Load factor and resizing

The **load factor** α = items ÷ buckets is the average chain length. With a good hash function:

- Lookups take O(1 + α).
- Keep α below about 0.75 by **doubling** the table and re-inserting everything when it gets too high. Each resize is O(n), but as with dynamic arrays it's **amortized O(1)** per insertion.

If you never resize, α grows with n and lookups degrade toward O(n).

## Worst case

If every key collides (a terrible hash function, or an attacker choosing keys on purpose), the table becomes one long list: **O(n)**. That's why Python randomizes string hashes each run (`PYTHONHASHSEED`), which defends against "hash flooding" attacks.

## Why keys must be immutable

If a key changed after insertion, its hash would change, but it would still sit in the *old* bucket, lost forever. Hence `TypeError: unhashable type: 'list'` (week 3). If you write `__eq__` for a class, objects that are equal **must** have equal hashes.

## Making Speller fast

- Choose a bucket count around the size of the dictionary (about 143,000 words) or larger, so chains are short.
- Hash case-insensitively, because the dictionary is lowercase.
- Track the word count as you load, so `size()` is O(1).
- Free every node in `unload()`, and confirm it with Valgrind.

:::takeaways
- Hash → index → bucket: O(1) average lookup.
- Collisions are resolved by chaining (lists in buckets) or by probing.
- Keep the load factor low by doubling and re-hashing: amortized O(1).
- The worst case is O(n). Keys must be immutable, and equal keys need equal hashes.
:::

## Check yourself

??? What is the load factor of a table with 600 items in 800 buckets?
0.75.

??? Why is "first letter of the word" a poor hash function?
It produces at most 26 values and spreads keys unevenly, so chains become long.

??? After resizing a table from 8 to 16 buckets, why must every key be re-inserted?
Each key's index is hash % buckets, so changing the bucket count changes where keys belong.
