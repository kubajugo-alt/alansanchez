# Alan Sanches: The Drowned Bell
## Full-game QA and creative review — 23 December 2026

**Target:** https://alan-sanchez-drowned-bell.netlify.app/  
**Verdict:** **Complete and genuinely promising; playable beta, not yet polished commercial release.**  
**Status:** All five chapters and the full epilogue completed through the on-screen *The End / Alan Sanches will return / Play again* card. Separately, a technical walkthrough passed 148 scripted steps in 882 seconds (14m 42s), with final result `{"won":true}`.

### Executive assessment

The game has an unusually strong literary voice and its atmosphere is far more distinctive than its technical presentation. Its best assets are Lisbon itself, the historical mystery, the interlocking family clues, and the relationship between Alan and Vasco. The bell puzzle ultimately rewards knowledge obtained organically across the investigation. The restored city's morning light and the quiet final encounter at the Sé are a particularly satisfying visual and emotional payoff.

The biggest gap is not another puzzle or another location. It is the interface and sprite presentation. I recommend fixing the notebook's inaccessible text, the scene/inventory layout shift, object hitboxes and double-sprite animation before adding content. The finale is playable without relying on sound, but it contains input friction, a stale time HUD, and a key choice around Zé's intimacy that warrants an explicit author decision. Preserve the queer story and the personality of the writing; improve its delivery rather than turning it into a generic adventure.

**Register:** 23 distinct findings: one P1 (access to critical notebook text), 7 P2 (animation, layout, hotspots, chronology, agency, accessibility and input handling), plus minor issues and suggestions. No P0 or proven irrecoverable softlock on the completed route. The authoritative counts and classifications are in the structured register and generated summary below. Not every finding is a defect; design concerns and unverified hypotheses are separately marked.

**Release gate:** do not call this fully tested across platforms or audio. A desktop player-path pass is not equivalent to a release certification. Fix P1 and P2 confirmed defects, run blind-player, mobile, keyboard, sound and failure-state passes, then reassess.

## 1. Test methodology and evidence boundaries

- **Build:** public Netlify deployment as displayed on 23 December 2026. No repository checkout/commit hash was available during the visible replay. Do not equate this with a specific tagged release.
- **Environment:** desktop Chrome in the cloud browser, 1363 × 936 visible viewport (letterboxed scene). Normal text medium; full motion; discreet content; tips on. During finale music and voices were toggled off, effects volume set to zero, visual effects set to Light. No game code or production data was modified.
- **Run A:** separate technical end-to-end pass: 148 successful checks through the completed epilogue, 882 seconds, won true. Includes selected negative actions and optional night taberna. Attached step log provides reproducibility, not a human playtime measurement.
- **Run B:** normal-game-speed, visible-interface replay of all chapters and epilogue. Read dialogue, watched chapter cinematics and selected optional scenes, used inventory, clues and visible controls. Some dialogue was clicked forward after reading. Because the earlier technical route was known, this is a **guided/replay player assessment, not an independent blind first run**. No artificial acceleration of the normal UI.
- Replay began 17:53 UTC; chapter I complete before the 19:03 milestone, chapter II confirmed 19:03, chapter III 19:23, IV 19:32, end reached before 19:51. The elapsed session included maintenance interruption, recovery, tool/observation overhead and reporting; it is **not active human playtime** nor a reliable per-puzzle timing metric.
- Manual save and load verified at earlier chapter checkpoint; save-to-file downloads at III, IV and before finale verified. Browser maintenance interruption recovered via Continue/Load. No loss conclusively attributed to game. Export/import round trip and corrupted-save handling remain untested.
- Browser error log at end: recent errors inspected were from the browser extension, not demonstrated application errors. No conclusion that game console/network were clean across the entire run. No FPS, memory, bandwidth or asset decode profiling performed. 
- Audio: visual playback, caption and settings coverage only. No listening capability for perceptual evaluation (mix, pronunciation, performance, music and SFX quality). Score those N/A. No fabricated audio recordings, precise frame times, or hardware measurements.
- Desktop, one browser, one observed viewport. Touch/mobile, browser matrix, true offline, full keyboard completion, full explicit content mode and all failure/choice branches remain untested. 
- Evidence consists of actual browser screenshots/AX states observed during play, the dated observation log, technical step log and checkpoint files. Screenshots were observed in the live browser activity but separate screenshot files/recordings are not available in this package; do not infer missing evidence. The final live tab was preserved at The End. 
- This report is a direct review of the deployed game, not a repository audit. Claude should identify the exact code/asset causes and reproduce against its current commit before editing.

## 2. Chapter-by-chapter diary and visual assessment

