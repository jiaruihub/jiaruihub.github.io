#!/bin/sh
# Publish a reviewed commit to the source and static Pages branches together.
set -eu
cd "$(dirname "$0")"
test "$(git branch --show-current)" = main || { echo "Switch to main first." >&2; exit 1; }
test -z "$(git status --porcelain)" || { echo "Review and commit your changes first." >&2; exit 1; }
# A forced Git add can otherwise put ignored private files on the public source branch.
if test -n "$(git ls-files --cached --ignored --exclude-from=.gitignore)"; then
  echo "Review tracked files covered by the website's .gitignore before publishing." >&2
  exit 1
fi
python3 tests/check.py
node --check assets/theme.js
node --check site.js
node --check personal/playground.js
node --test tests/bandits.test.js tests/contact.test.js
git fetch --no-tags origin main gh-pages
git merge-base --is-ancestor origin/main HEAD || { echo "Integrate the remote main branch first." >&2; exit 1; }

# Do not serve development files or test scripts.
tree=$(git ls-tree HEAD -- .nojekyll robots.txt sitemap.xml index.html styles.css site.js bandits.js assets cv project projects publications research personal | git mktree)
tree=$(python3 scripts/version_assets.py "$tree")
pages=$(git rev-parse origin/gh-pages)
if [ "$tree" != "$(git rev-parse "$pages^{tree}")" ]; then
  pages=$(git commit-tree "$tree" -p "$pages" -m "Publish website from $(git rev-parse --short HEAD)")
fi
git push --atomic origin HEAD:refs/heads/main "$pages:refs/heads/gh-pages"
