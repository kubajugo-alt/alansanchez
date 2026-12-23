# New rooms for Game I: story proposal

For approval. Nothing here is in the game, no repo file has been changed, nothing has been recorded.

Everything was checked against `docs/STORY.md`, `docs/LORE.md`, `docs/bastos_level.md`, `js/lines.js` and the code of the rooms these lead into. Every line below is new; the line counts are at the end. **★** marks Alan's jokes (Inês may score them when she is there, never in the passages); **(no joke)** marks the beats where he means it.

**Contents:** 1. Bastos's building and Dona Ofélia · 2. The outsides · 3. The passages under the Carmo · 4. What existing material changes · 5. Flags, gates, hints · 6. Counts · 7. Summary · 8. Open questions

---

## 1. Bastos's building, Graça (Chapter II, about 14:00 to 15:30; early Chapter III only from old saves)

### 1.1 The idea

**Why the spare isn't enough.** Ferreira's spare is real and still works, on the street door. Upstairs it is useless. All the victims were found "behind a locked door", so on Saturday the firemen had to chop the lock out of the professor's door to reach him. The next-door neighbour paid a locksmith for a new one on the Monday, and she keeps the only key. (That is simpler than a burglar breaking the lock, and it comes straight from what the game already says. The intruder still exists: he walked in on the Saturday night, while the door hung open.)

**The neighbour** was a theatre prompter for forty-one years. She hears a rehearsed line before it is spoken, and since Saturday everybody who climbed her stairs has performed for her. **She will only give the key to somebody who stops acting.** That makes it Alan's puzzle in particular: he jokes to avoid things, and the one thing that opens this door is a sentence without a joke in it.

**The clue.** Professor Bastos drew a little picture for everything he loved. He drew one on each neighbour's letter box. Hers is a shell with a lamp burning in it. Beside her own door hangs a theatre photograph with a small shell-shaped hood at the front of the stage. Put together: the shell is the prompter's box. (It also teaches the player, painlessly, to look at Bastos's little drawings, which is how the puzzle inside the flat works.)

**What the player has seen or carries** does the persuading: the drawing (seen downstairs), then the list in Joaquim's hand (seen in Chapter I, Alan's own name last on it). Ferreira's spare gets him up the stairs, and in the end she trades the new key for it.

### 1.2 Dona Ofélia Quintas

