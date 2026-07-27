#!/usr/bin/env bash
# Publishes the working tree to the Hugging Face Space as one fresh commit

# Why this exists rather than "git push space main": the Hub refuses binary files unless they are in LFS, and GitHub's free LFS budget is easy to exhaust
# So main stays plain git for GitHub, and the Space gets an LFS-tracked orphan branch built here. Neither remote constrains the other
set -euo pipefail

if ! git lfs version >/dev/null 2>&1; then
    echo "git-lfs is not installed: https://git-lfs.com"
    exit 1
fi

branch=$(git rev-parse --abbrev-ref HEAD)

# -f because the deploy branch leaves a fully staged index behind, and a plain
# checkout refuses to overwrite it. without this an aborted run strands the repo
# on an unborn branch
cleanup() {
    git checkout -f -q "$branch" 2>/dev/null || true
    git branch -D hf-deploy >/dev/null 2>&1 || true
}
trap cleanup EXIT

git lfs install --local >/dev/null
git branch -D hf-deploy >/dev/null 2>&1 || true
git checkout -q --orphan hf-deploy
git rm -rq --cached .

# every binary the Hub would otherwise reject
printf '%s\n' '*.pdf filter=lfs diff=lfs merge=lfs -text' \
              '*.png filter=lfs diff=lfs merge=lfs -text' \
              '*.ods filter=lfs diff=lfs merge=lfs -text' > .gitattributes

git add -A

# last line of defence before a force push to a public Space.
# .env.example is a template of placeholders and is meant to ship
SECRETS='(^|/)\.env($|\.)|secret|credential|token|(api|groq|hf|access|private|auth|ssh)[_-]?key|\.key$|\.pem$'
suspect=$(git diff --cached --name-only | grep -vE '^\.env\.example$' | grep -iE "$SECRETS" || true)
if [ -n "$suspect" ]; then
    echo "refusing to deploy, this file name looks like a secret:"
    echo "$suspect"
    exit 1
fi

# and a look at the content, in case a key is sitting in a file named innocently
leak=$(git diff --cached -U0 | grep -oE '(gsk|hf|ghp|sk)_[A-Za-z0-9]{28,}' | head -3 || true)
if [ -n "$leak" ]; then
    echo "refusing to deploy, this looks like a live API key in the diff:"
    echo "$leak" | cut -c1-12 | sed 's/$/.../'
    exit 1
fi

git commit -qm "IPBot"
git push space hf-deploy:main --force

echo "pushed to the Space"
