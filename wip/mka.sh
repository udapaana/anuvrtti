#!/bin/bash
# mka.sh M N O … : expand and make several stage files, then build and lint once
S=/tmp/claude-0/s/699064699180/scratchpad; cd $S
for f in "$@"; do perl -CSD -i -pe 's/\|([^| ]+) (C:[^|\n]*)$/ $2|$1/' path2/$f.txt; python3 path2/expand.py path2/$f.txt path2/$f.src | grep -i "no line"
 (cd so; python3 $S/path2/mkread2.py $f.src 2>&1 | grep -v "^ex" | tail -4 | cut -c1-300; python3 $S/path2/luni.py $(grep -o '^@ex[0-9]*' $S/path2/$f.src | tr -d @) 2>&1 | grep -v "^notes" | tail -1); done
cd so; python3 $S/path2/adv.py; git checkout -q content/readings/09_katha/ex1328.yaml
bun scripts/build-readings.ts 2>&1 | grep -A2 "^error\|Wrote"; bun run lint 2>&1 | grep -E "error|ex[0-9]" | head -20