| | |
|---|---|
| **Name, age** | Dona Ofélia Quintas, 79. Third floor right (3.º Dto.). |
| **Was** | The *ponto*, the prompter, at the Teatro Maria Vitória in the Parque Mayer, 1936 to 1977: the revue theatres, chorus girls, jokes the censor didn't catch. She has fed lines to every comedian in Lisbon and nobody ever saw her face. |
| **Is like** | Small, exact, unsentimental, very funny, lonely and not admitting it. She prompts people in conversation. Calls Alan *galã* (the leading man) and Inês *menina*. |
| **Reason not to hand over the key** | Three liars since Saturday. And the professor was her friend: coffee at four, every day for twenty years. |
| **Look, for the sprite** | Four foot ten and bolt upright. White hair in pin-curls under a fine net. Spectacles on a black cord. A long housecoat of worn plum velvet with a gold bullion fringe at the hem: it was part of a theatre curtain. Slippers with pompoms. A pencil behind one ear. A small brass torch in the breast pocket (her prompt lamp). The key is in the housecoat's pocket, never shown until she gives it. |
| **Where** | In her doorway, one shoulder on the frame, half in warm lamplight; behind her a slice of hall papered with playbills. She never leaves the threshold. |
| **Frames** | Idle (arms folded; glances at the professor's door), talk, **prompt** (hand cupped beside her mouth), **listen** (head tilted, eyes shut), **give** (key held out), and one soft face. No walk. |
| **Voice** | Portuguese, late seventies, dry and clear, quick. Her stage whisper is her trademark: a whisper meant to reach the back row. Must not resemble Amália (deep, grand) or Celeste (gruff). |
| **Caption** | `ofelia: ['Dona Ofélia', '#e8b8c8']`, id prefix `ofelia_` |

### 1.3 Room: outside the house (`bastos_out`)

A steep street at the top of the city. A four-storey house in green and white tiles, washing on every floor but one, a street door with a brass bell-plate, a bench facing a view that isn't there. Afternoon fog, bright and white up here, thinner than by the river. (Chapter III, from old saves only: the same painting graded warmer and dimmer.) Inês is with him.

| When | Id | Speaker | Line |
|---|---|---|---|
| 1st arrival ★ | alan_out_graca | Alan | [out of breath] Graça. It means 'grace', and it means 'a joke'. After that hill, I know which. |
| House front | narr_look_bhouse | Narrator | Green and white tiles from the pavement to the gutter, and washing on every floor. On the top floor left, there is no washing. |
| Bell-plate | narr_look_bbells | Narrator | Six brass bell-pushes. Beside the top one a schoolmaster's handwriting says 'Prof. F. Bastos'. It is still the neatest thing in the street. |
| Bell-plate, pressed | alan_ring_bbell | Alan | [pause] No answer. I'm not sure what I'd have done with one. |
| The view ★ | alan_look_bview | Alan | There's a bench here for the finest view in Lisbon. Today it's the finest view of a bench. |
| Street door (or the spare used on it) | alan_bstreet_door | Alan | Ferreira's spare. It turned as if it had been expecting somebody. |

**The way in:** clicking the street door uses the spare by itself (sound: an old lock, two turns). No puzzle here. If an old Chapter III save has no spare, the street door is simply on the latch and the line is skipped.

### 1.4 Room: the staircase (`bastos_stair`)

A narrow Lisbon stair, worn wooden treads, tiles to shoulder height, light falling from a skylight four floors up. Letter boxes inside the door. An umbrella stand. No people but Inês. Silent, except for a wireless somewhere behind a door.

| When | Id | Speaker | Line |
|---|---|---|---|
| Letter boxes (sets `bshell_seen`) | narr_look_bboxes | Narrator | Six letter boxes. Under each name, somebody has drawn a small picture in brown ink: a loaf for the baker, scissors for the dressmaker, a football for the boys on the first floor. For the third floor right, a shell, with a lamp burning inside it. |
| then, first time only | ines_look_bboxes | Inês | [softly] And on his own, only the name. He'd drawn everybody else. |
| Letter boxes, again | alan_look_bboxes | Alan | A shell with a light on. Either she's fond of the seaside, or I'm missing something. |
| Umbrella stand | narr_look_bumbrella | Narrator | An umbrella stand, with one good black umbrella that nobody has come down for since Saturday. |
| The stairs up | alan_look_bstairs | Alan | Three floors and no lift. Nobody ever dropped in on the professor by accident. |

**The way on:** the stairs go to the landing; the street door goes out.

### 1.5 Room: the top landing (`bastos_landing`)

Two doors side by side. Left: the professor's, police tape across it, a bright new lock in a splintered frame. Right: Dona Ofélia's, open a hand's width when they arrive, then wide, with her in it. Between them, a framed theatre photograph. Skylight just overhead: this is the lightest part of the house.

**Arrival (once).** Alan gets as far as the tape. The voice comes from behind him.

| When | Id | Speaker | Line |
|---|---|---|---|
| 1 | ofelia_cue | Dona Ofélia | [stage whisper, from the next doorway] 'Good afternoon, minha senhora. Forgive the intrusion.' [beat] [normal voice, dry] That's your line, galã. You missed it. |
| 2 | alan_of_line | Alan | Good afternoon, minha senhora. [beat] Is there any more of it, or do I make up the rest? |
| 3 | ofelia_hello | Dona Ofélia | They all make up the rest. A nephew on Monday, the gas on Tuesday, a newspaper this morning. Every one of them wanted the professor's key, and not one had rehearsed. |
| 4 | ines_of_key | Inês | You have the key, Dona Ofélia? Your name's on the box downstairs. |
| 5 | ofelia_key | Dona Ofélia | I have the only one. The firemen took the old lock out with an axe on Saturday. I paid for the new one myself, and I don't lend it to a bad performance. |

**Looks and tries on the landing**

| When | Id | Speaker | Line |
|---|---|---|---|
| Dona Ofélia | narr_look_ofelia | Narrator | Dona Ofélia Quintas, seventy-nine, four foot ten in slippers. Her housecoat has a gold fringe at the hem. Until nineteen seventy-seven it was part of a curtain. |
| The professor's door | narr_look_bdoor | Narrator | Police tape, crossed over the door like sticking plaster. Where the old lock was, there is raw wood and a new one, bright as a gold tooth. |
| The spare on that door | alan_bdoor_spare | Alan | A dead man's key, a dead man's door, and somebody has gone and changed the lock between them. |
| The door, no key in hand ★ | alan_bdoor_shut | Alan | It's shut, it's sealed, and I'm being watched by a woman who gives notes. |
| The photograph (sets `bphoto_seen`) | narr_look_bphoto | Narrator | The Teatro Maria Vitória, nineteen fifty-one. A whole chorus line, taking its bow. At their feet, at the very front of the stage, is a little hood like half a shell. There is a lamp in it, and a pair of eyes. |
| The spare shown to her | ofelia_spare | Dona Ofélia | That's Ferreira's work. The lock it fits is in my coal bucket, in four pieces. [beat] It gets you up the stairs, galã. It doesn't get you past me. |
| Anything else shown to her | ofelia_prop | Dona Ofélia | Props won't save you. |

**The persuasion** (talk to her; a short menu)

| Menu text | When | What happens |
|---|---|---|
| Say you're from the police. | from the start | wrong |
| Say you're family. | from the start | wrong |
| Let Inês explain. | from the start | true, but not enough: the hint is in her answer |
| Ask about the shell on her letter box. | once the letter boxes **and** the photograph have been looked at | right |
| Leave it for now. | always | ends |

| When | Id | Speaker | Line |
|---|---|---|---|
| Police | alan_of_police | Alan | [lowering his voice] Judiciária, minha senhora. Purely routine. |
| Police, answer | ofelia_police | Dona Ofélia | In that jacket? The real ones came on Saturday. They wiped their feet, and they couldn't look at me. [beat] Next. |
| Family | alan_of_family | Alan | I'm his cousin. From Coimbra. We were terribly close. |
| Family, answer | ofelia_family | Dona Ofélia | You looked at the ceiling on 'close'. Never look at the ceiling, galã. There's nobody up there with the words. |
| Inês | ines_of_thesis | Inês | I'm a historian, Dona Ofélia. Half my second chapter is standing on his shoulders. |
| Inês, answer | ofelia_thesis | Dona Ofélia | True, menina, every word, and nicely placed. But that's why you want his books. [beat] Your galã hasn't told me what he wants. He's only told me jokes. |
| after the first wrong one, once | alan_of_critic | Alan | [aside, to Inês] I've had worse notices. |
| then | ines_of_critic | Inês | [low] You've had them this week. |
| the same one tried twice | ofelia_again | Dona Ofélia | [stage whisper] 'I believe I've said this already.' [beat] You have. |

**The right one** (plays through)

| When | Id | Speaker | Line |
|---|---|---|---|
| 1 | alan_of_shell | Alan | The shell on your letter box. It isn't a shell, is it? It's the box at the front of the stage. You were the prompter. |
| 2 | ofelia_shell_1 | Dona Ofélia | [pause, the performance gone out of her voice] Forty-one years. Every joke in the Parque Mayer went through me first, and nobody in the stalls ever saw my face. [beat] He saw it. He went home and drew me that. |
| 3 | ines_of_hear | Inês | [gently] So you can hear when somebody's saying a line. |
| 4 | ofelia_shell_2 | Dona Ofélia | Before they've opened their mouths. [beat] Once more, galã. And this time nobody wrote it for you. |
| 5 (no joke) | alan_of_truth | Alan | [long pause] My grandfather left a list. Four names. The professor is the second. I'm the last. [pause] I'm frightened, and I think he knew why I should be. |
| 6 | ofelia_truth | Dona Ofélia | [very quietly] There. I didn't have to give you a word of that. |
| 7, the key held out | ofelia_give | Dona Ofélia | Go on, before I cry and ruin the curtain. And leave me Ferreira's. At my age one likes a thing that's retired too. |
| 8 | ofelia_shelf | Dona Ofélia | And whatever's been taken down in there, menina, put it back. He couldn't bear a thing off its shelf. |

The spare leaves the inventory, the new key goes in. `ofelia_shelf` tells the player, before they enter, what the puzzle in the flat is.

**The professor's door, with the key** (replaces the one recorded line that can't stand; see section 4)

