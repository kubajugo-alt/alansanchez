# usage: python3 sheet.py out.jpg img...   pictures side by side, two to a row
import sys
from PIL import Image
f=sys.argv[2:]; s=Image.new('RGB',(1280,360*((len(f)+1)//2)))
for i,n in enumerate(f): s.paste(Image.open(n).convert('RGB').resize((640,360)),((i%2)*640,(i//2)*360))
s.save(sys.argv[1],quality=80)
