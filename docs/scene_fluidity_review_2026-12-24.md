# How fluid are the acted scenes? Review, 24 December 2026

Scenes: the bath, Teixeira (upstairs, and the morning after), Duarte, Zé, Vasco (Thursday and the reserve).
**This is a review only. Nothing in the game was changed.**

**How it was checked.** Each scene was played in the real game on "Full" with its clock slowed evenly, 30 pictures for every second of game time. So the timings below are the game's own and not this computer's speed. Every change of painting was logged. "Head jumps 52 px" means on the game's 1280 x 720 picture, where Alan is 370 to 470 px tall. "Overlap" is how much of the new figure covers the old one: above 80% reads as movement, below about 60% you see two of him for a moment. Four of the fixes were tried in the test browser only; they are marked **tried**.

## The short version

The drawings are mostly not the problem. The joins are. Five causes explain most of the stiffness:

1. **Good in-between frames are smeared.** In the bath, every quick frame (50 ms) is given a 160 ms dissolve, so it is replaced before it has finished appearing.
2. **Movements are cut off before they arrive.** The bath gives many moves 420 ms, but the later, richer frames need 450 to 500 ms.
3. **For an instant, people turn to ghosts.** When two figures become one painting, the partner fades out before the painting has arrived.
4. **The old picture is still there when the lights come up** after a black screen.
5. **Everything stops, then everything jumps.** A couple holds one position for 7 to 38 seconds while only eyes and mouths move, then changes in 0.16 s.

Nearly all of it can be fixed with timing, order, sound and paintings you already have. No new intimate artwork is needed anywhere.

| Scene | Verdict |
|---|---|
| Bath | The richest animation and the roughest joins. Most to gain. |
| Teixeira | The smoothest love scene. A flicker at the start, and a jacket that puts itself on at the end. |
| Duarte | The stillest: nine positions in just over a minute, each joined by a quick dissolve. |
| Zé | Good pace and sound. The approach and the dressing are the weak spots. |
| Vasco | The kiss arrives abruptly; then two very long holds. Thursday has two small mistakes. |

---

## 1. The bath

**Verdict:** the swim, the jump and the splash work. Undressing, climbing out and dressing feel like freeze, burst, freeze.

