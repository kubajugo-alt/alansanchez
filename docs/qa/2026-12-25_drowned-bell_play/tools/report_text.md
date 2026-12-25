# The Drowned Bell: play, puzzles, usability and speed (qa-play)

Build: live deploy 6b2e88c5 (commit f061a04e), 25 December 2026. Chromium only, Linux, 4 shared cores, no graphics card.

## Verdict

1. The game can be played from start to end, by both answers to the visits, and none of the orders of play tried locked it, with one exception.
2. The exception is serious: closing the page near the end of Chapter III leaves a save that cannot go on (PLA-001, P0). It is repaired in the tree, not on the live site.
3. Leaving the casting pit by the museum door shrinks Alan until a reload (PLA-005, P1). Also repaired in the tree only.
4. Three things around the game fail for whole groups of players: the offline copy never finishes in Chromium (PLA-020), the keyboard cannot open the clock lock (PLA-016) or the menu (PLA-010), and a silent font server keeps the game from starting (PLA-019).
5. The puzzles are fair and the four new scenes end cleanly under every condition tried. What is left there is wording and small targets.

Findings: {{COUNTS}}. **Before the next release: put PLA-001, 002 and 005 live, and repair PLA-020.**

## What was checked

{{UNITS}} units in coverage.csv: {{OK}} ok, {{DEF}} with a defect, {{UNT}} untested. A unit is one action on one thing in one place, in all the states it was tried in, or one puzzle, control, key, way or save case. Nearly all verdicts are "automated": the answer was recorded by script and the changes compared. About 95 answers picked at random were read by eye; one was wrong (PLA-009).

| Area | Done | Not done |
|---|---|---|
| Items on everything | 12,889 cells over 196 steps of the main route, plus the open places at nine moments | cells listed as untested in coverage.csv |
| Orders of play | both answers to each visit; every open place at nine moments; random games from six points and from New Game | a random game from New Game to the ending: three were tried, none left Chapter I in time |
| Rite | all seven different ways to go right or wrong; waiting at four moments; the whole finale at normal speed with the mouse | |
| Reloads | every autosave of the scenes with visits, end of Chapter III, pit, Lacerda, chapter cards | closing in the middle of every scene of the game |
| New scenes | sepit, vascolove, visitcop, visitcop2: 1.6 Mbit/s, Discreet, and Light + calm + Large; sepit, vascolove, visitcop and visitcop2 with Space held; sepit with random clicks | |
| Keyboard | opening, room, bag, notebook, choices, lock, cipher | a whole chapter by keyboard: the lock stops it in Chapter II |
| Touch | target sizes in 19 rooms, every panel on two phones (upright and sideways) and a tablet | a whole chapter by touch |
| Screens | 1920x1080, 1366x768, 1280x720, tablet, two phones | |
| Browsers | Chromium | Firefox and Safari: not available here |
| Speed | first load at three speeds, 33 rooms, frame times, 150 s of memory | frame times on a real graphics card; two hours of memory |

### Speed

| Measure | Result | Machine load |
|---|---|---|
| Title ready, no limit (live) | 1.6 s, 4.1 MB | 12 |
| Title ready, 9 Mbit/s, 90 ms (live) | 2.8 s, 1.7 MB | 12 |
| Title ready, 1.6 Mbit/s, 300 ms (live) | 9.0 s, 0.9 MB | 12 |
| Response to a click, 27 clicks | median 2 ms, worst 5 ms | 9 to 12 |
| Frame time standing, 34 rooms, Visual effects Full | medians 38 to 89 ms, slowest 95th 142 ms, worst 160 ms (shop) | 1 to 2 |
| Frame time walking, 34 rooms | medians 44 to 115 ms (quay), worst 180 ms (tavern). There is no graphics card here: good for comparing rooms only | 1 to 2 |
| Script memory | 53 to 69 MB in every room | 1 to 2 |
| New Game to the first own click | 235 s if nothing is skipped (known, TDB-045), 81 s with every line skipped | 2 |
| Pictures held in memory | at most 217 MB (tavern), no growth in 150 s | 6 |

### The project's own tests on this build

map_rule, robustness, tips, touch_press, smoke, loading and memory: all green (104 checks). Red:
- **qol.mjs**, double click on a door: a real fault (PLA-017).
- **offline.mjs**, never ends: a real fault (PLA-020).
- **a11y.mjs**, "Escape closes a close-up": a fault of the test. It waits 300 ms and the notebook takes 400 ms the first time. Escape works.
- **input_ui.mjs**, "Large is 1.25 times Medium": a fault of the test. The ledger's first page is a picture without text.

## Findings

{{FINDINGS}}
## Items

Every item that Alan carries can be looked at and gives a hint (27 items). In 12,889 tries nothing was lost, doubled or usable twice by mistake. Two things answered in silence: Duarte's wink, which is on purpose, and the bookshelves in Chapter V (PLA-021). Items leave the bag only here:

| Item | Used on | Gives |
|---|---|---|
| coin | coffee machine; bar | coffee; ginja |
| coffee | salted drawer | the 1955 file |
| Ferreira's key | Ferreira's door | the workshop |
| matches | oil lamp | light |
| desk key | tide clock | the lock can be reached |
| glass | weeping stone | the clean stone |
| Bastos's keys | his door, his case | flat, reel card |
| twin | Lacerda's case | the tongue |
| cabin tile | (with the tongue) | Zé saved |
| fragment | Zé and others | goodwill |
| sardine | Pessoa | the ledger |
| ledger | Lacerda | the way to Inês |
| lantern | Inês | the marks lit |

