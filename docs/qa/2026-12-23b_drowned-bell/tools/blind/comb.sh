#!/bin/bash
# comb.sh name x1 x2 : open the bag, select the item at x1, use it on the item at x2 (y 655), log the text
S=/tmp/claude-0/s/293010927745/scratchpad/play
$S/v.sh $1 60000 ${4:-6000} 'await page.mouse.move(640,500); await sleep(300); await page.mouse.move(640,714); await sleep(1100); await click('$2',655); await sleep(700); await page.mouse.move('$3',655,{steps:6}); await sleep(500); await click('$3',655)'
