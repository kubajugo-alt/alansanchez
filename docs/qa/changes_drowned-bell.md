# What changed since the last full QA (SPOILERS: read only after phase A)

For `game-qa`. Last full run: `2026-12-23b_drowned-bell`, live deploy `6b2c3d92c39f53c4d1f9f27c` (master `3cfe7536`, handoff log up to entry 119). Everything below is newer. The detail of each point is the entry of that number
in `docs/animation_handoff.md`. After phase A visit EVERY row on purpose (state manipulation allowed), at normal speed, and give each a verdict in the report: works / defect / not reached. Whoever changes the game keeps this list going; it is emptied after a full run.

## Rows to verify

| # | Entry | What is new | What to look at hardest |
|---|---|---|---|
| 1 | 120 | The item in hand is never refused because Alan stands in front of its target | Use items while he covers the object (TDB-001) |
| 2 | 122 | Finale: Lacerda falls right, Ines left and loses the lantern; she comes out wet and dripping; a retry resets it | Both outcomes, a retry, a reload |
| 3 | 122 | The map: each pin lands outside its place; the clockmaker has an outside | Every pin, day and night; his clocks stand at 03:12 everywhere |
| 4 | 122 | Duarte's two song sheets; talk about the second song; longer talk with Rui and Tomas at the last night's gate and grate; the closed tavern has furniture | Sheets in the bag at both text sizes; no repeats |
| 5 | 122, 123 | Calmer talking poses; Rui walks forwards; the bag no longer opens by itself; clicks during a line are kept; busy and skip cursors | TDB-002, 003, 009, 010 |
| 6 | 123 | The rite: a running clock, warnings before Lacerda gains, the tongue stays in hand between strokes | Tension, fairness, failing on purpose, slow and fast play (TDB-014, 015) |
| 7 | 123 | Keyboard alone, Text: Large in documents, phone buttons and portrait note, one figure in the tank on Light effects | TDB-011, 016, 017, 018 |
| 8 | 124 | Ze's cabin floods in four steps; the hatch, the hammer, the drained cabin, the wet men | Danger, timing, reload in mid-flood, Full and Discreet (TDB-004, 006) |
| 9 | 125, 126, 132 | Alan's white round-neck T-shirt with two short sleeves everywhere, never a buttoned shirt; one continuous dressing the morning after (Teixeira, Duarte, Ze) | Any frame with buttons, bare-shoulder gaps, low jeans |
| 10 | 127 | New lines in the scene with Ze: he is why Alan sees that he wants Vasco, not fun | Does it land; does it lead to Thursday |
| 11 | 128 | 37 lines reworded and recorded again | Caption against speech (recognition), dates and years agree across the game |
| 12 | 129, 130, 139 | Thirty cut-scene paintings redone, one more for Duarte | Faces the same person as the sprite (Alan stubble only, Duarte and Ze moustached, Teixeira clean-shaven), style, light, camera moves (TDB-007) |
| 13 | 131 | The washhouse bath: one continuous movement, trunks walk, Celeste's loop | Flicker, skin tone, height and build constant from pose to pose |
| 14 | 132, 133, 137 | Ze's undressing and dressing (braces down, torso bare) and the embrace in his cabin | Joins between runs and standing poses, faces |
| 15 | 135, 136, 139 | 935 mouth sets repaired; Ines's rolling eyes have pupils; Duarte speaks while leaning | Every speaker close up: mouth, chin, neck, moustache; no speaker with a still mouth |
| 16 | 138 | Sounds: 39 repaired, 20 replaced, 39 further takes, 17 that were missing | Balance against voices, joins of loops, repeats close together, any action now doubled or silent |
| 17 | 139 | Duarte upstairs: book, kiss, jackets, shirts, a push, Alan falls onto the room's own bed, Duarte leans in | Foot sliding, Alan on (not in or beside) the bed, the bedpost in front, Duarte's neck, line in sync |
| 18 | 140 | Breath: only chest and head move, in all figures and in paintings of two; hands and held things still | Guitar, books, cups, chairs moving; wobbling faces; stiff figures; seams at neck or arms |
| 19 | 142, 143 | Moving water (quay, boat, washhouse, map), fog by depth, gulls, pigeons that walk and fly up, with sounds | Birds BEHIND clock, lamps, masts, ropes, trees, roofs, laundry, columns, window bars; pigeons against Alan and people; dark slots or halos in the fog; water smeared over boats or stone; frame rate on the quay and the boat; `?life=0` for comparison |
| 20 | 146, 147 | Zé's cabin: the clothes on the floor with the conversation, then a painting and its own sound on each of five slaps | Every cut exactly on its slap; sounds clear of the voices; skipped whole in Discreet |
| 21 | 148 | The quay heard everything: new lines for Celeste, Rosa and both menders | New lines after the scene, old ones in Discreet; Rosa's two openings; mouths moving |
| 22 | 149 | Clean edges on every figure; views through all doors; electric kettle; painted matches, glass, sheets; Graça stairs to scale; fog in the museum arch | Pale lines round hair with Effects Full and Light, lantern scenes; doors standing open, day and night; Alan on the stairs, rail in front of him; matches and glass clickable |
| 23 | 150 | The map: every unlocked place stays open until the quay (Chapter IV), then one way only: quay, boat, shop and tavern, Carmo | Late visits to finished places in Chapters III and IV: lines that no longer fit, people who should not be there; no way off the path after the quay |
| 24 | 151 | Teixeira's walk, Inês's dusting, four new hand poses for Alan by the height of the thing | Hand on the thing in every room; no overlap with people; interrupting Inês's dusting; Teixeira's visit; quick clicks during a reach |
| 25 | 152 | Ze's scene reworded: no Vasco on the boat, a sore joke while dressing, the guilt alone on the quay before Celeste | Full and Discreet; he faces the river, then turns to Celeste; old saves made between boat and quay |
| 26 | 153 | New words: the opening (Grandfather, why Alan is in danger), Vasco's four answers, the drawer that will not open, his mother Lorraine, Celeste and the fish-seller after Zé | Lips on every new line; one flirt at a time, none twice, at the rim and in the pit; saves made before the talk |
| 27 | 153 | Ferreira's bench: carved front, the code lock (0312) shown only once the tide clock is wound; the tide table on the notebook gives the turnings; no newspaper to carry | Both orders with Celeste and Rui; old saves (newspaper in the bag, drawer already open, clock already wound); Inês's hints on the way |
| 28 | 153 | Ten fixes: close-ups wait for their picture and stay until closed; no two Alans in a turn; phones (title, bag, tip, menu); drawn arrows and a carved cipher wheel; Inês without her book in the cistern; clicks beside people; names on the bell; pigeons under the tram | Slow connection; phone upright and on its side; dragging the wheel; Bastos's landing; the epilogue |
| 29 | 153 | Choices in two or three columns; the pit's four exchanges in Alan's full words; the shirt and the collar repainted (two pictures in place of the lanyard one) | Choice box on desktop, phone upright and sideways, text size Large, arrow keys; Vasco's and Alan's lips and the change between figures and picture in the pit |
| 30 | 155 | Lacerda's shop repainted, inside and in its window; two narrator lines; the room's sound is one clock | Every hotspot; the swap; characters against furniture; the pendulum; the four tagged clocks (only Ferreira's at 03:12) |
| 31 | 156 | Outside the washhouse, the way back to the map is the flight of steps | Leave and arrive by day and at dusk; look at the steps |
| 32 | 157 | Lacerda tells nine true facts about Lisbon when Alan looks at things in his shop; eight of them repainted to match | Each once; none while he is behind the curtain; captions and lips |

Then go through the 51 findings of the last register (`2026-12-23b_drowned-bell/defects.json`), keep their IDs and set each to `open`, `fixed` or `regressed` in the new one, with the evidence.

## Regression risks

- The breath, the running frames and the moving details all touch the same drawing: watch frame time and memory over a long session, and the menu's Visual effects (Full, Light), calm motion and Text: Large in combination.
- About 40 MB more to download, most of it Duarte's scene: watch for a pause or a black screen before it and before Ze's.
- Old saves: start one made before a scene, reload inside it.
- "Play offline": the pack holds the new pictures.

## The user's decisions (report a fault in the doing, not the choice)

**Build for the run of 26 December 2026:** live Netlify `6b2f4a261327ca8cbfcec378`, commit `6c44bb1d` (handoff log up to 181), `offline.json` version `6dc3eb16b8`. The specialists' last registers are of 25 December: give each of their open entries a new status on this build (`open`, `fixed`, `regressed`).

- The scene with Zé (row 46) is the user's own story, words and order of pictures: his "Captain", the three slaps heard and never seen, the boat rocking outside with groans and sighs, the Sea Monster without a name. Zé has short cropped hair and no cap in it. Alan is willing throughout.
- Teixeira's visit: the words, the order of the paintings and the voice takes were chosen by the user one by one. Alan is in charge there; Zé is in charge in his scene; Duarte is an equal.
- Hard cuts between paintings with people are meant; soft fades only to places.
- Known and waiting, not to be counted as new: `still_ze_lift` (if still met) and Zé's old face in `quay_sweater`, `cigarettes`; Vasco's new scene; repairs of walks, floors and water, and the coffees, on two branches that are not in this build; fog fading in the cistern, the bad ending, Tomás's explanation (but see row 53); the clock at 16:40 in Lacerda's shop; the light in Maria's opening pictures goes from cool blue to lantern warm.

- The scene with Ze is not optional, on purpose. The love scenes show heat, not nudity; Discreet skips them.
- Alan has no facial expressions of his own: poses, blinking and talking only. The light effects on the figures stay.
- Still open by the user's choice, known: daylight against the hour (TDB-008), the last puzzle's answer (012), notebook goals (019), who is told what Alan learns (024), one autosave and one slot (036).
- The gulls never land (a mender says so). The sleeping man on the bench, kissing faces and figures on Light effects are held nearly still on purpose.
| 33 | 159 | Alan's three lines alone on the quay after Zé: sorry, wants Vasco, owes him no confession | One "Thursday" only; lips; right order before Celeste |
| 35 | 162 | Teixeira upstairs, start to bed painting: painted movements in place of held pairs; belt close-up, he covers himself, a hop, the handcuffs spin; silver badge; lips of 20 lines | `?scene=visitcop`, `?scene=visitcop2`; hands and faces at every change; clothes on the floor never in two places; lips against the voice; cuffs hang from his finger at rest; Effects: Light, calm motion, Discreet (skips it as before), a slow line |
| 34 | 160 | The kiss in the reserve: one painted movement, straight cuts, Alan's own jacket | `?scene=vascolove`; every join; jacket colour |
| 36 | 161 | The pit: Inês teases, Alan slips and fights for balance, falls, is caught, turned; shirt and collar; key off its cord while Alan has it; the climb out | `?scene=sepit` and in play; both climbs (Ch. III too); nobody inside anybody; the three walking off |
| 37 | 163 | Mouth timing of every line (1,387 redone, the rest with 161 and 162) | Open on stressed syllables, shut in pauses and on m, b, p, no chatter; every speaker |
| 38 | 166 | Continue after closing the page during the end of Chapter III (Duarte, the Chapter IV card) goes on to the quay | Reload at every point of that ending, both answers; an old stuck save |
| 39 | 167 | The museum door stays shut to Alan while he is down in the casting pit | Click the door from the pit; his size in the museum, the street and the shop after the pit |
| 40 | 169 | The washhouse bath: one scoop of water a wash, not a steady noise | The bath at real speed; the narrator clear over it |
| 41 | 170 | The second list's new words (police station, Lacerda's advertisement, Bastos's last reel, times of death, quay and Zé rotations); Zé's scene starts with the wet jumper and ends with Alan's sore lines | Every new line heard once and in the right order; Lacerda's shop opens only after the advertisement; the reel used from the inventory |
| 42 | 171, 172 | Six lines after the slaps, the picture cutting between Alan and Zé; new bunk painting | Cuts fall on the right speaker; nothing of it in Discreet |
| 43 | 173–176 | Teixeira's visit upstairs: twelve paintings with 20 new lines, ending on "Don't you dare!" between "Wrists" and the lost key; two key lines re-recorded | Each line over its own picture; the key found in the hat; nothing of it in Discreet |
| 44 | 178 | Teixeira's visit upstairs: new takes for twelve of the 20 lines | Voice, caption and mouth agree on each line; no line louder than its neighbours |
| 45 | 179 | 47 cut-scene paintings and 18 rooms repainted; plain bell with four glowing letters; new pit pair; tied Inês angry and afraid | Paintings match the characters' faces; doors and signs sit exactly in the smoothed rooms; each letter can be struck by itself; mouths of the pit pair and Inês |
| 46 | 180 | Zé's scene between the embrace and getting dressed is new: 34 paintings, 61 lines, the boat rocking from outside, the fish-cart ending; the clothes painting, the cutaways and their lines are gone | Each line over its own picture; each of the three slaps on the right moment; the boat rocks smoothly; nothing of it in Discreet; the quay's remarks afterwards still fit |
| 47 | 182 | Fixes from the reports of 25 and 26 December: menu key M, keyboard lock, damaged saves, saving after looking and combining, door by double-click, local fonts, offline start | Each by mouse, keyboard and touch; offline after one visit; a save cut in half |
| 48 | 182 | Sé, Thursday, Lacerda's shop: objects stay in the hand that holds them, feet stay put, sizes change with distance; Zé's hair and 377 sprites cleaned; levels of effects and voices | Key throw, coffees, ladder; no step louder than the next; captions never over a face |
| 49 | 183 | Cap badge, steel key, bell without rod, newspaper tile, trousers and boots on the bedroom floor; Lacerda gives way on the walkway; the nun is not mirrored | The five pictures; walk up the walkway while Lacerda stands on it; talk to the nun from both sides |
| 50 | 184 | Father Tomás's new sweep, he and the nun keep their facing; things on the bedroom floor don't blink; larger loading sign after 2 s | Talk to both from every side, use the grate; Duarte's and Teixeira's visits picture by picture at the cuts; a slow line |
| 51 | 185 | 41 new or changed lines: looks, things shown to people, hints of used things, two more death texts, credits | Each line in its place and state (log 185); captions against voices; mouths |
| 52 | 186 | The tongue works on the tile while it lies on the bunk; the rose hint comes whether the empty box is looked into before or after the lessons | NEW-001, NEW-002 of 26 December: cabin with the tongue; Bastos's box in both orders, the hint once |
| 53 | 186 | Four new lines: Inês stays in Bastos's flat until the last tape is found; Dona Ofélia on the rose; why Lacerda kills; who calls the fog | NEW-002, NEW-003 of 26 December: leave the flat without the tape; Dona Ofélia's menu; the start of Chapter IV; Father Tomás on the bells |
| 54 | 187 | Duarte's love scene is his song: 22 paintings, one per sung line, English line under each | Replaces the upstairs talk of rows 17 and 18 in Full; painting and line in step; nothing of it in Discreet; `?duarte=talk` keeps the old one |
| 55 | 188 | Zé's love scene new: wet sweater, suggestion, kiss, then 56 paintings, three lines while they dress | Replaces rows 14, 20, 42 and 46 in Full; each line over its own painting, no silent line; clothes and faces from painting to painting; the way back to the room; Discreet skips it. Its "Captain" play and mischief are the user's own words |
| 56 | 188 | Teixeira's visit: 31 paintings after "Senhor..." | Replaces rows 35, 43 and 44 in Full; same checks; Alan dressed in the right order afterwards; the key found; `?teixeira=old` |
| 57 | 188 | Duarte's morning after: black, stairs, "Bring coffee!", Inês; he hands over both song sheets at the shop door, then the talk about "O Sino Afogado" | Sheets given once and readable at both text sizes; his own sheet is "A Flauta de Pé" only where he sang it, else "Rima para Livreiro"; declined, Discreet and older saves |
| 58 | 190 | Ten paintings redone: `maria_list`, `maria_water`, `tr1_maria`, `1955_b`, `amalia_box`, `tavern_full`, `shelf`, `tr3_case`, `tr3_tomas`, `drawer` | Same people and places as the sprites and rooms; the clock in `shelf` at 12:35; the clapper in `tr3_case` like the one in the game; captions against faces |
| 59 | 191 | Each chapter's art is fetched ahead; the chapter card waits for it; sharpness is the last thing a slow device loses | Nobody and nothing arrives late in Chapters II to V, on a fast and a slow line; `?fps` shows the drawing scale; memory on a phone |
| 60 | 191 | Zé's ending on the open floor; the rhythm under his scene unbroken; three effects files without a squeak | Both men clear of the bunk; every line still understood over the rhythm; first painting of Zé's and Teixeira's scenes |
| 61 | 191 | Skin of Alan's and Duarte's undressed sets less yellow; Teixeira's station uniform one colour, one of him at a time | Bath, bedroom, cabin: no jump of colour from frame to frame or at a mouth; the station flirt start to end |
| 62 | 191 | Duarte's song title over black, the painting after it | No picture through the title; captions still on time |
