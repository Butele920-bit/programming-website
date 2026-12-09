You don't need to build a computer to program one, but knowing roughly what happens inside it explains why some code is fast, some is slow, and some crashes.

## The four main parts

| Part | Job | Analogy |
|---|---|---|
| **CPU** (processor) | Executes instructions, one tiny step at a time | The chef |
| **RAM** (memory) | Holds the programs and data being used *right now*. Erased when power is off | The kitchen counter |
| **Storage** (SSD/HDD) | Keeps files permanently. Much slower than RAM | The pantry |
| **I/O devices** | Keyboard, screen, network, etc. | Waiters taking orders |

## How the CPU works: fetch, decode, execute

A program, once compiled, is a list of very simple **machine instructions** stored in memory, like "load the number at address 1000 into register A", "add register B to A" or "if A is zero, jump to instruction 52". The CPU repeats one loop billions of times per second:

1. **Fetch** the next instruction from memory (its location is kept in the *program counter*).
2. **Decode** it: work out what it means.
3. **Execute** it, using the **ALU** (arithmetic logic unit) for math and comparisons and storing results in **registers** (a few tiny, ultra-fast storage slots inside the CPU).

A 3 GHz CPU ticks 3 billion times per second. Modern CPUs have several **cores**, each running this loop independently.

## The memory hierarchy: why "where" data lives matters

Rough numbers:

| Where | Roughly how long to read |
|---|---|
| Register | < 1 nanosecond |
| CPU cache (L1/L2/L3) | 1–40 ns |
| RAM | ~100 ns |
| SSD | ~100,000 ns (0.1 ms) |
| Network (other continent) | ~150,000,000 ns (150 ms) |

Reading from an SSD is about **1000× slower** than RAM, and RAM is about 100× slower than cache. That's why loading a file once and keeping it in a variable beats reading the file inside a loop, and why the algorithms you'll study in weeks 6–7 care so much about access patterns.

## The operating system

The **operating system (OS)**, such as Windows, macOS or Linux, is the program that manages every other program. Its core, the **kernel**:

- Runs many **processes** (running programs) by switching between them thousands of times per second.
- Gives each process its own private memory, so one crashing app doesn't break the others.
- Controls hardware. Programs ask the kernel for help through **system calls** ("open this file", "send this network packet").
- Provides the **file system**: folders, files and permissions.

## Compilers and interpreters

CPUs only understand machine code, but humans write in languages like C or Python. There are two ways to bridge the gap:

- A **compiler** translates the whole program into machine code *ahead of time*. C is compiled (week 5). Result: fast, but you must recompile after each change.
- An **interpreter** reads your program and carries it out *while it runs*. Python first compiles your code to **bytecode** (a simpler instruction list) and then the Python **virtual machine** interprets that bytecode. Result: flexible and easy, but usually slower than C.

## What happens when you run `python hello.py`

1. You press Enter. The keyboard sends a signal, the OS delivers the keystrokes to your **terminal**, and the **shell** reads the command.
2. The shell searches the folders in your `PATH` for a program named `python`.
3. The shell asks the OS to start a new **process** running the Python interpreter, with `hello.py` as an argument.
4. Python asks the OS (a system call) to read `hello.py` from storage into RAM.
5. Python compiles the source to bytecode and its virtual machine executes it. The CPU runs billions of machine instructions belonging to the interpreter.
6. `print("Hello")` makes a system call to *write* bytes to the standard output.
7. The terminal receives those bytes, looks up the font shapes for the characters and asks the OS to draw pixels on screen.
8. The process exits with a **return code** (0 = success) and the shell shows the prompt again.

:::takeaways
- The CPU repeats fetch → decode → execute billions of times per second.
- Registers < cache < RAM < SSD < network: each step down is much slower.
- The OS manages processes, memory, files and hardware. Programs ask it for things through system calls.
- Compiled languages (C) are translated ahead of time. Interpreted languages (Python) are executed by another program.
:::

## Check yourself

??? Why does your unsaved work disappear when the power goes out?
It was only in RAM, which needs power to keep its contents. Saving writes it to storage.

??? Is Python compiled or interpreted?
Both, in a sense: it compiles source to bytecode, which the Python virtual machine then interprets.

??? Roughly how many times slower is reading from an SSD than from RAM?
About 1000 times.