| Chapter / scene | What worked | Friction or criticism |
|---|---|---|
| Opening / Livraria Sanches / Alfama | Distinct bookish character, warm interiors versus oppressive fog, clear investigative hook, cat and mundane props establish ordinary life. Early object inspection and inventory teach the game vocabulary. | Ledger wraps encoded groups awkwardly. Cursor/hints are useful but interactions should be obvious without overlays. |
| I — Judiciária | Police bureaucracy, Rui's dry delivery, evidence sketch is a convincing nonviolent loophole; notebook ties evidence into next step. | Occasional visual overlap and repeated clicks. Earlier evidence-puzzle difficulty was not reproduced in completed runs; track as regression candidate rather than confirmed blocker. |
| I — Sé museum / excavation cloister | Casting pit, archaeology and the foundry mark introduce the historical puzzle chain naturally; Vasco feels like a person rather than a quest dispenser. Key-toss mini interaction adds variety. | Hotspot mismatch reproducible; ghosting undermines the presentation. Intentionally failed toss and recovered successfully. |
| I — Taberna | A local sense of community, drink and song connect the mystery to memory and grief. Full fado cinematic viewed. | Cannot judge actual fado quality or voice recordings; pacing could favor a replayable song and accessible recap. |
| II — Judiciária / Lavadouro | Coffee-and-drawer puzzle, local lore and the 1955 file connect the investigation to previous deaths. Lavadouro's wet masonry, fog, birds and women make it feel lived in. Celeste is memorable. | Sheet hitbox sits on tank rather than cloth; Alan blocks Rui; sprite ghosting. Some backtracking needed before newspaper/notebook comparison. |
| II — Ferreira clock shop | Repair log, key, clock code and vitrine supplies create a coherent clue cascade. | Need stronger spatial feedback for close-ups; exact clock visual consistency audited more visibly later in antiques. |
| II — Prof. Bastos flat | Warm academic room, worldly maritime relics, eight-object matching, tactile reel threading. Tape captions are particularly valuable: rules establish object control, promise, renunciation, gift, collector and families. Inês helps synthesize clues. | Blank relic slots during initial loads, repeated modal exits, Play-before-threading exits close-up; actual Sea notebook text overflows with key clue inaccessible. Matching contains repeated pauses for lectures. |
| II → III | Comparing newspaper deaths to tides gives a satisfying deductive breakthrough; table highlights two-minute gap. | Clue combination initially rejected until Celeste discussion flag acquired; clearer gated feedback would help. |
| III — Carmo | Outstanding church background, playable holy-water/magnifier clue, 1955 ledger and cipher reward paying attention. Father Tomás's eventual emotional payoff is earned. | Very visible double heads/brooms during priest pose changes. Wrong cipher recoverable; wrapped encoded line, though cipher screen full text works. |
| III — Chiado antiques | Lacerda, the music box and stopped clocks foreshadow the antagonist and victims. The swap makes conceptual sense after Abílio/Vasco explain the original and twin. | Clock faces contradict labels; case prop shape/material contradicts genuine description/icon. Static art needs a consistent prop bible. |
| III — Sé bell tower and cloister | Notebook communication with hearing-impaired Abílio is thoughtful. Inscription chronology supports finale. Vasco's loan, apology and boundaries make the romance believable. | Map pins overlap; four bell close-ups reuse same artwork with different text and dismiss automatically. |
| III — Duarte branch | Accepted optional branch; discreet scene, song, lyrics reward and Inês/Duarte exchange. Different route from technical decline. | Long song no visible skip; comic detour undermines timed urgency. |
| IV — harbor and Maria Fé | Fog, wet timber, lamp, seagulls and fishermen make compelling atmosphere. Celeste's knot advice provides fair second attempt. Zé's gruff-to-vulnerable transformation and mother's photo carry emotional weight. | Harbor clock disagrees with HUD. Cabin hammer hotspot off painted hammer; Alan/Zé overlap; old/new poses show multiple arms. Explicitly decide whether Zé intimacy is canon or optional. |
| IV — cabin rescue | Hammer refusal, bronze solution, time jumps 18:20 → 18:25, success narration; Zé survived, knife and sardine acquired. A good payoff to collective clues. | The clock is milestone-driven as observed rather than obviously a real countdown. Tile particles have flat geometric appearance. Zé scene after rescue is rather long, and relationship decision lacks a visible choice. |
| V — night bookshop | Excellent transformation of familiar room: absence of Inês, blinking answering machine, cat/sardine and last ledger page. Rui and Vasco calls establish stakes and vulnerability. Captions clearly rendered and readable in the dark. | Interaction gaps can consume item/click input; night background is atmospheric but some critical props very dark. |
| V — Carmo midnight | Returned to dramatic blue moonlight, open grate and lantern; priest's confession recontextualizes grandfather and advances Alan's emotional arc. | Export and inventory expansion clip HUD; setting and save toast overlap clock. |
| V — cistern | Inês isn't merely rescued: she illuminates marks and contributes to the solution after the wave attack. Glowing progress marks and waterline provide non-audio feedback. Culprit's grief and misuse of inherited promise make thematic sense. The correct reverse order succeeds and water recedes. | Character overlapping mark intercepts click (Bastos), needed to reposition Alan. Repeated selections needed after trailing speech. Gold hotspot markers overlap. Flat wave graphics versus painterly room; fixed 00:10 visual timer. No discrete real-time countdown observed. |
| Epilogue | Viewed in full, including bright Lisbon, Rui's file, Inês writing, music box returned, Celeste/Zé, Abílio, clocks, Alan calls his mother, Thursday reunion, actual clapper handover and the reserve scene with Vasco. Final title explicitly reached. Strong emotional progression from jokes to sincerity. | HUD remains 00:10 across daylight and final title, including covering the top bookshop caption. A further ghosted Alan/Vasco transition in the climax undermines an otherwise affecting conclusion. Epilogue feels long but intentional. |

## 3. Significant puzzle assessment

The objective/clues and reasoning are recorded below with player experience and recommendations. Difficulty estimates reflect design judgment, not a blind solve time. The technical sequence confirms the route separately.

