# Learning Guide 4: Git & GitHub Commands Explained Simply

This guide explains every Git command used for OpenPath in simple English.

---

## 1. What is Git vs GitHub?

- **Git** runs locally on your laptop. It tracks snapshots (*commits*) of your code so you can see history and undo mistakes.
- **GitHub** is an online website that hosts your Git repository so teammates and hackathon judges can view your code.

---

## 2. Why `.gitignore` is Critical Before Your First Commit

Before running `git add`, always check `.gitignore`. In OpenPath, `.gitignore` prevents Git from tracking:
- `.env` (contains real MySQL password, `JWT_SECRET`, and demo passwords — **never push secrets to GitHub!**)
- `backend/target/` (compiled Maven `.class` and `.jar` files)
- `frontend/node_modules/` and `frontend/dist/` (downloaded npm packages and production builds)
- `*.log` (`backend.log`, `frontend.log`)

Meanwhile, `.env.example` and `frontend/.env.example` **are** committed so anyone cloning the repo knows which environment variables to configure.

---

## 3. Essential Day 1 Git Commands

### Initialize a new repository
```bash
git init -b main
```
Creates the hidden `.git` folder and sets the default branch name to `main`.

### Check which files are modified, untracked, or staged
```bash
git status
```
Always run this before committing to verify `.env` is **not** listed!

### Stage files for a commit
```bash
git add <file-or-folder>
# Example:
git add .gitignore .env.example scripts/ database/
```
Moves changes into the "staging area" (ready for the next snapshot).

### Save a snapshot (commit)
```bash
git commit -m "Short, meaningful description of what changed"
```
Good hackathon commit messages explain *what* and *why* (e.g., `Add Spring Boot JWT authentication and RBAC backend`), rather than `final code` or `fix`.

### View commit history
```bash
git log --oneline
```
Shows each commit's short ID and message.

### Check differences before committing
```bash
git diff
```

---

## 4. Connecting and Pushing to GitHub

After creating an empty repository on GitHub (do **not** initialize it with a README on GitHub if you already have commits locally):

```bash
# 1. Link your local repository to your GitHub URL
git remote add origin https://github.com/<your-username>/<your-repo-name>.git

# 2. Verify the remote URL
git remote -v

# 3. Push your local 'main' branch to GitHub and track it
git push -u origin main
```

After the first push with `-u`, future pushes only need:
```bash
git push
```