1. **Smeared frames, all the way through.** The dissolve is meant for the big paintings but also lands on the quick frames, so Alan looks blurred exactly when he moves. *Fix:* use the 160 ms dissolve only between main paintings; quick frames get their usual 25 ms. **Tried:** the frames become crisp at once. *New art: no. Effort: small. Risk: low.* The neatest place is one line in `js/engine/actor.js`, which Game II shares; it can also be done from the bath's own code.
2. **Eight moves never arrive.** Dropping the jacket, tossing the T-shirt, the crouch before the jump, swinging off the rim, climbing down, picking up his shorts, dropping the towel for the jeans, and putting the jacket on. Each needs 400 to 500 ms and is cut at about 420, so its last painting never appears. Five times the following set of frames is then skipped as well: 47 finished frames nobody sees (T-shirt to belt 8, swing 10, climb-down 10, shorts 10, jacket 9). *Fix:* start counting the hold when the movement ends, not when it begins. *New art: no. Effort: small to medium. Risk: low; adds about 3 seconds unless item 3 is done too.*
3. **Freeze, burst, freeze.** Main poses are held 600 to 900 ms, then movement comes in bursts. *Fix:* hold only the moments that matter (jacket off, T-shirt over his head, the grin back) for 500 to 700 ms, and let the others flow on after 100 to 200 ms. *New art: no. Effort: small. Risk: your board set these holds, so you should see it first.*
4. **Seven faulty frames.** The first frame of several movements has a pale lilac or grey shadow of the previous pose painted into it: jacket off, T-shirt off, the fly, the belt, T-shirt on, jacket on (`alan_lu_bn_` `jacket_a01`, `tee_a01`, `zip_a01`, `belt2_a01`, `tee2_a01`, `jacket2_a01`). In another, `jeans_a06`, he is 28 px shorter for one frame. *Fix:* skip those frames. *New art: no. Effort: small. Risk: very low.*
5. **He jumps sideways where a movement meets its painting.** T-shirt to belt: head 52 px, overlap 43%. Belt to jeans: 44 px, 30%. Into the turn: 25 px, then a zigzag of 14 to 28 px. *Fix:* line those frames up on his feet and hips. *New art: no. Effort: medium. Risk: low.*
6. **The jeans change colour.** They are 10 to 45% lighter and greyer in the quick frames than in the paintings, so they flash at each move. *Fix:* match the colour of the frames once. *New art: no (a colour correction, needs your eye). Effort: medium. Risk: low.*
7. **Dressing goes in the wrong order.** At 60.5 s jeans appear for one frame while he is still in the towel. At 61.4 s he has jeans on; at 61.8 s he is stepping into them again. *Fix:* leave out those two sets of frames (`pants_up_a`, `pants_up_b`). *New art: no. Effort: small. Risk: low.*
8. **Boots and clothes come and go.** Boots on at 20.2 s, barefoot at 20.4 s. Dressing, barefoot at 62.8 s and booted at 63.3 s. The jacket, T-shirt and jeans vanish instead of lying on the floor. *Fix:* the cheapest is sound (two boot thumps, cloth landing) at those moments. A small pile of clothes by the tank would solve it properly. *New art: optional, one object with no person in it. Effort: small, or medium with the pile. Risk: low.*
9. **Little hops in steps.** Getting out of the jeans he moves 5 px every 175 ms, like a clock hand. *Fix:* the same distance as smooth hops. *New art: no. Effort: small.*
10. **The long raised arm.** After the throw he holds his arm out for 8.8 s, through both lines. *Fix:* use the existing painting with his hands on the rim (`alan_bn_reach`) for the conversation, then crouch. *New art: no. Effort: small. Risk: check the look of the join.*
11. **The swim loop.** From wringing his hair to hands down, his head jumps 29 to 40 px and he flips left/right every round. The two moves with quick frames (sinking back, the splash) are lovely. *Fix:* stay on those two, with the hair pose once. *New art: no. Effort: small. Risk: the flips come from your own board, but clash with your "no direction flips" rule: your decision.*
12. **Getting off the rim.** At 50.55 s he moves about 125 px in a single frame, from sitting to standing beside the tank. The next three positions also start already in their new place (overlap 31 to 45%). *Fix:* slide him there during the movement, and let items 1 and 2 bring back the 20 lost frames. *New art: no. Effort: medium. Risk: medium, he must stay in front of the tank.*
13. **Silence.** From leaving the water to fully dressed (about 20 s) there is not one sound. *Fix:* the game already has `cloth_shirt`, `cloth_jacket`, `belt_buckle` and `step_wet`. *Effort: small.* Sound joins two pictures better than any dissolve.

**Leave alone:** the walk behind the tank and the straight cut there; the jump, the fall, going under, the splash and coming up; the black screen before he sits on the rim; the women's reactions; hauling himself up (overlap 91 to 93%).

---

## 2. Teixeira

**Verdict:** the model for the others. He moves while they talk, with drawn movement between positions.

1. **He blinks out of existence.** At 62.38 s, as Alan reaches him, Teixeira is almost invisible for a frame. *Fix:* section 6, item A. *Effort: small. Risk: low.*
2. **Three frames with shadows painted in.** `pair_lu_cop_a_a01`, `a_a02` and `b_a01`. *Fix:* skip them. *Effort: small. Risk: very low.*
3. **Two arrivals jump.** Taking off the T-shirt ends with the couple shifting (overlap 53%); the buttons end with a 37 px head jump (44%). *Fix:* move the slide so it finishes before the last frame, and give the last frame a 100 ms dissolve instead of 50. *New art: no. Effort: small to medium. Risk: low.*
4. **The jacket on the floor** is there until 85.88 s and gone at 85.92 s. *Fix:* keep it on the floor as an object, cut from the frame that has it. *New art: no. Effort: medium. Low priority.*
5. **Coming back from the close-up,** the painting is still faintly visible over the room as the lights rise, because it needs about a second and gets 0.3. *Fix:* wait 0.9 s in the dark, as Vasco's scene already does. *Effort: small.*