| Puzzle / objective | Clue chain and expected reasoning | Observed outcome / fairness / improvements |
|---|---|---|
| Desk & ledger | Sugar tin key, lamp and grandfather desk; use familiar shop objects. | Technical pass; early light onboarding. Easy/moderate. Make selected state and target intuitive. |
| Evidence sketch | Rui's list, Teixeira, notebook/evidence bag; record evidence not steal it. | Later normal and technical pass; earlier issue not reproduced. Medium. Give explicit feedback when notebook cannot be used. |
| Casting pit & toss | Foundry marks, mould fragments, Vasco conversation, key interaction and distraction. | Failure/retry worked; varied interaction. Medium. Align cloister hitbox and clarify retry prompt. |
| Fado / witness | Obtain coins and drink, ask Amália about Joaquim and song. | Technical pass and full cinematic. Moderate. Preserve local atmosphere and offer reprise/skip only after first view. |
| Police drawer | Examine seam with magnifier; use coffee to create access to 1955 file. | Technical pass. Medium, imaginative; hint should help players link seam to action without spoiling it. |
| Laundry/lore | Wrung sheet → trust → river, tile and past deaths. | Normal pass; repeat refuses politely. Medium. Fix physically mismatched cloth hotspot. |
| Ferreira clock code | Oil lamp lights repair book, key opens tide clock, extract 0312 and use drawer lock, board spares lead to vitrine/Bastos. | Technical pass. Medium. Clear tags and contrast; record reason, not just code. |
| Bastos relic shelf | Match eight objects to named cultural texts: shape, place and lore. | Wrong pair then correct eight accepted; key obtained. Medium/hard but fair with hover reading. Retain unsuccessful attempt and feedback, preload art, make labels available on touch. |
| First tape | Key opens case, thread reel via physical close-up and Play; key rules conveyed. | Empty Play refusal, then threading pass. Moderate and tactile, but unnecessary modal exit. Captioned even with voices off. |
| Final tape | Rose label + Iemanjá offering boat hides last reel. | Both routes recovered, threaded and played. Medium. Notebook clipping threatens clue recall; fix DB-001 first. |
| Tidal pattern | Rui's newspaper, Ferreira's clock, Celeste's tide lore → combine with notebook. | Correct comparison recognized two-minute offset. Medium. Initially gated; tell player what evidence category is missing. |
| Weeping stone/cipher | Holy water and magnifier reveal cipher clue; use ledger and seven-right turns. | Wrong attempt rejected; correct solution opens readable plaintext; fair medium. Do not split words in encoded groups. |
| Antiques / genealogy | Examine authentic tongue, tagged clocks, photo, music box; use tags and family names. | Technical and normal route through. Medium. Visual clock and prop mismatch can mislead players. |
| Bells and reconstruction | Four historic dates; 1611 Ferreira, 1648 Bastos, 1702 Coutinho, 1739 Sanches. Read reverse chronology, record in notebook. | All four read in both routes; compelling long-term setup. Medium. Give distinct close-ups and user-controlled dismissal. |
| Clapper swap | Abílio explains unconsecrated twin; Vasco loans it; obtain access to vitrine after distracting Lacerda. | Genuine clapper acquired, equivalent twin left; robust narrative chain. Medium. Improve prop visual consistency and explicit inventory names. |
| Harbor knot | Knock on hatch, try mooring line, Celeste gives hint, attempt again. | Passed, but may need extra clicks after pending dialogue. Easy/medium. Show when action is in progress. |
| Rescue Zé | Compare tide chart and mother's recorded event; tile heavy and resistant to ordinary hammer; use genuine bell tongue. | Hammer bounced; successful rescue at 18:25; correct inventory rewards. Good medium synthesis. Clarify time model and ensure wrong attempts permit recoverable play. |
| Night bookshop / contact | Sardine entices Pessoa off genealogy ledger; play answering machine, call Rui and Vasco via contact card. | Passed all; pet payoff is fair and charming. Easy-medium. Improve clickable machine visibility and semantic affordances. |
| Father Tomás / lantern | Confession reveals what happened in 1955 and provides lantern; open grate. | Passed, checkpoint saved at 00:10, no missing prerequisites on tested route. Easy. Protect emotional beat. |
| Cistern | Ledger confrontation, release Inês, lantern illuminates names, prepare fictional ritual, apply marks last-to-first. | All four marks passed, lit in cyan; wave attacks and waterline operate visually; Alan intercepted Bastos target once, reposition worked. Hard intellectually, moderate mechanically. Improve mark hitboxes and visible selected-item state, ensure captions/control remain available. No timed failure threshold verified. |
| Epilogue | Correct reverse sequence breaks curse; city returns to ordinary life and Alan makes relational commitments. | Both runs completed; normal replay read culprit resolution, epilogue, credits. No need for more puzzles after climax; hide dormant clock during ending. |

## 4. Category review and scorecard

Scores are provisional expert judgments from observed desktop game, not benchmark measurements. 10 = exceptional within genre, 5 = noticeably compromised, 0 = unusable, N/A = insufficient evidence.

| Category | Score | Justification |
|---|---:|---|
| Graphics | 8 | Painterly background richness, strong lighting and local texture; inconsistent individual props, collision, nonpainted overlays and sprite compositing reduce finish. |
| Art direction | 9 | Distinct Lisbon visual language, church/river/fog motifs, warm interiors and bright dawn payoff; cohesive period mood rather than generic game art. Historical details not independently researched. |
| Animation | 5 | Gesture variety and interactions exist, but duplicated/translucent poses, registration drift and overlapping actors recurring throughout. Cinematic stills work better than sprite motion. |
| Music | N/A | Fado scenes and lyrics/captions observed; actual music, quality, transition and loop could not be listened to. |
| Sound effects | N/A | Effects volume control and visible effects verified; playback, mix, sync, footsteps/bell/ambience perceptual quality not tested. |
| Voice acting | N/A | Speaker/caption system readable; pronunciation, performance, voice consistency, intelligibility and mix not tested. |
| Narrative | 8.5 | Layered family mystery, rules introduced before payoff, ending underlines ordinary life, humor and grief. Some long exposition and ambiguity around time and optional intimacy. |
| Characters | 9 | Alan's personality and sexuality are integrated with his relationships and deductive gameplay; Inês has initiative; Vasco has boundaries and agency; supporting cast distinctive. Zé choice should be clarified. |
| Puzzle design | 8 | Varied deduction, inventory combinations, documentary clues and mechanical interactions converge in finale. Some modal/hitbox friction, gates and notebook readability. |
| Gameplay | 7.5 | Complete route and wrong-action recovery verified; exploration and narrative reinforce each other. Input locks, pacing and backtracking reduce smoothness. |
| UX | 6 | Attractive interface, inventory, tips, maps, notebook and controls; layout shift, missing visible close affordance, overlapping hints and incorrect target hitboxes need an integrated fix. |
| Accessibility | 5.5 | Color-coded captions, named speaker narration, text/motion settings, and sound-independent final puzzle promising. Critical text clipping, color reliance, nonsemantic generic hotspots, no verified keyboard-only/touch path limit certification. |
| Technical stability | 7 (desktop only) | Two successful complete runs, negative cases and manual save/load/export. Cross-browser, performance, offline, autosave corruption and real-time failure paths not verified; no universal stability rating. |

**Narrative/editorial note.** Alan's growth is convincing precisely because he is witty and emotionally defensive at the start, then gradually chooses to be present rather than to evade. The Thursday arc and final quiet kiss are stronger than an exaggerated heroic finale. Zé and Duarte can express attraction without making sexuality a punchline; however, where the game presents intimate events as gameplay outcomes, clarify what player agency actually means. Do not remove the queer material, conflate it with a bug, or replace it with generic dialogue. Inês's contribution to the solution and research is a strength worth amplifying. The historical accuracy of specific 1754, 1955, and 1995 references was not independently checked; commission a Portugal/period review if commercial release requires fidelity.

**Animation priorities.** First correct doubled bodies, anchoring and layer order across the common renderer; then refine individual walks, contacts, prop handover and water. A cinematic slideshow is an intentional style, but when the player controls a moving sprite, responsiveness and unambiguous silhouette matter more than a soft blend. Preserve the most beautiful still illustration assets.

**Sound-specific follow-up.** On a physical listening setup, record opening, fado, Bastos tapes, phone/answering-machine scenes, harbor, the cistern's four tones and final "un-ring", dawn and credits. Check caption timing and whether non-verbal cues are represented in text or visual state. Compare all volume sliders, mute state and scene transitions; measure peak/clipping and verify no stale or overlapping sound after skip/save/load. Verify Portuguese names and accents with a fluent reviewer. No subjective listening score should be added until that pass actually happens.

## 5. Detailed register (all findings)

