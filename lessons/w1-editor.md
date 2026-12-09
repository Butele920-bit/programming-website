You'll spend thousands of hours in your code editor. A few hours spent learning it well pays back many times over. This course uses **Visual Studio Code (VS Code)**: free, fast, and the most widely used editor.

## Set it up

1. Install VS Code from code.visualstudio.com.
2. Install these extensions (Ctrl+Shift+X): **Python** (Microsoft), **Pylance**, **ESLint**, **Prettier**, **GitLens** (optional), **Live Server** (for weeks 8–9).
3. Turn on **Format on Save**: Settings (Ctrl+,) → search "format on save" → tick it.
4. Open a *folder*, not a single file (File → Open Folder). VS Code works best with a project folder.

## The shortcuts that matter most

On macOS, replace Ctrl with Cmd.

| Shortcut | What it does |
|---|---|
| **Ctrl+Shift+P** | Command palette: search for *any* action. If you remember one shortcut, remember this one. |
| **Ctrl+P** | Quick open a file by typing part of its name |
| **Ctrl+`** | Toggle the built-in terminal |
| **Ctrl+/** | Comment or uncomment lines |
| **Alt+↑ / Alt+↓** | Move the current line up or down |
| **Shift+Alt+↓** | Duplicate the line |
| **Ctrl+D** | Select the next match of the current word (multi-cursor) |
| **Alt+Click** | Add another cursor |
| **F12** | Go to definition |
| **F2** | Rename a symbol everywhere, safely |
| **Ctrl+Shift+F** | Search across all files |
| **Ctrl+B** | Show or hide the sidebar |

### Multi-cursor in action

To rename `x` to `total` in only three places, double-click `x`, press **Ctrl+D** twice to select the next two matches, then type `total`. All three change at once.

## The debugger

Professional programmers don't only add `print()` everywhere. They **pause** the program and look inside it.

1. Click in the left margin next to a line number to set a **breakpoint** (a red dot).
2. Press **F5** and choose "Python File".
3. The program stops at the breakpoint. Look at the **Variables** panel.
4. Use the debug controls: **F10** step over (run this line), **F11** step into (enter a function call), **Shift+F11** step out, **F5** continue.

You'll use this heavily in week 2's debugging lesson.

## Linters and formatters

- A **formatter** (Prettier for JS/HTML/CSS, Black or Ruff for Python) rewrites code into a consistent style automatically. You'll never argue about spaces again.
- A **linter** (ESLint, Pylance, Ruff) underlines likely bugs *before* you run anything: unused variables, typos in names, wrong types.

:::tip
Red squiggly lines are free help. Hover over them and read the message before running your code.
:::

## Working well

- Keep the terminal open inside VS Code and run your code there.
- Use the Source Control panel (Ctrl+Shift+G) to see your Git changes, but also learn the Git commands from the previous lesson.
- Use an **AI assistant** to explain code, but in this course, type the code yourself. Your fingers need to learn it too.

:::takeaways
- Ctrl+Shift+P finds any command. Ctrl+P finds any file.
- Multi-cursor (Ctrl+D, Alt+Click) and F2 rename save hours.
- Breakpoints and stepping are a faster way to find bugs than guessing.
- Format on save plus a linter catches errors early.
:::

## Check yourself

??? What's the difference between "step over" (F10) and "step into" (F11)?
Step over runs the whole current line, including any function it calls. Step into goes *inside* the function call so you can follow it line by line.

??? What does a linter do that a formatter doesn't?
A linter warns about probable *bugs* (like unused or undefined names). A formatter only changes layout and style.
