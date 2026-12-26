# Log, qa-voice, 2026-12-25

- 15:15 UTC start. Build: live deploy 6b2e88c5, commit f061a04e. sha1 of lines.js, ch4.js, audio.js, visits.js, lipsync.js, index.html, offline.json and the voice manifest equal on live and in the working tree, so files are measured locally and the game is played from http://localhost:8112/.
- 1,718 lines, every one with a recording; 19 recordings with no line (not shipped to a player's ear).
- Offline speech recognition: whisper base.en on all recordings (small.en on the doubtful ones). No recording or line left the machine.
- Load on the 4 cores 8 to 16 during the run (two other agents): timings seen in the browser are written with the load.
- 15:28 to 16:30 recordings, effects and music measured; full game traced in fast mode (won); 53 of 55 preview scenes traced (finale and finalerace wait for clicks: tool limit).
- The tree moved during the run: logs 166 (16:10) and 167 (16:48), flow only (ch3.js, main.js, se.js, index.html). Tests from 15:51 on ran with them; lines, sounds and recordings unchanged. Findings 1, 2 and 3 checked again on the live address at 18:20.
- 16:30 to 18:06 real-speed runs with sound, one browser at a time, load 4 to 14: visitcop2, quayafter, sepit, vascolove, coldopen, romance, bath, visitcop, Lacerda's facts, the last blows, the ending, the pit by the player's way, the first four minutes, both songs.
- 16:50 VOI-001 found (79 calls of water_scoop in 9 s), cause read, proved by setting the missing number (2 calls) and with free drawing (367 calls).
- 16:58 to 17:17 lines in context: 758 answers in saved states 62 to 196 (saves made by qa-play, read only).
- 17:18 skipping 72 tries; 17:31 and 18:10 room levels (first run stopped at the quay, finished from there; the cabin's value there was wrong because the tool forces flags: measured again in saved states).
- 18:15 wrong items in Chapter V: 312 tries. 18:25 captions against heads: first measure (box) too rough, shown by a picture; done again by letter rows.
- Not done: listening; telephones; Firefox, Safari; Duarte's night and the Discreet setting at real speed.