The separate CSV and JSON carry exact repro steps, expectations, current observations, frequency, evidence references, cause hypotheses, fixes and acceptance tests. The same records are reproduced below for use in Claude without additional files.

**Authoritative severity totals:** P0: 0, P1: 1, P2: 7, P3: 12, P4: 3 (includes design concerns and unverified hypotheses, not just confirmed defects).

### DB-001 — P1 · UI/accessibility
**Classification:** Confirmed defect  
**Where:** II — Notebook, The Sea  
**Condition:** Both Bastos tapes read; medium text; 1363×936 desktop  
**Repro:** Open Notebook → The Sea; read to bottom; scroll down.  
**Expected:** Every clue is visible or reachable by paging/scrolling.  
**Actual:** Last entry extends below parchment; wheel scrolling did not recover it. The DOM contained the missing passage.  
**Frequency:** Reproduced on replay  
**Player impact:** A core clue about the Sanches boy and the bell can be missed; especially serious for players relying on text.  
**Evidence:** Replay notes, Chapter II, ~18:57 UTC; visible cut-off versus full DOM.  
**Possible cause (not confirmed):** Fixed-height content or missing overflow/pagination; verify in code.  
**Recommendation:** Paginate or scroll notebook content; keep navigation anchored; test all text sizes.  
**Acceptance:** Full final entry accessible at medium/large text and small viewport; no content hidden; keyboard/touch scrolling works.  
**Effort:** M

### DB-002 — P2 · Animation/compositing
**Classification:** Confirmed defect  
**Where:** I–V and epilogue — Alan, Inês, priest, nun, Celeste, guard, Vasco, Zé, Lacerda  
**Condition:** Full motion; ordinary walk/idle/dialogue poses  
**Repro:** Observe sprite pose changes during talking, walking, turning or sweeping.  
**Expected:** One coherent silhouette per character; no duplicated anatomy during transitions.  
**Actual:** Repeated translucent old/new poses overlap visibly; priest displays two heads/brooms; Zé has overlapping arms; Alan and Vasco double in the epilogue.  
**Frequency:** Repeated across many scenes  
**Player impact:** Breaks illusion of movement; especially distracting in the intimate and dramatic scenes.  
**Evidence:** Replay notes; IV cabin gesture, V harbor/cistern, epilogue cloister observed directly.  
**Possible cause (not confirmed):** Cross-fade between differently registered full sprites; plausible, not source-confirmed.  
**Recommendation:** Use one active pose or cut on a stable pivot; register feet/head; short transitional frames only if silhouettes remain coherent.  
**Acceptance:** Screen recording at native frame rate shows at most one coherent sprite per character for walking, idle, talking, gestures and ending poses.  
**Effort:** L

### DB-003 — P2 · UI/layout
**Classification:** Confirmed defect  
**Where:** I–V — inventory, close-ups, overlays  
**Condition:** Medium text; inventory expanded  
**Repro:** Open bag in a normal scene or hover lower edge during document/narration; compare with closed bag.  
**Expected:** Bag does not move interactive world or obscure controls/captions.  
**Actual:** Scene shifts upward; top buttons/clock can disappear beyond letterbox; close-up title/close affordance clipped; narration may be covered by bag.  
**Frequency:** Repeated, including IV tide table and V finale save export  
**Player impact:** Important text, controls and hitbox positioning become unpredictable.  
**Evidence:** Replay notes; tide table screenshot at 18:05 shows no visible close button; export before finale exposes hidden top bar.  
**Possible cause (not confirmed):** Inventory allocated within scene transform rather than independent overlay; verify layout.  
**Recommendation:** Use independent safe-area overlay or fixed game viewport; reserve caption layer; close button remains in view.  
**Acceptance:** Opening/closing inventory keeps world anchor and clickable targets consistent; all dialogue/close controls remain visible at every supported size.  
**Effort:** M

### DB-004 — P2 · Input/hotspots
**Classification:** Confirmed defect  
**Where:** I — Sé cloister; II — Lavadouro; IV — Cabin; V — cistern  
**Condition:** Hotspot overlay enabled; relevant sequence active  
**Repro:** Compare highlighted target to painted object; in finale hit Bastos mark while Alan stands on top of it.  
**Expected:** Hotspot matches art; puzzle targets remain selectable when avatar overlaps.  
**Actual:** Cloister hotspot discrepancy reproduced; Celeste sheet marker is on tank front far from cloth; cabin hammer marker sits over jars, not painted hammer; Bastos mark click intercepted by Alan and returned irrelevant reply; repositioning Alan allowed strike.  
**Frequency:** Multiple locations; Bastos workaround reproduced  
**Player impact:** Player may correctly deduce solution but click the wrong target or think solution invalid.  
**Evidence:** Replay notes; IV cabin 18:20 hammer marker; V two marks lit, correct Bastos click produced unrelated response.  
**Possible cause (not confirmed):** Art/hitbox coordinate drift and character hit-testing precedence; verify.  
**Recommendation:** Align hotspots to art; prioritize active puzzle mark over avatar during item use; add generous touch targets and distinct labels.  
**Acceptance:** Clicking painted objects works without hotspot hint; all four finale marks work even when Alan occupies them; no irrelevant avatar response.  
**Effort:** M

### DB-005 — P2 · UI/chronology
**Classification:** Confirmed defect  
**Where:** IV — map/harbor; V — cistern and epilogue  
**Condition:** Complete Chapter III and travel to harbor; then finish game  
**Repro:** Compare HUD, printed map and clocks to narrative; watch epilogue through end.  
**Expected:** One consistent time source; hide HUD during montage or show appropriate story time.  
**Actual:** Map 17:15 vs HUD 17:20; harbor face differs from 18:25; cistern HUD stays 00:10 through the entire ritual, daylight, Thursday and The End. It covers the first line of the bookshop epilogue caption.  
**Frequency:** Repeated; definite epilogue overlap  
**Player impact:** Undermines tide puzzle credibility and spoils ending composition; obscures text.  
**Evidence:** Direct screenshots: IV harbor at 18:25; V dawn and Abílio nine o’clock still 00:10; Inês writing caption overlapped; end screen with 00:10.  
**Possible cause (not confirmed):** Persistent HUD / static painted clock art; verify.  
**Recommendation:** Render time dynamically where relevant; suppress HUD in all noninteractive ending panels and reflow captions.  
**Acceptance:** All visible time indicators agree where meaningful; no clock or controls on final montage/end card; captions unobscured.  
**Effort:** S/M

