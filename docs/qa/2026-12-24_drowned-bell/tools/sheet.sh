#!/bin/bash
# Usage: ./sheet.sh <out.jpg> <columns> <width> file...
# sheet.sh out cols w files...
o=$1;c=$2;w=$3;shift 3
python3 -I - "$o" "$c" "$w" "$@" <<P
import sys
from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
im=[Image.open(f).convert('RGB') for f in fs];im=[i.resize((w,int(i.height*w/i.width))) for i in im]
h=max(i.height for i in im);r=-(-len(im)//c);S=Image.new('RGB',(c*w,r*h))
for k,i in enumerate(im):S.paste(i,((k%c)*w,(k//c)*h))
S.save(o,quality=82)
P
echo $o