| When | Id | Speaker | Line |
|---|---|---|---|
| into the flat, first time ★ | alan_bastos_door_2 | Alan | Mind the tape. If anybody asks, we were never here, and we wiped our feet. |

Then the flat opens exactly as recorded: narr_bastos_arrive, (the new line above in place of the old), ines_bastos_smell.

**Afterwards, if the player talks to her again** (optional, each once; about a minute in all)

| When | Id | Speaker | Line |
|---|---|---|---|
| "Ofélia. Like the play?" | alan_ask_of_name | Alan | Ofélia. As in the play? |
| answer | ofelia_name | Dona Ofélia | My father loved Shakespeare and couldn't swim. I've kept away from rivers for seventy-nine years. |
| then ★ | alan_of_pessoa | Alan | I've a cat called Pessoa. He'd write to you for years and never once turn up. |
| "Did you hear anything on Saturday?" | alan_ask_of_saturday | Alan | Did you hear anything, on Saturday? |
| answer | ofelia_saturday_1 | Dona Ofélia | Through that wall you get the tune, not the words. A visitor in the morning, and the professor going 'ah!', like a man being shown a baby. Then at midday he gave a lecture. On a Saturday. To nobody. |
| answer | ofelia_saturday_2 | Dona Ofélia | At four I knocked on the wall for our coffee. He always knocked back. [pause] Always. |
| "And after the firemen left?" | alan_ask_of_night | Alan | And that night, with the lock off the door? |
| answer | ofelia_night | Dona Ofélia | Somebody was in there. I thought, police. But policemen drop things. This one took the books down one at a time, for hours, and never cleared his throat. |
| "Did you see him?" | alan_ask_of_shoes | Alan | You didn't see him? |
| answer | ofelia_shoes | Dona Ofélia | I had my ear to the door, not my nose out of it. I'm old, I'm not an idiot. [beat] But it was a wet night, and everybody's shoes squeak on these stairs in the wet. His didn't. |
| "You worked in the Parque Mayer." | ofelia_boys | Dona Ofélia | [fondly, looking him over] I knew a great many boys like you at the Parque, galã. They were the only ones who ever learned their lines. |
| then (no joke) | alan_of_boys | Alan | [pause, quietly] Were they happy? |
| answer | ofelia_boys_2 | Dona Ofélia | On Mondays. The theatre was dark, and nobody had to be anybody. |
| nothing left to say | ofelia_bye | Dona Ofélia | Off you go. Never stand about on a stage once your scene's over. |

