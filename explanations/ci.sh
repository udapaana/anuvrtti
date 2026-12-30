# ci.sh <from> <to>: commit the stages' readings
cd /home/user/anuvrtti; S=/tmp/claude-0/s/699064699180/scratchpad; . $S/shan.sh
for s in $(seq $1 $2); do grep -h '^## ' $S/exp/o$s.txt | cut -c4- | while read i; do ls content/readings/*/$i.yaml; done; done | xargs git add
c "Explanations rewritten, stages $1 to $2"; git push -q origin claude/cool-hypatia-ds16y1; git status -sb | head -2; bash $S/exp/save.sh "wip: stages $1 to $2 done" 2>&1 | tail -1
