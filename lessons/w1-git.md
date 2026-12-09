**Git** is a *version control system*: it records snapshots of your project so you can go back in time, see exactly what changed, and work with other people (or an AI) without overwriting each other. **GitHub** is a website that hosts Git repositories online. Git is the tool; GitHub is a place to put what Git tracks.

## The mental model: three areas

```text
working directory  --git add-->  staging area  --git commit-->  repository (history)
 (your files)                      (next snapshot)                (saved snapshots)
```

- **Working directory**: the files you edit.
- **Staging area**: the changes you've chosen to include in the next snapshot.
- **Repository**: the permanent history of **commits**. Each commit is a snapshot with an author, a message, a unique ID (a SHA hash like `9f5ff17…`) and a pointer to its parent commit.

## The everyday loop

```bash
git init                      # start tracking a folder (once)
git status                    # what changed? (run this constantly)
git diff                      # show unstaged changes line by line
git add index.html            # stage one file
git add .                     # stage everything
git commit -m "Add daily log form"
git log --oneline --graph     # view history
```

:::tip
Write commit messages in the imperative, describing *why* if it isn't obvious: "Fix streak counting across midnight", not "changes" or "stuff".
:::

## Branches

A **branch** is just a movable label pointing at a commit. It lets you try something without touching the main line of work.

```bash
git switch -c dark-mode       # create a branch and move to it
# ...edit, add, commit...
git switch main               # go back
git merge dark-mode           # bring dark-mode's commits into main
git branch -d dark-mode       # delete the label once it's merged
```

## Merge conflicts

If two branches change **the same lines** differently, Git can't decide which version is right, so it asks you:

```text
<<<<<<< HEAD
<h1>My Journey</h1>
=======
<h1>90-Day Code Journey</h1>
>>>>>>> dark-mode
```

To resolve it: edit the file to the version you want, **delete the three marker lines**, then `git add` the file and `git commit`. Conflicts are normal. They aren't errors, they're questions.

## Working with GitHub

```bash
git clone https://github.com/user/repo.git   # download a repo
git remote -v                                # where does "origin" point?
git push -u origin my-branch                 # upload commits
git pull                                     # download and merge others' commits
```

A **pull request (PR)** asks the owner to merge your branch. Teams (and you, when reviewing AI code) read the PR's **diff** line by line before merging it.

## Undoing things

| Situation | Command |
|---|---|
| Throw away unstaged edits in a file | `git restore file.txt` |
| Unstage a file (keep the edits) | `git restore --staged file.txt` |
| Fix the last commit's message or add a forgotten file | `git commit --amend` |
| Undo a pushed commit safely, with a new commit that reverses it | `git revert <sha>` |

:::warn
Never commit passwords or API keys. List secret files and junk such as `node_modules/` and `.env` in a `.gitignore` file **before** your first commit. Deleting a secret later doesn't remove it from history.
:::

:::takeaways
- Edit → `git add` → `git commit`. Check `git status` all the time.
- A branch is a cheap pointer. Make one for every experiment.
- Conflicts are Git asking you which change to keep. Edit, remove the markers, commit.
- Push to GitHub to back up your work and share it.
:::

## Check yourself

??? What's the difference between `git add` and `git commit`?
`add` puts changes in the staging area. `commit` saves the staged changes as a permanent snapshot in history.

??? What causes a merge conflict?
Two branches changed the same lines (or one deleted a file the other edited), so Git can't combine them automatically.

??? Is it safe to use `git revert` on a commit that has already been pushed?
Yes. It adds a new commit that undoes the old one instead of rewriting history.