### DB-006 — P2 · Narrative/player agency
**Classification:** Design concern  
**Where:** IV — Zé cabin; later Celeste and epilogue  
**Condition:** Discreet content setting; Vasco relationship established  
**Repro:** Rescue Zé, allow mandatory dialogue to progress; observe implied intimacy and later comments.  
**Expected:** Clearly distinguish cinematic canon from optional player choice; if optional, offer an explicit affirmative or decline path.  
**Actual:** Alan acknowledges interest in Vasco; Zé tells him to go home to him, yet the subsequent scene implies intimacy with Zé without a visible decision. Later Celeste jokes and epilogue treat it as having happened.  
**Frequency:** Observed once in normal UI replay  
**Player impact:** This is a substantial character decision, not a bug merely because the protagonist is queer. A player may feel denied agency; timing undercuts urgency.  
**Evidence:** IV at 18:25 and V epilogue confirmed.  
**Possible cause (not confirmed):** May be intentional canonical character beat; not established as flag error.  
**Recommendation:** Decide whether canonical or optional. If optional, add clear consent/decline and branch downstream dialogue while awarding critical objects on both routes. If canonical, make Alan’s affirmative choice unmistakable and clarify content mode.  
**Acceptance:** Both intended routes are narratively coherent, no accidental consent implication, same mandatory rewards; epilogue reflects selected path.  
**Effort:** M

### DB-007 — P2 · Accessibility/input
**Classification:** Design concern  
**Where:** Global; finale — marks and inventory  
**Condition:** Desktop, normal play  
**Repro:** Inspect accessibility tree; use Tab through controls; open H hotspots; inspect finale marks.  
**Expected:** All essential actions should be reachable by keyboard focus and have accessible names and state.  
**Actual:** Menu buttons and text appear in tree; scene targets are generic labels, not buttons; inventory item names are generic (only Notebook Read exposed as button). Full keyboard-only completion not demonstrated.  
**Frequency:** Structural observation; full keyboard path untested  
**Player impact:** Players with motor or vision impairments may be unable to complete point-and-click puzzles using keyboard alone.  
**Evidence:** DOM/AX snapshots throughout; finale mark list text only.  
**Possible cause (not confirmed):** Canvas-like scene / manual pointer hit-testing, plausible.  
**Recommendation:** Expose semantic focusable hotspot/item controls, descriptive selected states, focus management and live feedback; keyboard-only regression.  
**Acceptance:** Complete all five chapters with keyboard only and screen-reader labels, including marks and close-ups.  
**Effort:** L

### DB-008 — P2 · UI/pacing
**Classification:** Confirmed defect  
**Where:** III–V transitions and timed finale  
**Condition:** Captions and tips on, voices off  
**Repro:** Advance speech after reading, then select item or click target immediately after a line disappears.  
**Expected:** Player can tell when input is locked; selected item remains selected or explicit failure shown.  
**Actual:** Blank gaps between lines look idle; clicked lantern/mark while follow-up narration was pending; selection/click consumed or interpreted differently; repeat required. No clear busy indicator.  
**Frequency:** Repeated in IV/V, not a hard lock  
**Player impact:** Makes correct actions seem ineffective, especially at escalating climax.  
**Evidence:** IV hatch/rope/Celeste; V lantern retry and Coutinho retry; eventual success.  
**Possible cause (not confirmed):** Concurrent dialog/hover/action state race or interaction lock with no affordance; needs code inspection.  
**Recommendation:** Separate dialogue-advance input from world clicks; show busy cursor/advance prompt; prevent silent loss of intent.  
**Acceptance:** Predictable after reading: click-to-advance never activates world; once dialogue ends, first valid selection/target works.  
**Effort:** M

### DB-009 — P3 · Visual occlusion
**Classification:** Confirmed defect  
**Where:** II — police; IV — cabin; V — cistern  
**Condition:** Normal walk toward NPC or target  
**Repro:** Talk to Rui; take tile; stand near bell marks.  
**Expected:** Characters stand naturally apart and remain readable.  
**Actual:** Alan overlaps Rui and Zé, and on bell platform masks lettering. Some feet stand at questionable edges / characters appear to float or pass through scenery.  
**Frequency:** Repeated  
**Player impact:** Reduces scene legibility, blocks portrait/mark visibility; mark click issue separately DB-004.  
**Evidence:** Replay notes, IV cabin screenshot after tile pickup, V bell platform.  
**Possible cause (not confirmed):** Approach anchors and z-order not scene-specific; verify.  
**Recommendation:** Define conversation stand points, avoid NPC collisions, correct foreground masks and contact shadows.  
**Acceptance:** All scripted approach positions keep faces and clues visible; no clipping or foot placement across rails/pits.  
**Effort:** M

### DB-010 — P3 · Graphics/continuity
**Classification:** Confirmed defect  
**Where:** III — Antiguidades Lacerda, Sé, inventory  
**Condition:** Inspect genuine tongue and replica  
**Repro:** Compare case art, inventory icons and dialogue descriptions.  
**Expected:** Clapper and twin appear physically the same style, with distinct identifiers; genuine matches its described patina.  
**Actual:** Case painted as gold cylindrical shape; genuine described green/salt-encrusted, icon bulb shaped. Twin and genuine use nearly identical icon.  
**Frequency:** Observed on replay  
**Player impact:** Confuses a central swap puzzle; inconsistent prop bible.  
**Evidence:** Chapter III replay notes, antiques case and inventory.  
**Possible cause (not confirmed):** Art variants not synchronized.  
**Recommendation:** Create consistent master asset for both, show subtle documented differentiator; retain textual identifier.  
**Acceptance:** Case, close-up, inventory, rite and epilogue depict same clapper form; twin is meaningfully distinguishable when inspected.  
**Effort:** M

### DB-011 — P3 · Graphics/clue legibility
**Classification:** Confirmed defect  
**Where:** III — antique clocks  
**Condition:** Clock close-up unlocked  
**Repro:** Read tags and compare to painted hands.  
**Expected:** Clock faces agree with tag times or explicitly indicate tags are the reliable data.  
**Actual:** F 03:12 and J.C. 18:23 tags conflict with visible hands.  
**Frequency:** Observed in multiple clocks  
**Player impact:** Could mislead visual deduction; tags still correct and usable.  
**Evidence:** Replay notes Chapter III.  
**Possible cause (not confirmed):** Background hands baked into artwork; verify.  
**Recommendation:** Retouch clock faces or add clear diegetic note explaining mismatch.  
**Acceptance:** Each clue clock’s visible hand position agrees with labeled time.  
**Effort:** S/M

