# Review findings, all rooms (nothing changed in the game)

Scene numbers are those of `docs/scene_review.md`. H = serious, M = medium, L = small. "New art" = needs a painting.


## The bookshop (scenes 5–22)

- **H · scene 6 · The sugar tin's click area misses the painted tin**  
  The key is needed to go on, but the click area for the tin lies on bare wall and wood to the right of it. Clicking the little brass tin itself does nothing. It was already off in the painting before 22 December.  
  *Fix:* Set rect to about [638, 380, 36, 38] and the walk-to spot to about [655, 562]. The two painted mugs (x 575-633) have no click area either and could join the Kettle's.

- **H · scene 17 · Holes in Alan's T-shirt in the two-coffees painting**  
  The painting of Alan holding two coffees has see-through holes in the white T-shirt: a dark blob and a row of marks shaped like a crooked smile, showing the room behind and changing colour as he moves. He stands like this for most of the scene. The same painting is used on Thursday morning in the Sé, so it should show there too.  
  *Fix:* Fill the enclosed transparent patches with the surrounding shirt colour (about 230,218,199) and set alpha to 255; no repaint needed. The six alan_lu_coffees frames I looked at (a01-a06) are clean.

- **H · scene 18 · Alan and Inês stand inside each other through the family tree**  
  After the Chapter IV card Alan is placed 50 px from Inês, so his body covers half of hers and their faces almost touch. When he reads, the book lies across her chest. It lasts the whole conversation, about 35 s even with lines cut short. It happens whenever Duarte did not go upstairs.  
  *Fix:* Place Alan at about [440, 606, 'e'], or on her other side at [775, 606, 'w'], so they are about 165 px apart as in the other talks.

- **M · scene 6 · Alan reaches at chest height for things lower down** (new art)  
  He takes the ledger from the open drawer with an arm stretched at the lamp's height, well above the drawer, and the book simply disappears. The same reach passes over the magnifying glass. For the sugar tin there is no reach at all: the key just appears.  
  *Fix:* Paint one low reach (bending, hand at desk and drawer height) for the ledger and the magnifier, and give the tin a short reach towards the sideboard.

- **M · scene 8 · Inês's chores take her into the spot where Alan stands**  
  Her job spots by the counter and the kettle, and the spot where she pauses, ignore where Alan is. She stops directly in front of or behind him, so they look like one body with two heads, and stays there for a while. It also happened right after the Chapter III card.  
  *Fix:* Leave out jobs whose spot is within about 130 px of Alan, and if he stops within that distance while she is idle, let her move on to another job.

- **M · scene 8 · White background left between Inês's arm and hip**  
  When she sips her coffee with the kettle lowered, a white patch shows between her arm and hip and inside the kettle's handle.  
  *Fix:* Make that patch and the inside of the kettle handle transparent.

- **M · scene 10 · Inês looks away from Alan on 'You liked him.'**  
  The line is meant to be said watching him. She stands turned to the left, eyes up at the bookshelf, while Alan is on her right, and she turns to him only after the line.  
  *Fix:* Set ines.dir = 'e' at the start of S.readRegister, and use a pose that looks at him ('deadpan' or 'teasing') instead of 'think' for ines_liked_2.

- **M · scene 11 · Visitors walk with their feet on the counter's front panels**  
  Teixeira and Duarte enter and leave across the near end of the counter with their shoes drawn on its wooden panels, above where it meets the floor, so they seem to float in front of it. It shows in scenes 11, 12, 16 and 17.  
  *Fix:* Route both ways below the frame's bottom edge: enter from about 1370,760 to 1040,745 and then the rug spot; leave the same way in reverse.

- **M · scene 16 · Seated Duarte is as tall as standing Duarte and covers Alan**  
  When he sits to play, his head stays at the height it had standing, so he looks like a giant on a bar stool beside Alan. The neck of the guitar and his hand reach over Alan's chest. The stool also fades in from nowhere.  
  *Fix:* Draw the seated poses at about 85% height (set gv.h to about 390 while he plays), and move Alan to about x 680 or Duarte to about x 905 for the song.

- **M · scene 17 · The coffees vanish, reappear, and are gone when Alan offers one** (new art)  
  Alan holds two cups in the doorway, walks to the others with empty hands, then the cups grow back in his hands. Duarte says thanks for a cup but both stay with Alan. When Alan says he bought him the good coffee and Inês says 'give it here', his hands are empty.  
  *Fix:* Without new art: start Alan at 930,680 so he never walks, hold the 'coffees' pose until after ines_duarte_5, and skip the raise-the-cups frames. Best: a one-cup painting after Duarte's line and a walk with cups.

- **M · scene 19 · The kettle is a blurred smudge in the night painting** (new art)  
  In the Chapter V shop the kettle is a soft yellowish blur floating over the sideboard. The earlier night painting had a sharp kettle there. The narrator says it lies on its side, boiled dry, so the player looks straight at it.  
  *Fix:* Clean that patch of the night painting from the new day room under the night grade, then draw the kettle as a layer, darkened, ideally lying on its side to match the line.

- **M · scene 19 · The line of salt on the floor is not there** (new art)  
  The narrator describes a line of salt across the floorboards from the door to the counter, and there is a click area for it, but nothing is drawn. The player gets a line about something invisible in the scene where the room itself should show that Inês was taken. The scene list also says the door is open; it is painted shut.  
  *Fix:* Draw a thin, broken pale line in animBack when ch >= 5, running from the counter's near corner over the boards, and fit the click area to it (now it crosses the rug and the counter front). A small painted layer would look better.

- **M · scene 19 · Alan turns green beside the desk at night**  
  Near the desk Alan's hair, face and shoulders go sickly green and look misted over, although the lamp's painted pool on the desk is warm amber. Two steps away he is normal again.  
  *Fix:* Use the warm colour of the new painting, about '255,205,130', and lower power to about 0.35 so his dark hair is not lifted to grey. Check it with full effects on.

- **L · scene 6 · Pessoa's leaps are swaps, not jumps**  
  Leaving the desk he is suddenly on the floor behind Alan's legs. Landing on the radiator, the leaping cat is drawn past it towards the cash register while a sleeping cat fades in. In Chapter V he goes from counter to floor the same way.  
  *Fix:* Move x and y along a short arc over the 300-400 ms the jump pose is shown, and change to the sleeping pose on landing.

- **L · scene 9 · Objects handed over in the shop are never seen** (new art)  
  Alan holds out an empty hand for the tile sketch, Teixeira brings the key with one hand on his neck and the other on his cap, and Inês shows the small handcuff key while holding only her book.  
  *Fix:* If art is made for this room, one frame each: Alan with the notebook page, Teixeira offering the key, Inês with a key between two fingers.

- **L · scene 12 · Inês's first line appears in the narrator-style box**  
  After the cigarettes painting, 'You left this by the till' starts while the painting is still fading, so it is captioned in the box at the bottom under her name for the whole line. All her other lines float above her head.  
  *Fix:* Wait about 700 ms after G.fade(false), before ines_key_1. It also gives the 'very quiet' shop a beat.

- **L · scene 15 · Inês turns her back on Alan while steaming the ledger**  
  The steaming painting is drawn looking left, but the game treats it as facing right, so she tells Alan 'Twenty minutes. Don't touch anything' with her back to him. She stays in that one painting through Duarte's visit too.  
  *Fix:* Add facesLeft: true to ines_steam so she turns towards him, or set her direction on purpose if her back is wanted.

- **L · scene 16 · Duarte's lyrics on the floor look like a flat icon** (new art)  
  The sheet he leaves is a small bright rectangle with three straight lines, seen from above with no perspective, on a softly painted rug. It stays there through the family-tree scene.  
  *Fix:* Use a small painted sheet lying in perspective, toned to the room light and darker at night, or draw it as a skewed shape in a duller cream.

- **L · scene 19 · The magnifying glass is back on the desk at night** (new art)  
  The night painting still shows the magnifying glass on Grandfather's desk, although Alan has carried it since Chapter I.  
  *Fix:* Make the night painting from the day version without the glass (shop_nomag), at the same time as the kettle fix.


*Not checked:* All timing was judged with lines cut to 1.5-2.5 s; I did not re-film any scene with full-length recordings. Full effects were filmed only for scene 13 and Inês's chores, so the green tint in Chapter V was seen without them. I tested the click areas by their rectangles against the painting, not with real mouse clicks. I did not film: the choice to go upstairs starting from the shop (scene 12 was filmed from the bedroom onwards), the optional later topics with Inês (Grandfather, fate, backward bells, gossip), her coffee job beyond a few frames, her newspaper job, or taking the magnifier and coins in Chapter V. The paintings between chapters were seen only in passing. Alan's room upstairs was left to its own reviewer.


## The Alfama street (scenes 23–25)

- **H · scene 25 · The tram never appears, and its unseen click area stops Alan walking**  
  About 20 s after the game starts, the first idle moment in the street calls the tram. Its picture is not loaded, so nothing is drawn, but the tram counts as visible from then on. Its hotspot covers the whole floor (y 560-720), so every click on the ground gives Alan's Tram 28 line instead of a walk. In a real-mouse test Alan walked normally at 6 s. From 21 s of game time to the end of the test at 158 s, all three floor clicks only gave the line, and the hover text said 'Tram'. The doors and the tram stop have their own hotspots, so the player can still leave.  
  *Fix:* Only start the tram when its image is loaded. If it is missing, call Engine.want('spr:prop_tram', true) and return without setting tramX. Better still, have the street preload it. Also make the Tram hotspot follow the car: a rect from tramX to tramX + w, only while it is drawn, instead of the full floor.

- **M · scene 23 · With the magnifier Alan reaches into empty air, not at the tile**  
  The tile is high above the brown door, behind and above Alan. Using the magnifier on it plays the general reach: he leans sideways and holds out an empty hand at waist height towards the lamp post, or to the left if he came from the right. No magnifier is seen, he never looks up, and he says his line looking along the street.  
  *Fix:* Let a hotspot turn the reach off (for example noReach: true) and keep him facing 'n' for the line. If he should be seen with the glass, use a looking-up pose holding the magnifier, or show a close-up of the tile.

- **M · scene 24 · Alan turns away, then snaps back to Armando for his line to himself**  
  After Armando's advice Alan turns away, as the script wants. As soon as 'So that's what they say about me' starts he spins back and says it straight at Armando. The meaning of the moment is lost, and he turns round twice in under a second.  
  *Fix:* Set S.LINE_TO.alan_bench_2 = false, which the engine reads as 'keep the direction he has'. Since the direction says 'walking away', he could also take a few steps (about 60-80 px) before the line.

