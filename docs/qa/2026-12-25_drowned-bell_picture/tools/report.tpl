# The Drowned Bell: picture and movement, 25 December 2026

Live build, Netlify deploy 6b2e88c5 (commit f061a04e). Heavy recording on the same files served locally; the four P2 findings were seen again on the live site (PIC-002 there by the clapper only).

## Verdict

1. An animation studio would send this back for one more round of repairs, not for a new start: no P0, no P1, 4 P2, @P3@ P3, @P4@ P4.
2. The big new pieces hold. The fall and the catch in the pit, the shirt, both climbs, the run of the kiss and Teixeira's scene move with weight; faces and hands stay whole.
3. What breaks the spell are the hand-overs. Cups, the visiting card, the fragment and the bell's clapper vanish or go back into the giver's pocket (PIC-002, PIC-003).
4. Two seams sit at the worst possible places: a rectangle round the lips in the tender close-up before the kiss (PIC-001), and Duarte standing in the shop before he comes in by the door (PIC-011).
5. Lips match the new timings (mean 5.2 changes a second, shut at the end of every line). Rooms, light, depth and scale passed in all 67 states.

## What was checked

@TOTAL@

How: every picture and every actor's painting recorded on a virtual clock at 30 pictures a second, so the machine's load plays no part. Each change of painting was measured for head, hip, feet, height, outline and colour, and the suspects were looked at enlarged and at playing size. `automated` in coverage.csv means measured only; `observed` means looked at: for changes of painting, in strips of the drawn recordings, with the suspects enlarged.

A random tenth of the measured passes was looked at afterwards: @RANDOM@

Not checked, or only in part:
@GAPS@

## Findings

@FINDINGS@

## Every scene

Joints = different changes from one painting to the next in that scene. Passed = not part of a finding. The number is the largest shift of head, foot or height. `pit`, `pit2` and `pit3` are three recordings that together cover the whole pit scene; `cop` and `guitarv` are the two visits upstairs; names with `ch1_` to `ch5_` are sweeps of a room with everything in it used once. For PIC-005 the number is that of a painting the engine sets but never draws; what is seen is a short stop.

@SCENES@

## The rows of the change list

| row | what | verdict |
|---|---|---|
| 30 | Lacerda's shop repainted | PASS: pendulum behind the glass, four tagged clocks with four times, Ferreira's at 03:12, everyone in front of or behind the right thing. Two leftovers: `still_shelf` shows the old shelf with five clocks (PIC-016), Lacerda slides 8 px (PIC-004) |
| 31 | Steps outside the washhouse | PASS by day and at dusk |
| 32 | Nine facts in Lacerda's shop | Picture PASS: he turns to Alan and his lips move. The words belong to qa-voice |
| 33 | Alan alone on the quay | PASS: standing, lips, the dial of the clock |
| 34 | The kiss as one movement | Movement PASS, jacket PASS. Two faults: the frame round the lips (PIC-001) and the cut into the run (PIC-019) |
| 35 | Teixeira upstairs | PASS in movement, hands, faces, lips and badge. Clothes: nothing lies in two places, but shoes and trousers are missing (PIC-010) and the pile blinks once (PIC-009) |
| 36 | The pit | PASS from slip to walking off, both climbs, nobody inside anybody. Faults around it: the card (PIC-002, PIC-007), the key (PIC-006) |
| 37 | Mouth timing | PASS for 1,484 lines: open on stress, shut in pauses and at the end. One line over 8 changes a second (`alan_why_much`, 8.6), looked at and not chatter. Two lines have no mouth (PIC-014) |
| 38, 39 | Continue after Chapter III, museum door from the pit | Not mine (qa-play) |

## The last register, where I saw it

| ID | state |
|---|---|
| TDB-025 figures over each other | open in the finale, better elsewhere (PIC-008) |
| TDB-029 Lacerda see-through at the waist | fixed: he is solid behind his counter |
| TDB-034, TDB-066 walkway and water | open (PIC-008) |
| TDB-042 lamps in 1755 | open (PIC-016) |
| TDB-043 white corners of the photograph | open, unchanged |
| TDB-052 pigeons on the tram | not met |
| TDB-058 two see-through Alans | open (PIC-018) |
| TDB-060 the tongue's shapes | open (PIC-016) |
| TDB-062 clothes between pictures | mostly fixed in Teixeira's scene; leftovers in PIC-009, PIC-010, PIC-016 |
| TDB-071 pale line, weak shadows | better; white specks remain (PIC-020) |
| TDB-008 daylight against the hour | open by the user's choice, not judged |

## Seen in passing

- Nothing serious outside my lane. For whoever uses the previews: `?scene=finale` starts without the lantern in Alan's hand; in play he has it.

## Checked and dropped

@DROPPED@

## Regression list for the next build

1. Every hand-over: who holds the thing in the last picture of the run, in the first after it, and five seconds later (card, fragment, clapper, coffees, key, lantern).
2. `facecomp.py` over all speaking paintings: no see-through pixel inside a body.
3. Both visits from the story and from the preview, with Inês standing at 610 and elsewhere: nobody visible before the door opens.
4. `slide.py`: no standing joint of 5 px or more.
5. `scan.py`: no line spoken by a painting without a mouth, no mirrored neighbours, nobody twice.
6. `slow2.mjs` at 4 Mbit/s: nobody missing when a room lights up.
7. Any repainted room: the cutscene paintings that show it.
8. The ten key scenes with Effects Light and calm motion on a phone.
