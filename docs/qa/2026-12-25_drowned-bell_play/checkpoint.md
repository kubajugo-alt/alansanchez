# Checkpoint qa-play, drowned-bell, 2026-12-25

Build: deploy 6b2e88c5, commit f061a04e (live index.html and offline.json identical to the working tree).
Server: node tools/serve.js /home/user/alansanchez 8113

## Milestones
1. [done] Setup, code of the engine and chapters I to V and the Sé read, 11 candidate faults listed.
2. [running] State snapshots of the whole game (tools/snap_play.mjs) in the scratchpad, qa_play/snaps.
3. [done] PLA-001 (P0) confirmed live: reload after Duarte's visit at the end of Chapter III. Sent to the main session. tools/ch3end.mjs repeats it.
4. [done] First route: 196 snapshots (scratchpad qa_play/snaps). Second route with both visits accepted, from step 67 (snaps2): plays to the end.
5. [done] The same dead saves (PLA-001) also after "Show him the piano" (snaps2/154_w0, w1).
6. [running] Item table (tools/table.mjs, out/table.jsonl), random clicks (tools/monkey.mjs, out/monkey.jsonl).
Local copy of the live build: qa_play/www/live, served as http://127.0.0.1:8113/live/ ; the working tree as /tree/.
Verified so far: PLA-001 P0; PLA-002 the save under the Chapter IV card skips Inês's pages (P2); PLA-003 bare velvet after the swap (P3); PLA-004 Lacerda back behind the counter after Continue while he is away (P3).
7. [done] Item table 12,889 cells, detours at nine moments, random games, 24 x 200 random clicks, rite, new scenes in five modes, screens at eight sizes, project tests, offline, contrast, frame times.
8. [done] Second pass at normal speed (opening, bath, Zé, race, tr5, rite to the credits).
9. [done] coverage.csv (5,915 units), defects.json (21), report_2026-12-25.md, log.md.
Not done: Firefox and Safari, a chapter by touch, two hours of memory, a graphics card, closing in the middle of every scene.
To rebuild the papers: tools/register.py, then tools/cover.py, then tools/report.py. The raw data (snaps, out) was in the scratchpad and is not kept in the repository.
