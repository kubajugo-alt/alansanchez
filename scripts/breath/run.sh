#!/bin/bash
# Rebuilds js/breath.js (Game I) or sequel/js/breath.js (Game II): where each person's head and chest are in every painting, and
# what must keep still, for the breath (js/engine/actor.js, lifeOf). Run it after sprites are added or redrawn; a painting it
# has not seen yet moves at half strength (a pair not at all), so forgetting it is safe.
#   scripts/breath/run.sh 1 http://localhost:8097/          (2 and Game II's address for Game II)
# Needs python3 with opencv, numpy, and playwright. Work files go to $BREATH_WORK (/tmp/breath). About five minutes, most of it
# finding faces (detect.py); after changing hand1.py / hand2.py only the last two steps are needed.
# To look at the result: node scripts/breath/look.mjs <address> out.jpg '<regex of sprite names>'  (red: what moves; beside it, 6 x)
set -e
D=$(cd "$(dirname "$0")" && pwd); export BREATH_WORK=${BREATH_WORK:-/tmp/breath}; mkdir -p "$BREATH_WORK"
node "$D/dump.mjs" "$2" "$BREATH_WORK/g$1.json"
python3 "$D/detect.py" "$1"
python3 "$D/regions.py" "$1"
python3 "$D/export.py" "$1"
