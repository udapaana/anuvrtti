#!/usr/bin/env bash
# wip.sh — push a translation's working files to a side branch.
#
#   scripts/translate/wip.sh <text id> [message]
#
# A translation takes days of agent work, and a container can be reclaimed at
# any moment with everything untracked in it: the Mahābhārata's was lost so.
# This commits work/translate/<id>/ (git-ignored on the working branch) on top
# of the current HEAD, as a child of the side branch's last snapshot, and
# pushes it to claude/wip-translate-<id>. It uses a private index, so neither
# the working tree, the real index nor the checked-out branch is touched.
#
# Run it after every batch lands. To recover in a fresh container:
#   git fetch origin claude/wip-translate-<id>
#   git checkout FETCH_HEAD -- work/translate/<id> && git reset -q work/translate/<id>
set -euo pipefail
id="${1:?usage: scripts/translate/wip.sh <text id> [message]}"
msg="${2:-wip: translate $id}"
dir="work/translate/$id"
branch="claude/wip-translate-$id"
[ -d "$dir" ] || { echo "no $dir" >&2; exit 1; }

idx="$(git rev-parse --git-dir)/wip-index"
trap 'rm -f "$idx"' EXIT
GIT_INDEX_FILE="$idx" git read-tree HEAD
GIT_INDEX_FILE="$idx" git add -f -- "$dir"
tree=$(GIT_INDEX_FILE="$idx" git write-tree)

parent=""
if git fetch -q origin "$branch" 2>/dev/null; then parent=$(git rev-parse FETCH_HEAD); fi
if [ -n "$parent" ] && [ "$(git rev-parse "$parent^{tree}")" = "$tree" ]; then echo "nothing new"; exit 0; fi
commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -p HEAD -m "$msg")

for i in 1 2 3 4; do
  git push -q origin "$commit:refs/heads/$branch" && { echo "pushed $dir → $branch (${commit:0:7})"; exit 0; }
  sleep $((2 ** i))
done
echo "push failed" >&2; exit 1
