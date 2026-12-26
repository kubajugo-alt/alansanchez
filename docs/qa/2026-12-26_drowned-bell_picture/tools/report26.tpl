# The Drowned Bell: picture and movement, 26 December 2026

Build of 26 December 2026, commit 6c44bb1d, Netlify deploy 6b2f4a261327ca8cbfcec378, checked on a frozen copy served locally. Not checked on the live site.

## Verdict

1. An animation studio would send this back for one more round of repairs, not for a new start: no P0, no P1, @P2@ P2, @P3@ P3, @P4@ P4. All 21 old findings are still open (two of them partly repaired), none has come back, 8 are new.
2. The new long scenes hold. All 44 cuts between Zé's and Teixeira's paintings fall in one clean picture, the slaps sit on their cuts, the boat rocks smoothly, and Alan's new sore movement joins without a jump.
3. The 18 smoothed rooms are safe: doors, signs, tape and lamps sit in place, by day and by night, in Full and in Light. The one fault is small: Lacerda's gold letters drop off his door while it swings (PIC-029).
4. What the new paintings do not hold is continuity: the first-kiss painting swaps the two men and their clothes (PIC-026), Zé's closed cabin turns into an open deck in five paintings (PIC-023), and Teixeira's badge and key change (PIC-025).
5. The faults that hurt most are the old ones: the frame round the lips before the kiss (PIC-001), the things that vanish from hands (PIC-002, PIC-003), and Duarte in the room before he comes in (PIC-011).

## What was checked

@TOTAL@

How: the ten key scenes were recorded picture by picture on a virtual clock at 30 pictures a second, so the machine's load plays no part (the opening, the ending and the bath as every third to sixth picture, the pit as every second). The other scenes and all room sweeps were recorded as figures only and measured for head, hip, feet, height, outline and colour. `automated` in coverage.csv means measured only; `observed` means looked at.

Carried over: @CARRY@ units keep yesterday's look (@DATE25@ of them dated 25 December, the rest measured again today). Only units whose files are unchanged since build f061a04e, the build of the last run; that is stricter than the commit cb70c3ac you gave me. All @NEWST@ paintings, 53 figure paintings, 49 mouth and lid files, 18 rooms and 16 layers that are new or changed were looked at today.

Random tenth: 120 of 1,193 joints that had passed by measure, and all 350 joints that yesterday's recordings did not have. Three changes of the whole pose had slipped through again (Pessoa from walking to curled up; Vasco from standing to crouching). I tightened the test (outlines that overlap by less than 62%) and ran it over everything: 89 suspects, all looked at, 5 more for PIC-018.

Second pass, from the start again: opening, kiss, pit, bath, both visits, Zé's night, finale with the race, Thursday, ending. I judge from strips of pictures at even steps of time, not from a running film; a person should still watch these once at normal speed. It brought the direction of Maria's bed (PIC-028) and nothing else new.

Not checked, or only in part:
- @NM@ figure paintings that no recording showed in motion. Yesterday I saw them, or every few of a long run, on contact sheets only. Most seem to be spares (a guess).
- The live site itself, a real phone, Safari and Firefox. The phone was a small window (844x390) in Chromium.
- The slow line today: the washhouse, Teixeira's scene and Zé's night. The seven other places are carried over from yesterday; the cistern and Bastos's landing were not done.
- Things on the user's list (twelve repaints, `still_ze_lift`, Zé's old face, the two unmerged branches, fog in the cistern, the bad ending) were seen, and not counted.
- Real-time smoothness: four cores shared with two other runs. No statement about frame rate.
- The pit in Light with calm motion after the catch (shirt, key, climbing out, card): Full effects only.
- The words of the lines (qa-voice). The pigeons on the side of the tram did not come up again.

Disclosure: the machine restarted at 05:58 UTC and the server on 8110 went with it. From then on I served the same frozen folder, read-only, on port 8111 myself. Once I stopped a tool of my own, already crashed, by its name instead of its id.

## The last register, one by one

| ID | sev | state | note |
|---|---|---|---|
@OLD@

Fixed: 0. Regressed: 0. PIC-014 and PIC-016 are partly repaired.

## The rows of the change list

