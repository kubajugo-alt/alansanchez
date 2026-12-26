# Checkpoint
Phase A started 2026-12-23 21:35 UTC. Driver: tools/driver.js on port 8900, profile in the scratch folder `play/profile`.

## Milestones
- 22:46 UTC: Ch. I, the Se done (charter, register, card of 1956). Next: shop, Ines has the register. Active time so far about 45 min.
- 23:05 UTC: CHAPTER I DONE by play, no hints, no intervention. Wall 1 h 29 min (mostly tool delay); active time about 60 min. Now Ch. II, in the tavern at 13:30.
- 00:46 UTC (24 Dec): Ch. II, Bastos's flat done (both tapes). No hints beyond Ines's own unasked ones, no intervention. State: scratch play/state_ch2b.json. Next: leave the flat, look for Lacerda.
- 00:56 UTC (24 Dec): CHAPTER II DONE by play. Wall 1 h 51 min; active about 75 min (my estimate). One Ines hint asked for (salt), one unasked; no intervention. State: scratch play/state_ch3.json. Now Ch. III, shop, 15:30.

### Milestone: Chapter III finished 01:52 UTC (24 Dec)
Wall about 56 min; active play about 40 min (estimate). No hint asked, no intervention, no blocker. Saved state: scratch play/state_ch4.json (start of Chapter IV, 17:15).
Verified significant: heist chain (deaf ringer, twin tongue, music box) is the strongest puzzle; bag opens by itself and stays open over cutscenes; daylight continuity breaks (Se outside dark at 15:30, museum sunny one click later); picture after Duarte's scene is off-model; notebook cannot be opened on the map.
Next: read the founders' page, find Ze (Maria Fe, Cais do Sodre) before 18:23.

### Milestone: Chapter IV finished about 02:16 UTC (24 Dec)
Wall about 24 min; active about 20 min. No hint asked, no intervention, no blocker. Saved state: play/state_ch5.json (start of Chapter V, 19:00, Ines missing).
Significant: rescue of Ze without any felt danger; bag and combination label stay over the scene; love scene with Ze without player choice; 25 s black "Loading" inside it; three different skies in the same scene.
Next: search the shop, find where Lacerda took Ines, before 00:35.

### Milestone: Chapter V finished, THE END at 02:55:37 UTC (24 Dec). PHASE A COMPLETE
Chapter V wall about 40 min, active about 35 min. Whole blind run: wall about 5 h 20, active about 3 h 50 (estimates; my tool delay is the difference). No blocker, no intervention, one hint asked.
Next: Phase B (code, docs, suites on export at port 8110), then Phase C, then report and defects.json.

## PHASE B/C progress (from 24 Dec 02:58 UTC, on a local export of 3cfe7536 served on 8110/8098; index.html identical to live)
- Done: unit 69/69; validate 0 errors for Game I; play.mjs won (175 steps, 1172 s); robustness, loading, captions, a11y, touch_press, story_hints pass; qol 6/8 (two stale/failed checks); items_on_alan: 20 objects refuse on this build (fixed on branch, entry 120); smoke running.
- Confirmed causes: bag focus scroll (#game.scrollTop 108 with Tab), documents ignore Text size, phone corner buttons overlap, keyboard can't pick items 10+ nor use on Alan, Rui's walk frames face the other way, manual save wiped at the credits, tr5_3 line over the phone picture, death text/clock.
- Next: finale + door films, audio recordings, ASR, then report + defects.json.

### Milestone: Phases B and C finished, report being written (24 Dec, about 04:30 UTC)
defects.json written (51 entries, no P0, one P1). Remaining: last speech-recognition lines, offline test, final checks.

### RUN COMPLETE (24 Dec, about 04:43 UTC)
report_2026-12-23.md and defects.json final and cross-checked (51 IDs, all evidence files present). My servers and browser are stopped. Nothing committed.
