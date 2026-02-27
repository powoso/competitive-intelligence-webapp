# Competitive Intelligence Web App

A polished, responsive web app for weekly competitor intelligence cycles.  
It generates a 6-section report with threat ranking, positioning matrix movement, and 3 strategic recommendations.

## Requirements (macOS)

1. macOS terminal access.
2. Python 3.9+ installed.
3. Git installed.
4. (Optional) GitHub CLI (`gh`) installed for faster repo creation.

Check tools:

```bash
python3 --version
git --version
gh --version
```

## Run Locally on macOS

1. Open Terminal.
2. Go to the app folder:

```bash
cd "/Users/paul/Documents/New project/competitive-intelligence-webapp"
```

3. Start a local server (example port `8081`):

```bash
python3 -m http.server 8081
```

4. Open in browser:

```text
http://localhost:8081
```

5. Stop the server anytime with `Ctrl + C`.

## Create a New GitHub Repo and Upload

Use either GitHub CLI (recommended) or the GitHub website workflow.

### Option A: GitHub CLI (recommended)

1. Go to the app folder:

```bash
cd "/Users/paul/Documents/New project/competitive-intelligence-webapp"
```

2. Initialize git and commit:

```bash
git init
git add .
git commit -m "Initial commit: competitive intelligence web app"
```

3. Authenticate if needed:

```bash
gh auth login
```

4. Create and push a new repo (replace repo name if you want):

```bash
gh repo create competitive-intelligence-webapp --public --source=. --remote=origin --push
```

### Option B: GitHub website + git remote

1. Create a new empty repo in GitHub UI (no README, no .gitignore, no license).
2. In Terminal:

```bash
cd "/Users/paul/Documents/New project/competitive-intelligence-webapp"
git init
git add .
git commit -m "Initial commit: competitive intelligence web app"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_NEW_REPO>.git
git push -u origin main
```

## Project Files

- `index.html`: App structure and report sections.
- `styles.css`: Visual design, responsive layout, and animations.
- `app.js`: Competitor workflow, report generation, matrix rendering, and markdown export.