### DB-012 — P3 · UI/document typography
**Classification:** Confirmed defect  
**Where:** I/III — Grandfather ledger cipher  
**Condition:** Encoded ledger open, medium text  
**Repro:** Read encoded line and open the cipher close-up.  
**Expected:** Groups/words remain intact or have clear continuation.  
**Actual:** AOL splits A/OL across lines; full cipher is readable in dedicated interface.  
**Frequency:** Reproduced  
**Player impact:** Unnecessary uncertainty; no progression block verified.  
**Evidence:** Replay notes, Chapter III; incorrect then correct cipher passed.  
**Possible cause (not confirmed):** Uncontrolled line wrapping.  
**Recommendation:** Preserve words and cipher groups; responsive measures and hyphenation policy.  
**Acceptance:** No broken cipher groups at supported widths; entire phrase readable.  
**Effort:** S

### DB-013 — P3 · UI/map
**Classification:** Confirmed defect  
**Where:** III — city map; I/II scene edges  
**Condition:** Both Sé locations unlocked; H overlay active  
**Repro:** Open map, inspect Sé museum and bell tower; toggle H near scene edges.  
**Expected:** Distinct, legible labels and targets; no clipped text.  
**Actual:** Museum label covers adjacent tower pin; tower remained accessible only at upper part. Edge hotspot labels can be clipped; finale H marks overlap text.  
**Frequency:** Observed in several screens  
**Player impact:** Hides navigation targets / reduces usability.  
**Evidence:** Replay notes Chapter II/III; V cistern stacked mark labels.  
**Possible cause (not confirmed):** Unconstrained label placement / hit areas.  
**Recommendation:** Collision-avoidance and smart anchoring, separate hit target from label, adjust font at smaller sizes.  
**Acceptance:** Every active map pin and hotspot has a unique, readable label and clickable region.  
**Effort:** S/M

### DB-014 — P3 · Puzzle UI
**Classification:** Confirmed defect  
**Where:** II — Bastos flat, tape recorder  
**Condition:** Open recorder without threaded reel  
**Repro:** Click Play before threading.  
**Expected:** Helpful error remains in same close-up with current state.  
**Actual:** Humorous refusal exits close-up; manually reopen glass case.  
**Frequency:** Repeated in technical + normal runs  
**Player impact:** Adds needless steps; wrong attempts should teach and invite retry.  
**Evidence:** Technical step 71; replay notes Chapter II.  
**Possible cause (not confirmed):** Modal lifecycle tied to feedback; verify.  
**Recommendation:** Keep modal open on recoverable wrong actions and preserve partial threading.  
**Acceptance:** Wrong Play gives feedback without leaving modal; immediately thread and retry.  
**Effort:** S

### DB-015 — P3 · Loading/feedback
**Classification:** Confirmed defect  
**Where:** II — Bastos shelf matching  
**Condition:** First opening, normal speed  
**Repro:** Open relic matching puzzle; observe object row while assets load.  
**Expected:** Skeleton or loading message until all matching images are present.  
**Actual:** Objects initially blank for several seconds, then appeared; no visible clue whether broken or loading.  
**Frequency:** Observed on first opening  
**Player impact:** Interrupts puzzle, may suggest asset failure.  
**Evidence:** Chapter II replay notes.  
**Possible cause (not confirmed):** Uncached asynchronous asset decode.  
**Recommendation:** Preload eight images on entry or show clear loading state; block interactions until ready.  
**Acceptance:** On cold and warm cache, no unexplained blank slots; puzzle begins once images ready.  
**Effort:** S/M

### DB-016 — P3 · Pacing/UX
**Classification:** Design concern  
**Where:** III — Duarte optional song  
**Condition:** Accept optional Duarte branch (discreet mode)  
**Repro:** Watch the song without interruption and observe available controls.  
**Expected:** Long optional content can be paused/skipped without losing rewards or plot context.  
**Actual:** Song/captions played for several minutes of observation; no visible skip control, though main chapter cinematics have Skip.  
**Frequency:** Observed once  
**Player impact:** Momentum lost when game emphasizes 18:25 deadline; repeat players cannot easily expedite.  
**Evidence:** Chapter III replay notes, accepted alternate branch; technical route declined.  
**Possible cause (not confirmed):** May be intended musical set piece.  
**Recommendation:** Provide optional Skip / Continue and later replay through notebook or extra gallery; preserve lyric reward.  
**Acceptance:** Player can watch fully or intentionally skip; both proceed and award same appropriate clue.  
**Effort:** S

### DB-017 — P3 · Puzzle UI
**Classification:** Design concern  
**Where:** III — bell tower  
**Condition:** Magnifier acquired; bells reachable  
**Repro:** Magnify each of the four marks; read translation before auto-dismiss.  
**Expected:** Players can read at their pace and distinguish unique physical marks.  
**Actual:** Same close-up artwork repeated with overlaid inscriptions; closes automatically after seconds.  
**Frequency:** Observed four times  
**Player impact:** Readability/retention, weaker physical specificity.  
**Evidence:** Chapter III replay notes; all four notes captured successfully.  
**Possible cause (not confirmed):** Shared image and timed close.  
**Recommendation:** Offer persist-until-close, unique crop/mark visuals and notebook link.  
**Acceptance:** Each inscription has distinct artwork/label and remains until player dismisses.  
**Effort:** S/M

### DB-018 — P3 · Narrative/gameplay time pressure
**Classification:** Design concern  
**Where:** IV/V — Zé and cistern  
**Condition:** Reach deck/cabin/ritual  
**Repro:** Read dialogue, backtrack within scene, select incorrect targets, wait during finale.  
**Expected:** Time model is legible; if turn-based, player sees what advances danger.  
**Actual:** HUD jumps from 18:05 to 18:20 then 18:25 on successful action; no real-time countdown observed; cistern shows water rising on strikes but no visible time change.  
**Frequency:** Observed both chapters; failure threshold not exercised  
**Player impact:** Narrative urgency is strong but mechanics ambiguous. Not proof of broken timer.  
**Evidence:** Chapter IV and V observed; three waterline marks lit; correct ending reached.  
**Possible cause (not confirmed):** Scripted milestone clock / action-based progression likely; verify.  
**Recommendation:** Explicitly communicate action-based versus real-time rule; use accessible water-level meter and retry checkpoint.  
**Acceptance:** Player can predict consequence of waiting, wrong strike and correct strike; test failure and recovery in normal and reduced-motion modes.  
**Effort:** M

