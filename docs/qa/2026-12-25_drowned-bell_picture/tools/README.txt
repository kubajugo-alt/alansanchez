Tools of the picture run, 25 December 2026. Work from an empty folder; recordings go to r/<name>/ (drawn) and rf/<name>/ (figures only).
Needs the game served on port 8111 and dump.json (node dump.mjs), spr.json, faces.json from the same script.
rec.mjs      node rec.mjs <base> <outDir> <scene|-> '<opts JSON>'   records a scene on a virtual clock (options in its header)
queuem.sh    sh queuem.sh <file>                                    runs a list of recordings, one browser at a time
joints.py    python3 joints.py <recDir> dump.json                   measures every change of painting -> joints.json
scan.py      python3 scan.py <recDir>...                            jumps, mirrored turns, figures twice, lines without a mouth
slide.py     python3 slide.py <recDir>...                           standing figures that slide sideways
runstrip.py  python3 runstrip.py <recDir> out.jpg <who> <t0> <t1>   every painting of one figure in a time window
strip.py     python3 strip.py <recDir> out.jpg "k,k,a-b:step" x,y,w,h cols cellW   pictures of a drawn recording side by side
seen.py      python3 seen.py <recDir>...                            what the recordings showed -> seen.json
facecomp.py  python3 facecomp.py                                    mouth patches laid over the paintings, see-through pixels
specks.py    python3 specks.py                                      white points in dark hair
holes.py     python3 holes.py                                       holes inside figures
mouths.py    python3 mouths.py                                      timing of every line
rooms.mjs    node rooms.mjs <base> states.json <outDir> [full|light] [WxH] [names]   every room state, Alan at 8 spots
slow.mjs     node slow.mjs <base> <out.json> <scene> <Mbit/s> <seconds>   a scene on a slow line
slow2.mjs    node slow2.mjs <base> <Mbit/s> '<room>:<flags JSON>'...      who is missing when a room lights up
slowshot.mjs node slowshot.mjs <base> <Mbit/s> <room> '<flags>' <outPrefix>   the same, as pictures
unseen_sheet.py  python3 unseen_sheet.py seen.json <outPrefix> <regex>...  paintings no recording showed
tenth.py     python3 tenth.py coverage.csv <outPrefix>              random tenth of the measured passes, before and after overlaid
onestep.py   python3 onestep.py x <outPrefix>                       the same for the list in onestep.json
coverage.py, defects.py, report.py   python3 <tool> <runFolder>      build coverage.csv, defects.json, the report (with defmap.json, report.tpl, dropped.md)