**After the last tape, on the way out** (plays once, by itself, when they come through the professor's door; or the next time they pass)

| When | Id | Speaker | Line |
|---|---|---|---|
| 1 | ofelia_after_1 | Dona Ofélia | [at her door, quietly] I heard him, just now. Through the wall. [pause] Was he good? |
| 2 (no joke) | alan_of_after | Alan | [quietly] He was very good, Dona Ofélia. |
| 3 | ofelia_after_2 | Dona Ofélia | Of course he was. Twenty years, and I never had to give him a word. |

**Why it holds together**

- The visitor is the "collector" of Bastos's last tape; the "lecture to nobody" *is* the last tape, being recorded at midday. She has given the player a clue that only makes sense an hour later. She saw nobody, describes nobody, and knows no name.
- The squeaking shoes are a quiet cousin of Celeste's "A man who doesn't expect to get wet" and Lacerda's "I never get wet". Nobody comments on it. Alan doesn't connect it.
- `ofelia_boys` is the kind answer to the small cruelties elsewhere (Fátima, Armando, Rosa). Alan doesn't deny anything, and doesn't joke.
- Alan uses only what he knows by then: the list and its order (Chapter I). Nothing about turnings, Lacerda, or what the bell is.
- The required part is 5 arrival lines, one or two wrong answers and the 8-line exchange: about two and a half minutes with the two looks.

---

## 2. The outsides

### 2.1 How they never slow the game

1. **You arrive outside only when there is something new to see.** The map pin leads to the outside the first time, and once more when the hour has changed it (the table below). Every other time the pin goes straight in, as today.
2. **Leaving a room goes straight to the map,** never back through the outside.
3. **Double-clicking the door** on arrival walks straight in (as every exit already does), and arrival lines can be clicked away.
4. **Nothing outside is ever needed,** except at Bastos's house. No item, no gate, no clue anywhere else.
5. For Bastos's house: once the street door has been opened, the pin goes to the landing (the stairs down are one click away); once the flat has been opened, straight into the flat.

### 2.2 The hours

| Place | First state | Second state | Third state |
|---|---|---|---|
| Polícia Judiciária | I, late morning: white fog, lamps still lit | II, early afternoon: fog greyer, damper | |
| Washhouse | II and III, day: grey, steam white | IV, about 17:30 to 18:20: dusk, one lamp lit, steam gold | |
| Carmo | III, late afternoon: lilac fog, low light | V, ten past midnight: moon, long shadows, green under the door | (the tenth morning stays inside the nave, as now) |
| Sé | I, about noon: towers lost in fog | III, about 16:00: fog lower and yellower, towers half out | Thursday, just before nine: clear, long gold sun |
| Lacerda's shop | III, about 16:30: lamps on inside, street grey | | |
| Bastos's house | II, about 14:30: bright white fog | (III from old saves: the same, warmer) | |

Dusk is right for the washhouse in Chapter IV: Portugal kept Central European time in 1995, so the sun set at about twenty past six, which is Zé's turning.

### 2.3 Outside the Polícia Judiciária (`police_out`)

A heavy stone front, arms over the door, a flagpole with a flag nobody can see the top of, Rui's car half on the pavement.

| When | Id | Speaker | Line |
|---|---|---|---|
| 1st arrival, Ch. I ★ | alan_out_police | Alan | Rui asked me to ring. I've come in person. That ought to worry him. |
| Rui's car, Ch. I | narr_look_ruicar | Narrator | Rui's car, two wheels on the pavement, with a parking ticket under the wiper. It was issued by the police. |
| Rui's car, Ch. II | narr_look_ruicar_2 | Narrator | A second ticket has joined the first. They look quite settled. |
| Arms over the door | narr_look_pjarms | Narrator | The arms of the Republic, in stone. Under them stands a bucket, for whatever has been dripping off the Republic since the Tuesday before last. |
| Lit window | alan_look_pjwindow | Alan | Second floor, light on. That's Rui. He'd leave it on to sleep, if he slept. |

**The door** goes to the office.

### 2.4 Outside the washhouse (`lavadouro_out`)

Alfama steps, a low arch in a whitewashed wall, steam from a grating, a tin sign, a lamp on a bracket. No arrival line: Alan has one inside.

| When | Id | Speaker | Line |
|---|---|---|---|
| Steam, day | narr_look_steam | Narrator | The steam comes up through the grating, the fog comes down the steps, and they meet at the door like two old women who aren't speaking. |
| Steam, dusk | narr_look_steam_dusk | Narrator | The lamp has been lit over the arch, and the steam goes up through it gold. It is the only thing in the Alfama in a hurry to get off the ground. |
| Tin sign, day | narr_look_lavsign | Narrator | A tin sign from the city council: no shouting, no singing, no rinsing of fish. From inside come shouting and singing. |
| Tin sign, dusk | narr_look_lavsign_dusk | Narrator | The council's tin sign. This evening, for once, nobody is breaking it. |
| The steps ★ | alan_look_lavsteps | Alan | In the Alfama nothing is round the corner. It's up, or it's down, and either way you'll need a sit. |

**The arch** goes to the basins. (In Chapter IV Celeste is already on the quay, which is why it is quiet.)

### 2.5 Outside the Carmo (`carmo_out`)

The little square: the great pointed doorway with the roofless walls above it, the stone fountain under its canopy, the Republican Guard's barracks next door with a sentry box, bare trees.

| When | Id | Speaker | Line |
|---|---|---|---|
| Great door, day ★ | alan_look_carmodoor | Alan | Arch inside arch inside arch. It's the grandest front door in Lisbon, and all it keeps in is weather. |
| Fountain, day | narr_look_fountain | Narrator | The fountain in the square, under its little stone roof. The basin is dry. It has been dry since the morning the fog came in. |
| Barracks, day ★ | alan_look_barracks | Alan | The dictatorship surrendered in there, in nineteen seventy-four. The whole of Lisbon was out in this square. I was sixteen. I'd gone back to bed. |
| 1st arrival, midnight | narr_out_carmo_night | Narrator | Ten past midnight, and the square was empty, except for a parked car with its lights off and the small red end of a cigarette, where Inspector Mendonça was busy not being there. |
| Great door, midnight | narr_look_carmodoor_night | Narrator | The great door is open, by about the width of one priest. The light on the flagstones inside it is green. |
| Fountain, midnight | narr_look_fountain_night | Narrator | The fountain is full. Nobody has turned it on. The water is quite still, and it smells of the open sea. |
| Barracks, midnight | alan_look_barracks_night | Alan | No sentry. Somebody's sent him for a very long coffee. [beat] You're a terrible policeman, Rui. Thank you. |

**The door** goes to the nave (by day the Chapter III room, at night the Chapter V one). **Rui at midnight:** I recommend he stands out here, by the car, instead of inside the nave: "I'll be outside the gate" (rui_gate), "I didn't see you go in" (rui_nothing). His four recorded lines move with him unchanged; no new ones. See question 2.

### 2.6 Outside the Sé (`se_out`)

The west front: two square towers, the rose window between them, the deep door, the tram rails bending past the steps. In Chapter I Inês walks up with him and goes in ahead.

| When | Id | Speaker | Line |
|---|---|---|---|
| Towers, Ch. I | narr_look_setowers | Narrator | Two square towers, built to keep out armies. The fog has taken both of them, from the bells up, without a fight. |
| Towers, Ch. III | narr_look_setowers_3 | Narrator | The towers have come back as far as the louvres. Behind one of them something is moving about. It is either a pigeon or the bell-ringer. |
| Rose window | alan_look_rosewindow | Alan | The old one came down in bits, so they built this one out of the bits. [beat] I find that very encouraging. |
| Tram rails | narr_look_serails | Narrator | The 28 takes the corner by the cathedral with a scream that has been known to make atheists cross themselves. |
| 1st arrival, Ch. III (after the heist) ★ | alan_out_se_3 | Alan | Back at the scene of the crime. And this time I've come for the stairs. That's what guilt does to a man. |

**The door** goes to the museum. **Thursday:** the clear-morning painting is seen for about four seconds before the cloister: Alan crosses the empty steps with two coffees, a yellow tram goes by behind him, the shadow of the towers lies long and sharp. No line: the scene inside is already right.

### 2.7 Outside Antiguidades Lacerda (`antiques_out`)

A black and gold shopfront on a sloping Chiado street, one lit window, wet cobbles, people going by as shapes.

| When | Id | Speaker | Line |
|---|---|---|---|
| 1st arrival | narr_out_lacerda | Narrator | All the way down the street the cobbles shone with nine days of wet. In front of Antiguidades Lacerda, they were dry. |
| Window | alan_look_barometer | Alan | A brass barometer in the window, needle on 'Bom tempo'. Fine weather. It's either broken, or it's boasting. |
| Sign | narr_look_lacsign | Narrator | Gold letters on black glass: 'Antiguidades Lacerda. Estates bought. Discretion assured.' It does not say whose. |
| The door | alan_look_lacdoor | Alan | Very clean glass. I can see myself in it, and one of us looks like he wants to go home. |

**The door** rings its small bell and goes in. The dry stones pay off half a minute later, indoors, in the recorded lacerda_weather: "I never get wet, Senhor Sanches. It's a family gift." Alan says nothing about them outside: he hasn't met the man.

---

## 3. The passages under the Carmo (Chapter V, 00:15 to 00:25)

### 3.1 The state of things when he goes down

- **Alan has** the real tongue, Zé's knife, Tomás's lantern, the ledger (he has read its last page: "Vicente, let it go") and the magnifier and odds and ends. He has just heard Tomás's truth about 1955. Rui is outside, Tomás praying above.
- **Alan knows** Lacerda has Inês, that he drowned the others and that the bell must be rung backward. He **doesn't yet know** how Joaquim died, why he himself was spared, or that Lacerda wants his own father back; and nobody has yet pointed out that Bastos's rule about the hand on the bell means *his* hand. Nothing below touches those four: the cistern scene tells them.
- **Inês** hid the ledger under the cat. Lacerda took the Brotherhood's register of the drowned from the shop along with her (she had taken it home in Chapter I) and has been having her read it aloud: "Your assistant is reading to me. She has a lovely voice for dates." She is tied to the pillar, so he turns the pages.
- **Inês's game:** keep him talking, correct everything, say Alan isn't coming, and let whoever may be on the stair know what is waiting.
- **Lacerda:** perfectly polite, not fooled, in no hurry. He never says what he did.

**How the voices play.** Alan can walk throughout; nothing locks the controls. Each exchange starts as he enters, with captions labelled *Inês, far off* / *Lacerda, far off*. If he walks on, it stops at the next opening and the next room picks up a later moment. Voices are recorded clean and muffled by the engine: first room, mostly echo, only scraps in the caption; second, distant but clear; third, close. Their volume rises a little towards the far exit. No music in the first room, only drips; the cistern's low bed fades in through the second.

### 3.2 First room: the stair (`pass_stair`)

Below the grate: a steep, twisting stair of wet stone, opening into a low passage. Moonlight from the grate behind, nothing ahead. Leads on from the recorded alan_descend.

| When | Id | Speaker | Line |
|---|---|---|---|
| on arrival | narr_pass_stair | Narrator | The stair went further down than the church had ever gone up. |
| far off, broken by echo | ines_deep_1 | Inês | [far off, brisk, echoing] ...no... it doesn't say 'perished'... it says 'drowned'... if we're reading it, we're reading it... |
| far off | lacerda_deep_1 | Lacerda | [far off, calm, echoing] ...as you prefer... do go on... |
| then | alan_pass_1 | Alan | [whispering] I can't make out one word in five. [pause] But that's a correction. I'd know one anywhere. [breath] She's all right. |
| Soot on the wall | narr_look_soot | Narrator | A smear of lamp-soot runs down the wall beside the steps, too low for any man to have left it. |
| then (no joke) | alan_look_soot | Alan | [quietly] Tomás. Eleven years old, and his arm was getting tired. |
| Back up the stairs | alan_pass_back | Alan | Up there there's a church, a policeman and a tram home. [beat] Down, then. |

### 3.3 Second room: the old gallery (`pass_gallery`)

Wider, older, the arches rough and salt-white. On one wall, cut into the rock, a bell between two waves. A gutter runs along the floor towards the dark. A trail of footprints.

| When | Id | Speaker | Line |
|---|---|---|---|
| on arrival | narr_pass_gallery | Narrator | In the gutter beside him ran a thread of water, going the same way he was. When he stopped, it stopped. |
| distant, clear | ines_deep_2 | Inês | [reading aloud, distant] 'Manuel Gomes, pilot. António Reis, ship's boy, twelve years old.' [beat] You're not even listening. |
| &nbsp; | lacerda_deep_2 | Lacerda | [distant, courteous] I have it by heart. Shall I turn the page for you? |
| &nbsp; | ines_deep_3 | Inês | [distant, dry] You'll have to. You've tied my hands. |
| &nbsp; | lacerda_deep_3 | Lacerda | [distant, pleasantly] So I have. |
| &nbsp; | ines_deep_4 | Inês | [distant] All the Brotherhood down at the river, that All Saints', and not one Lacerda with them. Where were you? |
| &nbsp; | lacerda_deep_4 | Lacerda | [distant, mild] On higher ground. |
| then ★ | alan_pass_2 | Alan | [whispering] She's playing for time. She once made a footnote last a week. |
| The carved bell | narr_look_wallbell | Narrator | A bell between two waves, cut into the rock. Low down, at the height of somebody kneeling, the rock has been worn hollow. |
| then (no joke) | alan_look_wallbell | Alan | [quietly] The widows. [pause] Everything that's down here, and it started with somebody missing somebody. |
| Footprints | narr_look_prints | Narrator | The floor is wet from wall to wall, except for one line of footprints, which are dry. Beside them go a pair of heels, dug in at every step. |
| The gutter | alan_look_gutter | Alan | It's only water finding its level. [beat] I wish it would find somebody else's. |

### 3.4 Third room: the gate (`pass_gate`)

A short, straight corridor. At its end an iron gate, half open; beyond it green and gold light moves on the walls. **No narrator here.** The voices are close enough to touch.

| When | Id | Speaker | Line |
|---|---|---|---|
| on arrival, clear | ines_deep_5 | Inês | [clear, a little too loud] A whole Brotherhood, and only you turned up. I was expecting chairs. |
| &nbsp; | lacerda_deep_5 | Lacerda | [dry] Attendance has fallen off. It is a great deal to ask of people, waiting. |
| then ★ | alan_pass_3 | Alan | [whispering] Just him, then. She's counting heads for me. [beat] I'm putting her wages up. |
| &nbsp; | ines_deep_6 | Inês | [clear, scornful] Well, he won't come. He's late for everything. He was late for his own birthday, and I'd made a cake. |
| &nbsp; | lacerda_deep_6 | Lacerda | He will come. Ten minutes, I should think. [beat] You're shivering, my dear. It isn't long now. |
| then (no joke) | alan_pass_4 | Alan | [whispering, pause] It was a very good cake. |
| The gate | narr_look_ironbars | Narrator | An iron gate, rusted half open. It would take a cat. It would not take a bookseller, a lantern and two feet of bronze. |
| The gate, first try | alan_gate_hinge | Alan | [whispering] One push, and that hinge tells the whole cistern I'm here. |
| Lantern on the hinge, or the gate a second time | alan_gate_oil | Alan | [whispering] A drop of your lamp oil, Father. I'll owe you. |
| the gate swings, without a sound | lacerda_deep_7 | Lacerda | [softly, close] Hush, now. The water has gone quiet. [pause] It does that when there is company. |

**The one small obstacle** is the hinge: rust, and he is carrying an oil lantern. Clicking the gate twice does it for him, so nobody can be stuck. He is as quiet as a cat, and it makes no difference: Lacerda already knows, because of the thread of water in the gutter. The lantern stays lit and stays his.

### 3.5 Where it lands

`lacerda_deep_7` is the last thing before the fade. The cistern opens as it is now, not a word changed. He walks in, and Lacerda speaks first:

> **lacerda_joaquim**: "A single drop of seawater, on the heart. He said your name. I thought that was touching."
> **alan_fin_angry**: "You killed him."
> **lacerda_spared_2**: "The last Sineiro, and you never once came asking about bells. So I left you alone. I was grateful."
> **lacerda_ze** … **lacerda_demand** … **lacerda_font** … **lacerda_interrupted** … **lacerda_father** … **alan_father** …
> **ines_warn**: "Alan, the water rises every time that bell rings! Don't ring it his way!"
> **lacerda_quiet**: "Quiet, my dear."

It joins without a seam: he has just said there is company, so he is already facing the steps; he has heard Alan come and starts without a greeting. "Not one Lacerda with them… On higher ground" stays clear of his father (lacerda_father) and of the font. "You're shivering, my dear" prepares "Quiet, my dear". "You took your time" (ines_free) now answers "He's late for everything". After a death the game restarts in the cistern, as now: the passages are never repeated.

---

## 4. What existing material changes

| What | Change | Why |
|---|---|---|
| **alan_bastos_door** (recorded: "Police tape, and Ferreira's spare still fits.") | **Retired**, replaced by alan_bastos_door_2 | The only recorded line that would be untrue |
| `ROOMS.bastos.enter` | It no longer takes the spare; Dona Ofélia does | code |
| The grate in the night nave | alan_descend now leads to `pass_stair`, not the cistern | code; the lines before it stay |
| Rui at midnight | From the nave to the square (if you agree, question 2) | no line changes |
| The 00:10 clock | Set in the square instead of the nave | code |
| The notebook hint after the grate | alan_ch5_hint_grate must stop once he is below; two new hints take over | it would send him back up |

**Kept, and better for it:** alan_use_bkey ("Somebody up in Graça has a door that this opens. I'd still knock first."), ines_bastos_2 ("Ferreira has just handed us the key": they both believe it), narr_look_bastos_shelves ("Someone has been through them. Not to read."), alan_after_tape, every line of the flat and every line of the cistern.

---

## 5. Flags, gates, hints

| Flag | Set by | Opens |
|---|---|---|
| `bstreet_open` | The street door | The staircase; the pin goes to the landing |
| `bshell_seen` | Letter boxes | with the next, the right question |
| `bphoto_seen` | The theatre photograph | with the one above, the right question |
| `ofelia_met` | Arrival on the landing | Her menu; Inês's hints |
| `ofelia_won` | The right exchange | New key `bkey2` in, `bkey` out; the professor's door; her optional talk |
| `bastos_entered` (existing) | Entering the flat | The pin goes straight to the flat |
| `ofelia_after` | Her last three lines (needs `bastos_done`) | nothing |
| `out_<room>_<state>` | Seeing an outside in that light | The pin goes straight in from then on |
| `pass_1`, `pass_2`, `pass_3` | Each overheard exchange | It plays once |
| `gate_oiled` | The hinge | The cistern |

- **Chapter II still ends on `bastos_done`.** Nothing new gates a chapter.
- **Old saves:** one with `bastos_entered` or `bastos_done` never meets the puzzle (the flat stays open; Ofélia is at her door for a talk). One in Chapter III with the flat unvisited plays it as written, street door on the latch if he has no spare, and `ofelia_give` ends at "ruin the curtain." (the same recording, stopped early). A save already in the cistern is untouched.
- **Rooms:** passages count as church ground for the idle cigarette (never), and like the cistern take no manual save. Ofélia's stair may have the cigarette.

**Hints.** Inês on the spot (talk to her), and in the shop if they go back:

| When | Id | Speaker | Line |
|---|---|---|---|
| Outside, street door shut | ines_hint_bstreet | Inês | It's a door, Alan. You have a key with his name on it. I believe in you. |
| Landing, letter boxes not seen | ines_hint_bboxes | Inês | She hears a lie before it's told. Who learns to do that? [beat] He'd drawn something for her, on her letter box. Go and look. |
| Landing, photograph not seen | ines_hint_bphoto | Inês | A shell with a lamp in it. Now look at what she's hung by her door. At the bottom, by the feet. |
| Landing, both seen | ines_hint_ofelia | Inês | You know what the shell is. So tell her. And then stop acting, querido. She can tell. |
| Shop, Ofélia met, no key | ines_hint_ofelia_shop | Inês | The old lady in Graça has the key, and we haven't earned it yet. Back up that hill. |
| Notebook, in the passages | alan_hint_passage | Alan | [whispering] Towards the voices. Inês would say it's the first straight line I've ever walked. |
| Notebook, at the gate | alan_hint_gate | Alan | [whispering] What does Inês do with a stiff hinge? Oil. [beat] And what's a lantern full of, Alan? |

---

## 6. Counts

| Voice | Lines | Characters spoken | With delivery tags |
|---|---|---|---|
| Alan | 44 | 3163 | 3478 |
| Narrator | 29 | 3616 | 3616 |
| Dona Ofélia (new) | 24 | 2533 | 2792 |
| Inês | 16 | 1230 | 1389 |
| Lacerda | 7 | 340 | 461 |
| **Total** | **120** | **10882** | **11736** |

**Voices to find:** one, Dona Ofélia. **Art:** 11 room paintings and three more for the hours, one character with about six frames, one item icon (the new key, a plain modern latchkey).

Rooms: `bastos_out`, `bastos_stair`, `bastos_landing`, `police_out`, `lavadouro_out`, `carmo_out`, `se_out`, `antiques_out`, `pass_stair`, `pass_gallery`, `pass_gate`: **11 rooms**. Lights that need their own painting rather than a grade: the washhouse at dusk, the Carmo at midnight, the Sé on Thursday. The rest (Judiciária II, Sé III) can be graded from the first.

---

## 7. Summary

**Bastos's house.** Ferreira's spare opens the street door and nothing else: the firemen chopped the professor's lock out on Saturday, and the new key belongs to the neighbour, Dona Ofélia Quintas, 79, forty-one years a prompter in the revue theatres, in a housecoat cut from a curtain. She has turned away three liars since Saturday and turns away Alan's two best attempts. A little drawing by the professor on her letter box and a theatre photograph by her door tell the player what she was; once Alan has understood that, she asks him to say one thing nobody wrote for him, and he tells her about the list. She trades him the key for the old one, and tells them to put everything back on its shelf. Later, if asked, she has heard more than she knows; and when they have played the last tape, she has one question.

**The outsides.** Five places get a front: the Judiciária with Rui's ticketed car, the washhouse with its ignored sign, the Carmo with a fountain that is dry by day and full at midnight, the Sé with its towers lost and then half found, and Lacerda's shop, in front of which the street is dry. Each has three or four looks, changed only where the hour changes them. You arrive outside when there is something new to see; otherwise the map takes you straight in.

**The passages.** Alan goes down alone with the lantern through three rooms. In the first he can't understand a word but recognises Inês correcting somebody; in the second she is reading the register of the drowned while Lacerda turns the pages for her; in the third she tells Alan, without seeming to, that Lacerda is by himself. He finds the soot a boy's lamp left in 1955, the hollowed rock where widows knelt, one line of dry footprints, and a hinge that wants oil. He makes no sound at all, and Lacerda hears the water go quiet. The cistern then begins exactly as it does now.

---

## 8. Open questions

1. **The neighbour as written?** A theatre prompter, won by the truth. *Recommend yes.* Her name is a joke with a shadow (Ofélia: Shakespeare's, who drowned, and Pessoa's sweetheart). If you would rather not have a drowned name in the house, she can be Dona Zulmira, at the cost of the three name lines.
2. **Rui outside the Carmo at midnight instead of in the nave?** *Recommend yes:* his recorded lines all say he is outside, and it gives the square somebody in it. The cost is moving one figure to a new painting.
3. **Alan says "I'm frightened"** to a stranger in Chapter II. It is the first time he admits it. *Recommend keeping it:* it is what opens the door, and it makes the last tape ("Find the Sanches boy") land harder. The softer version is "I'd like to know why, and I think he knew."
4. **How did Lacerda get in, if the only way is Tomás's grate (`docs/LORE.md`)?** The game has never said, and showing his footprints may make players ask. *Recommend leaving it unsaid:* the prints simply go ahead of Alan. If you want an answer, a side passage in the gallery with the dry prints coming out of it would do it without a word, but LORE.md must then change.
5. **The Taberna.** `docs/STORY.md` calls the night visit optional, but the code opens the Carmo only after it (`amalia_night`). Nothing here depends on it. *Recommend* leaving the code and correcting the document.