**The morning after:**

6. **The jacket puts itself on.** Alan stands 7.9 s with his jacket over his shoulder. At 45.7 s he becomes a second, dressed Alan standing 54 px away, both visible for a tenth of a second, then walks off. This is the clearest single fault in the love scenes. *Fix:* seven finished frames of him putting that jacket on already exist, unused (`alan_lu_dress_button_a01` to `a07`; the last three of the set show the wrong shirt, so leave them out). **Tried in Zé's scene, which has the same step:** it looks right. *New art: no. Effort: small. Risk: low.* It fixes Teixeira's, Duarte's and Zé's scenes together.
7. **T-shirt and jeans change by dissolve only** (overlap 51 to 53%, head 51 px). The older frames went with the painting that was replaced this month. *Fix now:* a cloth sound on each change, and let him turn his attention to the jacket during a line. *Fix later:* one clothed in-between (section 7). I tried two existing paintings here and they made it worse.
8. **He steps back in 4 jerks of 5 px,** 140 ms apart. *Fix:* one smooth 20 px step. *Effort: small.*

---

## 3. Duarte

**Verdict:** warm and well paced in the writing, but the stillest scene. Only faces move for most of it.

1. **Long holds, sudden changes.** The couple stands in one position for 8.8, 17.9, 9.3, 12.4 and 7.1 seconds, and each change takes 0.16 s in the gap *between* lines. *Fix:* do what Teixeira's scene does: make each change during a line. The book goes back on "alan_r1", he comes closer half way through "guitar_r2", and so on. *New art: no. Effort: small to medium (the tool for it exists). Risk: low.* **The biggest gain in this scene.**
2. **In-betweens shown as poses.** Four half-way paintings are held 420 ms each, long enough to read as another stop. *Fix:* about 180 ms, with a 120 ms dissolve. *Effort: small.*
3. **Duarte jumps when the scene begins.** At 57.9 s Alan is still in mid-stride when the painting takes over: his head moves about 30 px and Duarte turns half see-through. *Fix:* section 6, item A, and let Alan finish his step (150 ms) first. *Effort: small.*
4. **The later changes have nothing between them.** From the jackets on, five changes have overlaps of 42 to 63%. *Fix:* cloth sounds exactly on the change, a slight pause after it, and the slow camera (item E). *New art: no, and I don't recommend any. Effort: small.*
5. **Three men in the room.** When the lights come up on the bed at 122.4 s, the previous picture is still dissolving: for about 0.15 s Duarte appears twice, with a standing Alan beside the lying one. *Fix:* section 6, item B. *Effort: small. Risk: very low.*
6. **Kneeling is a dissolve between two heights** (459 to 321 px; overlap 26%), so there are two Duartes for about 0.2 s. *Fix:* shorten it from 350 to 120 ms and put a floorboard creak on it; or cut to the full-screen painting there. *New art: no. Effort: small. Your choice.*
7. **Getting dressed:** as in Teixeira 6 to 8.

**Leave alone:** the first kiss and the pause before it; the change between the two full-screen paintings.

---

## 4. Zé

**Verdict:** good rhythm, good breathing sounds, the most natural kiss. The way in and the way out are weaker.

