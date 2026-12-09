Almost every real application stores its data in a **database**, and most databases speak **SQL** (Structured Query Language). SQL is *declarative*: you describe **what** data you want, and the database works out **how** to get it efficiently. It's one of the most valuable and long-lived skills in tech.

## Tables, rows, columns

A **relational database** stores data in tables:

```text
students                         enrollments
┌────┬───────┬──────┐            ┌────────────┬───────────┬───────┐
│ id │ name  │ year │            │ student_id │ course_id │ grade │
├────┼───────┼──────┤            ├────────────┼───────────┼───────┤
│ 1  │ Ana   │ 1    │            │ 1          │ 10        │ 91    │
│ 2  │ Ben   │ 2    │            │ 1          │ 11        │ 78    │
└────┴───────┴──────┘            │ 2          │ 10        │ 85    │
                                 └────────────┴───────────┴───────┘
```

- A **primary key** (`id`) uniquely identifies each row.
- A **foreign key** (`student_id`) refers to a primary key in another table. That's the *relation*.

Try everything below with SQLite: `sqlite3 school.db`, which is built into Python and macOS.

## Creating tables

```sql
CREATE TABLE students (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL,
    year  INTEGER CHECK (year BETWEEN 1 AND 4)
);

CREATE TABLE enrollments (
    student_id INTEGER REFERENCES students(id),
    course_id  INTEGER REFERENCES courses(id),
    grade      INTEGER,
    PRIMARY KEY (student_id, course_id)
);
```

**Constraints** (`NOT NULL`, `UNIQUE`, `CHECK`, foreign keys) make the database reject bad data, so your app can't corrupt it even when it has bugs.

## CRUD: Create, Read, Update, Delete

```sql
INSERT INTO students (name, year) VALUES ('Ana', 1);

SELECT name, year FROM students WHERE year >= 2 ORDER BY name LIMIT 10;

UPDATE students SET year = 2 WHERE id = 1;

DELETE FROM students WHERE id = 3;
```

:::warn
`UPDATE` or `DELETE` **without a `WHERE`** changes every row in the table. Run the `SELECT` with the same WHERE first to see what will be affected.
:::

## Filtering

```sql
SELECT * FROM movies
WHERE year BETWEEN 2000 AND 2009
  AND title LIKE 'The %'          -- % = any characters, _ = one character
  AND rating IS NOT NULL          -- NULL is never "= NULL"; use IS NULL / IS NOT NULL
  AND genre IN ('Drama', 'Comedy');
```

## Aggregates and GROUP BY

```sql
SELECT COUNT(*), AVG(grade), MAX(grade) FROM enrollments;

SELECT course_id, COUNT(*) AS students, ROUND(AVG(grade), 1) AS avg_grade
FROM enrollments
GROUP BY course_id              -- one result row per course
HAVING COUNT(*) >= 2            -- filter GROUPS (WHERE filters rows before grouping)
ORDER BY avg_grade DESC;
```

## JOIN: combining tables

```sql
SELECT students.name, courses.title, enrollments.grade
FROM enrollments
JOIN students ON students.id = enrollments.student_id
JOIN courses  ON courses.id  = enrollments.course_id
WHERE courses.title = 'Algorithms';
```

- `JOIN` (an inner join) keeps only the rows that match in both tables.
- `LEFT JOIN` keeps every row from the left table, with NULLs where nothing matches. Use it, for example, to find "students with no enrollments": `WHERE enrollments.student_id IS NULL`.

## Subqueries

```sql
SELECT name FROM students
WHERE id IN (SELECT student_id FROM enrollments WHERE grade > 90);
```

## Indexes: why the database is fast

Without an index, `WHERE name = 'Ana'` scans every row: O(n). An **index** (usually a B-tree, a balanced tree like the ones from week 7) makes it O(log n):

```sql
CREATE INDEX idx_students_name ON students(name);
```

The trade-off is that indexes use space and slow down writes slightly. Index columns you often search, join or sort on.

## Normalization: don't repeat yourself

Bad design (one big table):

```text
| student | student_email | course     | teacher | teacher_office |
```

If the teacher moves office you must update many rows, and if you miss one the data contradicts itself. **Normalize**: each fact lives in exactly one place (students, courses and teachers tables), linked by keys. This is the database version of "don't duplicate code".

## Transactions

```sql
BEGIN TRANSACTION;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;       -- both happen, or (on error or ROLLBACK) neither does
```

Transactions provide **ACID** guarantees: Atomic, Consistent, Isolated and Durable. They're why banks can use databases.

:::takeaways
- Tables, rows and columns. A primary key identifies a row, and foreign keys link tables.
- SELECT … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT.
- JOIN combines tables. LEFT JOIN keeps unmatched rows.
- Indexes make lookups O(log n). Normalize so each fact is stored once. Use transactions for all-or-nothing changes.
:::

## Check yourself

??? What's the difference between WHERE and HAVING?
WHERE filters individual rows before grouping. HAVING filters groups after GROUP BY.

??? Why does `WHERE rating = NULL` return nothing?
NULL means "unknown", so comparing with = is never true. Use `IS NULL`.

??? What does an INNER JOIN drop that a LEFT JOIN keeps?
Rows from the left table with no matching row in the right table.
