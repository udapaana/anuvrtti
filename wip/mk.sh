#!/bin/bash
# mk.sh M : expand, make, build, lint and complete one stage file
perl -CSD -i -pe 's/\|([^| ]+) (C:[^|\n]*)$/ $2|$1/' /tmp/claude-0/s/699064699180/scratchpad/path2/$1.txt
S=/tmp/claude-0/s/699064699180/scratchpad; cd $S; python3 path2/expand.py path2/$1.txt path2/$1.src | grep -i "no line"; cd so
python3 $S/path2/mkread2.py $1.src 2>&1 | grep -v "^ex" | tail -4 | cut -c1-300
ids=$(grep -o '^@ex[0-9]*' $S/path2/$1.src | tr -d @); python3 $S/path2/luni.py $ids 2>&1 | tail -1; python3 $S/path2/adv.py
git checkout -q content/readings/09_katha/ex1328.yaml; bun scripts/build-readings.ts 2>&1 | grep -iE "error|✗|Wrote"; bun run lint 2>&1 | grep -E "error|ex[0-9]" | head -20
[ -n "$FULL" ] && for e in $ids; do bun scripts/check-complete.ts --reading $e 2>&1 | grep -v "complete\.$" | grep -v "^$" | grep -v " 0 word"; done; bun scripts/build-readings.ts 2>&1 | grep -A2 "^error"