1. **Taking off the sweater is three pictures.** Overlaps 66, 61 and 70%; his head moves 54 px left and 49 px back; each held 0.8 to 0.9 s. *Fix:* stay on the raised-arms picture for 500 ms and the sweater in his hand for 600, with `cloth_sweater` on the change (only one general cloth sound now). *New art: no. Effort: small.* The spare painting `ze_strip1` can't help: his straps are down in it.
2. **He steps back in 5 jerks of 6 px, 60 ms apart.** *Fix:* one smooth step. *Effort: small.*
3. **Both men turn see-through as they come together** (69.36 s; the wall shows through them), and Alan's head shifts 43 px. *Fix:* section 6, item A, with item 4.
4. **Three approved half-way paintings are never used** (`pair_ib_unbutton_in`, `pair_ib_unbutton__kiss`, `pair_ib_kiss__brow`). The clothes match. **Tried:** the lean into the kiss becomes two steps of 19 and 28 px instead of one of 47. At their old speed they flash by (100 ms); they need about 180 ms. *New art: no. Effort: small. Risk: low.*
5. **Getting dressed is silent, quick and double.** Six changes in 4 s, and at 102.4 s and 105.4 s both men change in the same instant. *Fix:* move Zé 300 ms after Alan, add cloth and belt sounds, and use the seven jacket frames (**tried**, works). *New art: no. Effort: small.*

**Leave alone:** the holds on the kiss and the foreheads (2.5 and 1.6 s), the sighs, the two paintings and the black between them.

---

## 5. Vasco

**Verdict:** the best written of the three, but the kiss arrives like a cut and then nothing moves.

**Thursday, in the cloister:**