Four answers in dialogue choices were never picked first by the script (three to Vasco, one to Abílio); they are marked untested.

Weak spots: stock jokes for ideas that are right (PLA-012), hints for steps already done (PLA-008), the coin refused too early (PLA-015).

## Puzzles

| Puzzle | Clues | Wrong try | Fair? |
|---|---|---|---|
| Key in the sugar tin | Inês: "where he made his coffee" | stock line | yes |
| Pessoa on the ledger | he sleeps where the lamp is warm | he stays | yes |
| Teixeira and the tile | Rui, then Inês | he refuses | yes |
| The Sé: exhibits, dig, shirt, lanyard | one hint for each step, in order | a line for each | yes; PLA-005 on the way out |
| Throwing the key (timed) | the bar says "head down" | wider after 3 misses, sure after 5 | yes |
| Salted drawer | magnifier, "make it wet again" | a line | yes; PLA-015 |
| Clock lock 0312 | every clock has stopped at 03:12 | "wrong code", unlimited tries | yes; no keyboard (PLA-016) |
| Tide table and deaths | two papers side by side | a line | yes; not saved at once (PLA-014) |
| Bastos's shelf and reel | drawings on the spines; the rose | three different remarks | yes; labels are 6 px on a phone |
| Stone and cipher, 7 | the song: "seven times" | a line, unlimited | yes |
| Order of the founders | bells, then Abílio | a hint | yes |
| Lacerda's case | sketch, Abílio, Vasco | he watches; he comes back | yes; PLA-003, 004 |
| Proof for Zé | tide card | he doubts | yes |
| Cabin | what is at hand | the water rises in steps | yes |
| The four strokes (timed) | "last to first" | first wrong stroke costs two steps of water, no death | yes; after a wrong first stroke the tongue must be taken again (TDB-056) |

Waiting in the rite: no limit before the first stroke; then 25 s for each step, with a warning 6 s ahead. Death came 92 s after one stroke and 66 s after two, and Try again puts Alan back at the start of the strokes. The limit is the same with calm motion, and the death text still speaks of the wrong order when he was only slow (TDB-037).

## Orders of play tried

1. The main route (196 steps) and the same with both visits accepted.
2. Every open place at steps 24, 58, 107, 115, 134, 147, 155, 171 and 177: the map rule holds, one Sé pin, only the Carmo in Chapter V, no way out of the shop before the calls.
3. Random actions from New Game (three games) and from steps 20, 67, 100, 128, 156 and 172, with a reload every 25 actions (about 220 actions each; only 164 from step 156 and 33 from step 172): no locked state, no broken rule.
4. 200 random clicks from each of 24 moments, in 16 different places from the shop to the cistern: always playable afterwards, no error, Alan's size right.
5. Tongue first, twin second; reload while Lacerda is away; leaving the pit; closing at each autosave of the end of Chapter III.
6. All wrong orders of the strokes, and doing nothing.

## Known findings, looked at again

- Gone: labels cut at the edge with Large text (TDB-054, 14 rooms), the bag closing under a resting pointer (part of TDB-057), title and buttons on a phone (TDB-053).
- Still there: TDB-020 (as PLA-012), 037, 039 (Escape does not close the menu, at every size), 045, 046, 056.
- By choice, not reported again: TDB-008, 012, 019, 024, 036.
- Not looked at again: 026, 027, 028, 035, 040, 041, 055, 058 to 061, 064, 065, 067 to 070.

## Small things, not filed

- On a phone 667 px wide the menu ends exactly after "Visual effects": nothing shows that Save is further down. It scrolls and works.
- The numbers before the answers have a contrast of 3.7 to 3.9 (4.5 is the goal). "Continue" is pale (2.2) only while there is nothing to continue. The other text of the title, the menus, the notebook and the message box is at 8.5 or more. Captions over the pictures were not measured.
- On phones held upright the panels' text is 5 to 7 px; the game asks to turn the screen.
- The "Read" tag under a thing in the bag is 10 px high on a phone held sideways.
- Two tabs: the last one to save wins.

## Seen in passing

Nothing serious outside this lane.

## Checked and dropped

- "Stuck" at the bottom drawer: my own pause of 425 s.
- "Silent" answers at Bastos's shelf and case: a panel opens, which that script did not count.
- The offline download "updated online while downloading": my test copy was linked to the tree while it was being edited.
- The whole-game offline stall blamed on the fonts: wrong, it is PLA-020.
- Low contrast of the message box (1.5): it lay behind an open document when I measured it.
- First run of the wrong strokes: started before the blood was on the tongue, so it proved nothing; repeated.
- Vanishing Alan at the museum's exit in the tree: only by the test hook, not by a player.
- visitcop2 with Discreet shows the bedroom: only by that link, which starts in the middle; in the game Discreet skips it (30 lines instead of 52).

Limits of this run: the local copy had the live build's code, but its pictures and voices were links to the working tree, which changed in the evening (mostly Zé's scene). It does not touch the findings here.

## For the next build

1. Every autosave written inside a scene, loaded again.
2. Alan's height, pose and clothes on entering every room.
3. The offline copy to its end, then an update of one file.
4. The keyboard alone from New Game to the Chapter II card.
5. The game with the font request unanswered.
6. The save, byte for byte, before and after each preview link.
7. Clicks from the first moment of loading, throttled.
8. qol.mjs, a11y.mjs and input_ui.mjs green, or the test corrected.
9. Items on people: no stock line for the pairs of PLA-012.
