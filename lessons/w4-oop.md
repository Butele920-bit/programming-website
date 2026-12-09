**Object-oriented programming (OOP)** bundles **data** and the **functions that work on it** into one unit: an **object**. A **class** is the blueprint and an **object** (instance) is one thing built from it. For example, `Account` is a class, and "Ana's account with $120" is an object.

## Your first class

```python
class Account:
    """A bank account with an owner and a balance."""

    interest = 0.02                      # CLASS attribute: shared by all accounts

    def __init__(self, owner, balance=0):
        self.owner = owner               # INSTANCE attributes: one per object
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        return self.balance

a = Account("Ana", 100)
b = Account("Ben")
a.deposit(50)         # 150
b.balance             # 0
```

## What is self?

`a.deposit(50)` is really `Account.deposit(a, 50)`. Python passes the object itself as the first argument, which by convention is called `self`. Inside a method, `self.balance` means "**this** object's balance".

`__init__` is the **constructor**: it runs automatically when you call `Account(...)` and sets up the new object's attributes.

## Class attributes vs instance attributes

```python
a.interest            # 0.02, found on the class
Account.interest = 0.03
b.interest            # 0.03, all accounts see the change
a.interest = 0.10     # creates an INSTANCE attribute on a only, which hides the class one
b.interest            # still 0.03
```

Attribute lookup checks the **instance first, then the class**, the same "look in the closest frame first" idea you saw with environments.

## __str__ and __repr__: printing objects

```python
class Account:
    ...
    def __repr__(self):
        return f"Account({self.owner!r}, {self.balance})"   # for developers, unambiguous
    def __str__(self):
        return f"{self.owner}'s account: ${self.balance:,.2f}"  # for users, friendly

print(a)      # Ana's account: $150.00
a             # Account('Ana', 150) in the REPL
```

Without these, printing shows something useless like `<__main__.Account object at 0x10f…>`.

## Encapsulation

The idea: other code should use an object through its **methods** (its *interface*) instead of reaching into its data. Then you can change the inside without breaking the outside.

Python doesn't enforce privacy. It uses conventions instead:
- `self._balance`: one underscore means "internal, please don't touch".
- `@property` lets you expose a read-only value:

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance

    @property
    def balance(self):
        return self._balance        # a.balance works, but a.balance = 5 raises an error
```

## Objects that contain objects

```python
class Bank:
    def __init__(self):
        self.accounts = []

    def open(self, owner, amount):
        acc = Account(owner, amount)
        self.accounts.append(acc)
        return acc

    def pay_interest(self):
        for acc in self.accounts:
            acc.deposit(acc.balance * acc.interest)

    def total(self):
        return sum(acc.balance for acc in self.accounts)
```

Designing programs as objects that collaborate, each with a clear responsibility, is how large software stays understandable.

## When to use a class

Use a class when you have **data plus behavior that belong together**, or many similar things with the same operations. Don't use one when a function or a dict is enough. "Classes with one method and `__init__`" are usually better as functions.

:::takeaways
- A class is a blueprint. Objects are instances with their own attributes.
- `self` is the object a method was called on. `__init__` sets up new objects.
- Lookup checks the instance first, then the class.
- Define `__repr__` and `__str__` so objects print usefully.
- Encapsulation: use objects through methods, and keep internals `_private`.
:::

## Check yourself

??? What is `self` in `a.deposit(50)`?
The object `a`. The call is equivalent to `Account.deposit(a, 50)`.

??? If `a.interest = 0.1` is set, does `Account.interest` change?
No. It creates an instance attribute on `a` that hides the class attribute only for `a`.

??? What's the difference between `__repr__` and `__str__`?
`__repr__` is an unambiguous developer view (ideally valid code). `__str__` is a friendly display used by print().