| row | what | verdict |
|---|---|---|
| 38, 39, 40 | Continue after Chapter III; museum door from the pit; the sound of the bath | Not mine (qa-play, qa-voice). The picture of the bath and of the pit is unchanged and passes |
| 41 | New words | Picture part PASS: the reel's icon is clean and readable small, every new line has its lip timing. Zé's night starts with the wet jumper and ends with the sore lines, which now have mouths; `alan_rom_3` right after them has none (PIC-014) |
| 42 | Lines after the slaps, cut between the two men | PASS, now part of row 46 |
| 43 | Teixeira upstairs, twelve paintings | Cuts PASS (11 of 11). Faces and hands PASS. Badge and key change (PIC-025). On a slow line a painting can be black (PIC-030). In Discreet the real visit shows none of it |
| 44 | New takes for twelve lines | Mouths match the new timings and shut at the end. The voices belong to qa-voice |
| 45 | 47 paintings, 18 rooms, bell letters, pit pair, tied Inês | Rooms PASS except PIC-029. Bell letters PASS: F, C, S, B light one after another, sit on the metal, a letter struck out of turn (tried with S) answers alone. Tied Inês PASS (angry and afraid, ropes, all mouths). Pit pair PASS as a painting with all its mouths; it still ends in a jump (PIC-015). Paintings: PIC-026, PIC-027, PIC-028; the other changed ones PASS |
| 46 | Zé's scene between the embrace and getting dressed | Cuts PASS (33 of 33, none mixed or black). Slaps a and b fall exactly on their cut, the third inside its painting. The boat rocks smoothly, about 2 degrees each way, 1.7 s a swing, slowly growing; it stands still with calm motion. Discreet PASS. Hair and clothes of both men hold. Faults: the cabin (PIC-023), the white fleck (PIC-024) |

## Findings, new ones first in each severity

@FINDINGS@
## Every scene

Joints = different changes from one painting to the next in that scene, as recorded today. Passed = not part of a finding. The number is the largest shift of head, foot or height. `cop`, `gv` and `guitarv` are the two visits upstairs, `copfloor` and `cop2` the new scene and the morning after, `clap`, `sech3`, `kiss` the reserve and the cloister, `lacdoor` Lacerda's door. Names with `ch1_` to `ch5_` are sweeps of a room with everything in it used once. For PIC-005 the number is that of a painting the engine sets but never draws; what is seen is a short stop.

@SCENES@

Paintings that follow each other by a cut: Zé's night 33 of 33 passed, Teixeira's scene 11 of 11, opening 9 of 9 and ending 11 of 11 fades clean.

Light effects, calm motion, 844x390: ten scenes, no fault that Full does not have; the extra joints are idle gestures that fell at another moment. The pit was recorded in Light only up to the catch.

## Seen in passing

- Preview only: `?scene=visitcop2` shows Teixeira's twelve paintings even with the setting on Discreet, because the link jumps over the check. The real visit does not (recorded).
- Preview only: `?scene=dawn` does not exist and plays the opening instead.
- Small things not worth a number: the lighter's flame in `still_cigarettes` is not at the tip of the cigarette; Alan's jacket is lighter in `still_1955_a` than in `still_1955_c`; `still_tr2_ines` has lost its tally strokes; the line "hands up" shows hands in the air while the words before it send him flat to the wall.

## Checked and dropped

@DROPPED@

## Regression list for the next build

1. Every hand-over: who holds the thing in the last picture of the run, in the first after it, and five seconds later (card, fragment, clapper, coffees, key, lantern).
2. `facehole.py` over all speaking paintings: no see-through pixel inside a face.
3. Any repainted scene painting: laid beside the one before and after it (who stands left, clothes, badge, key, wall behind) and beside the room it shows.
4. Both visits from the story and from the preview: nobody visible before the door opens.
5. `cuts.py` over Zé's night and Teixeira's scene: every cut in one picture, none black; once with a painting held back (`ss2.mjs`).
6. `doors.mjs` over the rooms outside: everything painted on a door swings with it.
7. `slide.py`: no standing joint of 5 px or more. `scan.py`: no line without a mouth, no mirrored neighbours.
8. `slow2.mjs` at 4 Mbit/s: nobody missing when a room lights up.
9. The ten key scenes with Effects Light and calm motion on a phone.
