The **shell** is a program that lets you control the computer by typing commands. It feels old-fashioned, but professionals use it every day: it is faster, it can be automated, and servers usually have no graphical interface at all. On macOS and Linux open **Terminal**. On Windows install **WSL** (Windows Subsystem for Linux) or use **Git Bash**.

## Where am I? Moving around

```bash
pwd                 # print working directory: where am I?
ls                  # list files here
ls -la              # long format, including hidden files (starting with .)
cd projects         # change directory into "projects"
cd ..               # go up one level
cd ~                # go to your home directory
cd -                # go back to the previous directory
```

Paths can be **absolute** (start at the root `/`, like `/home/ana/projects`) or **relative** (start from where you are, like `projects/site`). `.` means "this directory" and `..` means "parent directory".

## Working with files

```bash
mkdir notes                # make a directory
touch notes/day1.txt       # create an empty file
cp day1.txt day2.txt       # copy
mv day2.txt archive/       # move (also used to rename)
rm old.txt                 # delete. There is NO recycle bin!
rm -r old_folder           # delete a folder and everything inside it
cat day1.txt               # print a file
less big.log               # page through a big file (q to quit)
head -n 5 file.txt         # first 5 lines
tail -f server.log         # follow a file as it grows
```

:::warn
`rm -rf` deletes without asking and with no undo. Read the command twice before pressing Enter.
:::

## Pipes and redirection: the superpower

Each command reads **standard input** and writes **standard output**. You can connect them:

- `>` writes output to a file (overwrites it): `ls > files.txt`
- `>>` appends to a file: `echo "done" >> log.txt`
- `<` reads input from a file: `sort < names.txt`
- `|` (the **pipe**) sends one command's output into the next command's input.

```bash
# How many Python files are in this folder and its subfolders?
find . -name "*.py" | wc -l

# The 5 most common words in a text file
cat book.txt | tr -s ' ' '\n' | tr 'A-Z' 'a-z' | sort | uniq -c | sort -rn | head -5
```

The second line is a whole program made of six tiny ones. This is the Unix philosophy: **small tools that do one thing, combined with pipes.**

## Searching

```bash
grep "TODO" app.js          # lines containing TODO
grep -rn "TODO" .           # search all files recursively, with line numbers
grep -i "error" log.txt     # case-insensitive
find . -name "*.md"         # find files by name
```

## Permissions

`ls -l` shows something like `-rwxr-xr--`, which is permissions for the **owner**, the **group** and **everyone else**: r = read, w = write, x = execute. `chmod +x script.sh` makes a file executable.

## Environment variables and PATH

```bash
echo $HOME          # your home folder
echo $PATH          # the folders searched when you type a command name
export NAME="Ana"   # set a variable for this session
```

When you type `python`, the shell looks through each folder in `PATH`, in order, for a program with that name. "command not found" means it isn't in any of them.

## Your first script

```bash
#!/usr/bin/env bash
# backup.sh: copy every .txt file into a dated folder
dest="backup-$(date +%Y-%m-%d)"
mkdir -p "$dest"
for f in *.txt; do
  cp "$f" "$dest/"
  echo "copied $f"
done
echo "Backed up $(ls "$dest" | wc -l) files to $dest"
```

Run it with `chmod +x backup.sh` and then `./backup.sh`. The first line (the *shebang*) says which program runs the script. `$(...)` runs a command and inserts its output. Always put variables in quotes (`"$f"`) so file names with spaces don't break things.

:::tip
Press **Tab** to autocomplete names, **↑** to repeat earlier commands, **Ctrl+R** to search your command history, **Ctrl+C** to stop a running command, and use `man ls` (or `ls --help`) to read a command's manual.
:::

:::takeaways
- `pwd`, `ls`, `cd`, `mkdir`, `cp`, `mv`, `rm`, `cat`, `grep` and `find` cover 80% of daily use.
- `|` connects programs. `>` and `>>` send output to files.
- `PATH` decides which programs you can run by name.
- Scripts turn repeated typing into one command.
:::

## Check yourself

??? What is the difference between `>` and `>>`?
`>` replaces the file's contents. `>>` adds to the end of the file.

??? What does `ls | wc -l` print?
The number of entries in the current directory: `ls` lists one name per line when piped, and `wc -l` counts the lines.

??? Why should you write `"$f"` instead of `$f` in scripts?
Without quotes, a file name containing spaces is split into several separate words.
