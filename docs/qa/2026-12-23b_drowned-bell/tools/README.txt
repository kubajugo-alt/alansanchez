Tools of this run. The first line of each script in this folder gives its usage.
blind/          Phase A helpers: they send clicks to driver.js (port 8900) and make contact sheets. Paths point at the tester's scratch folder: change S= first.
                a.sh <name> "<actions>" plays a list of player actions; the other .sh files are short forms (click, bag, combine, notebook, view).
probe_scripts/  Bodies for probe.js, for a LOCAL copy only (they set game state). Usage for each:
                STATE=<saved storageState.json> node probe.js http://localhost:8110/ - <out dir> probe_scripts/<file>.js [WxH] [light|full]
  cist cistern: wrong order, death, retry, reload | credits what the credits leave of the saves | kb keyboard in the cistern
  tab Tab with a window open (scene pushed up)    | nb notebook pages at each text size      | nbclose what follows closing the notebook
  menu options menu and Escape                    | newg New Game over a saved game          | vp layout at a given screen size
  marks names shown by H in six rooms             | tank double figure on Light              | news newspaper on the corkboard
  walks walk frames of the whole cast             | live loading figures of the live page    | lyrics Duarte's song sheet
  offline download, pause, reload, continue, then play with the network off
