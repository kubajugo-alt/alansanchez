# Log, qa-picture, 2026-12-25

Times UTC. Load = `uptime` (4 cores, two other QA runs beside this one).

- 14:54 Read the instructions, change register, last register, code map, story. Build check: the hashes of js/sprites.js, se.js, copruns.js, visits.js, lipsync.js, faces.js, actor.js, offline.json and index.html are equal on the live site and in the working tree.
- 15:21 Own server on 8111. Inventory dump: 5396 pictures, 1301 mouth sets, 33 rooms, 0 missing files.
- 15:22 Virtual-clock recorder (30 pictures a second of game time, whatever the load). Kiss, then pit recorded.
- 15:25 All 59 cutscene paintings looked at; 51 of 52 backgrounds; all character paintings measured.
- 15:30 Mouth sheets: sheets 0 to 28 of 35 looked at. First tool error found and corrected (pair_vasco_shirt, scaled patches).
- 15:33 Quick recorder without drawing, for the joint inventory of every scene. For about a minute two of my browsers ran together, against the one-browser rule; stopped the drawing one and put them in sequence. Load 17.
- 15:35 First firm finding: line across both cheeks in the kiss (mouth patches with see-through edges).

## Findings list as they are verified (working notes, 16:50 UTC)
- PIC-001 pair_vasco_brow: see-through frame round both mouths (kiss, lines alan_love_tie and vasco_love_tie; facecomp.py shows it from the files alone).
- PIC-002 card (pit, 6283-6291) and fragment (Ch. III, 15.8-16.3 s): the way out is the way in played backwards, so Vasco takes both back into his own pocket.
- PIC-003 Thursday: two white cups vanish from Alan's hands as Vasco climbs (row 25148-25681 ms), 3.2 s empty hands / hand in pocket, then he hands over a brown cup; his own cup vanishes after it. Cause se.js:941 coffees(false).
- PIC-004 sideways slides between paintings (slide.py): guitar_floor2/3 16 px, 1/4 and 1/2 8 px; lacerda/lacerda_idle3 8 px; alan_lu_fluster a03/a04 17, a07/a08 15; laundry a06/a07 10; kneel_down_run_a01 8.
- PIC-005 waypoint flash of the standing painting, 33 ms (cop, duarte, ze, ines, alan_back).
- PIC-006 key leaves 0.2 s before the arm moves (alan_throw1>alan_throw2 is a morph without points: holds the old painting for half of 0.34 s).
- PIC-007 card joint: Alan 9.6 px lower than the frame before, and back up at the end.
- PIC-008 finale: Alan walks through/behind Lacerda on the one-man walkway; feet dry on the flooded floor without a ripple.
- Pit: slip, balance, fall, catch, turn, shirt, collar, both climbs, walking off seen picture by picture: PASS.
- Dropped: tie missing in pair_vasco_shirt (it is there, behind his hand); finale cut at 37.2 s (preview only); missing figures in the first finale video (my recorder's draw switch emptied the figure cache; fixed, re-recorded).
- 17:05 visitcop drawn, all joints: PASS except PIC-009 (floor clothes missing for one picture at 69320 ms, pair_ck_but_000), PIC-010 (both men's shoes and Teixeira's boots gone at 116687 ms without being taken off), waypoint flashes. Romance (cabin) drawn: PASS; two Alan lines without a mouth (alan_rom_3, alan_rom_sore). Dropped: sweater gone after ze_un83 (it lies on the floor all through).
- Lacerda's shop drawn: pendulum swings behind the glass, four tagged clocks each with another time, faces, hands: PASS; slide lacerda/lacerda_idle3 8 px.
- 17:16 visitguitar drawn: PASS except PIC-009 (guitar case 63315 ms and clothes 101715 ms gone for one picture) and PIC-011 (Duarte stands on the rug 1781-2648 ms while Ines walks to her place, vanishes, then comes in by the door; visits.js arrive() makes the visitor visible before she has walked). Stills of the bed load (art/review/stills). Bath drawn, looked at every 8th picture: PASS.
- 17:53 PIC-005 re-checked in pixels: the standing painting between two legs of a walk is NEVER drawn (it is set at the start of a 0.14 s fade and replaced in the next frame). The flash is dropped; what remains is a stop-and-go at each corner with the step starting over (P4).
- 17:55 PIC-012 Lino and Lacerda 7-8 % smaller when they set off. PIC-013 cold open: the tile on the pillow is a flat coloured rectangle. PIC-015 end of the ladder painting (Thursday): see-through 0.1 s, both cups gone, Alan stands without standing up, Vasco cut from half up to standing. PIC-016 cutscene paintings against rooms. PIC-019 hard cut into the kiss run at 19931 ms, both men turn in one picture.
- 18:05 PIC-013 dropped: the room cold_open (with the flat tile) is only a fallback when the paintings are missing (main.js:80, 232); the player sees the painted opening.
- 18:20 Sweeps of all room states done. Rooms with Effects Light on a phone screen: PASS. Ten key scenes with Light and calm motion: same joints as Full.
- 18:30 Live site: PIC-001, 002 (clapper), 003, 011 seen again. Clapper added to PIC-002.
- 18:45 Slow line 4 Mbit/s: held paintings wait, but figures that start in a loop or pose are not drawn at all until it arrives (PIC-022).
- 18:55 PIC-014 cut down: Ze is seen from behind in his two lines. PIC-010 cut down to P4: the boots are on the floor. PIC-021 added (mirrored turns).
- 19:04 to 19:17 quiet at the coordinator's request; ending recording stopped and repeated.
- 19:25 Whole ending (dawn, eight paintings, Thursday, reserve) seen: PASS apart from PIC-003, 015, 016. Opening seen: PASS.
- 19:45 Random tenth looked at; measure improved (one-step poses) and run again; report written; server stopped, raw recordings deleted.