### DB-019 — P3 · UI/accessibility
**Classification:** Confirmed defect  
**Where:** Global — menu, toasts and option states  
**Condition:** Desktop, menu open  
**Repro:** Save while clock active; toggle Music, Voices and Effects; inspect menu state.  
**Expected:** Text confirms actual state, with clear on/off and toast not obscured.  
**Actual:** Toggles primarily use strikethrough; Effects switches to Light (visual effects), while effects audio slider is separate. HUD covers part of save/setting toast.  
**Frequency:** Observed in V  
**Player impact:** Confusing whether effect audio or visual effects changed; state ambiguous without visual style.  
**Evidence:** V menu at 00:10; Effects: Light toast behind HUD.  
**Possible cause (not confirmed):** Overlapping z-layer and ambiguous labels.  
**Recommendation:** Rename Visual effects / Sound effects volume; use visible On/Off labels and ARIA pressed/current; position toast outside clock.  
**Acceptance:** Visual and audio settings are unambiguous in UI and accessibility tree; save and setting toast entirely readable.  
**Effort:** S

### DB-020 — P4 · Art/effects
**Classification:** Subjective observation  
**Where:** V — cistern flood and ending  
**Condition:** Full play during final ritual; visual effects light  
**Repro:** Observe water waves and persistent overlays.  
**Expected:** Effects complement the painted scene and feel physically grounded.  
**Actual:** Flat teal graphic waves/ellipses and simple shard particles contrast with rich painterly backgrounds; effective as feedback but visibly less refined.  
**Frequency:** Observed during rescue and bell ritual  
**Player impact:** Less cinematic cohesion at major emotional beat.  
**Evidence:** IV tile shard animation; V wave/slash rings and waterline.  
**Possible cause (not confirmed):** Style difference, not functional defect.  
**Recommendation:** Keep readability but refine with painted water masks/lighting and edge textures; provide reduced-motion variant.  
**Acceptance:** Visual effects read clearly without obscuring puzzle or changing mechanics; match palette and depth.  
**Effort:** M/L

### DB-021 — P4 · Dialogue/pacing
**Classification:** Design concern  
**Where:** II — Bastos; V — epilogue and confrontation  
**Condition:** Normal speed  
**Repro:** Read all narration, matching puzzle feedback and climax lines.  
**Expected:** Exposition remains paced; optional lore revisitable.  
**Actual:** Many consecutive captions and modal interruptions, frequent jokes; epilogue includes repeated apparent endings before final reserve scene.  
**Frequency:** Recurring across replay  
**Player impact:** Can dilute tension; literary voice worth protecting.  
**Evidence:** Replay notes and final montage.  
**Possible cause (not confirmed):** Content pacing, not a technical failure.  
**Recommendation:** Keep essential clues, trim repetitive transitional jokes and group lore; add accessible recap and skip after read.  
**Acceptance:** No loss of clues or emotional payoff; normal players can progress at own reading speed.  
**Effort:** M

### DB-022 — P3 · Progression reliability
**Classification:** Unverified hypothesis  
**Where:** I — police evidence bag  
**Condition:** Sketch route and Teixeira dialogue complete  
**Repro:** Repeat notebook-on-evidence action on fresh save, reload, backtrack and alternate dialogue paths.  
**Expected:** Correct prerequisites produce sketch every time.  
**Actual:** Earlier difficulty/intermittent failure reported; both later technical and normal replay passed. Exact prior state not captured.  
**Frequency:** Not reproduced on completed replay  
**Player impact:** Potential regression risk; not a confirmed blocker.  
**Evidence:** Technical step 15 and normal replay passed.  
**Possible cause (not confirmed):** Unknown; could be user-facing target/prerequisite ambiguity, not a state defect.  
**Recommendation:** Add automated coverage of approach/prerequisite variations plus visible feedback if gated; do not claim a fix before reproduction.  
**Acceptance:** All valid prerequisite paths yield sketch and no silent failure; invalid path explains next step.  
**Effort:** S/M

### DB-023 — P4 · Narrative clarity
**Classification:** Design concern  
**Where:** V — culprit mechanics and two clappers  
**Condition:** Finish Bastos tapes, swap, and epilogue  
**Repro:** Recall which item is which and who controls water at the end.  
**Expected:** Player can reconstruct difference between casting fragment, unbaptized twin and genuine; why culprit loses control.  
**Actual:** Tapes explain rule; finale reinforces it and epilogue says genuine returned to museum. Visual distinction weak and several lines depend on recalling prior exposition.  
**Frequency:** Observed, not plot hole  
**Player impact:** A first-time player may miss causal connection even while winning.  
**Evidence:** Bastos tape captions; Vasco loan and epilogue; item continuity DB-010.  
**Possible cause (not confirmed):** Narrative complexity and visual asset ambiguity.  
**Recommendation:** One concise notebook timeline and explicit final rule reminder; preserve mystery and avoid blunt restatement.  
**Acceptance:** Blind testers correctly explain the three artifacts and rule after ending without external guide.  
**Effort:** S/M

## 6. Coverage matrix

| Area | Result | Evidence / exclusions |
|---|---|---|
| Main five-chapter route and win | PASS | Technical 148/148, won:true; normal visible end card and credits. |
| Chapter transitions | PASS on tested route | All changes observed; chapter IV→V and ending unskipped. Not exhaustive skips/reloads during transitions. |
| Optional Duarte branch | PASS on tested variants | Technical decline, normal acceptance; lyric reward and return observed. |
| Zé story branch | PARTIAL / DESIGN | Normal rescue and implied scene; alternate choice not observed/tested. |
| Key toss intentional failure/retry | PASS | Recovered and continued; no lock. |
| Bastos wrong match and empty recorder Play | PASS functional / FAIL UX | Recoverable; unnecessary modal exit (DB-014). |
| Cipher invalid vs valid | PASS | Recovery and seven-right solution. |
| Hammer ineffective on tile | PASS | Feedback and successful bronze follow-up. |
| Correct final sequence and water effects | PASS with friction | Four lit marks, water recedes; Bastos collision workaround. |
| Finale without relying on sound | PASS | Music/voice disabled, effects volume zero; read pictures, text and waterline; completed. Dedicated B cue not isolated in a separate test. |
| Fatal wrong-order/tide timing and recovery | NOT TESTED | Correct path passed; no deliberate fatal failure or exhaustive wrong-strike combinations. |
| Manual save/load | PASS on tested checkpoints | Restored correct room and inventory; warning for older manual save. |
| Save to file | PASS | Multiple downloads; import roundtrip/corruption and version migration NOT TESTED. |
| Reload/continue/autosave | PARTIAL | Recovered after interrupted browser; no exhaustive fault injection. |
| All hotspots/item combinations | PARTIAL / FAIL | Many main-path interactions; mismatches and input friction confirmed; not exhaustive. |
| Notebook/document reading | FAIL | Sea page collision/overflow, smaller ledger typography issue. |
| Map, menus, inventory, captions | PARTIAL / FAIL | Navigation and controls work, but layout/overlap confirmed. |
| Graphical/animation pass | FAIL polish | Major ghosting, compositing and continuity issues; no frame-by-frame motion recording. |
| Music, voices, SFX sensory QA | NOT TESTED | Listening unavailable. Caption clues tested, sliders and controls observed. |
| Text-size extremes / motion options | PARTIAL | Medium/full used; effects Light used in finale. Large text/reduced motion not fully tested. |
| Keyboard and assistive tech | PARTIAL | Accessible tree inspected; shortcuts indicated; full keyboard-only route not completed; generic hotspot concern. |
| Mobile, touch, other browsers, orientation | NOT TESTED | Physical mobile/screen reader testing required. |
| Network, performance, cache, memory, offline | PARTIAL | Initial loading lag observed; limited recent console review; no performance trace or offline pass. |
| Epilogue and post-win | PASS narrative / FAIL overlay | The End and Play Again visible; restart not clicked because win evidence preserved. |
| Source/repository and existing tests | NOT TESTED in this run | Claude should inspect implementation; no source changes or deploy. |