- **M · scene 24 · Armando's captions are printed across Alan's face**  
  Armando sits and Alan stands beside him, a head taller. The caption is placed just above Armando, which is exactly at the height of Alan's face, so both long advice lines hide Alan's reaction. The short 'Think about it, menino...' also crosses his face.  
  *Fix:* Lift the caption above the tallest visible figure it overlaps: here its bottom edge should be at about y 385 or higher (Alan's box starts at y 399). Do it for this actor, or in general for seated speakers in the caption placing.

- **M · scene 25 · Tavern sign: the iron bracket has a gap and the lantern has lost its arm**  
  In the painting the bracket is one solid bar and the lantern hangs from a curved arm. In the game the middle of the bar has gone, leaving the scroll end floating on the wall, and most of the bar's thickness and half the scrollwork are wiped. The lantern's arm is cut off too. At night the lantern's halo has a hard square edge at the bottom and right.  
  *Fix:* Re-cut both layers for day and night. Start the sign below the bar, at about y 272 on the left and y 280 on the right, so only the board and its hooks swing. Cut the lantern below its hook and leave the arm in the painting. Feather the night lantern cut so the halo has no straight edge. Pivots: the hook points, about (1167,266) and (1207,273) for the sign and (1133,276) for the lantern.

- **M · scene 25 · At night the tram is lit as if by day**  
  When the tram does pass at night, it is bright yellow and white across a dark blue street, while Alan beside it is properly darkened. Its windows are dim and it has no lit headlight, so it reads as a pasted daytime picture.  
  *Fix:* When S.streetNight(), draw the car through an offscreen canvas multiplied by about rgb(105,115,150), then add warm glows on the windows, a headlight at the front and a soft light on the cobbles. Alternatively, make a prop_tram_night sprite.

- **M · scene 25 · The door that looks like the bookshop's only gives the window text**  
  The painting has a lit teal glass door inside the green bookshop front, and a separate brown house door to its right. Clicking the teal door gives the 'Four thousand books' description. The way into the shop is the brown door, where Alan also comes out. Players will naturally click the lit shop door first.  
  *Fix:* Make the teal door the exit: rect about [200,335,70,215], at [236,595], entry shop [236,600,'s'], and narrow the window to [30,320,165,230]. If the brown door is meant to stay (the inside of the shop door is brown), let both doors lead in.

- **M · scene 25 · Tram speed depends on the screen's refresh rate**  
  The tram moves a fixed 8.7 px for each picture drawn, not for each second. On a 120 or 144 Hz screen it crosses at more than twice the intended speed; at 30 fps it crawls at half speed.  
  *Fix:* Move by time: keep the last t and use tramX -= 520 * Math.min(0.05, t - lastT).

- **L · scene 23 · The bell on the tile is plain to see without the magnifier** (new art)  
  The story calls the bell 'very small', found only with the magnifier. The tile now shows a large bell in the claw that anyone can see at normal size, so using the magnifier reveals nothing new.  
  *Fix:* Make the bell smaller and fainter on the wall, and show a close-up of the tile when the magnifier is used.

- **L · scene 24 · The bench preview puts Alan right in front of Armando**  
  In the ?scene=bench preview Alan starts at (860,640), over the bench at x 870, and hides Armando's face and body for the whole talk. A player never sees this, because clicking the old man walks Alan to (948,606) beside him. It does spoil the link used for reviewing.  
  *Fix:* Use pos: [948, 606, 'w'].

- **L · scene 24 · Armando's cap leaves his head between two pictures** (new art)  
  For 'My Lurdes had nieces' he is suddenly bareheaded with his cap in his hands, and after the line it is back on his head, with no movement between. As a gesture it suits the line, but both changes pop. The project notes already list this as an open question.  
  *Fix:* Add one in-between frame of him lifting the cap, used in both directions, or paint the cap on in npc_bench_wistful.

- **L · scene 25 · White scraps left in the tram's cut-out under the car**  
  Small bright white patches show between the wheels, beside the middle box and inside both front guards, where the cobbles should show through. They stand out most at night.  
  *Fix:* Clear those enclosed white areas in the sprite's transparency.

- **L · scene 25 · The tram's wheels run on the cobbles, not on the rails**  
  The painted rails slope: the front rail is at about y 658 on the left and about y 712 on the right. The tram stays level with its wheels at y 714, so it meets the rail only at the far right and runs up to about 55 px in front of it on the left. Alan can also stand on the track, and the tram passes over him.  
  *Fix:* Let the car follow the front rail: tilt it about 2 degrees and set gy from the rail height at the car's middle. Hold the tram back while Alan is below about y 645, or walk him clear first.

- **L · scene 25 · Alan can walk half out of the picture at both sides**  
  The floor reaches the very edge of the screen, so Alan can stop with half his body cut off at the far left or right, although there is no exit there.  
  *Fix:* Bring the sides in to about x 45 and x 1235.


*Not checked:* I did not judge smoothness at full frame rate: the films ran at about 10-14 fps. The tram pictures come from tests where I loaded its image by hand, because it did not load by itself; I did not run a whole playthrough to see whether it ever does. The tram has not been seen with full effects on. A tram passing during a conversation, and touch or keyboard play, were not tested. The entrance from the tavern by day and the locked tavern line were not filmed. There is no figure at the balcony: only an unused railing cut-out for a laundry woman remains in the code (js/story/ch1.js:389).


## The map (scenes 26–26)

- **H · scene 26 · The bell tower pin is hidden under the museum's name plate**  
  From the moment the stone is decoded in Chapter III, the bell tower pin at (870,300) is almost wholly covered by the plate 'Sé de Lisboa · museum' (722-934 x 299-328); only the top rim shows. It is covered even while it is the marked 'next place': the bright glow and ring are cut in half. It stays covered through Chapter IV, and in Chapter V the grey pin peeks out the same way.  
  *Fix:* Move se_tower from (870,300) to about (880,262). By my arithmetic its plate then sits at y 209-238, the pin at 251-273 clears the museum plate (top 299), and the two click areas (y 202-282 and 292-372) no longer overlap. I have not filmed that position.

- **M · scene 26 · Clicking the word 'museum' on its plate opens the bell tower**  
  In Chapters III-IV a click at (880,313), on the right half of the plate 'Sé de Lisboa · museum', takes Alan to the bell tower. The hover name there also reads 'bell tower'. The tower's click area lies under the museum's plate.  
  *Fix:* Move the tower pin up as in the finding above, or make each plate itself the click target.

- **M · scene 26 · Most of every name plate does nothing when clicked**  
  The plates look like buttons and are about 105-320 px wide, but only a 60 px strip over the pin reacts. Hovering at either end of the plates (Alfama, Lavadouro, Antiguidades, Sé, Ferreira) gives no name, no cursor change and no travel.  
  *Fix:* Give each map hotspot a poly or rect that covers its plate as well (a width per pin in S.PINS, about 105-320 px, y-53 to y+20), after the plates have been moved clear of each other.

- **M · scene 26 · 'Waiting for the key' plate covers the museum pin**  
  In Chapter II, while the workshop waits for its key, its long plate (about 439-831 px) runs over the left two thirds of the Sé museum pin at (828,352). Only a red sliver shows at the end of the plate.  
  *Fix:* Set 'Waiting for the key' on a second, smaller line under the name, or shift this one plate about 50 px to the left (its right end then stops near 781).

- **M · scene 26 · Chapter V: two clocks on the map after the Carmo, 00:10 and 19:00**  
  If Alan enters the convent at midnight and walks out again (the way out is open), the 00:10 clock stays at the top of the map while the map's own clock still says 19:00. The 00:10 also follows him into the street and the museum. Before that visit the map already offers 'Convento do Carmo · midnight' beside a clock reading 19:00.  
  *Fix:* In convent_night's enter also set F().clock = '00:10', and in the map's enter call G.setClock(null) in Chapter V so that only the painted clock shows. For the first view, skip the painted 19:00 once rui_called is set, or drop '· midnight' from the plate.

- **M · scene 26 · The Sé museum stays open, in daylight, on the night of Chapter V**  
  At 19:00 and at 00:10 the museum pin glows as open. It leads to the daytime museum, with a sunlit cloister outside and the guard dozing, while the street is dark night. Nothing in the Chapter V walkthrough needs the museum.  
  *Fix:* Add && (F().ch || 1) <= 4 to the se_museum pin's open test.

- **M · scene 26 · Closed places stay as grey dots with no name and no answer**  
  Every place that has closed remains as a grey dot without a plate, hover name or click reply. There are 2 at the start of Chapter III, 5 in Chapter IV and up to 8 at the start of Chapter V, so late in the game most dots on the map are unexplained. The finished workshop is one of them, although its comment says it 'leaves the map for good'.  
  *Fix:* Give closed pins a hotspot with the place's name and a short toast ('Nothing more to do here'), and don't draw the workshop once S.ferreiraDone() is true.

- **M · scene 26 · Hover name is printed on top of the plate with the same name**  
  Pointing at a pin writes its name in outlined white across the plate that already says it, so two lines collide and neither reads cleanly. It is worst on 'Relojoaria Ferreira' and 'Sé de Lisboa · bell tower'. The show-hotspots button adds a third, faint copy of each name with a marker over the plate.  
  *Fix:* On hotspots that have a plate, skip the hover text and the marker's name (for example a hotspot flag noName) and light up the plate or pin instead. The hover code is in the shared engine, so it has to be synced to Game II.

- **L · scene 26 · Museum and Livraria Sanches plates touch and overlap by 2 px**  
  From Inês's plan onward the plates 'Sé de Lisboa · museum' (right edge 934) and 'Alfama · Livraria Sanches' (left edge 932, 22 px higher) meet corner to corner, one over the other's edge, and read as one stepped block.  
  *Fix:* Move the museum pin about 12 px left (x 816), or the street pin 12 px right (x 1072).

- **L · scene 26 · The map stays in bright afternoon light at 19:00 and midnight**  
  The street and the convent turn to dark blue night in Chapter V, but the map between them keeps the same sunny river and golden haze, so the journey jumps night, day, night.  
  *Fix:* In the map's anim, lay a soft blue multiply (about rgb(120,135,185) at 0.5) over the painting before the pins are drawn when F().ch >= 5, perhaps a faint amber one in Chapter IV. The painting itself stays unchanged.


*Not checked:* Alan never appears on the map (player: false), so there is no floor, scale, facing or furniture to test. Map states were built by setting flags in play.mjs's order, not by a full playthrough. Not tested: phone and tablet sizes, touch and long-press, keyboard stepping, the larger caption sizes, saving and continuing on the map, and the page and door sounds. The people seen in the rooms behind each pin were left to those rooms' reviewers. The proposed pin positions are arithmetic and were not filmed.


## The police station (scenes 27–34)

- **H · scene 27 · Alan stands in front of Rui and hides half his face in every talk**  
  Alan's talk spot (500,645) is directly in front of Rui (540,562). Alan's head and jacket cover one side of Rui's face and most of his body for the whole conversation, and Alan's profile looks past him to the right. Same in scene 30 and in most of 33.  
  *Fix:* Move the talk spot to about [690, 645] with face 'w'. Alan's box then starts at about x 608, clear of Rui, and he stands on the side Rui's talking frames face. The other option is about [400, 645] facing east, but the talking frames look right, so the right side is better. Fix together with the finding on Rui's flipping head.

- **H · scene 27 · Rui's head and coffee cup flip sides each time he starts or stops talking**  
  All of Rui's paintings look to the viewer's right. The idle ones are marked as facing left, so the game mirrors them: he looks left when silent and right when talking, and the cup and pocket hand swap sides in a visible double-image dissolve. It also turns him away from people: walking in on the pair in scene 29 he looks back at the wall, and leaving to the left he looks right.  
  *Fix:* Remove facesLeft from those four entries (check scripts/matte.py's FACES_LEFT list so it does not come back) and regenerate the similar and morph data for Rui. Recheck the Carmo gate in chapter V, which also uses rui_idle4.

- **H · scene 28 · Teixeira never turns to the wall and keeps looking towards Alan as he sketches**  
  After 'F-fine' he is meant to turn his back, scarlet, so that Alan can draw the tile. On screen he goes back to exactly his normal guard pose, not blushing, facing left towards Alan at the evidence bag. The point of the puzzle is not shown.  
  *Fix:* Use cop.dir = wall ? 'e' : 'w', so he is mirrored towards the filing cabinet. Then check the cord, which will cross his body from the other hand. A painted back view with the receiver at his ear would read better still.

- **M · scene 27 · Rui does not grow as he comes forward and looks tiny at the door**  
  Rui is drawn 350 px high both behind the desk and at the front of the room, where Alan at the same depth is about 459 px. By the door he reaches only Alan's chest, although behind the desk he looks a normal height. The same happens on his way back in scene 29.  
  *Fix:* Scale him with the floor: keep 365 at y 562 and grow with the room's scale to about 400 at y 650, for example by updating his height in S.ruiLeaves and S.ruiReturns from the room's own scale.

- **M · scene 27 · Window fog paints a pale band over the coffee machine**  
  The drifting fog for the window is drawn over the left part of the coffee machine and the window frame too. The machine's top and its dark opening look washed out up to a hard vertical line. It shows in every scene of the room.  
  *Fix:* Clip the fog to the two panes: about [773, 202, 137, 134] and [924, 202, 106, 126], ending at x 1030.

- **M · scene 28 · The phone cord ends in mid-air on Teixeira's hip in the pair paintings**  
  In both pair paintings the coiled cord hangs down over his shirt and stops in a loose end on his trousers, not joined to the desk. During the steps into and out of each pair there is no cord on the receiver at all, so it appears and vanishes. In his ordinary poses it also ends in a small black scribble at the desk corner.  
  *Fix:* For the pairs, end the cord on the visible desk edge at about x 860-870, y 408, with a shallower loop to the left of his body. Add CORD_AT points for the pair_lu_cop_in_chest_* and _arm_* frames.

- **M · scene 28 · Teixeira's trousers and build change between his own poses and the pairs** (new art)  
  Alone he is slim with dark navy trousers. In the pairs the trousers are flat grey and he is noticeably broader and facing front. Coming out of the arm pose it is a clear switch from one man to another. The blush pose also has a plain long-sleeved shirt, a different badge and a second painted cord, where all the others have rolled sleeves and a star badge.  
  *Fix:* Recolour the trousers in the pair paintings and their steps to the navy of npc_phone_door1. This is a colour shift inside a mask, not a repaint. Repaint the blush pose's sleeves and badge to match and remove its painted cord.

- **M · scene 29 · Rui pops in and out in front of a door that stays shut**  
  He vanishes in one frame, standing about 100 px in front of the closed door, and appears the same way on his return. Alan also keeps his back to him while he leaves.  
  *Fix:* End the route closer to the door, about [150, 590], and fade him with alpha over about 350 ms as the door sounds. Do the reverse on his return. Turn Alan to 'w' as he goes. An open-door layer would be best but needs art.

- **M · scene 33 · Alan reaches past Rui for the typewriter, not the paper**  
  When Rui offers the Diário, Alan steps across in front of him and stretches left. His hand ends on the typewriter at about x 445, beyond the paper stack (x 495-577), and nothing is picked up.  
  *Fix:* Stand him at about x 690 for the reach, so that the hand lands on the stack at about x 535. If the talk spot moves to 690 he need not walk at all.

- **M · scene 33 · No newspaper on the desk, and nothing leaves it when he takes it** (new art)  
  The Newspaper hotspot lies on a stack of plain papers. No newspaper is visible before Rui says 'Mine's on the desk', and the stack looks the same afterwards.  
  *Fix:* Add a small folded-newspaper layer on top of the stack, shown while !F().paper_taken. The painting itself stays as it is.

- **M · scene 33 · The three deaths are boxed with hard red squares, not circled**  
  Alan is meant to circle the three turnings in his notebook. The page shows sharp red rectangles, like spreadsheet cells. The heading is in book print and touches the first row of the table.  
  *Fix:* Draw the ring on an inline element inside the cell (for example a span with border 2px, border-radius 50%, a slight rotation). Set the hand font inline on the h3 and give it a bottom margin of about 0.5em. css/style.css is a shared file, so sync both games.

- **L · scene 27 · The corkboard and drawer do not show what the narrator describes** (new art)  
  The narrator describes 'three bedrooms, three bodies, and three small shards of blue tile', but the board shows nine photographs of streets. He also says the bottom drawer 'stands an inch open', but it is painted flush with the cabinet.  
  *Fix:* Leave the painting alone. Add a small shadow-gap layer above the bottom drawer while !drawer_open, and either lay three small bedroom photographs over the board as a layer or adjust the line.

- **L · scene 29 · Rui rubs his eyes while Teixeira and Alan make their excuses**  
  After 'I leave for five minutes' he drops into an idle pose with a hand over his eyes, or looks away to the left, during both of their replies. Nobody seems to be watching the joke.  
  *Fix:* Hold him on the plain 'rui' frame, facing the pair, until alan_back is over. This depends on the facesLeft fix.

- **L · scene 31 · A red stamp covers the heading of the 1955 file**  
  The INEXPLICADO stamp lies across 'POLÍCIA JUDICIÁRIA — LISBOA' and the case number line, so the heading cannot be read cleanly.  
  *Fix:* Move the stamp to the empty lower right (about bottom 9%, right 8%), or start the text about 3 em lower.

- **L · scene 31 · Documents open as a plain sheet in the wrong font for a moment**  
  The first time a page opens it shows a flat beige sheet in fallback fonts, with other line breaks, and then changes to the parchment and proper fonts. In the 1955 file the fallback text runs off the bottom of the page.  
  *Fix:* Load the PAPER image and the three document fonts (document.fonts.load) when the game or chapter starts, or wait for them before showing the page.

- **L · scene 31 · Alan works the drawer and coffee machine side-on, looking away from them**  
  Both hotspots ask him to face the wall, but as soon as he speaks or acts he turns left. He examines the salt, pours the coffee and opens the drawer looking at Teixeira's back. At the machine he stands in front of it and his hand reaches towards Teixeira's hip.  
  *Fix:* Keep his back view during the action and turn him only for the line. Stand him at about [1010, 640] facing east for the machine and about [1040, 650] facing east for the drawer, if Teixeira's position allows. Otherwise add a short pickup or crouch pose at the drawer.

- **L · scene 33 · The printed newspaper has handwritten tide times on old parchment**  
  The Diário de Notícias of 1995 opens as aged parchment, with all the tide times in handwriting under a printed heading. It reads as a letter, not a newspaper.  
  *Fix:* Use a print font for this table's cells and a flat, greyish newsprint background, with two or three columns around it if wanted. Keep the handwriting for Alan's own page.


*Not checked:* Not judged: true frame rate and smoothness, because this machine draws about 9-14 frames a second. Not checked: sound; how the look differs with the full effects on, beyond the flirt, return, room walk and Diário films. I started the deduction page by calling its code directly, not by clicking the two inventory items. I did not film leaving the room half-way through the Teixeira puzzle, or the state after his visit is declined. 'The station after Teixeira's visit' was filmed first from its preview, where the officer is still on duty, and then with the visit flag set by hand, which is the state a player reaches. That preview was missing the met-Rui flags, so Rui's first greeting there is not a fault. Hotspots were compared with the painting by their coordinates and by using them; only the Newspaper one has nothing matching under it.


## Sé museum (scenes 35–38)

- **H · scene 36 · At the ex-votos Alan stands on top of Inês**  
  Alan is 50 px from Inês: his arm and jacket cover her shoulder, his boot stands on her shoe, and they talk nose to nose. It happens whenever she is still at her starting place, which is where she stands on arrival.  
  *Fix:* In S.exhibit, also move her when Math.abs(ines.x - p.x) < 120: walk her to p.x + side * 150. Or move the ex-voto spot to about [370, 648] (150 px left of her).

- **H · scene 37 · Inês vanishes in the middle of the museum on her way home**  
  After 'I'll take the register home' she walks left, and at about x 490 (beside the book stand) she disappears between two frames, with more than a third of the room still to cross.  
  *Fix:* Raise the limit to about T(9000), so the walk always wins and the timer is only a safety net. Or let the control return to the player and remove her when her own walk ends.

- **M · scene 35 · The whispered plan is told across the room**  
  Inês (x 520) gives the plan, marked 'low, all business', to Alan at the entrance (x 90) for all four lines and the joke: 430 px apart, with the glass case between them and the guard in the room. In a normal chat with her he stands 135 px away.  
  *Fix:* After ines_se_hello, walk Alan to about 375,650 facing east (skip it under window.FAST), then play the plan.

- **M · scene 36 · Trying the reserve door, Alan reaches across the guard instead**  
  Using the Treasury reserve, he can turn to the door for a moment, then swings to a side view and stretches his arm across the sleeping guard's face and chest. 'Locked. Sealed.' is said looking at the guard. When he comes from the left he makes the same reach to the right, then turns away from the door to speak.  
  *Fix:* Move the reserve spot to about [930, 622] so the reach goes right towards the door and stops short of the guard. Or, engine-wide, skip the side reach for hotspots with face 'n' and hold the back view for the 520 ms.

- **M · scene 37 · The stolen papers are handed over right in front of the guard**  
  Alan (x 1140) and Inês (x 1060) stand one on each side of the sleeping guard (x 1090), covering most of him. Bits of cap, hands and trousers show between them, and Inês's gestures cross Alan's jacket. She has just said 'Not here', then opens the bag at the guard's knees.  
  *Fix:* Walk them further in before the line: for example Alan to about 740,660 and Inês to about 610,664, facing each other 130 px apart. That also shortens her walk out.

- **M · scene 37 · White patch left in the cut-out between Inês's raised arm and body**  
  In her raised-finger talking pose a patch of white background is still there between wrist and jacket. In this dark room it shines clearly. The gap by her elbow in ines_talk has a smaller white fleck. These poses are used wherever she talks, so other rooms will show it too.  
  *Fix:* Make those enclosed areas transparent in both sprites, and check the other Inês frames for closed gaps. A cut-out fix only, no repaint.

- **L · scene 36 · At the História Trágico-Marítima she points into Alan's chest**  
  At the book they are only 90 px apart. Her pointing hand, meant for the exhibit, ends right at Alan's jacket, and he covers half of the open book they are talking about.  
  *Fix:* The same minimum-distance rule as at the ex-votos, or put Alan's spot at about [690, 630], to the right of the stand, so the book is between them.

- **L · scene 36 · Alan does not look at the exhibits while he talks about them alone**  
  Without Inês (after the heist, Chapter III), Alan walks up to an exhibit and speaks facing the camera or the side. At the alminhas and at the gold he stands with his back to the thing he describes.  
  *Fix:* In S.exhibit, when Inês is not there, hold him on alan_back for about 700 ms before the line, so he is seen to look first.

- **L · scene 36 · Inês's captions sit on Alan's hair when they stand close**  
  She is shorter, so her caption, placed just above her own head, crosses the top of Alan's head at the ex-votos, the book, the alminhas and in the hand-over (scene 37). The text stays readable and his eyes are free.  
  *Fix:* When another figure is within the caption's width, place the text above the taller of the two heads. Keeping them about 150 px apart helps too.

- **L · scene 36 · Simple graphics: guard shows two heads, figures have a grey outline**  
  With the effects off (what a slow device falls back to), the guard's change of sleeping pose shows two heads for a moment, and all figures have a thin grey outline that stands out in this dark room. In the full-effects frames I looked at, neither appeared.  
  *Fix:* In simple mode, shorten the guard's dissolve or keep him in one pose, and tone the outline down in dark rooms.

- **L · scene 37 · Nothing is seen changing hands in the hand-over** (new art)  
  'Charter, register, and a card from your grandfather' is spoken with her ordinary talking gestures and her usual blue notebook. No bag, papers or reach are shown; the charter only arrives in the inventory and then the card close-up opens.  
  *Fix:* Without new art, let Alan do his reach pose towards her as the charter is given, with a paper sound. Better: a painted Inês pose holding out papers.

- **L · scene 38 · Double image of Alan as the museum fades in**  
  Coming up from the reserve, Alan is seen turning from front to side while the picture is still fading in, so two overlapping Alans show for a few tenths of a second. The hand-over (scene 37) starts the same way. Seen with simple graphics.  
  *Fix:* When a room places the player under black, set his frame directly with no dissolve.


*Not checked:* Room: every hotspot rectangle lies on its object in the new painting (/tmp/claude-0/s/293010927745/scratchpad/review/se_museum/overlay.jpg). Walk area, left stanchion cut-out, Alan's scale in the corners and at the furniture, guard's size, window light and desk lamp all look right.

Not checked: using items on Inês or the reserve door (including the reserve key), touch controls, sound, and lip-sync timing.

How it was filmed: scene 37 was started from S.pitEnd with flags set by hand, and its full-effects pass replayed the museum part by script. The optional exhibits, the first dialogue menu and the walk to the corners were filmed with simple graphics only. The menu's 'What now?' answered with the sugar-tin hint only because the preview flags lack the ledger; a real player cannot get that.

Seen but outside my scenes: in the cloister just before the hand-over, Vasco still stands at the pit edge and Inês walks across him.


## Sé cloister (scenes 39–48)

- **H · scene 40 · The catch painting is cut off above the rim and floats**  
  The two men end in a dead straight line at the thighs, about 11 px above the stone rim, with dark pit and ladder feet visible under them. Alan stays cut short like that on his next line ('So's my technique').  
  *Fix:* In the pit, clip every figure at PIT_RIM whatever its y (an optional clip line on the actor, set by pitStage), and put p.y back to PIT_RIM when the pair ends. Check the lanyard and ladder pairs with the same change.

- **H · scene 43 · A second ladder appears whenever Vasco climbs** (new art)  
  The climbing frame has its own long, straight, paler ladder painted in. It appears beside the pit's painted ladder at another angle, stands free in front of the chain, the wall and the grass, and vanishes when he steps off. On the way out the climb frame and his standing figure are both on screen, so there are two Vascos for a moment.  
  *Fix:* Cut the ladder out of vasco_climb and set him on the painted ladder (about x 780-835, y 485-606), hands and boot on its rails. Better: give him a front climb-out over the near rim like Alan's, so no ladder is needed. Fade between climb and standing under 0.1 s, or lift him gradually.

- **H · scene 44 · Vasco teleports out of the pit in one frame**  
  Alan climbs out over the rim in a full, good animation while Vasco stands in the pit. When Inês speaks, Vasco is suddenly full height on the floor beside Alan, with no climb and no fade.  
  *Fix:* Show him leaving the pit: climb frame at PIT_LADDER, then walk to (880, 644), as Alan finishes his own climb. Or keep him in the pit and play the card scene with Vasco below and Alan on the rim. Cheapest: move him during a short fade.

- **H · scene 46 · Alan walks straight through Vasco to take the fragment**  
  Vasco climbs out and stops on Alan's left. Alan then walks through him, their bodies fully overlapping, to come out on the other side, because the fragment painting has Alan on the left.  
  *Fix:* Before Vasco climbs, let Alan walk on towards the tower stair to about (660, 645), then have Vasco come out at 812 and stop at about 800-810 on his right. That is also the natural place to catch him on his way to the stair.

- **M · scene 39 · Inês is there on arrival, then blinks out**  
  The cloister fades in with Inês standing by the arches. Within half a second she disappears, and a few seconds later she walks in from the left. She should be coming in after Alan.  
  *Fix:* Give her npc entry an init that sets x -80, y 612 when she has not arrived yet, so she is off screen before the fade.

- **M · scene 41 · Alan shrinks and grows around the shirt painting** (new art)  
  Standing apart, Alan is as tall as Vasco. In the shirt painting he is a good half-head shorter. When it ends he is back at full height and Vasco has dropped well below him for 'Thank you. That was... very kind.' The same happens at the collar in scene 44.  
  *Fix:* First set vasco_fluster's h so his head matches the idle frame (about 720). Then either scale Alan up within the pair painting, or repaint it with both men the same height.

- **M · scene 42 · Kneeling Vasco springs to his full height for a moment**  
  Between kneeling with his head down and kneeling to read, he becomes a standing, front-facing figure for about a quarter of a second, then drops back. Just before, as he should slip a look at the glass 'still on his knees', he rises into the big crouch and goes down again.  
  *Fix:* In actor.js:561 skip the front-view swing when the old or the new frame is one of the character's seatedFrames (shared engine file: sync both games). Play the crouch only when one side of the change is a standing frame.

- **M · scene 42 · The 'glass lid' glint is on an open wooden crate** (new art)  
  While the narrator describes Inês reflected in the glass lid of a find tray, a soft white glow swells over a crate of clay on the garden table. The painting has no glass there. Vasco looks down at the pit floor, not at it, so the beat's point is lost.  
  *Fix:* Add a small glass-lidded find tray as a layer on the pit's right-hand edge, about (930, 560), just by Vasco's gaze, and put a narrow, sharp glint on it, ideally with Inês's dark shape crossing it. Without new art, drop the glow.

- **M · scene 44 · The loot is handed over in front of the guard, half hidden**  
  Back in the museum, Inês and Alan stand 80 px apart right in front of the seated guard. His face shows in the gap between them while she says 'Charter, register, and a card' and shows the way with her hand.  
  *Fix:* Walk them to a quiet spot clear of the guard, for example Alan at (650, 660) and Inês at (520, 664) by the open book, about 130 px apart, then start her line.

- **M · scene 44 · Inês's 'reserve' still shows the exhibition room** (new art)  
  The caption says 'In the reserve', but behind her are the ship pictures, the alminhas panel, the engraving, the curator's desk, the iron door still shut, and daylight from the cloister. The player has just left that room, and the reserve seen later is a vaulted cellar with crates.  
  *Fix:* Repaint the background as the se_store room: vault, crate shelves, hanging lamp, barred window. Keep Inês, the charter and the open case.

- **M · scene 47 · 'Not here' is said with their faces overlapping**  
  After the near-kiss Vasco should step back. He stays 61 px from Alan, so Alan's face and shoulder cover part of Vasco's as he leans away, and they stay that close for the next two lines. The clapper also vanishes: Vasco's hands are empty and so are Alan's.  
  *Fix:* After the painting, move Vasco back to about x 720 as the stepback frame comes up. Let him give up the clapper visibly: play clapper_give once more, or have Alan hold it for the rest of the scene (Alan holding it needs a frame).

- **M · scene 48 · The coffees vanish, come back and vanish again** (new art)  
  Alan fades in empty-handed and the cups appear with his first step. He holds both while they talk, puts them away to nowhere as Vasco comes up, then has them again in the hand-over painting. After it, Vasco drinks but Alan's own cup is gone.  
  *Fix:* Keep the 'coffees' set on until the pair painting is up. After it give Alan a one-cup standing frame (new), or cut to black straight from the painting. At the start wait for alan_coffees to be loaded before the fade-in.

- **M · scene 48 · Vasco sips his coffee with the trowel back in his hand** (new art)  
  He has put the trowel away and climbed up with empty hands, and his free hand is empty in the hand-over painting. In the sip and standing-coffee frames that follow, a trowel hangs from it.  
  *Fix:* Paint the trowel out of those two sprites.

- **L · scene 39 · Alan stands in front of Vasco when looking at the dig**  
  The spots for the pit and the mould fragments are straight in front of where Vasco digs, so Alan covers most of him during those looks and when he crosses. Alan also looks sideways rather than at the thing described.  
  *Fix:* Move the pit spot to about [690, 632] and the fragments spot to about [985, 626], and turn Alan to face the pit and the table.

- **L · scene 39 · Two looks no longer match the painting**  
  The pit text says a rope keeps the public back and the pit is square; the painting has iron posts with chains round a rounded pit. The fragments are said to be in labelled trays; the painting has plain open crates without labels.  
  *Fix:* Change 'rope' to 'chain', drop 'square' and 'labelled trays' when the lines are next recorded.

- **L · scene 39 · Alan can walk half out of the picture at both sides**  
  Clicking the far left or right floor leaves Alan cut in two by the edge of the screen.  
  *Fix:* Stop the player's floor at about x 50 and 1230; let Inês's scripted walks go past it.

- **L · scene 42 · The throw game covers the people it is about**  
  The hint line, bar and button sit across Inês, Alan's face and Vasco under a dark veil. Vasco's head is down the whole time whatever the bar says, so the timing can't be read from him. 'Head down' in the gold band is tiny and faint.  
  *Fix:* Move the bar and button to the bottom edge (below y 635) and lighten the veil to about 0.25. Swap Vasco between kneel_lookup and kneeldown as the marker leaves and enters the band. Make the label 15px or more.

- **L · scene 42 · Inês poses with the key while the text says she's gone**  
  The key leaves before Alan's arm has swung and arrives by her face while she is still looking at her watch. She then holds the catch pose for the whole line 'caught it one-handed without breaking stride, and was gone along the arcade'.  
  *Fix:* Start the flight about 150 ms after throw2, set the catch pose at about 55% of the flight, and send her walking left about 500 ms after the catch, under the narrator.

- **L · scene 44 · Vasco walks into Alan's back and never goes down**  
  On Inês's 'Walk with me' Vasco moves to the ladder spot, which is half behind Alan. Alan then turns and walks through him, with Inês after. Vasco stays standing on the rim, though he should be going back to his pit. Inês speaks of taking Alan's arm while two steps away and Alan has his back to her.  
  *Fix:* Turn Alan to Inês and bring her next to him before her line. Let Vasco wait at 900 until they pass, then play him climbing down, or let him watch them go from there.

- **L · scene 44 · Vasco's Roman floor line covers him with a box**  
  'Come and look. This is the Roman floor' starts while the still is fading, so it appears as a named box at the bottom instead of over his head. The box hides him as he kneels, and he is still sinking from the tall crouch.  
  *Fix:* Set his kneeling pose before the still ends, and wait until the still has gone (about 400 ms) before the line.

- **L · scene 45 · Digging Vasco bobs up between two trowel strokes**  
  While he works on his knees he suddenly shoots up into the tall crouch for an instant between the two trowel frames, then is back down.  
  *Fix:* Never play an in-between when both frames are in seatedFrames.

- **L · scene 47 · Vasco grows when he crosses his arms**  
  On 'So that's why you were so interested in my buttons' his head jumps up about 18 px compared with his standing frame, with his feet in the same place.  
  *Fix:* Set its h to about 720 so the heads match, and check his coffee frames (674.64, 675.36) at the same time.

- **L · scene 48 · Vasco's offered hand can't be seen**  
  For 'Then come downstairs' he should stand and hold out his hand. He is 74 px from Alan and sunk behind the rim, so the hand is hidden behind Alan and he looks as if he is putting his forehead to Alan's.  
  *Fix:* Move Vasco to about x 905 before the hand_out frame, and raise him in the pit (sink about 0.25) so the open hand shows over the rim.


*Not checked:* Lines were cut to 1.5 s in every film, so I did not judge the timing of the full recordings. Only the walk round the room and Thursday were filmed with full effects. I did not see: the discreet version; Thursday without the twin; Chapter III without the heist; the complaint exchange in the reserve (knows_withdrawn); an easier bar after three or more misses; the wrong-item answers; most of the twenty idle remarks (three heard). Vasco's lanyard key is painted into the sprites I looked at (idle, talk, kneeling), so it stays on him while Alan or Inês has it; it is only a few pixels on screen and I left it out of the list. The reserve part of Thursday (the last romance) ran through without errors in the log, but I did not study its frames; it belongs with the se_store room. The first heist film was stopped by my own time limit and has no log; the second covers the same ground.


## Sé reserve (scenes 49–50)

- **H · scene 49 · Vasco 'steps back' straight into Alan on "Not here. Not like this"**  
  This is the turning point of the scene, and Vasco should pull away. Instead, when the painted pair ends, he is redrawn leaning into Alan: their faces overlap, his chest is behind Alan's, and one leg passes behind Alan's legs so his boot sticks out on the far side. It holds for the whole line (about 6 s). For the next two lines they are still touching, shoulder in shoulder.  
  *Fix:* After withPair('clapper'), stand Vasco further off before vasco_not_here: v.x about 725-735 (he needs roughly 135-145 px between them), moved during the hand-over dissolve so it reads as the step back. Keep him there for alan_withhold_2 and vasco_thursday_truth.

- **H · scene 50 · Discreet path: the whole ending plays on black with no captions**  
  With content set to Discreet, everything after the kiss (narr_store, vasco_after_2, alan_after_every, narr_fun_4) is spoken over a pure black screen and none of the captions show. A player with sound off or poor hearing sees about ten seconds of black in my film, where lines were cut to 1.5 s, and longer at full length, with no words. S.flingBeat uses the same method (fade to black, then a line), so by the code the narrator's lines after the Teixeira, Duarte and Zé scenes should lose their captions too.  
  *Fix:* In css/style.css, lift the captions above the black: #speech, #narration { z-index: 1 } on lines 28 and 33. Then check they stay under #card, #closeup, #dialog and the menus; if not, put #fade earlier in index.html, before #speech, and give the controls that must be hidden their own rule. style.css is shared, so run scripts/sync-engine.mjs afterwards.

- **H · scene 50 · Clothes go on, off, on again between kiss, shirtless pair and still**  
  After the kiss the two part, fully dressed, Alan takes a step back, and both shirts dissolve off at once. After "They're professionals" they dissolve back into jackets for a moment, and then the close-up still shows them kissing in jacket, shirt and tie. The order reads as dressed, shirtless, dressed, dressed kiss.  
  *Fix:* Play still_store_kiss straight from the kiss pair, before the shirtless beat, and hide the join in black: kiss pair, tie lines, still, fade to black, shirtless pair set up in the dark with S.vpair('shirtless') and its two lines, fade to black, narr_store over the black (this needs the caption fix), then the floor pair. End each pair only once the screen is black, so the clothed figures never show between them.

- **H · scene 50 · The kiss still flashes back after the black, over the floor scene**  
  The still fades to black and the screen stays black for about a second. Then the kiss painting comes back, and its giant heads dissolve over the two of them sitting on the floor. It looks like a mistake and spoils the cut to the afterwards.  
  *Fix:* Call G.endStill() before the pause: await G.fade(true); G.endStill && G.endStill(); await T(1200); and remove the later call. A still at rate 3.2 needs about 1.2 s to finish.

- **H · scene 50 · Standing doubles appear behind the seated pair in the last shot**  
  As the narrator finishes the closing line of the last romance, a dressed, standing Vasco (and in one film Alan too) fades in behind the two men sitting on the floor, so three or four figures are visible before the black covers them.  
  *Fix:* Fade first, then restore: const end = S.vpair('after'); await after(); await G.fade(true); if (end) end(); F().store_scene = false; return.

- **M · scene 49 · The clapper disappears after the near-kiss; Alan never holds it** (new art)  
  In the painted pair they both have hands at the heavy bronze clapper. When it ends, Vasco reappears for a moment still hugging it alone, then it dissolves out of his arms while Alan stands with empty hands or hands in his pockets. The object the scene is about is gone from the picture, although Alan is meant to be carrying it. It also shows in the inventory before the pair, while Vasco is still holding it.  
  *Fix:* Without art: move give('twin') to just after the pair, and clear v.set while Vasco is hidden inside the withPair callback, so he comes out empty-handed and the clapper leaves with the painting. Better: one standing painting of Alan with the clapper in his arms, used for the last three lines.

- **L · scene 49 · Vasco's muddy knees and lighter jacket change in the painted pairs** (new art)  
  Vasco's solo paintings show brown dirt on the knees of his trousers. In the near-kiss, kiss and shirtless pairs the knees are clean and his jacket looks darker and plainer, so the change shows at each dissolve.  
  *Fix:* Touch up the three pair paintings: paint the same knee stains, and match the jacket tone in the two dressed ones.

- **L · scene 49 · Floor beside the big crate lets a foot be drawn over the crate**  
  Walked by hand to the back right corner, Alan's leading boot and leg are drawn over the front edge of the big crate, which is nearer to the viewer and should cover them. No scene goes there and the player never controls Alan in this room, so it matters only if the room is ever opened to walking.  
  *Fix:* Pull the right edge in, for example [1015,548] and [1025,642] in place of [1060,548] and [1070,642], or add an occluder for the crate.


*Not checked:* Both scenes are cutscenes: the player never has control in this room. I therefore checked the room by placing Alan there by hand, a state a player cannot reach. Scale was right along the stairs, shelves, altarpiece and front edge. The Shelves description and talking to Vasco both worked. I compared the hotspot rectangles with the painting only by their numbers: Stairs up fits, while Shelves (x 280-980) also covers the window wall and draped altarpiece, which has no effect today. I did not use the Stairs up exit. The lamp, moth, window fog and dust-sheet movement sat on the right objects in stills; I did not judge how smoothly they move. Not filmed: the version of scene 49 where the heist never happened (it opens with vasco_what), and arriving at scene 50 from the ladder scene in the cloister rather than from its preview. I did not listen to the sound. The missing captions after the Teixeira, Duarte and Zé scenes are inferred from the shared code, not filmed.


## The tavern (scenes 51–58)

- **H · scene 52 · Alan is hidden behind Amália whenever he talks to or buys from Lino**  
  When Alan talks to Lino or gives him the coins he stops at 998,614, exactly behind Amália, who stands at 1000,618. For the whole exchange only his forehead and a slice of jacket show, and his fluster gesture sticks out from behind her as if it were hers. The same happens in Chapter III (scene 57).  
  *Fix:* Give npc_lino a named spot right of Amália, clear of her: at: [1160, 660] with face: 'n', or [1215, 655] with face: 'w'. The Bar and Bottles hotspots already use [1150, 660].

- **M · scene 52 · Alan reaches through Amália to take the matches**  
  Alan walks to 905,650, nearly touching Amália. The reach frame puts his face against hers and his arm across her chest to about x 1050, while the matchbox is behind his own body at x 912. As he straightens, two heads of Alan show side by side during the dissolve.  
  *Fix:* Move the spot left and face the box: at: [775, 640], face: 'e', so the hand lands on the box at 912,380 and he stays clear of Amália.

- **M · scene 53 · Duarte and his stool jump about 37 px as the guitar lesson starts and ends**  
  The lesson painting draws Duarte, his guitar and stool about 37 px to the right of where he sits alone. He slides right as it dissolves in and left as it dissolves out, and two Duartes show in the dissolve.  
  *Fix:* Raise px from 85 to about 153 (37 px on screen at a scale of 0.543), then check that the stool legs coincide in both dissolves. Correct it where the sprite data is generated if js/sprites.js is a generated file.

- **M · scene 54 · Lino flashes wrong frames on his first walk and when he takes the guitar**  
  The first time his performance frames are used, Lino slides across the floor in his standing, cloth-wiping pose for about 0.7 s, flickering with the walk frames. After lifting the guitar he shows for a moment holding out a glass of ginjinha with no guitar, while the wall is bare. On the way back, with the frames loaded, none of this happens. On a slow connection it would last longer.  
  *Fix:* Fetch all the performance frames ahead: E.ensure() for lino_walk/pass/carry/reach/bass, duarte_play and cards_listen when the ginjinha is bought, and await it (with a time limit) at the start of S.fadoPerformance.

- **M · scene 54 · Lino appears from nowhere in front of the bar and vanishes there afterwards**  
  Lino disappears from behind the bar and 0.25 s later pops up at 1120,650 on the customers' side, beside Amália. After hanging the guitar back he walks to the same spot, disappears and is behind the bar again. The bar has no visible opening there.  
  *Fix:* Bring him in from the right edge, where the bar runs out of frame: start and end at about x 1350, y 650. He would then walk in and out of the picture as if round the end of the bar.

- **M · scene 54 · Lino squeezes between Alan and Amália and covers Duarte to fetch the guitar**  
  Four times Lino passes through the 165 px between Alan and Amália, covering her and brushing through Alan while she is already in her singing pose. At the hook (785,616) he is half behind Alan, stands over Duarte and covers his arm; when he lowers the guitar it covers part of Duarte's head and its neck goes behind Alan.  
  *Fix:* Have Alan step out of the way before Lino comes, for example to 560,690 facing east, and stay there as the listener for the song. Send Lino along the front of the floor (y about 690) past Amália, then up to the hook.

- **M · scene 54 · In the toast both hands hold the same glass**  
  Alan's and Amália's raised glasses land on exactly the same spot, so the two hands grip one glass for both toast lines. Two glasses show only for a moment as she lowers her arm.  
  *Fix:* Before the toast walk Alan about 25-30 px further left (x about 808), so the two glasses touch rim to rim.

- **M · scene 55 · After taking the glass Alan stands almost nose to nose with Amália**  
  Alan crouches at 913,646 and then straightens up on the same spot, 87 px from Amália. His jacket overlaps her and their faces almost touch through his last line and the narrator's closing lines.  
  *Fix:* Put the glass further from her, GLASS_FLOOR = [880, 648], so he crouches at about 853 and stands up at a natural distance. Or walk him back to 835,630 before alan_take_glass.

- **M · scene 58 · Narrator says the chairs are up on the tables, but there are none** (new art)  
  The first line at night is 'The chairs are up on the tables', over a floor with no table or chair in it. The card players' table, which is part of their sprite, disappears with them.  
  *Fix:* Add a sprite of the card table with its two chairs upturned on it at 355,610, night only, lit like the painting. Changing the line instead would need a new recording.

- **L · scene 51 · Amália's long captions run across the top of Alan's head**  
  Her two and three-line captions are centred between the two and sit low enough to cover Alan's hair and forehead, since he is taller. It also happens in scenes 53, 56 and 58.  
  *Fix:* When the caption box overlaps another figure's head, raise its bottom edge above the taller of the two. This is an engine file shared by both games.

- **L · scene 54 · Lino shows two heads each time he throws his head back at the bass**  
  lino_bass3 has the head and the guitar neck far from where they are in lino_bass1, so each cross-fade shows two heads and two guitar necks. It repeats all through the last chorus.  
  *Fix:* Use a shorter fade (0.1 s) for that change, or go through lino_bass2; an in-between painting would be the full cure.

- **L · scene 54 · Alan holds the tear-wiping pose for almost a minute**  
  From 138 s of the song to its end Alan stands with his hand at his eye in one unchanging pose, while everyone round him keeps changing.  
  *Fix:* Show rapt3 for about 8 s, then return to rapt2 and rapt1 for the outro.

- **L · scene 54 · Amália's glass pops onto the floor while she still holds it up**  
  The glass on the floor appears at once, while both glasses are still raised in the fading toast pose. Nobody is seen putting it down.  
  *Fix:* Wait about 400 ms after clearing the poses, then fade the glass in over 0.3 s, ideally as Lino passes in front.

- **L · scene 57 · Alan can stand right against the card table, over the game**  
  At the back edge of the floor (355,616) Alan stands between the two players, hiding the table, as if standing in it. The players do not react.  
  *Fix:* While the players are there, cut the walk area to y 640 or lower between x 230 and 480.

- **L · scene 58 · At night Amália speaks to Alan while he stands in the dark by the door**  
  After the sung line she tells him 'You are not alone, menino' and he answers, from 860 px apart, with him hardly visible beside the door. When the player then walks over, she says the same line again.  
  *Fix:* After amalia_night_sing walk Alan to 835,624 facing east, under the lantern, then play amalia_alone and alan_amalia_thanks there.

- **L · scene 58 · With effects reduced, Alan's hair turns blond under the night lantern**  
  In the flat mode used on slow machines, Alan's dark hair turns sandy blond near the bar lantern and Amália's black dress fades to brown at the top. With the full effects the colours are right.  
  *Fix:* Lower the added light in flat mode for this room (power about 0.35), or multiply it instead of adding it.


*Not checked:* The full-effects pass covered the rooms and talks, but not the fado performance, which I only saw with flat figures. I drove hotspots through the game's own actions, not with real mouse clicks; their rectangles were checked by overlaying them on the day painting, where all of them match, but not on the night painting. The empty glass on the bar, wrong items used on people, the refusals (too few coins, a second ginjinha, no Duarte yet) and the older single-line fado fallback were not played. Lines were cut to 1.5-3 s, so pauses between lines were not judged at full length, though the song itself played whole. The first-use frame flashes were seen with a local server; how long they last on a real connection was not measured.


## The washhouse (scenes 59–63)

- **H · scene 61 · No splash when Alan lands in the tank (or when he splashes his face)**  
  He drops onto the water and disappears with only a thin ripple ring. The crown, column and droplets written for this moment never show, nor do the smaller splashes while washing and climbing out.  
  *Fix:* Rename the bath's function (for example S.bathSplashAt) at ch2.js:148 and in its callers (lines 166, 451, 465, 472), or make it a local function. Then film the dive again.

- **H · scene 61 · Dressed Alan flashes between the undressing paintings when they aren't loaded**  
  While he undresses, walks, dives and dresses, the standing painting in jacket and jeans pops up between almost every two steps, even in the air behind the tank and during the jump. With all bath frames loaded beforehand the fault is gone. It shows when the preview link is opened directly. On phones and tablets the code makes it likely for every player.  
  *Fix:* At the start of S.bathNew: await Engine.ensure for every alan_bn_* key plus npc_washer1_shock, npc_washer2_shock, npc_laundry_shock and celeste_shock (about 2.2 MB in 61 files for the bath frames). It can run while alan_bath_1 is spoken.

- **H · scene 61 · Water glints drawn on the tank's stone front while he bathes**  
  From the dive until he is off the rim, a band of moving white dashes and a drip ring lie on the dark front wall of the tank and over the towel, about 30-60 px below the real water. They switch on at the dive and off afterwards.  
  *Fix:* Clip the shimmer to the painted water, roughly the polygon 905,412 / 1110,407 / 1225,440 / 1215,448 / 935,448. Land the tap drip at about x 1180, y 446. Move the overflow drip's start from y 532 to about 460. The tank cut-out (y 680) repaints over anim, so also draw the shimmer after it or cut the water out of that outline.

- **H · scene 61 · Behind the tank Alan flashes in mid-air, standing on the rim, as he bends down**  
  When his walk behind the tank ends, the walking figure jumps 135 px up and dissolves there: a whole Alan stands on the tank's back rim with his head out of the arch, while the bent-down painting fades in below.  
  *Fix:* Turn the dissolve off for this one change (p.crossFadeAll(0) before setting p.y and the pose, and back to 0.16 after a frame), or keep the outgoing painting at its old position during the dissolve.

- **H · scene 62 · The woman under the sheets says her remark as a frozen picture**  
  During 'Wasted on the girls, though, isn't it?' and later 'Showing off for the fishmen' she stands motionless with her mouth shut, holding up the shirt. Every other washerwoman gestures and has a talking face. The scene's key line comes from a statue.  
  *Fix:* Without art: remove the two LINE_POSE entries at ch2.js:539 so her talk frames play, and use npc_laundry_glance instead of _smirk at ch2.js:540. Better: paint the sniff, mutter and smirk frames.

- **M · scene 59 · Alan turns to the camera and Celeste fades out before the sheet painting**  
  Just before they wring the sheet, Alan snaps to a front view and looks at the player. Celeste dissolves into nothing for about a third of a second, and only then does the painting of the two of them fade in.  
  *Fix:* Drop p.dir='w' before pairIn, or in S.pairIn set the facing with the turn suppressed when a pair painting follows. Start the partner's fade only when the pair painting is on screen.

- **M · scene 59 · Clicking Celeste or the sheet in her hands never starts the wringing**  
  Celeste stands wringing a sheet and says 'Take that end', but clicking her or that sheet only repeats the line. The hotspot named 'Celeste's sheet' is the whole big stone tank on the right (437x230 px). When it is used, Alan walks to the tank, reaches at it with his back to her, then steps back to take the sheet.  
  *Fix:* Before met_celeste, let talking to or using Celeste say celeste_twist and then run S.wringSheet(). Put the sheet hotspot on the sheet itself (about [630,400,110,60], face w, at [767,612]), and shrink the tank one to the towel ([885,448,70,58]).

- **M · scene 60 · Celeste's captions run across Alan's eyes and forehead**  
  In the whole Celeste conversation her lines sit just above her head, which is Alan's face height, so the text crosses his eyes or hair: 'And look, we have one', 'stay away from water either', 'in it'. The same happens with her shout in the bath, with 'Enough...', and with the laundry woman's second remark, where it covers his face completely.  
  *Fix:* After measuring the box, if it overlaps the head area (top 20% of the bbox) of another visible figure, raise the caption to 8 px above that head. This is a shared engine file: change it in both games.

- **M · scene 61 · Fade-in shows a half figure on the tank's front before he sits on the rim**  
  After the black, the push-up painting (cut at the waist) shows for a moment against the tank's front wall, then dissolves into Alan sitting on the edge.  
  *Fix:* Call p.crossFadeAll(0) in the black before the change, hold one or two frames, then G.fade(false), and turn the dissolve on again. On a fast machine the ghost would be shorter and darker, but it is still there.

- **M · scene 61 · The tank's hotspot sits on its stone front, not on the water**  
  The painted water of the rinsing tank is at y 410-448, but the hotspot starts at 438 and covers mostly wall and towel. Clicking the left half of the visible water gives 'Wash basins', and the right half gives nothing.  
  *Fix:* Set the tank's rect to about [845,400,435,58], and cut Wash basins to [160,372,682,112].

- **M · scene 63 · Talking to Odete puts Alan behind Celeste**  
  Clicking the right-hand washerwoman sends Alan to x 588, exactly behind Celeste, who covers most of him. Odete's laughing painting looks and gestures left, away from him.  
  *Fix:* Give npc_washer2 a talk spot at [421,508] facing east, the place between the two women that already works for npc_washer1.

- **L · scene 59 · The wet sheet vanishes from the two of them after the wringing**  
  Celeste walks back a step without the sheet she was holding. After the wringing painting, both stand with empty hands and the big sheet is gone.  
  *Fix:* Skip her 100 px walk (place the pair at her own spot, if the tank leaves room), and after the pair put her back in her 'wring' set, or show a wrung sheet over the basin edge.

- **L · scene 59 · White water lines run onto the tiled wall beside the last basin**  
  Thin white lines from the basin shimmer continue about 30-40 px past the end of the back basin and over the right-hand wall. Along the rest of the basins the shimmer is hidden behind the basins' own cut-out, so the water there hardly moves.  
  *Fix:* Clip the strip to the painted water (end at about x 1040), and draw it after the basins' cut-out so it is seen in front of the washerwomen's basins too.

- **L · scene 61 · Alan keeps one arm in the air through two lines, looking away from Celeste**  
  After throwing his shorts he holds the throwing pose, arm up and eyes to the upper right, through Celeste's shriek and his own answer 'Same water. Better company.' (about 10 s with real voices). She stands on his other side.  
  *Fix:* About 0.7 s after the throw, change to a painting that looks at her for both lines, for example alan_bn_reach (he already smiles to the left) or alan_bn_x_raise mirrored without the shorts.

- **L · scene 61 · His clothes vanish when thrown off and come back from nowhere** (new art)  
  Jacket, tee, boots and jeans disappear as each painting changes, and only the shorts stay on the floor. When he dresses, everything appears in his hands, the boots simply arrive with the belt, and the towel seen at his feet in one painting is gone in the next.  
  *Fix:* Paint one small heap (jacket, tee, jeans, boots) and draw it on the stones by the tank from alan_bn_x_kick until alan_bn_x_jeans_ready.

- **L · scene 62 · Alan stands with his chest against the wet shirt she is holding**  
  When Alan talks to the woman with the washing, the shirt she holds touches his jacket, and he hides the washerwoman behind him.  
  *Fix:* Give her a talk spot about 60 px further out, for example [335,575] facing west.


*Not checked:* The tile conversation (celesteTile) in scene 60 was not seen: my film lacked the sketched_tile flag, so only its code was read. The Lacerda topic was not seen either. The bath with full effects was not filmed; only the walk round the room was. Sound was not judged. Phone behaviour for the loading fault comes from the code, not from a real phone. Dissolve lengths are from a slow machine (about 10-12 frames a second), so on a fast one the ghosts are shorter, though the code still produces them. The walk round the floor (12 spots, far corners and beside the tank) showed no scale or occlusion fault. Using 'Celeste's sheet' in Chapter IV without having met her throws an error, but a player cannot reach that state.


## Ferreira's workshop (scenes 64–66)

- **H · scene 64 · In the dark, Alan and the door are erased and a brown glow shows instead**  
  On entering, Alan speaks from beside the door but cannot be seen at all, and neither can the door, its glass, the tape or the key board. There is only a soft brown disc over the right third of the room. The unlit lamp has the same smudge, and it eats into Alan when he stands there. The text describes grey light from the door. It happens with and without the full effects.  
  *Fix:* Draw the darkness on its own 1280x720 offscreen canvas (0.9 black, then the two destination-out gradients) and drawImage that over the scene. Then check that Alan at (1080,650) reads as a figure in the door light. If the painted lamp flame shows through the second hole, lower or drop that hole, because the lamp is not lit yet.

- **M · scene 65 · Tide clock close-up: hands turn about points beside the painted hubs**  
  The hour, minute and second hands pivot on a drawn cap about 20 px above the painted brass hub, which sits empty below them. The blue tide hand pivots about 20 px below its own painted hub. Both empty hubs are plain to see at full size, and the close-up plays each time the clock is looked at once wound.  
  *Fix:* Move the main pivot and its cap from y 270 to about 291, and the tide pivot and its cap from y 420 to about 400. Shorten the tide hand from 60 to about 50 so it stays inside its dial.

- **M · scene 65 · Bench tide clock and its close-up show different times and different clocks** (new art)  
  On the bench the tide clock is a brass case with two equal dials, both at about ten past ten, before and after winding. The close-up is a single round dial with a small wave dial, at 03:12. The narration has the second dial swing and settle, and every other clock in the room shows 03:12.  
  *Fix:* Cheap part: add the left bench dial, and the right one if wanted, to the 03:12 layer (faces at about (790,398) and (841,398) in game px, about 20 px radius). The painting itself stays unchanged. Full part: a new close-up of the two-dial brass case, with the wave on the second dial.

- **M · scene 65 · Winding the tide clock, Alan stands in front of it and reaches past it**  
  Alan stops right in front of the tide clock, hides most of it and stretches his hand to one side. Coming from the left he reaches right, over the tool pot. Coming from the drawer he turns his back for a moment, then reaches left, over the repair book. The key never goes near the clock.  
  *Fix:* Stand him beside it: at [700,640], face 'e'. The hand reaches about 95 px out, so it lands on the case and the clock stays in view.

- **M · scene 66 · Taking the keys, Alan reaches away from the key board to the bench**  
  Alan walks up facing the board, then dissolves into a side view and reaches left to the edge of the tide clock on the bench. The board is behind his shoulder. The key arrives in the bag while his hand is on the wrong object. A second try does the same.  
  *Fix:* at [880,640], face 'e', so his hand comes to the lower rows of hooks. A general fix in the engine: when the player faces n or s, choose e or w from the hotspot's centre against the player's x (shared file: sync both games).

- **L · scene 64 · Door glass shows deep night in an afternoon scene**  
  The door glass is dark navy with a lit lamp and what looks like water beyond. Chapter II runs from 13:30 to 15:30, and the lines speak of grey light from the door and 'the grey street beyond it'.  
  *Fix:* Leave the painting. Lay a soft grey-white fog glow over the glass only, about rect [1097,204,96,250] at 0.25-0.35, and keep the shading off that rect.

- **L · scene 64 · Headlight sweep on the shutters ends in a hard-edged rectangle**  
  Now and then a pale band crosses the blinds. As it reaches the right side it shows as an upright rectangle with a sharp straight right edge and a flat top, over blinds that are painted in perspective and sloping.  
  *Fix:* Clip to the shape of the blinds (a quadrilateral following the frame), or fade the band out towards the right and top edges.

- **L · scene 64 · At both far ends of the floor Alan stands half outside the picture**  
  A walk to either side edge leaves about half of Alan's body cut off by the frame.  
  *Fix:* Narrow the walk area to about x 60 to 1220. Every hotspot's standing place stays inside it.

- **L · scene 65 · The paper pages open in a plain font, then snap to handwriting**  
  The repair book opens in a printed serif and changes to Ferreira's handwriting a moment later, reflowing its lines. The tide card does the same, and its first frame is flat beige with no paper texture. It lasts about 0.2 to 0.4 s, the first time only.  
  *Fix:* At the title, call document.fonts.load for Homemade Apple and IM Fell English, and decode paper_aged; or hold the page hidden until both are ready.

- **L · scene 66 · The card leaves the drawer while Alan's hand is over the repair book** (new art)  
  The drawer opens low, its inside at about y 505, but the reach holds his hand at about y 435, over the open book. The card then opens in close-up and the drawer is empty behind it, so the hand never goes near the drawer.  
  *Fix:* Use a lower reach or stooping pose if Alan has one that fits; otherwise a new low-reach sprite.


*Not checked:* Sound was not checked. All hotspots were compared with the painting by coordinates and by using them, not with a mouse sweep on screen; they sit on their objects. The lock was driven by scripted clicks on its canvas, not a real mouse. Only the first page of the repair book was seen in the frames: the filming tool closes a close-up before page two. The deduction variant of the clock line (turnings already worked out) and using a wrong item on the tide clock were not played. Scale beside the bench and door looked right, and Alan's feet stay in front of the furniture everywhere I walked him. No other character appears in this room.


## Bastos's flat (scenes 67–70)

- **H · scene 70 · Lesson one can be skipped for good by finding the last reel first**  
  With the case open, a player who clicks the empty box first, then the little boat on the shelf, gets the last reel before hearing the lessons. From then on both the rack and the left spindle only give the last reel. Playing it sets the flat as done, and the recorder then only answers 'Done that already'. The lecture that explains the bell rule used in the finale, and three pages of the notebook's Sea chapter (baptism, summons, renounce), are lost. Inês is still telling Alan to thread lesson one while he holds the last reel. I played it through: it ended with bastos_done=true, bastos_lessons unset, sea=collector (the skipped collection talk was set up by flags), and the chapter was allowed to close.  
  *Fix:* Either give the reel in S.bastosLookPlaced only when F().bastos_lessons is also set (before that, the ordinary boat line), or make lastReel() also require F().bastos_lessons so the rack and spindle offer lesson one first. The second keeps the early find.

- **M · scene 67 · Alan can stand in the end of the sofa**  
  At the right edge of the floor Alan's feet are on the dark front of the sofa's arm instead of the floor. At (1170,640) his right shoe is on the sofa end, and at (1170,712) it is drawn over the arm's front panel, so he seems pasted over it.  
  *Fix:* Pull the corners in to about [1120,640] and [1125,716], and [1085,575] to about [1060,580].

- **M · scene 68 · Inês reads all eight books from across the room**  
  Alan stands at the shelves (260,560) and Inês on the rug (840,600), about 580 px apart with the desk between them, for all eight myths and the ten-line talk about the sea. She is meant to be reading Bastos's books and margin notes, but never comes near the shelf, and holds the same blue notebook throughout. The quiet lines (her avó, 'Then we'll mind our manners') suffer most.  
  *Fix:* Stand her at about (500,600), facing west: about 240 px from Alan at the shelves and still 380 px from the entry spot. Or walk her there the first time the shelves are used.

- **M · scene 69 · Inês's captions run across Alan's face at the display case**  
  When Alan stands at the case (715,445) and Inês speaks from (840,600), her two-line captions sit exactly at the height of his head and cover his face. It happens on nearly every two-line caption of hers there: the index card, the empty last box, the rose hint. Shorter one-line captions cross his chest.  
  *Fix:* Move Inês to about x 500, y 600, between shelves and case. Her caption then spans roughly x 335-665 while Alan's head at the case is at x 715. Check the longest line; nudge to x 480 if it still touches. This also fixes the distance in scene 68 and Alan reaching at her.

- **M · scene 69 · Alan reaches towards Inês, not into the case, when he uses it**  
  He walks up to the case with his back to us, then snaps to a side view facing right and stretches his arm out into the air beside Inês's head, away from the glass. During the change two Alans show for a moment (a back view and a side view, two heads). It repeats each time the case is used, and on the map or the windows if an item is tried there.  
  *Fix:* Without art: put reach: false on the Display case, so he stays facing it for the action. Or stand him left of the case, about (610,445), face 'e', so the hand goes towards the recorder; adjust so his body clears the desk corner.

- **M · scene 69 · The lecture drops back to the room for a moment half-way through**  
  After 'It came to collect more' the recorder picture dissolves away completely, the room with Alan and Inês shows for a moment, and the same picture dissolves back in for 'So a bell baptised in the sea is not a shield'. It is one tape playing without a pause, so it reads as a mistake. The picture's slow zoom also starts again.  
  *Fix:* Play all six lines in one still, and call S.sea('baptism') inside it after bastos_tape_3, or add all three pages when the still closes.

- **M · scene 69 · The reel on the machine is a flat brown disc that does not fit the platter**  
  In the threading close-up the machine is painted in perspective with oval platters, but the reel put on it is a perfect circle in flat dark brown with a beige outline. It is smaller than the platter, off centre to the right, hides the spindle and overlaps the head cover. The dashed ring on the right sits off its platter too. The tape is a plain curve, and no reel ever appears on the right even when the text says 'Threaded.' The very next picture shows two well-painted metal reels.  
  *Fix:* Use the painting already in the game: show close_recorder_reels.jpg over close_recorder.jpg, clipped to an oval over the left platter once the reel is on, and over the right one once the tape is taken to it. In the drawing's units the left oval is about cx 21.2, cy 19.7, rx 9.1, ry 6.4, and the right cx 42.5, cy 15.6, rx 8.6, ry 6.0 (the REELS numbers at bastos.js:207).

- **L · scene 67 · Alan is drawn over the armchair and side table when he is behind them**  
  In the gap by the second window Alan's body covers the arm and front edge of the armchair although his feet are further back than its front foot (885,435; the window's own spot at 900,450 is alike). At (932,472) his left leg and shoe are drawn over the rim of the little round table, which stands nearer to us.  
  *Fix:* Bring the right side in: [840,430], [865,470], [900,565], and move the second window's spot (line 307) to about [835,450]. Or add occluders for the armchair (front line about y 455) and the round table (about y 555).

- **L · scene 67 · Alan arrives standing on the open book**  
  At the entry spot his front foot is planted on the pages of the open book on the floor, and he stays there for the whole arrival talk. In a dead scholar's flat it looks careless rather than intended.  
  *Fix:* Start him at about [90,700], or right of the book at about [300,680].

- **L · scene 67 · The figures cast no visible shadow in this room**  
  With full effects on, neither Alan (even straight in front of the bright left window) nor Inês shows any visible shadow on the floor or rug, while the desk throws a clear one. They look a little lifted off the boards. (The round shadow under the feet was removed on purpose; this is about the shadow the window should cast.)  
  *Fix:* Raise the left window's shadow to about 0.8-1 and give the right window about 0.5, then check the shadows fall towards us from the windows.

- **L · scene 68 · Broken apostrophe on the spine 'La Ville d'Ys'**  
  On the bell book the title reads 'La Ville d ^ Ys': the apostrophe is not turned with the rest of the letters and has a wide gap on both sides.  
  *Fix:* Add text-orientation: sideways to #bshelf .spine span. The file is shared by both games, so sync it with scripts/sync-engine.mjs.

- **L · scene 69 · Slivers of the deck turn round the edge of the reels**  
  While the tape plays, a crescent of the machine underneath (screws, hinge, dark case edge) travels round the rim of the left reel, and a smaller one round the right reel, so the reels seem to wobble. The painted reels lean slightly, but the cut-out that turns is an upright oval.  
  *Fix:* Add a tilt per reel (by eye about 8-10 degrees clockwise on the left) around the squash and turn, centre it on the top flange, and shrink the radii a few px so only the flange turns.

- **L · scene 70 · Inês takes the Iemanjá book, but it is still on the shelf**  
  After the last tape Inês says she is taking his Iemanjá book. Opening the shelves again still shows it in place with its boat, and clicking the boat has her read from it again.  
  *Fix:* When F().bastos_done is set, leave the rose book's slot empty (keep the boat).

- **L · scene 70 · The recorder says 'Nothing threaded' with the last reel in his pocket**  
  After finding the last reel, the recorder opens with 'Nothing threaded.' and no sign that Alan has the reel; it is not in the inventory either. Clicking the rack of lesson boxes then puts 'The last reel' in his hand, as if it came from the rack.  
  *Fix:* Open with hand = lastReel() ? 'last' : null, so the line under the picture reads 'The last reel, in your hand.' from the start. Do this together with the fix for the skipped lesson.


*Not checked:* Voices and sound were not checked. The tapes and myth talks were filmed with lines cut to about 2 seconds, so the pacing of the full recordings after the first Matsya exchange was not watched. Mouse hit areas were judged from the rectangles over the painting (all line up with the windows, map, case and shelves), not by clicking with a real mouse. The gold frame seen on the rack in the recorder close-up is probably the keyboard focus ring; I did not check whether a mouse player sees it. The recorder was filmed at 1280x720 only. The Lisbon map and the shop scene that lead here were not reviewed.


## The Carmo by day (scenes 71–74)

- **H · scene 74 · Inês is missing from the tenth morning**  
  The story and the scene list say Alan and Inês stand in the nave together, and the painting just before says 'a bookseller and a historian climbed out of a hole in a church'. In the room only Alan stands there, with Tomás kneeling and the nun at her candles. Inês has vanished right after her rescue.  
  *Fix:* Add an Inês npc to ROOMS.convent with when: () => F().dawn, about x 1000, y 652, dir 'w', using her normal standing frames in the clothes she wears after the cistern (untied). Move Alan to about x 740 so both stand clear of the grate's middle.

- **H · scene 74 · The tenth morning still has the ninth day's fog and mauve sky**  
  The point of the scene is that the fog has lifted and the sun is waiting. The room looks exactly as it did on the foggy afternoon of day nine: the same mauve overcast sky and moving clouds, mist at the far door, dull light, and the stone still weeping.  
  *Fix:* When F().dawn: fog 0; no wisps or trickles; a warm clear sky (blue to gold gradient, few clouds) painted through the existing sky mask; warmer ambient (about rgb(255,238,210)) and a stronger gold shaft through the west window. All of it is drawn over the painting, which stays unchanged.

- **M · scene 71 · The nun whispers to the wall, not to Alan** (new art)  
  Alan stands behind the nun's back. She raises her hand to her mouth to whisper, but towards the candles and the wall, and stays turned away through both lines.  
  *Fix:* Mirror npc_nun_talk so she turns over to Alan for her line and goes back to the candles after it (check the join at the feet and the rosary), or paint a talk frame looking back over her shoulder.

- **M · scene 71 · Tomás warns Alan about the grate with his back to him**  
  Alan tries the grate from its left edge and Tomás, 120 px away, straightens up and says 'The grate stays locked, my son' looking left, away from both Alan and the grate. Alan looks at the back of his head.  
  *Fix:* Let him turn for this line: set his direction to 'e' around tomas_grate in the hotspot's use, and back to 'w' before he sweeps again (check the mirrored broom), or give him turns: true.

- **M · scene 72 · The weeping stone shows no salt, only a crisp coat of arms** (new art)  
  Alan says the carving is 'buried under a glacier of salt' and scrapes at it, but the painting shows clean tracery and a sharp, readable shield. After the wash the shield has become a different carving, a big ring with a bell, so it looks like a swap and not like salt coming off. The ring also shows scrollwork, although the text describes carved letters.  
  *Fix:* Paint a crust layer (thick white-grey salt over the niche, with a hint of the ring's round outline) as a room layer shown when stone_washed is false; the room painting stays unchanged. Suggest letters on the ring in convent_stone.webp.

- **M · scene 72 · The salt runs off in a single frame**  
  This is the pay-off of the puzzle. Alan reaches out with an empty hand, stands still for over a second, then the wall changes from shield to bell between two frames. No water, glass or dissolving salt is shown while the narrator says it runs off in grey tears.  
  *Fix:* Fade the washed layer in over about 2 s, top to bottom if possible, with a burst of FX.trickles and a little white fizz on the niche (70,200,150,280) while the salt_fizz sound plays; start the narrator's line when the change begins.

- **M · scene 72 · The washed stone is back to its old carving at midnight** (new art)  
  After the wash the stone shows the bell and the ring. In the same church at midnight it shows the coat of arms again, while clicking it still says 'a ring of carved letters circles a bell'. At dawn the bell is back.  
  *Fix:* Add a night version of convent_stone.webp (the washed layer darkened and tinted blue to match, cut tight to the niche) to convent_night's layers. The washed stone is always reached before Chapter V, so it needs no condition.

- **M · scene 72 · Alan turns his back on the stone and the font to talk about them**  
  Alan reaches towards the stone, then spins round and describes it facing Tomás, who is sweeping several metres away and not taking part. It happens on 'Like scraping a glacier', 'buried under a glacier of salt', 'Two alphabets, one inside the other', 'too fine for the naked eye', 'That isn't Portuguese', and at the font on 'I could cross myself' and the ginjinha line.  
  *Fix:* Give these lines 'false' (keep facing) in S.LINE_TO (story code): alan_scrape, alan_stone_crusted, alan_stone_mag, alan_stone_nomag, alan_stone_wait, alan_cipher_wrong, alan_stoup_hand, alan_holy_glass.

- **M · scene 74 · The grate they just climbed out of is shut, with Alan standing on it** (new art)  
  At midnight the grate stands open against the wall and Alan goes down through it. At dawn, straight after they climb out, it lies closed and Alan stands on its bars.  
  *Fix:* At least put Alan on the stones at about x 740. Better: a daylight layer of the open grate (hole and leaning grating) shown when F().dawn, as convent_stone.webp is.

- **M · scene 74 · The transition painting bleeds into the dawn, with a double Alan and Tomás**  
  As the black lifts, streaks of the last painting (still_tr5_receiver) lie over the nave for about a second. Tomás first stands with his broom and then dissolves into the kneeling pose, and Alan turns from the front to the side as a double image.  
  *Fix:* In S.dawn, once goRoom and the pose are set and before G.fade(false), wait until the still is gone (or clear it at once behind the black) and let the pose settle for about 400 ms.

- **L · scene 71 · The broom doubles at every stroke of Tomás's sweeping** (new art)  
  The sweep is three paintings at under two a second, each dissolving into the next. At every change there are two brooms and two heads for a moment, and it reads as fading between poses more than as sweeping. He does it all the time he isn't talking.  
  *Fix:* A proper sweep run of 8-12 frames played without dissolves (the project's Ludo method).

- **L · scene 72 · The washed stone's layer repaints the wall around it**  
  When the stone changes, the wall beside it changes too. A long stone moulding appears above the canopy, the ochre plaster turns darker and browner, and the water stains below are replaced. A blurry smudge is left above the peak.  
  *Fix:* Cut the layer's alpha to the niche's outline (canopy, pillars, ring) with a soft edge, so that the original wall shows around it, and match its brightness to the painting.

- **L · scene 73 · Alan's rite line keeps the painting caption after the room returns**  
  After the 1755 painting, 'Should the tongue be found...' starts while the painting is still fading. It stays in the bottom box with Alan's name while he stands reading in the room; his other lines there float over his head.  
  *Fix:* In speech.js treat a still with target 0 as gone, or let showStill wait until E.still is null. Shared engine file: sync both games.

- **L · scene 74 · Alan's dawn line sits in a box over his legs**  
  'The tenth morning...' appears in the boxed caption used over paintings, at the bottom of the picture, for the whole line. It hides Alan from the knees down and most of the grate. Filmed without the painting before it, the same line sits over his head as usual.  
  *Fix:* Clearing the painting before the fade-in, as in the finding above, also cures this. In speech.js, test for a still whose target is above 0 (a shared engine file, so sync both games).


*Not checked:* I filmed no audio and no phone layout. Frame rates here are 10-14 fps, so smoothness of walking and the exact length of the dissolves can't be judged. I filmed the Bastos version of the Tomás talk ('stood godparent') and the gossip remarks not at all, only the normal version; the code stages them the same way. I left out the wrong-item refusals on Tomás. Of the epilogue paintings after the dawn I saw only that they start; another reviewer's scenes cover them. The room itself: I walked Alan to every corner of the floor, beside the font, the nun, the rubble and across the grate. His size, feet and overlaps are right everywhere, no occluder is missing, and all hotspots sit on the repainted objects.


## The bell tower (scenes 75–77)

- **H · scene 75 · Abílio turns his back on Alan whenever he rests or listens**  
  Abílio is set to face west, towards Alan. His shout, read and point frames do face him, but both resting frames (hand to ear, hands behind back) are drawn facing right, away from Alan. He listens with his back to Alan, then flips round to shout, and flips back in the pauses inside a single line. Because the frames are anchored at the head, each flip also shifts his body sideways, and the dissolve shows two Abílios with two faces. It runs through scenes 75, 76 and 77 and whenever he stands idle.  
  *Fix:* Remove "facesLeft": true from 'abilio' and 'abilio_idle2' in js/sprites.js (ax 193 of 270 and 200 of 237 already sit on the head as painted), take both names out of FACES_LEFT in scripts/matte.py if they are listed there, and rebuild his morphs. His resting body will then move right, over the stool, so do this together with the stool outline fix.

- **H · scene 75 · The stool's cut-out bites a pale patch out of Abílio's coat**  
  In the shout, read and point frames Abílio's coat reaches behind the cap on the stool. A hard-edged block of wall and window round the cap is drawn over the coat, cutting its hem off along a slanting line with a pale gap above the cap. A similar strip left of the thermos cuts Alan's leg when he stands behind the stool.  
  *Fix:* Trace the cap and thermos separately. Approximate outlines measured on the 2x painting: cap [1105,520], [1111,515], [1118,509], [1130,506], [1145,506], [1159,514], [1159,545], [1119,545], [1119,535], [1112,526]; thermos [1165,465], [1184,465], [1187,482], [1190,494], [1190,546], [1160,546], [1160,494], [1163,482]; seat [1097,545], [1228,547], [1228,560], [1170,565], [1097,559].

- **H · scene 76 · Engraved names run off the edge of the bell in the close-up**  
  The foundry marks are the clue of this scene. In the bell close-up the text is centred on the whole picture, but the bell ends at about 80% of the width. FERREIRA · MDCXI just touches the edge; the last figures of MDCXLVIII, MDCCII and MDCCXXXIX fall on the dark background beside the bell. The X and IX of SANCHES hang in the air. The dark letters are also hard to read on the shaded bronze, and the band is curved while the text is flat.  
  *Fix:* Keep the text on the bronze: for example right: 24%, left: 2%, letter-spacing 0.12em and about 2.1em. Strengthen the light and dark edges of the letters, and add a slight curve or tilt to follow the band. Check it with the longest mark, SANCHES · MDCCXXXIX.

- **M · scene 75 · The small bell sits on Abílio's head like a hat**  
  Abílio stands exactly under the small bell and his cap meets its rim, so for the whole scene the bell looks like a huge hat and hides the outline of his cap. He also blocks the bell the player has to examine.  
  *Fix:* Move him into the gap between the third bell (ends at x 910) and the small bell (starts at x 977), for example x 942, y 655. He would then also clear the stool. Move Alan's spots for the third and small bells to match, and film it once to judge the place.

- **M · scene 76 · At the third and fourth bells Alan stands pressed against Abílio**  
  Alan reads the third and small bells from x 946 and 940, with Abílio at 1060. At the third bell they are back to back and touching. At the small bell Alan writes into Abílio's back, his notebook hidden behind Abílio's arm, and his reach for the bell goes to Abílio instead of the bell above.  
  *Fix:* Read the third bell from its left side, for example at [760,640] facing 'e'. For the small bell stand further left, for example at [890,625], or move Abílio away from it (see the next finding) and choose the spot again. Aim for at least 150 px between them.

- **M · scene 76 · Using the bell ropes or a bell pull: Alan grabs at the air from anywhere**  
  'Use' on the bell ropes has no place to walk to. Alan stays where he is, reaches out and says the line. From behind the stool he reaches straight at Abílio's face; from x 940 he reaches at nothing, more than 300 px from the nearest rope.  
  *Fix:* Add at: [585, 640], face: 'e' (beside the second rope, which meets the floor near x 662). Check the reach meets the rope, or set reach: false.

- **M · scene 77 · Abílio reads a different notebook, and Alan's hand is empty** (new art)  
  Alan writes on a white pad. When he hands it over the pad vanishes and his empty hand lands on Abílio's hands or elbow, while Abílio is already holding a small black book. For a moment both the white pad and the black book are visible. It happens at every written question.  
  *Fix:* Repaint the book in abilio_read as Alan's white pad. In read(), let Alan finish holding the pad out before Abílio's pose changes, then let Alan stand with empty hands. A reach frame with the pad in Alan's hand would complete it.

- **L · scene 75 · Abílio's far leg looks see-through behind the stool**  
  In the shout and point frames, the leg seen between the stool's legs is much paler than his near leg, and the shoe nearly dissolves into the floor. It stays that way for the whole pose, so it is not a dissolve.  
  *Fix:* Moving Abílio clear of the stool removes it here. Otherwise find what fades the figure below the stool's edge.

- **L · scene 75 · Light shafts lie across the front of the bells with hard edges**  
  The three drawn light shafts start above the windows and run over the bells. They leave straight vertical edges on the bronze, most clearly on the great bell, which looks as if it had a flat panel. The bells hang in front of the windows, so light from behind should not fall on their fronts.  
  *Fix:* Start the shafts below the bell rims (about y 335, 355 and 370) under each window, with a wider soft fade at the top and softer sides.

- **L · scene 76 · One pigeon's breathing area covers only a strip of it**  
  Found by comparing the numbers with the painting; no distortion was visible in the film. The left pigeon of the right-hand pair spans about x 1080-1120, but its breathing rectangle starts at x 1100, so only its right half moves. The pigeon beside the third bell and the one on the top beam: the beam bird's tail runs past its rectangle, which ends at x 888.  
  *Fix:* Use about [1078,176,44,42] and [828,50,76,54].

- **L · scene 77 · Long shouted captions touch Alan's hair and hide the pointing hand**  
  The four-line captions of the twin story come down onto the top of Alan's head. During 'FOUNDERS ALWAYS POUR TWICE' they cover the hand Abílio raises to point, so the gesture is lost.  
  *Fix:* Raise captions of three lines or more by about 40 px when the listener is close and taller, or use the point pose only during a shorter line.


*Not checked:* Room check: the hotspot rectangles for the four bells, the stairs and the louvres match the painting, scale is believable at every floor point walked, and the exit works. Alan's place at the far right edge puts him half out of the picture, which I did not count as a fault. Not checked: Abílio's remark about the curator (it needs the Vasco Thursday flag), the second and third misheard questions, 'alan_order_wait', refused items, and the ring still in the epilogue. Sound was not judged. In one film the first bell close-up opened as a blank cream card (f2, 2865 ms) because the picture had not loaded two seconds after the game started; with the picture loaded it was fine (f3), so I left it out of the findings. The positions proposed for Abílio and Alan are estimates and were not tried in the game.


## The antique shop (scenes 78–81)

- **H · scene 78 · Lacerda keeps turning his head away from Alan while they talk**  
  Behind the counter (set to face right, towards Alan) he looks and speaks to the left, at the wall, in frames talk3, talk4 and idle3, and to the right in the other frames. His head swings round every one to three seconds within a single line. After the swap (set to face left) it is the other way round: on 'The key. Listen.' he looks away from Alan. This affects scenes 78 and 80 and the 'Put it back' branch.  
  *Fix:* Remove facesLeft from lacerda_idle3, lacerda_talk3 and lacerda_talk4 (and pass1/pass2), then rebuild the morphs for these frames: the mirrored 'a>b~' pairs of handoff entry 56 were made for the wrong flags. Check him facing both ways.

- **H · scene 80 · Alan opens the case and swaps the tongue by reaching away from it**  
  Alan stands in the middle of the front of the case, turns side-on and stretches his hand past it, into the air by the grandfather clock (or towards the shelf, depending on where he came from). His hand never goes near the tongue, on the lock line or on the swap, the main action of the chapter. Nothing in the case moves either.  
  *Fix:* Stand him beside the tongue so the reach lands on it: at about [655, 605] with face 'e' his hand comes to about x=730-740, over the drum of the tongue (or [880, 605] with face 'w'). Better still, lift the tongue out for a moment during the reach (show the antiques_case layer for about 0.4 s), then show the twin.

- **M · scene 78 · Hard bright band across Lacerda's waist above the counter**  
  The shade that should fade him towards the counter stops about 20 px too high, at the top of the little drawer box. Below that line his waistcoat is bright yellow, with a sharp edge. A small cream sliver of him also shows over the counter top beside the box.  
  *Fix:* End the box outline at its painted edge (about x=247), so the edge at x=250 is the counter's 356. If the sliver remains, lower the counter outline or overlap the two outlines a little more.

- **M · scene 79 · The four tagged dials do not show the times on their tags** (new art)  
  In the close-up the tags read 03:12, 13:28, 06:01 and 18:23, but the hands do not. The J.C. and C. clocks stand near ten past ten, F. is near ten to four or ten to five, and B. has several crossing hands. B. and C. seem to have more than two hands. Alan says three have stopped, at those times, so a player who checks the clue finds it wrong.  
  *Fix:* Paint out the hands on the four dials and draw 3:12, 1:28 and 6:01, and the J.C. clock's own running time, the way scripts/ferreira_clocks.py did for Ferreira's shop.

- **M · scene 80 · Lacerda vanishes and appears in full view in front of the curtain**  
  Going for the key, he walks in front of the curtain and disappears in mid-stride while fully visible in the dark doorway. Coming back, he pops in at the same spot in mid-stride. Nothing hides him and he does not fade.  
  *Fix:* Walk him to about x=1360, off the frame, before hiding him, and bring him back from there. Or fade him into the dark doorway over the last 100 px and cover him with a curtain occluder cut from the painting (about x 1133-1240).

- **M · scene 80 · He winds a small silver box while the real music box stays on the shelf** (new art)  
  The box Alan recognised is a large wooden one inlaid with mother-of-pearl, with the ship on top. When Lacerda winds it he holds a small round silver tin with a tiny ship, and the pearl box is still on the shelf right behind him. The tin appears and disappears in a dissolve.  
  *Fix:* Repaint the wind pose so that he turns a key in the inlaid box on the shelf, or holds that same box, with a layer that empties the shelf meanwhile. Without new art: let him stand at the shelf in his idle pose, turned to the box, while the tune plays.

- **M · scene 80 · Taking the tongue first, then using the twin, leaves the case empty**  
  Order: key, take the tongue, use the twin. The game accepts the swap and Lacerda suspects nothing, but the case stays bare velvet behind him. In the code nothing clears the flag later, so the case will also be empty in scene 81, whose text says he 'looked at a bronze tongue lying on velvet'. The looks at the case will describe a tongue too.  
  *Fix:* Set F().grabbed = false in the twin handler, and clear it on load for saves that have swapped set.

- **M · scene 80 · Lacerda shrinks and steps through the counter when he leaves it**  
  When he sets off for the key his head drops by about 30 px in a quarter of a second. At the corner he then flips from behind the counter to wholly in front of it, one frame to the next, with his back leg over the counter's front panel. The way back runs the same path and jumps back to full size at the end.  
  *Fix:* Ease h over the walk to the corner. Add a point behind the counter past its end, e.g. walkTo(500, 547), before coming forward to y 565, and use the same path in reverse coming back.

- **M · scene 81 · Inês's shop activities stop for good if the room changes during one**  
  After the cut from the shop to Lacerda and back, a script error fires every 200 ms in the bookshop. From the code, any exit from the shop while Inês is in the middle of an activity does the same: her idle jobs (kettle and so on) then never run again until the game is reloaded.  
  *Fix:* In that line also reset the state: job = null; phase = 'rest'; until = performance.now() + 5000; bookDown = false; putUntil = 0. Guard the work branch with 'if (!job)'.

- **L · scene 78 · Alan's captions touch or cover Lacerda's face**  
  When Alan stands at his talking spot by the counter, his longer lines run left across Lacerda's head, for example 'I've seen this before...' and the refusal lines. The end of 'I've just slipped an antiques dealer the tongue...' also touches Lacerda's hair.  
  *Fix:* Move the talking spot to about [620, 615] and the clock and photograph spots to about [590, 605].

- **L · scene 79 · Alan can sketch the tongue with his back to it**  
  Looks do not make Alan walk. If he stands right of the case, for example after the music box, he draws the tongue while facing the curtain, with the case behind him.  
  *Fix:* In S.sketchTongue walk him to about [640, 620] and set dir 'e'. At the least set dir to 'e' when his x is under 762 and 'w' otherwise.

- **L · scene 79 · Using the music box, Alan reaches at the display case instead**  
  He stands in front of the music box, covers it, and stretches his hand left, towards the tongue's case.  
  *Fix:* Stand him at about [900, 600] with face 'e', so his hand points at the box and it stays visible.

- **L · scene 79 · Alan can look away from the clocks, bell and curios he is looking at**  
  The looks at the grandfather clock, the wall clocks, the ship's bell and the curios never turn him. From x=760 he faced right while the text described the clocks on his left.  
  *Fix:* When a hotspot has no 'at', turn him to the centre of its rectangle (shared engine: applies to both games), or give these four an 'at'.

- **L · scene 79 · The tongue is described as green and salt-crusted but is clean brass** (new art)  
  The text says 'green with age and crusted with salt'. The tongue in the case is smooth and golden, with no green or salt, while the one in the room painting under it is green. The inventory icon has a different shape again, a round bulb instead of a drum.  
  *Fix:* Colour the layer green bronze with pale salt in the recesses. The drum shape matches Alan's sketch line, so keep it, and match the tongue and twin icons to it.

- **L · scene 79 · Nearly all the wall clocks show ten past ten though the text says none agree** (new art)  
  'Not one agrees on the hour', but most readable dials on the wall and the grandfather clock stand at about ten past ten, and several have extra hands.  
  *Fix:* Leave the painting and add an overlay layer that gives six to eight of the large dials different times, as was done for Ferreira's 03:12.

- **L · scene 81 · Lacerda covers half the tongue and looks past it**  
  The narration says he looked at the tongue on the velvet and smiled. He stops in front of the left half of the case, hides about half of the drum, and looks out to the right over the shelf. He never looks into the case.  
  *Fix:* Stop him at about x=625, clear of the glass, still facing right. The whole tongue then shows and his look falls towards it.

- **L · scene 81 · The case in the chapter card differs from the case in the shop** (new art)  
  The polishing painting comes seconds after the shop shot. In it the case holds two watches, a letter, a portrait and a green bell-shaped piece. In the shop the case holds only the golden drum-shaped tongue on velvet.  
  *Fix:* Repaint the inside of the case with only the tongue on red velvet, and give the arm Lacerda's cream sleeve with the burgundy cuff.


*Not checked:* Not checked: sound and voices, including the music box tune; touch or phone layout; real mouse clicks on the hotspots (I drove them by name and checked their rectangles against one frame). The ending without a swap in time ('A pretty tune. Another time') was read in the code, not filmed. The empty case in scene 81 after the take-then-twin order is from the code; I filmed only the swap itself. Full effects were filmed for scenes 78 and 79; the swap and the quarter-past-five shot were seen only without them. That Inês's activities stay broken is from the code plus the repeating error in the log; I did not wait in the shop to watch it. Checked and found fine: Alan's size and feet at the corners and beside the furniture, the counter covering him correctly, the grandfather clock's pendulum, the exits' placement, and the refusals while Lacerda is present.


## The bedroom (scenes 4–85)

- **H · scene 82 · The bookshelf scene plays in the middle of the room, not at the shelf**  
  Teixeira starts by the bookshelf, then on "Then let me do the talking" he walks across to Alan (Alan should cross to him). Every shelf painting then plays in front of the window at Alan x=660. His back and pinned wrists rest on nothing, while the lines say shelf and the next close-up shows them against the books. With the pair art loaded beforehand, the same scene plays correctly at the shelf (Alan x=334).  
  *Fix:* In pair(), before p.place(), add: await Engine.ensure(['spr:' + pose]). Better, load all pair_cop_* paintings and their in-between frames behind the fade in upstairs('cop'), and do the same for Duarte's set.

- **H · scene 84 · Duarte is greyed and hazy at the bed while Alan is bright**  
  Standing over the bed and then kneeling, Duarte is washed out: brown-grey hair, dull skin, a pale outline and a cast shadow. Alan beside him is in full colour with no shadow. Just as he goes to kneel, he flashes to full colour for one frame and back.  
  *Fix:* Add duarte_ to that pattern, and load duarte_dn_kneel before the fade in.

- **H · scene 84 · Alan lies on top of the footboard rail, not on the mattress**  
  Lying back "across the bed", his hips sit on the footboard's corner post and his back, head and elbow are drawn over the iron rail and bars. He seems to float in front of the end of the bed.  
  *Fix:* Move him up the bed so that his body lies between the pillows and the footboard: try x about 780 to 800, y about 610 (Duarte's place follows from it). Add a cut-out of the footboard, taken from the painting and drawn over the figures, as a front layer.

- **M · scene 4 · A grey double edge follows Alan on the lamp side**  
  With full effects, a flat grey band about 8 to 10 px wide with a hard inner line runs down his hair, back and legs on the side facing the lamp. It looks like a second, shifted cut-out, not lamplight. It is strongest as he walks out to the left and beside the shelf. It may show in other dark rooms too.  
  *Fix:* In the shader, sample the edge at 4 or 5 distances with falling weights, or halve the outer sample's weight and distance. For this room, add rim: 0.3 to the lamp and lower the room rim's alpha to about 0.1. The shader is shared with Game II, so check both games.

- **M · scene 82 · Teixeira doubles, then disappears for a moment before the first embrace**  
  As he reaches Alan he is seen twice (walk frame and standing frame overlapped, inside Alan's space). Then he is gone completely while Alan gestures at an empty spot, then he pops back in with the cap in his hands, further left.  
  *Fix:* Fix the loading first. Then hide the partner only once the first pair frame has been drawn (set p.pose, wait one drawn frame, then hide him) instead of a timed fade.

- **M · scene 82 · Pale lilac patches flash around the pair in two transitions**  
  In the change to the pinned wrists, a solid pale shape fills the gap beside Alan's leg and edges his jacket and Teixeira's hand. In the change to the t-shirt, pale smoke-like smears hang around Alan's head, shoulder and jacket. They are background and ghost left in the cut-outs.  
  *Fix:* Clean those cut-outs by removing the semi-opaque lilac areas, or drop the three frames from the runs; the neighbouring frames are clean.

- **M · scene 82 · Pinned wrists snap up, come down, then are pinned again** (new art)  
  The run into the pinned pose is four nearly identical frames of the neck kiss, so his arms jump from behind his back to above his head. In the next change, meant to keep the wrists pinned while Alan's jacket comes off, both arms are down, one goes up alone, then both are up again.  
  *Fix:* Redo both runs with the wrists held. Until then, drop the b run and use the plain dissolve between pair_cop_shelf and pair_cop_jacket, whose arms match.

- **M · scene 83 · The handcuff ring floats in the air above the headboard**  
  Teixeira's chain ends in a half ring that hangs against the wall about 10 px above the headboard rail. It touches neither the rail nor the post, so he is not visibly cuffed to anything for the whole scene.  
  *Fix:* Set POST.y to about 256 and draw the ring as an upright loop round the horizontal rail (rx about 4, ry about 9, back half hidden behind the rail). Or cuff him to the upright bar at about x=886, y=275.

- **M · scene 83 · For a moment Alan has another man's face as he starts dressing**  
  When he goes to put on his jeans, one or two frames show a distorted, smoother face with uneven eyes. It happens in Teixeira's afterwards, and the jeans jerk in Duarte's too: they swing forward, jump back to the start, then swing again.  
  *Fix:* Don't play the start run backwards when leaving alan_dress1 for alan_dress2; use the alan_lu_dress_a run alone in both visits. Repair or drop frame a10.

- **M · scene 83 · Alan stands with his t-shirt half on for about 15 seconds**  
  The mid-pull pose, arm up and shirt round his neck, starts on "Then you'd better be persuasive". It is held through Teixeira's reply, Inês's long call up the stairs and Alan's shouted answer. It looks frozen.  
  *Fix:* Finish the shirt (stage 4) at the start of 'ines_cuff', so that he answers Inês dressed, jacket over his shoulder. Or give stage 3 only about 1.5 s before stage 4.

- **M · scene 85 · Alan stands holding his jeans, unmoving, for the whole song**  
  For the two and a half minutes of the song Alan holds one pose, in his briefs with the jeans at arm's length and the clothes over his other arm, while Duarte plays. Only his breathing moves. It reads as a stuck frame in the scene's most tender moment.  
  *Fix:* Without new art: spread the dressing over the song, with the jeans in the first instrumental gap (about 48 s), the shirt at about 86 s and the jacket pose at about 106 s, then keep only the talk for afterwards. Better: a painting of Alan sitting on the edge of the bed listening, with one or two small variations.

- **L · scene 82 · Alan's jacket vanishes from the floor and comes back later**  
  The jacket lies on the floor in the t-shirt painting and its run, is gone in the next five paintings (buttons to trousers), and returns in the pile at the handcuffs. The t-shirt disappears from half on to gone, also with nothing on the floor.  
  *Fix:* Cut the jacket out of pair_cop_tshirt as a small floor layer and keep it drawn at that spot from there until pair_cop_cuffs.

- **L · scene 82 · The handcuff lines play over one unmoving picture** (new art)  
  The code expects two more paintings, Alan twirling the cuffs and then dangling them. They do not exist, so "I don't think I can" and "the hard way. Wrists." run about 10 seconds on the same frame and the click sounds with nobody moving.  
  *Fix:* Paint pair_cop_cuffs_a and pair_cop_cuffs_b, or start the fade to black under the last line so that the click lands on black.

- **L · scene 82 · The paintings upstairs show clear night or sunset, the room shows rain by day** (new art)  
  Chapter II runs 13:30 to 15:30 and the room window shows grey rain, but the shelf painting has a dark blue night sky and the bed painting a purple dusk. Duarte's two bed paintings (scene 84) have a clear orange sunset with rain either side. In Teixeira's bed painting his cap hangs on the bedpost and the cuffs hang empty; in the next picture he wears both. In Duarte's paintings Alan's hair is light brown instead of black.  
  *Fix:* Repaint only the window panes as grey rain and rooftops in the four stills, and darken Alan's hair in the two Duarte ones. The older painting style can stay.

- **L · scene 83 · A torn knee and a missing belt appear in one dressing frame only** (new art)  
  In the t-shirt frame the jeans have a brown tear at the knee and no belt, with a high black waistband. In the frames before and after, the jeans are whole and belted. The frame is used in both visits and is on screen for a long time.  
  *Fix:* Retouch alan_dress3: fill the knee with denim and add the brown belt from alan_dress4.

- **L · scene 83 · Teixeira's jaw turns grey when he speaks**  
  With his mouth open, the lower half of his face goes cold grey against the warm skin above, and it comes and goes with the words.  
  *Fix:* Match the colour of those patches to the skin of the base frame and soften their edge.

- **L · scene 84 · The jackets on the floor change colour, then vanish** (new art)  
  In the second kiss Duarte's black jacket lies on the left and Alan's brown one on the right. One painting later both are brown leather. In the next they are gone. Before that, Alan's front boot is pink in the jackets painting (about 15 s on screen).  
  *Fix:* Recolour the left jacket black in pair_duarte_tee, recolour the boot in pair_duarte_jackets, and keep the two jackets as a floor layer under pair_duarte_shirts and pair_duarte_push.

- **L · scene 84 · Duarte's guitar disappears off his back during the lesson** (new art)  
  The guitar is on his shoulder with the strap across his chest while he browses and sets his terms, and it is still there in the in-between before the lesson. In the lesson painting it is simply gone and it is nowhere in the room. Later it is back, with a large black case he never carried in.  
  *Fix:* From the lesson painting on, draw the guitar as a small layer leaning on the chair or the shelf, until the bed.

- **L · scene 85 · Duarte's long line runs across Alan's jacket and hand**  
  "I wrote it out for you. In English too, for the foreigner in you." sits above the seated Duarte, but it is so wide that it starts on Alan's side, over his jacket and hand, and ends near the right edge of the screen.  
  *Fix:* Limit caption width for this seated speaker to about 380 px so that it wraps to two lines, right of x about 760.


*Not checked:* There are no hotspots, items or player control in this room (hotspots is empty, and Alan is only here in cutscenes), so there were no hit areas to check. I walked him to the corners, the shelf, the window, the bedside table and the bed: scale and furniture overlap are fine there.

Not filmed:
- The Discreet path upstairs: read in the code only. It skips to the same afterwards.
- The two declined visits, which play in the shop.
- The old versions behind ?copbed=old and ?duarte=old.

Teixeira's and Duarte's main scenes were filmed without full effects. With full effects I filmed the waking scene (the yawn, line and walk replayed by a script), the room, and one still pose each of the officer on the bed and Duarte on the floor. Sound was not checked. The Teixeira film stopped at its time limit in the shop, after the bedroom part had ended. The film log marks Teixeira on the bed as facing away from Alan; in the pictures his eyes go towards Alan in most frames, so I did not report it.

I did not test the bed position, lighting and handcuff fixes, so take the numbers as starting points.


## The quay (scenes 86–90)

- **H · scene 86 · Alan talks to Celeste from behind Rosa, mostly hidden**  
  When Alan talks to Celeste he stops just behind Rosa, so only his head and one shoulder show above her for the whole menu, including his flustered pose. The captions then cover the top of his face. The same happens in scene 88 ('Is Zé all right?').  
  *Fix:* Add `turns: true` to Celeste's entry, plus `at: [235, 606], face: 'e'`: open paving to her left, in front of the clock post. She then turns to him and nobody covers him. Check that the mirrored basket sprite reads well.

- **H · scene 87 · Alan stands nose to nose with Rosa, across her stall**  
  Alan stops 55 px from Rosa, in front of her crate and scale, with his face touching hers. It looks like an embrace. Her calling-out painting, hand to mouth, then shouts straight into his face. All of scene 89 plays like this too.  
  *Fix:* Open the walk area behind the older mender (for example a pocket x 548-620, y 606-640) and set `at: [598, 624], face: 'w'`. He then stands clear of the stall (right edge x 536), across the crate from her, partly behind the seated mender. Check the overlap with that mender on film.

- **H · scene 89 · Alan says 'Obrigado' to Rosa, not to the old mender**  
  The old mender stands up for Alan, and Alan's quiet thank-you is meant for him. On the line Alan faces left, nose to nose with Rosa who has just insulted him, and turns to the mender only when the mender answers. The emotional point of the scene goes to the wrong person.  
  *Fix:* Make the mender the addressee: set `G.lastPartner = m` (Engine.lastPartner) next to p.dir at ch4.js:106, or add alan_mender1_thanks to the Game.lineTo table with 'npc_mender1'.

- **M · scene 86 · Celeste greets Alan with her back to him**  
  Alan arrives on the left at x 140. Celeste at x 360 says 'Menino! Twice in one day' while looking and gesturing right, towards Rosa and the boats.  
  *Fix:* The same `turns: true` on her entry. She will still face right for scene 88, when he comes back from the boat at x 1000.

- **M · scene 86 · Celeste's laundry basket vanishes every time she speaks** (new art)  
  She holds a full basket of sweaters when silent. On every line it dissolves away and she has an empty hand on her hip, then it comes back, sometimes twice within one line. In mid-dissolve she briefly has three arms.  
  *Fix:* Paint celeste_basket_talk (same pose, mouth open, basket kept, free hand moving) and use it in the set. Stopgap without art: talk: ['celeste_basket'], so the basket stays.

- **M · scene 86 · The harbour clock has too many hands and never shows the time** (new art)  
  The big clock face has four painted hands, near 10, 12, 2 and 4, plus the moving second hand the code adds. It cannot be read as any time, while the badge says 17:40 (then 18:25) and Alan is told the clock keeps good time. The older painting had the same hands, and the epilogue still of Celeste and Zé repeats them.  
  *Fix:* Keep the painting: lay a small clean dial patch (no hands) over the face as a room layer, and draw an hour and a minute hand in animBack from the story time (17:40, 18:05, 18:20, 18:25).

- **M · scene 86 · River glints are drawn across the paving and the boots**  
  Short white horizontal dashes, meant as light on the river, drift over the cobbles by the menders and Alan's feet and across the boat's hull. They look like scratches on the picture.  
  *Fix:* Clip it to the water: right of the quay edge (about 900,605 to 1130,720) and below the hull, for example the polygon 935,605 / 1100,590 / 1200,545 / 1280,540 / 1280,720 / 1135,720. Lower the brightness a little.

- **M · scene 87 · Rosa's scale hangs in the air when she calls out** (new art)  
  In her shouting painting Rosa lifts the hand that held the brass scale to her mouth. The scale and its pan of fish stay hanging from nothing beside her. It shows on her lines and in her idle cycle.  
  *Fix:* Repaint npc_fish_b with the scale still in her right hand and the other hand cupped to her mouth, or erase the scale from that frame and rest it on the crate.

- **M · scene 87 · Alan hides one mender while talking to the other**  
  To talk to the older mender Alan stands at x 788-799, right in front of the bearded one, covering half his face and body. The caption also runs across Alan's chest.  
  *Fix:* Add `at: [540, 690], face: 'e'` to npc_mender1. Alan stands on the open paving to the left; the mender is busy, so talking over his shoulder reads well. Check his edge against the crate.

- **M · scene 87 · White cut-out scraps on the old mender's net when he talks**  
  Each time the old mender speaks, bright white flecks flash along the edge of his net and trouser leg. They are pieces of the sprite's white background, and they go when he stops.  
  *Fix:* Clean the near-white areas of npc_mender1_talk to transparent, as in the entry 48 cut-out pass. A few pale specks also remain by Rosa's hair bun and mender 2's net.

- **M · scene 90 · The receiver comes out of a closed telephone box** (new art)  
  Alan stands outside the box by its right-hand glass wall. His hand passes over the closed door, a receiver on a cord appears in it, and he talks with the cord hanging by his hip, joined to nothing. He also smiles as he reaches, just after hearing that Inês sounded frightened.  
  *Fix:* Best: have him stand in the box, using a layer of the door side cut from the painting drawn over him (at about [150, 498], scaled to fit), so the glazing bars cross him and the cord is hidden. Cheaper: move him in to about x 205 and draw the box's right edge over his arm and the cord. Use an unsmiling reach.

- **M · scene 90 · Bright quay comes back under 'Night came early' and between the stills**  
  After the Chapter V card, the line about night and the open bookshop door plays for about 11 seconds over the foggy quay, with Alan back at the box and Celeste, Rosa and the menders carrying on. The quay also flashed up for about 0.7 s between the dark shop still and the boat still in the full-effects film; that part may only be this slow machine.  
  *Fix:* For this chapter, speak narr_ch5_card over a still that fits it, such as the dark shop (shop_night), or change to the shop during the card. In ch4End keep shop_night up until the transition's first painting is ready.

- **L · scene 86 · Alan can walk inside the telephone box and vanish behind it**  
  The floor area includes the box's own base. At about 155,506 Alan stands with his boots on its plinth; at 160,464 he disappears completely behind it. At 75,606 his feet are drawn over the front of the crate.  
  *Fix:* Change the left edge to about [226,462], [226,508], [165,514], [165,612], [0,622]. Check that the route to the phone (230,520) still works.

- **L · scene 86 · Flying gulls are thick white ticks that cross the clock face**  
  The three gulls in the sky are plain bright strokes, much harder than the foggy painting, and every pass takes them over the harbour clock's dial.  
  *Fix:* Start them at x 340 or clip out the clock (224-322, 25-165). Make them smaller and greyer (size 7, alpha 0.35-0.45) so they sit in the fog.

- **L · scene 87 · The dockworker listed for this scene is not in the game** (new art)  
  The scene list and STORY.md have a dockworker carrying crates along the back of the quay. There is no such character, sprite or line in the code, so the back of the quay stays empty.  
  *Fix:* Remove him from the two documents, or add a walking extra behind the clock post if the author wants him.

- **L · scene 88 · After Zé is saved, clicking the boats gives an unrelated refusal**  
  With the boat closed off after the rescue, clicking 'Fishing boats' gives a random stock refusal ('No. And I say that as a man who has said yes to a lot of bad ideas'), with no reason and no pointer to the telephone. The 'Way out' exit does explain itself.  
  *Fix:* Add `lockedLine: 'alan_ring_first'` (already recorded: 'Before I go anywhere, I ring Inês').


*Not checked:* The walk from the quay to the Maria Fé (the Fishing boats exit before the rescue) was not filmed; its rectangle fits the new painting and the full playthrough script uses it. Celeste's wake-up hint, item use on Celeste, the shout from the quay during the mooring line, sound, and the epilogue still in motion were not filmed (the still itself was looked at). The rescue flags were set by hand to match the quayfish preview, not played from the cabin. Menders' and Rosa's lines were seen once each. The suggested new standing spots are worked out from the painting and sizes, not tried in the game. Hotspot rectangles all sit on their objects.


## The boat (scenes 91–92)

- **H · scene 91 · Zé's frames are dropped from memory before he appears: he blinks out and slides**  
  Alan spends some time on deck before Zé comes out. By then the loader has thrown Zé's frames away again. In one film he bursts out, vanishes completely for at least one frame as 'Who the hell are you?' starts, then comes back as a half-transparent mix of two poses. In all three films his first walk to the bell is a glide: the arms-folded standing picture slides about 260 px along the deck, because each walk frame is missing the first time it is needed. His later walk to the hatch has its proper steps.  
  *Fix:* In evict(), also keep the frames of everyone who can appear in the current room: roomPeople(id, true).ids.flatMap(coreOf), plus their poses if the budget allows. In S.mooring (ch4.js, before ze_awake is set) await Engine.ensure for ze, ze_burst, ze_talk, ze_talk2 and the ze_walk6_* frames; the 1.5 s wait after the line slips hides it. This is a shared engine file, so sync it to Game II.

- **H · scene 91 · Alan stands on top of the boat's rail to haul the line, and stays there to talk**  
  For both tries at the knot, Celeste's shout and the whole first exchange with Zé, Alan's feet are on the sloping top of the rail or in the air beside it, over the river. While pulling, one foot is on the rail and the other hangs on its inner face. The same happens wherever he walks at the left of the deck, and he arrives with his feet at the foot of the rail.  
  *Fix:* Set walk to about [[312,612],[1060,606],[1230,716],[218,716]], the default and cais entries to about [335,660,'e'], and the quay exit's 'at' to about [245,700]. Move PULL_AT to about [290,680]: by the pull frame's proportions his fists then fall near (210,480), on the rope where it meets the bollard, with his front foot against the rail. Film it and adjust by a few pixels.

- **M · scene 91 · White dashes of water shimmer are drawn over the neighbouring boat's hull**  
  Short bright horizontal lines flicker over the painted side of the next boat, across its planks and red stripe, as well as on the water. They read as scratches on the picture. They are there all the time Alan is on deck, before and after Zé wakes.  
  *Fix:* Clip the shimmer to the water: roughly the polygon (300,250), (520,290), (490,305), (370,385), (285,475), (215,480), (270,420), (300,300), plus the dark water below the hull, from about (0,480) and (215,475) down to the rail. Lower its opacity.

- **M · scene 91 · The freed line shows as a pale ghost strip under water**  
  After the knot gives, the sunken end of the rope is a flat, see-through, grey-blue band, lighter than the dark river, ending in a round blob. It looks like a sticker or a glass tube, not a rope under water. The part above water is also flatter and yellower than the painted rope, with evenly spaced dashes. It stays like this whenever Alan is on deck afterwards.  
  *Fix:* Let the rope itself fade out over about 30 px below the waterline (y 494) with a gradient, and drop the covering stroke or make it as dark as the water around it (about rgb(24,28,32)). Better: texture the rope with a strip cut from the painted line.

- **M · scene 91 · Zé bursts out of a hatch that stays closed and latched** (new art)  
  The slam sounds and Zé appears at once, full size, on the deck in front of the hatch, holding one still pose for the whole line. The hatch lid behind him is shut with its latch on, and stays so. When the two go below, Zé disappears in front of the closed lid, then Alan walks up to it and the screen fades.  
  *Fix:* Add an open-hatch layer (lid thrown back, dark opening) shown while ze_awake is set, and let Zé rise for about 0.3 s from behind the hatch's front edge before he steps to (640,612). Without new art: cover his entry with a quick dip or shake, and end Zé's exit with a short fade.

- **M · scene 92 · Zé's pointing hand ends in Alan's face, on his quiet lines too**  
  When they talk, Zé's second talking picture is an angry pointing arm. From where Alan stands the finger ends a few centimetres from his nose. It comes up on the 1955 file, on 'I thought it was a fishwife thing', on the blue thing in his bunk and on 'Down there', where he is shaken or giving in, and should point at the hatch if anywhere.  
  *Fix:* Keep ze_talk2 for the angry lines (ze_ten, ze_who) and use only ze_talk from ze_file and ze_card on, for example with a 'calm' set {idle:'ze', talk:['ze_talk']} switched on in S.zeCard and for the file. Moving Alan about 40 px further off (x 675) also helps.

- **M · scene 92 · Zé walks straight through Alan on the way to the hatch**  
  After 'Down there', Zé goes from x 900 to the hatch at x 560 along nearly the same line Alan stands on (y 600-618 against 624). For about a second and a half the two bodies cover each other, legs and boots mixed. Alan never steps aside or looks round: he goes on facing the empty wheelhouse until Zé has gone.  
  *Fix:* First have Alan step forward out of the way (about [760,690]) and turn west as Zé passes, then send Zé to the hatch, then Alan after him.

- **L · scene 91 · Once freed, the line is still described as made fast to the next boat**  
  After the line has slipped into the river, looking at it still says it is 'made fast to the next boat with a bowline swollen tight with wet'.  
  *Fix:* Make look depend on F().line_free or F().ze_awake, with S.done() or a new line about the slack rope in the water (a new line needs a recording).

- **L · scene 91 · Drip rings on the hatch top spill onto the wheelhouse wall**  
  The right-hand drip lands at the back corner of the hatch top. Its ripple rings are about 50 px wide, and the right half is drawn across the upright boards of the wheelhouse.  
  *Fix:* Move that drip to about [835, 358, ...], over the open top of the hatch, and check that the fall still starts at the boom.

- **L · scene 91 · The wheelhouse and the second bell beside its door give no response**  
  The brightest thing in the room, the wheelhouse with its lamp and door, has no hotspot. A second brass bell hangs beside the door, better lit than the one that works, so a player is likely to click the wrong bell and get nothing.  
  *Fix:* Give the second bell (about [982,228,34,72]) the same hotspot, or widen the bell's box to take in both, and add a look at the wheelhouse door (about [1015,212,150,330]).

- **L · scene 92 · Ship's bell while Zé is up: wrong joke, and the two men overlap**  
  With Zé awake beside him, Alan still says 'Ring a bell at a man who sleeps through storms?'. He stands so close that his forearm goes behind Zé's elbow, and the bell itself is hidden behind Zé, so nothing seems to be rung.  
  *Fix:* Stand Zé at about x 950, clear of the bell, and Alan at about x 760. Once ze_awake is set, use another reply (S.done()) or switch the hotspot off while Zé is there.


*Not checked:* Sound and voices. Phones: the memory fault was filmed only at the desktop budget; the phone part comes from the code. The deck was not filmed after the cabin's intimate scene; I only went up from the cabin before the tile was broken. On that return Zé stays below, and the hatch look, the used-up mooring line and the slack rope were seen. The deck's real river video could not be judged because no such file exists. In some frames I saw very faint straight-edged bands of haze over the wheelhouse and near the rail (y about 300 and 578), too weak and of unknown cause, so I left them out. Checked and fine: the hatch, porthole and mooring-line boxes against the painting, the porthole and tide-card close-ups, the talk menu, captions clear of faces, the basket and float in front of Alan, his size across the floor, and which way both men face at every line.


## The cabin (scenes 93–96)

- **H · scene 93 · The tile shatters before Alan swings; no blow ever lands** (new art)  
  The 'ring' pose is only a wind-up that ends with the clapper over his shoulder. The tile bursts while he is still raising it, then he holds the raised pose and the scene cuts to the still. With the hammer the same happens twice: the bounce sounds and the tile hops while the tool is up behind him, then he lowers it backwards. The climax of the puzzle has no strike.  
  *Fix:* Add a downstroke (2-4 frames ending with the head on the tile). Hold the raise for its full length, play the downstroke, and trigger the sound, hop or shatter on the contact frame, then hold about 300 ms before the still.

- **H · scene 93 · Tile shards keep spinning on the floor for the whole scene**  
  The 14 shards land and then go on rotating on the spot without stopping, all through the talk, the romance and the knife. They look like confetti: identical 10x6 white and blue rectangles, unlit, brighter than anything else in the dark cabin. They are drawn over Alan's shoe.  
  *Fix:* Clamp the spin (rotate(a + Math.min(k, 0.6) * 3)), flatten the shards to the floor (y scale about 0.42), give them irregular shapes and sizes and room-dark colours, and draw the settled shards in anim, under the figures.

- **H · scene 93 · The Hammer hotspot sits on the jars, not on the mallet**  
  The mallet is painted on the bench at about x 28-157, y 390-422. The rectangle covers x 130-250, y 330-380, which is the two jars. A check at two points on the mallet finds no hotspot; the jars answer 'Hammer'.  
  *Fix:* Set the rect to about [22, 382, 142, 48].

- **H · scene 94 · Zé gives the knife and throws the sardine away from Alan**  
  After the romance Alan stands on Zé's right (x 805 against 710), but Zé is turned left. He holds the knife out to the empty ladder side, throws the sardine into empty air and speaks 'If you need the river' and 'you know where I moor' with his back to Alan.  
  *Fix:* Set ze.dir from Alan's side (G.player.x > ze.x ? 'e' : 'w') instead of 'w', and move the two to about 130-150 px apart first, so the give arm and the thrown sardine reach towards Alan and not through him.

- **M · scene 93 · The tile on the floor is a crude flat drawing, unlike the painted one** (new art)  
  Set on the boards, the tile is a small vector rectangle with a squiggle in a hard-edged pale blue oval. The tile on the bunk is painted with a flower, and the one in the inventory shows a sea serpent, so the same object has three designs. It also appears from one frame to the next and ignores the room's light.  
  *Fix:* Use a small painted tile lying flat (cut from the bunk painting), multiplied down to the room's light, with a soft radial glow (FX.glow) instead of the filled ellipse, and match the inventory icon to it.

- **M · scene 93 · Alan swings the bronze clapper when he uses the hammer** (new art)  
  Using the wooden mallet shows Alan with the long bronze bell clapper, ring at its end, while the mallet stays on the bench. Bronze against iron is the whole point of the puzzle. In the moving frames the tool also changes shape, from a bare stick to a sledge head to the clapper.  
  *Fix:* Paint a mallet version of the pose for S.hammerTile (and hide the painted mallet with a small patch meanwhile), and redraw the head in the ring in-between frames so it is the clapper throughout.

- **M · scene 93 · After the hammer bounces, the tool breaks up and floats beside Alan**  
  When he turns to speak, the picture dissolves through a ring frame facing the wrong way and a piece of the handle hangs in the air next to his hand. The tool then simply vanishes, and he says 'It bounced' with his back to the tile.  
  *Fix:* Wait for the ring pose to finish (about 900-1000 ms) before say('alan_hammer'), and keep him facing the tile (w) for the start of the line.

- **M · scene 93 · Taking the tile puts Alan inside Zé, far from the tile**  
  The spot for the tile is 60 px from Zé, so Alan covers his arm and half his body. His hand stops at the head of the bunk, about 250 px short of the tile, which disappears anyway. He then turns round and speaks with his nose at Zé's cheek. If the player uses the tongue from there, the tile, the swing and the shards all happen on Zé's boots.  
  *Fix:* Move Zé left when the tile is taken, or place him at about x 640; use a lower spot such as [830, 712] so Alan leans over the bunk; in S.breakTile walk Alan first to a clear spot such as [470, 640], facing Zé.

- **M · scene 94 · The shards on the floor vanish in one frame**  
  The broken tile lies in full view until the sardine is given, then all the pieces disappear at once while the camera is on the room.  
  *Fix:* Clear them during the black of S.flingBeat(3) just before, or fade them out over about 1 s, or leave a few settled shards in the room while ze_saved.

- **M · scene 96 · Zé and Alan stand so close that faces and arms overlap**  
  At 95 px apart Zé's shoulder touches Alan's face through the lines after 'Now you do as you're told' and through all the talk after the romance. When Zé's talking frame stretches his arm out it runs behind Alan's head, in 'Come here' (already at 120 px) and 'Celeste will ask why'. During dressing Alan's leg and arm cross Zé's body.  
  *Fix:* Use about 150 px for the opening talk, keep 95 only for the beat before the embrace, and after the fade put Alan at ze.x + 150, or move Zé left during the black. Leave out Zé's pointing talk frame at this range.

- **M · scene 96 · Zé shrinks to Alan's height when the painted pair takes over** (new art)  
  As separate figures Zé is clearly taller than Alan. In the first pair painting (unbuttoning) Zé drops by about 30 px and Alan grows by about 8 px, so they are the same height, and Zé becomes narrower. The swap reads as a jump although the feet stay in place.  
  *Fix:* Repaint pair_unbutton with Zé about 8% taller than Alan and as broad as ze_shirtless; pair_kiss and pair_brow, where he bends down, can stay.

- **M · scene 96 · The sky in the hatch and porthole changes twice in one scene** (new art)  
  The clock reads 18:25 throughout. The room shows white fog, the kiss still a blue sky with clouds, the bunk still a deep night blue, then the room is white fog again. It reads as if hours had passed, against 'It was over almost as fast as it began'. The bunk still also shows no tile shards on the floor.  
  *Fix:* Repaint only the hatch and porthole areas of the two stills to the room's pale grey fog; the figures and style stay.

- **L · scene 93 · The glow on the tile and the puddle spreading uphill are never seen**  
  The code draws a growing puddle and a pulsing blue glow on the bunk tile. In the film the tile has no glow and the puddle does not change, so 'The puddle around it is spreading. Uphill.' has nothing to show.  
  *Fix:* Move the puddle and glow to animFg, clipped to the bunk, with the condition `!ze_saved && !tile_held` (at present they would go on glowing after the tile is taken).

- **L · scene 96 · Zé slides back with his feet still and his arms crossed**  
  For his half step back Zé is moved 30 px to the left in five jerks of 6 px while his standing painting does not change, so the boots slide over the boards.  
  *Fix:* Leave the move out, or ease it over about 500 ms with a short dip or lean on the weight change.


*Not checked:* Not filmed: the Discreet version of the romance; the walk down from the deck in the real order (only the cabin itself was entered, with flags set by hand); touch input. The tongue-on-tile inventory combination was not clicked: S.breakTile was called directly, which is the function that combination runs. The Hammer mismatch was checked by testing points against the hotspot rectangles, not with real mouse clicks. The romance was filmed with lines cut to 1.5 s; only the tile break and hammer were filmed at full line length. Room itself: scale is right all over the floor, and the occlusion by the sea chest, the bunk and Zé is clean. Behind Zé, Alan can be almost completely hidden (at 752,598), which moving Zé would also solve. The ladder, photograph, tile and bunk rectangles fit the painting.


## The Carmo at night (scenes 97–98)

- **H · scene 97 · Tomás vanishes for about half a second when he gives Alan the lantern**  
  After Alan's 'I was thinking about him, Father', Tomás and his lantern disappear completely. Alan stands alone holding out his hand to nobody, then Tomás is back on his knees with a pale ghost of the standing figure above him. It happened in all three films that played the hand-over.  
  *Fix:* Load tomas_kneel before the switch: call for it in S.tomasConfession before or during the stills and wait for it. Safer in the engine (shared by both games): when a set's painting is not loaded, keep drawing the current frame until it is.

- **H · scene 98 · Alan's lantern vanishes when he walks up or down, turns or reaches**  
  Once he has the lantern it is drawn only in his side views. Walking towards or away from the viewer, standing after such a walk, the first steps of a walk, every left/right turn and some reaches show him empty-handed, while the lantern's glow still hangs in the air beside him. It is seen again at the grate just before he goes down, in the full-effects film too.  
  *Fix:* Without new art: while the set is 'lantern', keep him in the side views (no front or back walk, no front-view turn, no ordinary weight-shift or walk-start frames) and always use the alan_lu_lantern_reach frames. With art: paint front and back standing and walking frames with the lantern.

- **M · scene 97 · The lantern is never handed over: it jumps from Tomás to Alan**  
  On 'Take the lantern' Tomás lowers the lantern to his far side and offers Alan an empty hand. Two lines later, in one dissolve, the lantern is in Alan's hand and Tomás has gone from standing to kneeling. For a moment there are two lanterns and two Tomáses. This is the key object of the scene and nobody is seen giving or taking it.  
  *Fix:* Hold Tomás on tomas_night (lantern raised towards Alan) through tomas_lantern. Then have Alan play his reach pose, give him the lantern as the reach ends, wait about 0.8 s, and only then set Tomás to 'pray'. A painted Tomás standing without the lantern would complete it, but it can be staged without one.

- **M · scene 97 · Tomás greets Alan with his back to him**  
  Alan comes in at the far left. Tomás stands right of him facing right, and says 'I knew you would come. I have been waiting for you' towards the empty nave with his hand held out to nobody. He never turns, so Alan has to walk round to his other side to talk.  
  *Fix:* Set dir 'w' on Tomás for the greeting (mirrored, the raised lantern then lights the way in), and turn him to 'e' only if Alan goes round to his right. The lantern light's offsets must mirror with him. Or keep him looking at the grate and turn him to Alan as he speaks.

- **M · scene 97 · Alan arrives standing on top of Rui**  
  On entering, Alan stands directly in front of Rui, their heads and shoulders overlapping, through the narrator's line and Tomás's greeting. They read as one dark clump at the left edge and Rui's entrance is lost. Rui also stands in front of the lower part of the weeping stone.  
  *Fix:* Bring Alan in further along, about [235, 670], or move the two at least 130 px apart, for example Rui at about [60, 610] and Alan entering at about [215, 675]. Check that the click area of 'Way out' stays free.

- **M · scene 98 · Alan turns his back on the grate to say his descent line**  
  He walks to the open grate, reaches towards it, then swings round to face left, away from the hole, for all of 'Stay away from water, Rui said...', and the picture fades to the cistern with him facing away from the stair he is about to take. The log shows the same left turn on 'Down there, in the dark?' when he has no lantern yet.  
  *Fix:* Mark alan_descend and alan_need_lantern as lines said to no one (the 'keep' answer the addressee check already allows), so he keeps facing east towards the grate.

- **M · scene 98 · Alan can stand with his foot over the open pit**  
  At the left edge of the opening, near its front corner, his right foot rests on the dark hole instead of the stone rim, so he seems to stand on air. Behind the pit (y 592) his feet are exactly on the painted edge.  
  *Fix:* Pull the walk area back: replace [1000, 594], [790, 594], [778, 716] with about [1000, 578], [745, 578], [715, 716], and move the grate's walk-to spot from [760, 645] to about [725, 645].

- **M · scene 98 · Looking at the arches plays a line written for the washhouse**  
  Clicking 'Ruined arches' in the ruined church gives 'Stone arches, black with a century of steam. The fog comes in under them as if it needs a wash.' There is no steam or washing here; it describes the public washhouse. The day room uses it too.  
  *Fix:* Point both hotspots at a line that suits the Carmo, such as narr_look_convent if it fits, or write a new one (it would need the narrator's voice).

- **L · scene 97 · Tomás's lantern looks unlit and its halo flickers from side to side**  
  The glass is grey with no flame, and the warm halo is painted only on the wall behind the figures, so the lantern reads as cold metal in front of a faint smudge. The glow also jumps between his raised hand and his far hip each time he goes in and out of his talking frame, and while the frames dissolve it no longer matches the lantern on screen.  
  *Fix:* Draw a small flame and a tight warm core over the lantern glass in the room's anim(), for both Tomás's and Alan's lantern, as the votive candles have, and ease the offset over the length of the dissolve.

- **L · scene 97 · The 00:10 clock stays up over the 1955 paintings**  
  The midnight clock badge stays at the top of all three flashback paintings. It touches Afonso's hair in the last one and tells the wrong time and year for the memory.  
  *Fix:* Hide the clock while the three stills play and bring it back when the room returns.

- **L · scene 98 · The holy-water font and the candles cannot be clicked at night**  
  The font (with moonlight animated on it), the lit votive candles, the great window and the moon stand out in the night painting but have no hotspot, though the font, chapel and window all answer by day. The weeping stone has no walk-to spot either, so Alan looks at it from across the nave, once with his back to the viewer.  
  *Fix:* Add the look-only hotspots from the day room (stoup [222, 436, 112, 110], side chapel, great window), after checking that their lines suit the night, and give the weeping stone at: [255, 620], face: 'w' as by day.


*Not checked:* Sound and voices were not heard. The room without Rui was not filmed; in the code he appears only if Alan has rung him. I did not film Alan coming back up from the cistern, or the state after the bell is won, when Tomás and Rui are gone. The length of Tomás's disappearance was measured on this slow machine and may differ on others. Rui's talk frames were sampled, not followed line by line. Checked and found fine: scale over the floor, standing beside and in front of the font, the flames on the candles, the water light on the font and the four hotspot rectangles against the new painting.


## The cistern (scenes 99–103)

- **H · scene 99 · The bell is cut wrong: columns show through its mouth and its right side**  
  The moving bell has no dark inside: the columns behind stand in full view through its mouth, and a stray rim line floats below it. The right third of the bronze is missing too, with a ragged edge, so that side is only a dark ghost of the old bell with a thin detached strip. It shows in every scene of the room and does not match the painting, where the bell is whole.  
  *Fix:* Re-cut cistern_bell.webp from the approved painting with a hand-drawn outline: the whole bell to x 770, the dark mouth down to y 376, the full chain and ring. Then clean the leftover rim and right edge out of cistern_plate.webp. No new painting is needed. Until then, drop both layers and let the painted bell stand still.

- **H · scene 100 · Alan cuts Inês's ropes with his back to her, reaching towards Lacerda**  
  With the knife used on Inês in the normal way, Alan turns to Lacerda for his line and stays turned. The cutting gesture then reaches left towards Lacerda, lantern in hand and no knife showing, while the ropes behind him vanish.  
  *Fix:* Before the pose, walk him to about x 1010, y 646 and set G.player.dir = 'e'. A pose with the knife in hand would finish it; the lantern reach is a stand-in.

- **H · scene 101 · Alan never strikes the bell: the note sounds as he picks up the hammer** (new art)  
  On each strike Alan starts a wind-up, but the bell rings and the pose ends at its fourth frame of ten, with the tongue hanging at his knee. The raise is never seen and no swing exists. The tongue then vanishes and he stands with his hands on his hips. In the first three frames the handle also hangs in the air, cut off at the picture's edge, and the tongue is drawn as a sledgehammer that changes shape.  
  *Fix:* Hold the pose until the raise is complete (about 1400 ms, or start it at frame 5 and wait about 750 ms), add 2 or 3 frames of the swing landing on the rim, sound the note on contact, and hold the contact about 300 ms before clearing the pose. Repaint frames 1 to 7 with the bronze tongue of alan_ring.

- **H · scene 103 · The water arms flop flat and sideways instead of seizing Lacerda**  
  As Alan says "Let it go, Vicente", the arms rise for a moment, then swing down past the horizontal and become a flat green slab with a wavy white line. Its right end is cut off in a hard vertical edge. They lie in front of Inês, never touch Lacerda, and he falls in on his own.  
  *Fix:* Use Math.atan2(L.actor.x - P.bx, P.by - L.actor.y) * 0.6 and ease from the starting angle rather than switching at v > 0.3. Widen the box by the arm's height for turned parts. Then check that the hands reach his robe at about y 380-420 before he goes.

- **M · scene 99 · The ledger is never seen: not handed over, not thrown in the water**  
  Alan reaches out empty-handed, Lacerda gestures through his line, and the ledger only leaves the bag to a splash sound. Nothing is in his hands, nothing falls and the water does not move, although this is the point of the moment.  
  *Fix:* Draw the item's own picture in his hand during the line, then toss it in a short arc from about (800, 430) to about (740, 500) and call S.splashAt(740, 500). He has a robe_read frame that may serve for "turning it over, bored"; check what it holds.

- **M · scene 100 · A hole in Inês's jeans when she rubs her wrists**  
  In the pose used for three lines after she is freed, there is an oval hole in her right thigh and the pillar shows through it. It reads as a strange dark badge on her leg.  
  *Fix:* Fill the hole with denim from around it and make it opaque. Scan the other sprites for enclosed transparent areas.

- **M · scene 100 · The name FERREIRA hangs half off the bell**  
  The four names should be marks in the bronze, but FERREIRA starts out over the dark arches with its glow beside the bell, and COUTINHO reaches the bell's right edge. They read as loose labels.  
  *Fix:* Move ferreira to about [622, 214] and coutinho to about [690, 238]. The click areas follow MARKS, so check that they do not overlap. A slightly smaller letter size would also help.

- **M · scene 101 · Two Inêses, two lanterns when the wave throws her into the pool**  
  At the splash she is still a full standing figure upright over the water, legs apart. The floating Inês then appears in front of her, both solid, before the standing one fades as a grey ghost. The fall itself hardly reads.  
  *Fix:* Hide the change under the splash: sink the 'block' figure (ines.sink up to about 0.7) over the last 150 ms, make her invisible at the splash for about 200 ms, then bring up 'float' with no dissolve, rising from below the surface. Keep her tilt until she is hidden.

- **M · scene 101 · Lacerda lands facing the wall, arm stretched away from the bell and Alan**  
  After "Then I'll take the hand" he surges to the foot of the walkway, then stands commanding the left wall with his back to Alan, Inês and the bell until the next note. If the player strikes wrong there, "Lovely. Again." is also said to the wall.  
  *Fix:* At the landing, before lac.pose = 'command', set lac.dir = G.player.x < lac.x ? 'w' : 'e'.

- **M · scene 101 · Lacerda's grab never touches Alan** (new art)  
  He is meant to hold Alan's arm for about twenty seconds, through "Come. COME!" and "Let it go, Vicente". His hands stop in the air at chest height, a hand's width short, while Alan leans back with both fists together lower down, pulling on nothing.  
  *Fix:* Best: one painted pair, his hand closed on Alan's sleeve, swapped in at the lunge. Cheaper: bring them about 20 px closer and repaint Alan's forward arm to run up into Lacerda's hands.

- **M · scene 101 · Alan idles with hands on hips or in pockets through the race** (new art)  
  While Inês is thrown in, Lacerda roars "Take him!" and water climbs to his ankles, Alan stands in his everyday idle with hands on hips or in his pockets. The tongue he is ringing with is not in his hands either.  
  *Fix:* Give him a tense idle on the platform with the tongue in both hands (frame 4 or 5 of alan_lu_ring, repainted with the right tongue), used from the first strike to the silence.

- **M · scene 102 · In the death at the walkway's foot, Lacerda lunges away from Alan**  
  When the water reaches the top while he is at the foot of the walkway, he says "I never said I was slow" lunging left at the wall, with Alan behind him on the platform. Nothing then connects him to Alan before the black screen.  
  *Fix:* Set lac.def.fixedDir = false and lac.dir = G.player.x < lac.x ? 'w' : 'e' before the pose. A short surge towards the walkway before the fade would sell it.

- **M · scene 103 · Inês leaves the pool dry, calm and holding a book; the lantern vanishes** (new art)  
  She swims in soaked, lantern raised. Next moment she stands on the floor in dry clothes and dry curls, smiling, arms folded round her book, and then checks her watch while Alan walks over. The lantern is gone. The book was not with her when tied up, and it also appears in her arms right after she is freed.  
  *Fix:* Paint a small wet set (standing, talking, a few walking frames; soaked hair, no book) and use it from the climb to the dawn, with the lantern set down on the stone. Meanwhile, use book-free frames for her in this room.

- **M · scene 103 · Inês is a cut-off half figure on the stone, then pops up at full height** (new art)  
  At the end of the swim her waist slides over the stone edge, so half a woman sits on dry floor. She then becomes a full standing figure with no climb, and splash rings and drops are drawn on the paving round her shoes.  
  *Fix:* End the swim at about [500, 534], put the splash there, and cover the climb with a kneeling or hauling-out picture, or a brief cut to Alan walking back.

- **M · scene 103 · The ring of water hides Lacerda: he is not seen going under**  
  Less than a second after he falls in, the ring and arms stand as one big flat mound over him to above his head. Only specks of his face show through its holes, and it drops away once he is gone. It also covers most of Inês, floating just to the left, so she seems to be taken too.  
  *Fix:* Shrink the ring to about 0.24 and the arms to about 0.28, lower them as he sinks, and leave his head and closed hand clear until the last second. Shift the whirl right to about x 640, or have Inês drift to about x 470 first.

- **L · scene 99 · Alan can stand on the broken sloping kerb beside the steps**  
  At the right-hand end of the steps he stands with his feet on the slanting face of the broken kerb between Lacerda and the pillar, and looks stuck to it.  
  *Fix:* Replace [960, 560], [960, 604] with about [895, 560], [935, 604].

- **L · scene 100 · Inês's lantern disappears each time she turns round** (new art)  
  When Alan passes her on the walkway she turns to follow him, and for a moment she stands facing us with both hands joined and no lantern, while its glow stays in the air. Then the raised lantern is back.  
  *Fix:* Paint a front view with the lantern for the lantern set, or skip the front frame while she carries it (keep her facing the bell once she is at LAMP_SPOT).

- **L · scene 100 · Inês, tied up, is almost lost in the dark beside the pillar**  
  She is the reason Alan is here, but at the pillar her face and black jacket sink into the shadow, with effects on or off. The painting gives her no light and the right-hand torch barely reaches her.  
  *Fix:* Add a soft warm light on her only (about rgb 255,170,90, power 0.35, reach 260, at about x 1110, y 400) while she is at the pillar, or raise the right torch to about 0.8.

- **L · scene 101 · Lacerda's caption covers Alan's face; Inês's covers the bell's names**  
  "...It's listening to you. Then I'll take the hand." runs straight across Alan's face on the platform. "You'll have to go through me." runs into FERREIRA. In scene 100, Inês's whisper crosses Lacerda's head.  
  *Fix:* For these lines, use the boxed caption at the bottom of the screen that the dawn scene uses, or raise the text above y 190.

- **L · scene 101 · The rising water covers the floor but the walkway stays dry**  
  With four or five marks under water, the near floor is flooded towards the bottom of the screen, yet the walkway, which joins it at the same level, stays dry with its stones bright. The water begins in a straight line along the stone edge.  
  *Fix:* From level 2, lay a thin film of the same water over the lower walkway (inside its outline, creeping up towards the platform with each level), and soften the top edge.

- **L · scene 103 · At dawn Father Tomás flips from sweeping to kneeling as the scene opens**  
  The Carmo fades in with Tomás standing with his broom and Alan facing us. A moment later Tomás is kneeling in prayer and Alan has turned to him.  
  *Fix:* In S.dawn, await G.ensure(['spr:tomas_kneel']) before setting the pose, and set Alan's direction to 'w' again before the fade in.


*Not checked:* Sound was not heard, only read in the code. I did not see the 25-second timer that moves Lacerda on by himself, Inês's 20-second idle hint, his catching Alan at the platform before the last note, or the instant death from using the tongue, knife or hand on him: these were read in the code only (the shared death routine was filmed). Most lines were cut to 1.5 to 2.5 s, so no finding rests on pauses between lines. Every hotspot except Inês's and Lacerda's was used by name, not by mouse; their rectangles were checked against the painting and fit, apart from the FERREIRA name. The epilogue paintings were only glanced at.


## Opening, transitions and epilogue (scenes 1–4 and 104–116)

- **H · scene 108 · Father Tomás turns from sweeping to kneeling in full view at dawn**  
  As the dawn fades up in the Carmo, Tomás stands with his broom, then dissolves into the kneeling pose over about half a second. Two Tomases overlap, and the broom vanishes. Alan also shifts from facing front to his side view in the same moment.  
  *Fix:* Wait about 700 ms on black between setting the poses and G.fade(false), or set the current frame directly without a dissolve.

- **H · scene 115 · Alan holds a handset while another still sits on the phone** (new art)  
  In the last story painting Alan has the receiver at his ear, with its cord running to the desk phone, but a second handset lies on the cradle.  
  *Fix:* Repaint the phone with an empty cradle (local edit around x 1420-1600, y 720-810 of the 1920x1080 painting).

- **H · scene 116 · The charter's last two articles are cut off and cannot be read**  
  The Charter of the Brotherhood runs off the bottom of its single page. Article V is sliced through the middle and VI ("Let no brother sleep at the turning of the tide") is not visible at all. The page does not scroll and has no second page.  
  *Fix:* Split into two pages (title and I-III, then IV-VI) in S.readCharter.

- **H · scene 116 · The notebook's Bell and Sea pages run off the paper late in the game**  
  With all entries collected, 'The Bell' shows about 7 of 13 entries; the eighth is cut and the rest (blood, ring backward, the case, the twin, the father) cannot be read. 'The Sea' is also cut at the bottom. These pages are the player's clue summary.  
  *Fix:* Break the lists over pages: about 6 entries a page for The Bell, 3 for The Sea, using a small helper shared by both.

- **M · scene 3 · The fog painting flashes back after the Chapter I card**  
  Card, then black, then the fog over Lisbon appears again for about half a second, with the shop window ghosting through it, before the shop is clear.  
  *Fix:* Call G.endStill() before G.card (the screen is already black there), so the painting has faded out under the card.

- **M · scene 3 · The caption covers the tile photograph it describes**  
  While the narrator says "on each pillow, a little blue tile", the three-line caption sits over the newspaper's photo of the tile on the pillow.  
  *Fix:* Add captionTop: true, as the dawn tile painting already has.

- **M · scene 3 · The opening's newspaper has a different name from the game's** (new art)  
  The painting is headed DIÁRIO DO TEJO; the paper on the shop counter and the one Rui hands over are the Diário de Notícias.  
  *Fix:* Reletter the masthead to DIÁRIO DE NOTÍCIAS, or treat them as two papers on purpose.

- **M · scene 4 · Alan's window shows a dark, lit-up city at eleven in the morning** (new art)  
  Inês calls that it is eleven o'clock from a bright shop, but Alan's room shows a dusk city with street lights and his bedside lamp on; seconds later the shop window is white daylight again.  
  *Fix:* Brighten the window area to foggy daylight for this one visit (an overlay, or a morning version of the painting) and turn the lamp off.

- **M · scene 104 · Maria's bedroom is a different room from the opening's** (new art)  
  The bed has brass knobs, there is a crucifix, a family portrait instead of the boy's, curtains and a view of roofs. The lamp is lit again too. In the opening it is a plain bed with a boy's portrait and a small bare window.  
  *Fix:* Repaint it from still_maria_dawn, or show one of the opening paintings here.

- **M · scene 108 · Inês is missing from the live dawn in the Carmo**  
  The narrator has just said a bookseller and a historian climbed out, and the story puts Alan and Inês in the nave together. Only Alan, Tomás and the painted nun figure are there.  
  *Fix:* Place Inês beside Alan (about x 1010, y 655, facing west) while F().dawn is set.

- **M · scene 108 · Climbing out of the church is narrated over a phone call**  
  "A bookseller and a historian climbed out of a hole in a church, and the sun was waiting" plays over a close-up of a hand on a receiver. It also gives away the final call to his mother, set in a different room (wide windows on a square, no shop furniture) from the later phone painting.  
  *Fix:* Speak narr_tr5_3 over still_tr5_dawn after narr_tr5_2 and drop the receiver, or paint the two of them coming out of the Carmo grate into sunlight.

- **M · scene 109 · The bronze tongue is not on the bookbinding press** (new art)  
  The narrator puts the tongue on the press holding down the Camões. The press by the window is empty; on the counter there is a book with a small greenish lump that does not read as a bell's tongue.  
  *Fix:* Paint the tongue (loop, bob, collar, long shank, as in the inventory) clearly, on the press with the book under it.

- **M · scene 109 · A blue mug hangs in mid-air beside Inês** (new art)  
  The mug next to her notebook has nothing under it: it floats in front of the counter's side, below its top.  
  *Fix:* Remove the mug, or move it up onto the counter top, in the same repaint as the tongue.

- **M · scene 114 · No clock on the shelf stands at twenty-five to one** (new art)  
  The line depends on "a clock that had stopped at twenty-five to one". The bright middle clock shows about 5:25 and the other four show roughly ten past ten or similar.  
  *Fix:* Repaint the hands of the clock beside the lit one to 12:35 (hour hand just past halfway from XII to I, minute hand on VII).

- **M · scene 116 · The tide clock's hands turn beside the painted spindles, not on them**  
  The hour, minute and second hands pivot about 20 px above the brass hub in the middle of the dial, and the small wave dial's hand pivots about 20 px below its hub. Both real hubs stay visible.  
  *Fix:* Move the pivots to about (300, 290) and (300, 399) on the 600x600 canvas, for the hands and for the two brass caps.

- **M · scene 116 · Lacerda's four clocks do not show the times on their tags** (new art)  
  The tags read 03:12, 13:28, 06:01 and 18:23, but every clock points near ten o'clock; two look the same. The stopped clocks are the clue, so the hands contradict it.  
  *Fix:* Repaint the faces without hands and draw the hands in code at the four times, as the tide clock does.

- **L · scene 2 · Maria's list has more scribbled lines than its four names** (new art)  
  The narrator says four names, but the paper shows four long scribbles and five or so more marks lower down. It also looks different from the parchment in the Chapter II transition: folded letter paper here, torn-edged parchment there.  
  *Fix:* Repaint the writing as four short names (optionally the one line under them) and make both sheets the same paper.

- **L · scene 2 · The tile ends on the floor here but on the pillow in the papers** (new art)  
  The dawn painting leaves the tile on the wet boards. The newspaper right after it, the narrator and the Chapter II transition all have it on the pillow.  
  *Fix:* Move the tile to the pillow in the dawn painting, with the wet patch around it, or accept it as poetic licence.

- **L · scene 104 · "Under the Carmo" is spoken over the cathedral**  
  The line says something under the Carmo had begun to count; the painting is the Sé's two towers and its cloister dig.  
  *Fix:* Use a painting of the roofless Carmo, for example a slow move over the existing convent_night room painting.

- **L · scene 105 · The clockmaker's line plays over an empty washhouse** (new art)  
  "A clockmaker built a clock to keep the river's time" is heard over the Lavadouro, while a finished tide-clock painting is never shown.  
  *Fix:* Cross-fade to a tide-clock painting on "A clockmaker". The existing still_tr2_tideclock shows about ten to eleven, not 03:12, so its hands need correcting first.

- **L · scene 108 · The Carmo is still misty after the fog has lifted**  
  The dawn nave keeps the grey haze and pale overcast sky of the foggy day, while the story calls for a sky without fog and the next picture is bright blue.  
  *Fix:* Turn the room's fog layer and mist wisps off and warm the light while F().dawn is set.

- **L · scene 109 · The caption covers the tram as the narrator says the trams rang**  
  The three-line caption hides the lower half of the tram and the people on the street for the painting's whole 30 seconds.  
  *Fix:* Add captionTop: true; the top is mostly sky.

- **L · scene 110 · The music box is not the one in the 1934 photograph** (new art)  
  The box returned to Amália is small, round and silver with a ship on top; in the 1934 photograph, the clue to it, it is a rectangular inlaid casket with a ship.  
  *Fix:* Repaint one to match whichever shape Lacerda's shop shows.

- **L · scene 115 · The caption hides the notebook the line is about** (new art)  
  "Alan turned over a new leaf of his notebook" appears exactly over the open notebook on the counter.  
  *Fix:* In the repaint for the second handset, move the notebook up beside the phone, or start the caption after a beat on the notebook with a narrower box at lower left.

- **L · scene 116 · The 1934 photograph has a hard white border from its cut-out**  
  Pure white shows outside the worn, rounded edges of the old print on all four sides.  
  *Fix:* Crop the image to the print, or make the outside transparent and the page background none.

- **L · scene 116 · The INEXPLICADO stamp covers the 1955 file's heading**  
  The stamp lies over LISBOA and part of the case number 55/114, which Rui and the epilogue refer to.  
  *Fix:* Move the stamp to the bottom right, or start the heading lower. The page is already full: its content is 701 px in 662.

- **L · scene 116 · The circled tide times are drawn as boxes**  
  The turnings Alan circles in the notebook and on the tide card appear as printed red rectangles, not a hand-drawn ring.  
  *Fix:* Use border-collapse: separate with border-spacing 0, or wrap the time in a span that carries the ring.

- **L · scene 116 · The 1754 charter is written on a typewriter**  
  The charter's articles use the same typewriter letters as the 1955 police file, under an old-style heading dated 1754.  
  *Fix:* Use cls 'doc-ledger' (IM Fell English), which is also narrower.


*Not checked:* Thursday morning after the call (the cloister) and the reserve belong to other reviewers and were not played. There is no walkable room of my own, so I did not test floor corners or hotspots; the shop, the bedroom and the Carmo were seen only as they appear in scene 4 and the dawn. The staged fallback of Maria's room (used only if her paintings are missing) and the Full/Discreet question were read in code, not filmed. Sound was not judged. Skip was tested on transitions 3 and 5 by clicking its button, not with Esc. The epilogue was filmed with its optional scenes switched on by flags, and the documents were opened directly by script with all notebook entries set, not collected in play.