1. **The coffees vanish.** Each time he sets off, Alan has empty hands for 230 ms, then two cups appear. It happens twice (front of the Sé; cloister). *Fix:* go straight into the carrying walk. *New art: no. Effort: small. Risk: low.* This is a mistake, not a matter of taste.
2. **The carrying walk is two pictures** changing every 270 ms (overlap 55 to 80%). *Fix:* a gentle 60 ms dissolve; properly, a new clothed walk (section 7). *Effort: small, or medium with art.*
3. **They sink before they stand.** At 63.0 s the couple sitting in the dig drops about 35 px in one frame, then dissolves into the two of them standing. The code lowers them because it thinks they already stand. *Fix:* keep the sitting height until the change is over. *New art: no. Effort: small. Risk: low.*
4. **Lights up on the ladder:** a standing Alan is faintly there for about 0.1 s. *Fix:* section 6, item B.
5. **Handing over the coffee:** both dissolve (Alan's overlap 23%) and Alan stops for one frame first. An approved half-way painting exists (`pair_ib_vasco_coffee_in`). *Fix:* use it, plus item A. *Effort: small.*

**In the reserve:**

6. **The kiss is a jump.** Alan arrives in mid-stride and in 0.25 s they are kissing: overlap 38%, two couples visible at 26.67 s, and his "mmm" comes 0.6 s before they touch. *Fix:* use the approved half-way painting (`pair_ib_vasco_kiss_in`), hold it about 250 ms, and move the sound to the kiss. **Tried:** it reads as a real approach; at its old speed (100 ms) it is too short. *New art: no. Effort: small. Risk: low.*
7. **Two very long holds.** The kiss 9.6 s, and the two of them on the floor 38 s. *Fix:* the slow camera (item E); on the floor, start it at "vasco_after_1" so it ends with the narrator. *Effort: medium.*
8. **Lights up on the floor:** a standing Alan shows for about 0.2 s beside the couple. *Fix:* section 6, item B.

**Leave alone:** the long look before the kiss; the painting and the black after it, which are timed well.

---

## 6. Fixes that help every scene

**A. Keep the partner solid until the painting is there.** Now one fades out while the other fades in, and the wall shows through both. Remove the partner only when the painting is fully up. *Four scenes. Effort: small. One place (`js/story/core.js`), Game I only. Risk: low.*

**B. Change the picture while it is really dark.** Three scenes change it at the very moment the lights rise. Make it a straight cut in the black. *Effort: small. Risk: very low.*

**C. Slow the approved half-way paintings down and switch them on.** They exist for Zé and Vasco, and the game never shows them. About 180 ms each. *Effort: small. Note: the setting is general, so it also affects other pairs (the washing, Duarte's guitar lesson in the tavern); either switch on just these five, or look at all of them.*

**D. Sound on every change of clothes.** One cloth, belt or step sound on the change. All the recordings exist. *Effort: small. Risk: none for the picture.*

**E. A very slow camera during long holds.** The whole picture, room and people together, moves in by 4 to 6% over 8 to 12 seconds, as your full-screen paintings do. The couple itself is not warped or scaled, and captions stay still. Phones handle this easily, and it must stay off with "calm motion". *Effort: medium. Risk: the picture softens slightly; you may feel it goes against "pairs are never scaled". Your decision.*

**F. No more jerky steps.** Every "a few pixels at a time" step (bath, Zé, dressing) becomes one eased movement. *Effort: small.*

**G. People don't all move at once.** The second person starts 200 to 300 ms after the first. *Effort: small.*

---

## 7. New paintings: optional, all clothed

Nothing above depends on these.

1. Alan walking with two coffees: 4 more steps (Thursday).
2. Alan, jeans and boots on, T-shirt just pulled down, jacket in his hand: 1 in-between, for all three dressings.
3. Zé in his sweater, gripping its hem with the straps up: 1 in-between.
4. A small pile of clothes and boots, no person: 1 object, for the bath.

---

## 8. The plan, most fluidity for least work first

| # | What | Scenes | Effort |
|---|---|---|---|
| 1 | Bath: stop smearing the quick frames | Bath | small |
| 2 | Bath: let every movement finish, then shorten the in-between holds | Bath | small to medium |
| 3 | The jacket put on properly (seven existing frames) | Teixeira, Duarte, Zé | small |
| 4 | Partner stays solid (A) | all love scenes | small |
| 5 | Picture changes in the dark (B) | Duarte, Vasco, Thursday; Teixeira's return from the close-up | small |
| 6 | Half-way paintings on, at a readable speed (C) | Zé, Vasco | small |
| 7 | Plain mistakes: coffees vanish, the couple sinks, jeans on twice, nine frames with shadows and one short frame | Vasco, Bath, Teixeira | small |
| 8 | Duarte moves while they talk | Duarte | small to medium |
| 9 | Sounds, smooth steps, no simultaneous changes (D, F, G) | all | small |
| 10 | The slow camera (E) | Duarte, Vasco, Zé | medium |
| 11 | Line up and colour-match the bath frames; the swim loop; off the rim | Bath | medium |
| 12 | New clothed paintings | Thursday, dressing, Zé, bath | medium |

Items 1 to 7 are the ones to do first. They need no new art and are mostly corrections. A good first test is a preview of the bath with items 1, 2 and 7.

## 9. For you to decide

1. The bath's holds and left/right flips come from your own board. May they change?
2. The slow camera: yes or no?
3. Duarte kneeling: a quicker change, or go straight to the painting?
4. The half-way paintings: only for Zé and Vasco, or everywhere?
5. Any of the four new clothed paintings?
6. Fix 1 is neatest in the engine shared with Game II. Is that all right, or keep it to the bath?

## 10. What was not checked

- **On a phone.** "Effects: Light" and slower phones use shorter dissolves (60 ms), so there the changes will look more like cuts.
- **Discreet.** Zé and Vasco were played: the big paintings are skipped, but Zé's dressing and Vasco's kiss are the same, with the same faults. Teixeira's and Duarte's Discreet versions were only read in the code; they go straight to the morning after, so they have the jacket fault too.
- **Thursday when Alan has borrowed the clapper** (the longer talk and Vasco's hand held out), and Vasco's Chapter III visit to the reserve.
- Duarte's song was shortened for the test, so its own animation was not judged. The last part of his dressing is judged from Teixeira's, which uses the same code.
- The sound was judged from its timing, not by ear.
