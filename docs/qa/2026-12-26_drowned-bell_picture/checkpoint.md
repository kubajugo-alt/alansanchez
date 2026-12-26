# Checkpoint, qa-picture, 26 December 2026 (build 6c44bb1d, Netlify 6b2f4a26, offline 6dc3eb16b8)

Target http://localhost:8110 (frozen copy). Work folder: scratchpad/qa_picture/n. IDs continue from PIC-023.

## Milestones
1. 05:20 UTC: rules, last register, change list and code diff f061a04e..6c44bb1d read. Engine files are unchanged since the last run, so old joints can be carried over where neither painting nor story code changed.

## Milestone 2 (05:25 UTC)
Paintings of rows 43, 45, 46 all viewed enlarged (82). Candidates: PIC-023 cabin contradicts itself (shaking, ready, slap1, please, look); PIC-024 white fleck on Ze's crown in 10 paintings and on his face sheet; PIC-025 cap badge / key / cuffed wrist change between the Teixeira paintings; store_kiss painting swaps sides and clothes against the kiss before it (seen in recording r/kiss); tr5_cistern bell has a tongue; newspaper tile old design; Maria's room turns round between tile/sleep/dawn; ladder pair: see-through spot at Alan's throat with every mouth (facehole.py).
Layers over 18 smoothed rooms measured and looked at (lay.py): positions fit. Recordings run in the background (queuem.sh, scratch folder n/).

## Milestone 3 (05:59 UTC)
The machine restarted at 05:58; server 8110 went with it. I serve the same frozen folder read-only on 127.0.0.1:8111 (pid in scratch n/srv.pid). Queue resumed: `sh queuem.sh qa.txt; sh queuem.sh qb.txt` (pid n/q.pid; finished recordings are skipped).
Confirmed open from new recordings: PIC-001, 002 (fragment), 003, 008, 009 (Duarte), 010, 011, 014 (alan_rom_3 only; sore line has mouths now), 015, 019. Passed: 33 hard cuts of Ze's night and 11 of Teixeira's (one picture each, no mix), boat rocking smooth, sore run, bell letters light F C S B one by one, S struck alone goes green, tied Ines and mouths. Dropped: see-through spot at Alan's throat on the ladder (47 px, hidden by the dark pit).

## Milestone 4 (07:10 UTC)
Doors of the 18 smoothed rooms shut, half open and open (tools/doors.mjs): all fit; gold letters drop off Lacerda's door (PIC-029). All 68 room states photographed with Full effects (rooms/). PIC-022 open (washhouse again without Celeste at 4 Mbit/s). New: PIC-030 black painting in Teixeira's scene on a slow line (visits.js copHard). IDs settled: 023 cabin, 024 fleck, 025 cap badge, 026 first-kiss painting, 027 bell rod, 028 newspaper tile, 029 door letters, 030 slow line. Scratch: new.py + defects26.py build defects.json.
Queue now: qc.txt (lacdoor, Light/calm/phone, Discreet visit) then qb2.txt (rest of the room sweeps).

## Finished (07:51 UTC)
All lists done; report_2026-12-26.md, defects.json (29 open: 21 old, 8 new), coverage.csv (13,728 units) written. Nothing committed. Temporary films deleted, own server and queue stopped.
