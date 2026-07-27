#!/usr/bin/env bash
# Publishes the working tree to the Hugging Face Space as one fresh commit.
#
# Why this exists rather than "git push space main": the Hub refuses binary
# files unless they are in LFS, and GitHub's free LFS budget is easy to
# exhaust. So main stays plain git for GitHub, and the Space gets an
# LFS-tracked orphan branch built here. Neither remote constrains the other.
set -euo pipefail

if ! git lfs version >/dev/null 2>&1; then
    echo "git-lfs is not installed: https://git-lfs.com"
    exit 1
fi

branch=$(git rev-parse --abbrev-ref HEAD)
trap 'git checkout -q "$branch" 2>/dev/null || true' EXIT

git lfs install --local >/dev/null
git branch -D hf-deploy >/dev/null 2>&1 || true
git checkout -q --orphan hf-deploy
git rm -rq --cached .

# every binary the Hub would otherwise reject
printf '%s\n' '*.pdf filter=lfs diff=lfs merge=lfs -text' \
              '*.png filter=lfs diff=lfs merge=lfs -text' \
              '*.ods filter=lfs diff=lfs merge=lfs -text' > .gitattributes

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
