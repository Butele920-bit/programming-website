**Inheritance** lets a new class reuse and specialize an existing one. **Polymorphism** lets different classes be used through the same interface. **Dunder** ("double underscore") methods let your objects work with Python's built-in syntax: `+`, `==`, `len()`, `for`.

## Inheritance: "is-a"

```python
class Account:
    interest = 0.02
    def __init__(self, owner, balance=0):
        self.owner, self.balance = owner, balance
    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        return self.balance

class CheckingAccount(Account):          # CheckingAccount IS-A Account
    interest = 0.001                     # override a class attribute
    fee = 1

    def withdraw(self, amount):          # override a method...
        return super().withdraw(amount + self.fee)   # ...and reuse the parent's version

c = CheckingAccount("Ana", 20)
c.withdraw(5)     # 14   (5 + $1 fee)
c.owner           # 'Ana', inherited __init__
```

Lookup order for `c.withdraw` is: instance → `CheckingAccount` → `Account` → `object`. The first match wins. `super()` means "the parent class's version".

### Calling the parent constructor

```python
class SavingsAccount(Account):
    def __init__(self, owner, balance=0, min_balance=100):
        super().__init__(owner, balance)   # let Account set owner and balance
        self.min_balance = min_balance
```

## Polymorphism: same interface, different behavior

```python
accounts = [Account("A", 50), CheckingAccount("B", 50)]
for acc in accounts:
    acc.withdraw(10)        # each object runs ITS OWN withdraw
```

The loop doesn't care which kind of account it has. Python also allows **duck typing** ("if it walks like a duck…"): any object with a `withdraw` method works, even without inheritance.

## Inheritance vs composition

Use inheritance only for a true **is-a** relationship. For **has-a**, use composition, meaning an attribute:

```python
class Car:
    def __init__(self):
        self.engine = Engine()   # a Car HAS-A Engine. It is NOT an Engine.
```

Deep inheritance trees become hard to understand. Many experienced programmers prefer composition by default.

## Dunder methods: plugging into Python

```python
from math import gcd

class Fraction:
    def __init__(self, num, den=1):
        if den == 0:
            raise ZeroDivisionError("denominator cannot be 0")
        if den < 0:                       # keep the sign in the numerator
            num, den = -num, -den
        g = gcd(num, den)
        self.num, self.den = num // g, den // g   # always store in lowest terms

    def __add__(self, other):             # self + other
        return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)

    def __mul__(self, other):             # self * other
        return Fraction(self.num * other.num, self.den * other.den)

    def __eq__(self, other):              # self == other
        return self.num == other.num and self.den == other.den

    def __lt__(self, other):              # self < other   (enables sorted()!)
        return self.num * other.den < other.num * self.den

    def __repr__(self):
        return f"Fraction({self.num}, {self.den})"

    def __str__(self):
        return f"{self.num}/{self.den}"

half, third = Fraction(1, 2), Fraction(1, 3)
print(half + third)               # 5/6
Fraction(2, 4) == half            # True, because we normalized
sorted([half, third])             # [Fraction(1, 3), Fraction(1, 2)]
```

Common dunders:

| Method | Triggered by |
|---|---|
| `__init__` | `Cls(...)` |
| `__repr__`, `__str__` | `repr(x)`, `print(x)` |
| `__eq__`, `__lt__` | `==`, `<` |
| `__add__`, `__sub__`, `__mul__`, `__truediv__` | `+ - * /` |
| `__len__` | `len(x)` |
| `__getitem__` | `x[i]` |
| `__iter__` | `for item in x` |
| `__contains__` | `item in x` |
| `__hash__` | using x as a dict key or in a set |

:::warn
If you define `__eq__`, Python sets `__hash__` to None, so your objects can't go in sets or be dict keys unless you also define `__hash__` (only do that for immutable objects).
:::

:::takeaways
- `class Child(Parent)`: lookup goes child → parent. `super()` calls the parent's version.
- Polymorphism: different classes, same method names, used interchangeably.
- Prefer composition (has-a) unless it's truly is-a.
- Dunder methods make your objects work with operators and built-ins.
:::

## Check yourself

??? In what order does Python search for `c.withdraw` when `c` is a CheckingAccount?
The instance, then CheckingAccount, then Account, then object.

??? Why normalize fractions in `__init__`?
So equal values like 2/4 and 1/2 have the same representation, which makes `__eq__` simple and correct.

??? Should `Square` inherit from `Rectangle` if rectangles can change width and height independently?
It's a classic trap. A Square can't honor that behavior, so the subclass would break the parent's contract (the Liskov substitution principle). Prefer separate classes or immutability.
