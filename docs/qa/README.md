# QA reports

Made by the `game-qa` agent (`.claude/agents/game-qa.md`): an independent tester that plays, tests and reports, and never changes the game. Ask for it by name, for example "Use game-qa on the live build" or "game-qa: only phase C, on http://localhost:8098/". This page is free of spoilers, because the agent reads it before its blind playthrough. Keep it so.

Three specialists beside it check every unit of one lane each, not a sample (`.claude/agents/`): `qa-picture` (all that is seen: paintings, poses, joints, mouths, depth, light; IDs PIC), `qa-voice` (all that is heard and read: lines, story facts, recordings, captions, effects, music; IDs VOI), `qa-play` (all that is done: puzzles, every item on every hotspot, choices, saves, devices, speed; IDs PLA). Their folders end in `_picture`, `_voice`, `_play`. They read the spoilers first; the blind phase stays with `game-qa`.

Two more look at what those can't:
- `qa-newcomer`: a first-time player. One blind playthrough from the title to the credits, from the screen alone (through `docs/qa/tools/blind.mjs`), then what it understood set against what was meant: clarity, leads, puzzles, pace, choices. IDs NEW, folder `_newcomer`. Run it last, on a build whose known faults are fixed, and never tell it anything about the game.
- `qa-device`: phones, tablets, slow connections: loading, memory, smoothness, touch, reading, and a 20-minute check for a person with a real phone. IDs DEV, folder `_device`, port 8114. Run its performance part alone, on a quiet machine.

One folder per run, `<YYYY-MM-DD>_<target>/`: `report_<date>.md`, `defects.json`, `log.md`, `checkpoint.md`, `evidence/`, `tools/`. None of it goes out with the game (`.gitattributes`).

## Targets

| slug | game | live | local | ID prefix |
|---|---|---|---|---|
| `drowned-bell` (default) | Alan Sanchez: The Drowned Bell | https://alan-sanchez-drowned-bell.netlify.app/ | `npx http-server -p 8098 -c-1 .` | TDB |
| `shortest-night` | Alan Sanchez: The Shortest Night | https://alan-sanchez-shortest-night.netlify.app/ | the same in `sequel/`, port 8097 | TSN |

Another game: add a row, or give the address when calling the agent.

Standing checks for `drowned-bell`: Alan's personality, sexuality and background without stereotype; Inês's agency; Vasco's characterisation; Lisbon in 1995 and its history; the rules of the supernatural. The game has a content setting (full or discreet): test both. Its stage is 1280×720, scaled to the window.

What to give extra attention while playing (no spoilers): faces and mouths of everybody who speaks, breathing and small body movement, how one pose runs into the next in scenes between two people, birds, fog and water and what they pass behind, sounds against voices, clothes that stay the same from shot to shot.

What changed since the last run is listed per game in `changes_<slug>.md` (now: `changes_drowned-bell.md`). It is full of spoilers: open it only after the blind phase, then verify every row.

## `defects.json`

An array of objects:

```json
{ "id": "TDB-001", "title": "", "category": "graphics|animation|audio|gameplay|puzzle|narrative|ux|accessibility|technical",
  "severity": "P0|P1|P2|P3|P4", "classification": "confirmed defect|design concern|subjective observation|unverified hypothesis",
  "basis": "observed|automated|code", "location": { "chapter": "", "place": "", "subject": "" },
  "build": "", "environment": "", "preconditions": "", "steps": [""], "expected": "", "actual": "",
  "frequency": "n/m", "reproduced": true, "impact": "", "evidence": ["evidence/TDB-001/…"],
  "suspected_cause": "", "recommendation": "", "acceptance_criteria": [""], "effort": "S|M|L", "status": "open", "branch_note": "" }
```

IDs are never reused: a later run continues after the highest number in earlier registers (looked up after its blind phase) and, for an old issue, keeps its ID and updates `status` (`open`, `fixed`, `regressed`).
