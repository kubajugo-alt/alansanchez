#!/bin/bash
# bag.sh name : open the bag by the bottom edge and take a picture
/tmp/claude-0/s/293010927745/scratchpad/play/g.sh "await page.mouse.move(640,450); await sleep(400); await page.mouse.move(640,714,{steps:5}); await sleep(900); return await shot('$1')"
