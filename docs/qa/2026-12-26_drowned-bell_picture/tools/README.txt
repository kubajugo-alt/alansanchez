Tools of the picture run, 26 December 2026. The older ones (dump, strip, seen, slide, rooms, slow2 ...) are in ../../2026-12-25_drowned-bell_picture/tools, one line of usage each in its README.
Work from an empty folder that also holds the dump of the build (dump.json, spr.json, faces.json, mouths.json); recordings go to r/<name>/ (drawn), rf/ rs/ rl/ (figures only).
rec.mjs       node rec.mjs <base> <outDir> <scene|-> '<opts JSON>'      records a scene on a virtual clock; new option "tail": idle pictures before it ends
queuem.sh     sh queuem.sh <list file>                                   runs a list of recordings one after another, skips finished ones
cuts.py       python3 cuts.py <recDir>...                                every change of a cutscene painting: brightness and difference picture by picture (black or mixed pictures)
blink.py      python3 blink.py <recDir> [n]                             things that vanish for one or two pictures
lay.py        python3 lay.py                                             room layers against the background they lie on (offset in pixels at double size)
doors.mjs     node doors.mjs <base> states.json <outDir> <names>         every door of the given room states shut, half open, open
facehole.py   python3 facehole.py                                        see-through pixels that a mouth or lid patch opens inside a figure
ms.py         python3 ms.py <painting> <out.jpg>                         all mouths and lids of one painting, enlarged
ss2.mjs       node ss2.mjs <base> <scene> <Mbit/s> <seconds> [file] [holdMs]   scene on a slow line, or with one painting held back; brightness over time
joints.py, scan.py, onestep.py   as last time; onestep.py now fed with all joints whose outlines overlap by less than 62%
cov26.py, defects26.py (with new.py, oldstate.py), report26.py (with report26.tpl, dropped26.md, defmap.json)   build coverage.csv, defects.json and the report
g.py          python3 g.py <out.jpg> <columns> <width> <pictures>...     contact sheet