## 7. Development roadmap and release gate

| Priority | Work order | Effort | Outcome |
|---|---|---|---|
| First | DB-001 notebook access; add automated bounds and scroll/pagination tests. | M | Every mandatory clue accessible; removes highest-impact issue. |
| First | DB-003 / DB-005 / DB-019 unified UI layers, scene viewport, clock and toast. | M | No displacement or clipped captions/controls; reliable presentation. |
| First | DB-004 / DB-008 target collision and dialogue/input state handling. | M | Correct inputs never silently consumed; finale no reposition workaround. |
| High | DB-002 / DB-009 common character pose renderer, registration, walk anchors and collision/occlusion. | L | Most substantial visual upgrade without replacing art. |
| High separate design decision | DB-006 optional or canonical Zé intimacy; ensure choice clarity and downstream branch consistency. | M | Protect player agency and story integrity. |
| High | DB-007 keyboard focus targets, accessible labels and feedback; include non-color progression indicators. | L | Accessible interaction rather than captions alone. |
| High | DB-018 time-model explanation and failure/recovery tests; DB-022 police regression. | M | Predictable stakes and confidence in repeatable progression. |
| Next | DB-010 / 011 prop and clock asset bible; DB-012 / 013 typography/labels. | M | Clues become easier to trust and read. |
| Next | DB-014 / 015 / 017 modal and preload patterns. | M | Faster, fairer interactions, no lost reading time. |
| Optional | DB-016 / 020 / 021 / 023 cutscene controls, art-matched effects, lore recap and pacing. | M/L | More polished replay experience without changing personality. |
| Release validation | Independent blind player plus mobile, browser, offline, save, performance, sound and assistive-tech suites. | L | Evidence for commercial readiness rather than a happy-path claim. |

## 8. Regression checklist for Claude's next build

- [ ] Record commit/deployment ID; isolate test browser/saves; rerun the 148-step technical path with assertions at every prerequisite.
- [ ] Fresh, blind human/agent tester completes through end; no reference route until clearly documented intervention; record active time separate from tooling.
- [ ] Start inventory closed/open; verify scene transform, all click regions and UI safe areas at 1363×936, 1280×720, 1920×1080, mobile portrait/landscape (including safe areas).
- [ ] Open every notebook section at all text sizes; use keyboard, mouse wheel, and touch; assert all entries visible or reachable. Include final Sea entry and encoded ledger wraps.
- [ ] Toggle H in every location; compare marked positions with painted objects; test sheet, hammer, cloister, map Sé pins and all finale marks at multiple aspect ratios.
- [ ] Test avatar standing on every puzzle mark; active item should target mark rather than avatar. Assert correct/incorrect strike progress, waterline updates and reset behavior.
- [ ] Test wrong item, incorrect cipher, already-completed actions, empty recorder, wrong match, failed key toss, knot retry and hammer rejection. Verify no consumed critical objects and clear feedback.
- [ ] Test every dialogue branch (including accept/decline optional content); confirm key rewards and route progression independent of unrelated relationship choices as intended.
- [ ] Confirm save/load, autosave, reload, restart, export/import, corrupt/incompatible saves, fresh browser and progress checkpoint restore; test save mid-dialogue and before/directly after final puzzle.
- [ ] Verify timer semantics for waiting, travel, wrong input and correct actions; intentionally test failure thresholds, recovery, and no-dead-end states. Compare all in-world clock depictions and remove HUD in ending.
- [ ] Walk and idle in all scenes; record actual frame sequences of pose switches and check old/new sprite duplication, arm/head registration, layering and floor/contact points.
- [ ] Test voice/music/effects controls, muted cues, smooth loops, skip transitions, replay settings and sound overlap. Review recordings perceptually with headphones and Portuguese pronunciation check.
- [ ] Keyboard-only and screen-reader run; ensure every hotspot, inventory item, dialogue, map pin, document and ending action has name/state, focus and activation. Check contrast and non-color signals.
- [ ] Cold cache, warm cache, throttled network and long-session profiling; no silently blank puzzle, verify app console/network, memory and offline service-worker behavior.
- [ ] Re-run whole ending in discreet and other intended content mode; ensure epilogue captions all readable, correct relationship branch/custody of artifacts and final card stable. Verify restart separately.
- [ ] Retest in Chrome, Safari, Firefox and mobile browsers actually supported; do not mark unsupported environments as passing.

## 9. Final recommendation to Claude

Perform the first three work items as a tightly scoped UX/interaction release rather than a rewrite. Build shared regression helpers around document overflow, scene coordinates, modal accessibility and target precedence. Then tackle sprite pose transitions systematically, preserving the existing art. Only after these fixes should further content and optional side quests take priority.

The game is worth finishing professionally. Its strongest ending is not the supernatural destruction alone but the transition from a city that cannot breathe to mundane sunshine, and Alan choosing to wait with Vasco. Protect those scenes, the clue logic and Inês's role. 

**Attachments:** machine-readable JSON / CSV defect register and technical walkthrough log. This is a QA report, not a claim that implementation fixes have already been made.
