#!/bin/sh
# usage: queuem.sh <file>; lines: outDir scene optsJSON (one browser at a time; outDir with r/ or rf/)
cd "$(dirname "$0")"
while read -r d s o; do [ -z "$d" ] && continue; [ -f $d/ev.txt ] && grep -q ERRS $d/ev.txt && continue
 echo "$(date +%T) $d" >> queuem.log; node rec.mjs http://127.0.0.1:8111 $d $s "$o" >> queuem.log 2>&1 < /dev/null; done < "$1"; echo DONE >> queuem.log
