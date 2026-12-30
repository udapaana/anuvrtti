# save.sh "msg": put the working files on the remote, on a branch of their own, without touching the index or the branch
cd /home/user/anuvrtti; S=/tmp/claude-0/s/699064699180/scratchpad/exp; B=claude/wip-explanations
I=$(mktemp -u); export GIT_INDEX_FILE=$I; git read-tree --empty
for f in $S/*.md $S/*.py $S/*.sh $S/[osrcvwk][0-9]*.txt $S/first/*.txt; do [ -f "$f" ] && git update-index --add --cacheinfo 100644,$(git hash-object -w "$f"),explanations/${f#$S/}; done
T=$(git write-tree); rm -f $I; unset GIT_INDEX_FILE; P=$(git rev-parse -q --verify refs/wip/explanations || true)
C=$( (echo "$1"; echo; cat ../../../tmp/claude-0/s/699064699180/scratchpad/tr.txt) | git commit-tree $T ${P:+-p $P}); git update-ref refs/wip/explanations $C; git push -q origin $C:refs/heads/$B && echo saved
