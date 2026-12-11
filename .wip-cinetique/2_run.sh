#!/bin/bash
# usage: 2_run.sh id moments  -> joue aux deux tailles
cd /tmp/claude-0/s/590461873582/scratchpad
id=$1; m=$2
for sz in "1100 620 g" "724 350 p"; do set -- $sz
  timeout 170 node joue.js $id $1 $2 shots/2_${id}_$3 $m /tmp/claude-0/s/590461873582/scratchpad/deck_2.json 2>&1 | grep -v "Maximum update" | sed "s/^/[$id $3] /"
done
