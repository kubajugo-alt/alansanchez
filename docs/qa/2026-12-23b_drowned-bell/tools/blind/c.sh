#!/bin/bash
# c.sh name "choice substring" [quiet=9500] [max=120000]: click a visible choice and watch
/tmp/claude-0/s/293010927745/scratchpad/play/v.sh $1 ${4:-120000} ${3:-9500} "const q=(await vt()).find(q=>q.s.includes(\`$2\`)); if(!q) return ['choice not visible: '+(await vt()).map(q=>q.s).join(' | ')]; await click(q.x,q.y)"
