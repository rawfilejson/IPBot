#!/usr/bin/env bash
# Publishes the current main to the Hugging Face Space as a single fresh commit.
# The Space only needs the app, not the history, so this pushes an orphan branch.
set -euo pipefail

branch=$(git rev-parse --abbrev-ref HEAD)
trap 'git checkout -q "$branch"' EXIT

git checkout -q main
git branch -D hf-deploy >/dev/null 2>&1 || true
git checkout -q --orphan hf-deploy
git rm -rq --cached .

# the Hub rejects binaries over 10 MB unless they go through LFS
printf '%s\n' '*.pdf filter=lfs diff=lfs merge=lfs -text' \
              '*.png filter=lfs diff=lfs merge=lfs -text' > .gitattributes

git add -A

# last line of defence before a force push to a public Space
if git diff --cached --name-only | grep -qiE '(^|/)\.env|secret|credential|token|\.key$|\.pem$'; then
    echo "refusing to deploy, this looks like a secret:"
    git diff --cached --name-only | grep -iE '(^|/)\.env|secret|credential|token|\.key$|\.pem$'
    exit 1
fi

git commit -qm "IPBot"
git push space hf-deploy:main --force

echo "pushed to the Space"
