# Animation handoff

## Start here (session handoff, 2026-10-22)

Work on `master` (it carries everything; no PRs). Two sessions ran side by side on 22 October: the cut-out audit,
bath, Duarte, sound and NPC work on branch `claude/zen-dijkstra-o7cgsv` (entries 23-48) and the code review, loading,
line clean-up and new lines on branch `claude/modest-cray-12ezwn` (entries 49-53); both are merged into master. The
live site, https://alan-sanchez-drowned-bell.netlify.app, runs `8c77eeac` (Netlify `6b3049fac7b3412f4871eb89`, entry 190; before that entry 181;
PRs kubajugo-alt/alansanchez#23, #25, #27 and #28): everything, both sessions' work. Below: what the game
is now, what is open, the rules, and where the tools are. The numbered session log underneath has the detail of every
change (entries 1-190; entry 85: Game II started in `sequel/`, see `sequel/docs/HANDOFF.md`; entry 86: the two games share one engine); the sections after it are an archive of the 20 October handoff, kept for history: don't act on
them without checking the code and the user.

### What is in the game now
- **Story review round 2** (T01-T11) done; every line voiced (70 unused ones deleted in entry 52, ElevenLabs), all within +-1.5 LU of
  -21.5 LUFS; lip-sync cues for every speaker but the narrator. Amália's first hello tightened (entry 20).
- **Faces** (lip-sync and blinking): Alan (his new bath and Duarte frames too), Inês, Vasco, Teixeira, Duarte in his
  upstairs scene. Everyone else has cues but no face art yet (the user: "They are not meant to speak and blink yet").
- **Walks:** all eight walking characters on new side walks painted as one Gemini sheet each. Alan and Inês play
  the cycles the user built in the walk editor (`*_walk7_s*`, 5 and 6 steps, entry 19); Vasco, Lacerda (widened
  x1.2 on the user's note), Celeste, Zé, Teixeira (cop_visit) and Duarte (guitar_visit) their approved 8-pose sets
  (`*_walk6_p*`, entries 16-17). Everyone walks at a steady speed (the engine fix, entries 23-24: no foot lock,
  bob once per step); each painting is timed by its foot's travel (`S.WALK_PLANT`, `S.walkTiming`, entry 11).
  Rui still glides (no walk). Walks towards / away from the camera and
  the lantern walks are the old 2-4 frame cycles.
- **Stills:** the 26 oil paintings repainted in the cartoon style the user chose (entry 12); 39 stills at 1536x864
  for sharp zooms (entry 15). Title screen and the five puzzle close-ups unchanged, by the user's rule.
- **Rooms:** small moving details in all 20 rooms drawn over the paintings (entry 21), and cut-out moving parts
  (lanterns, lamps, the street sign, the moored boats; entry 22). No room painting changed (single objects in five were, entry 115).
- **Speed:** slow devices drop the warp and parallax by themselves; `?fps` shows a readout (entry 20).
- **Added 21-22 Oct (entries 40-47):** the bath and Duarte's upstairs scene repainted; the sound pass (docs/SOUND.md);
  talking and blinking for the 70 new frames (Alan's 58, Duarte's 12); every frame change dissolves and every frame
  breathes and tilts (two engine audits, entry 45); the shop desk hides Inês; NPC sizes and feet fixed for Celeste,
  Lacerda (robe), the washerwoman in black, Rui, Vasco, Zé and Abílio (Abílio's `shout1` colour-corrected too); the
  bench man and the two card players each repainted on one fixed bench / table so the furniture no longer jumps when
  their frames swap (entry 46). `?bath=old`, `?duarte=old`, `?sound=old` still bring back the old versions.
- **The shop keeps its original painting** (entry 47: three redraw attempts, the user said "keep the original one"); its
  objects and shelf books were brought to scale in entry 115.
- **Loading:** images stream in behind the title, and rooms and paintings wait only for their own art (entry 51).
  Saves, input locks, GL context loss and touch examine made robust (entry 50).

### Open, in the order I'd suggest
**Y. Done** (entry 103): the 44 lines from entries 101 and 102 are recorded.
**Z. The Ludo board (entry 67):** 75 runs of Alan's movement (and Teixeira's pairs) waiting for the user's decisions on
   https://claude.ai/artifact/N278871yDs6XcuU5RqW5ip; apply them with `scripts/ludo_apply.py` (read the board's
   `decisions` collection first). The user's rules for Ludo: hydra only, the improve pass always, the free 1.5x upscale
   always, Alan's consistency checked on every run, forge only when hydra refuses; only frames the game uses.
A. **The cut-out audit: applied** (entry 48; the user: "I approve it all"). The 716 cleaned frames from
   `art/review/cutout/sprites/` written over their sources (art/sprites 496, the 155 candidates, bath_new 49,
   duarte_new 16), re-encoded WebP q90 with lossless alpha (checked identical to the cleaned alpha) and exact RGB under
   transparency: 73.2 MB -> 33.4 MB. Canvas and placement unchanged, so js/sprites.js, morphs and faces stand. Manifest
   rebuilt, validate 0 errors, smoke intro, bench, laundry, tavernafter, fado, sepit, vascostore, romance, visitguitar,
   bath, copbed, coldopen pass. Board: https://claude.ai/artifact/2aTv6kXEf253d63Ppg9AH5. **Deployed** (the user: "deploy"):
   commit `69cffcd6`, Netlify `6ada17253b1f63adf4b4bd09`; smoke on the export passed; live sprites byte-identical, `/.env` 404.
   Left: the 11 frames cut off at the canvas edge need a re-cut from source (alan_undress4, alan_untie, alan_wash1,
   alan_wring, celeste_wring1/2, cop_bed3/4, pair_guitar_undress2, alan_walk7_s1/s2); npc_tourists(_b) keep a faint
   pale rim on the bare legs.
B. **The woman under the washing (Lavadouro).** The story asks for three frames she never had: `npc_laundry_sniff`
   (her "Wasted on the girls" remark), `_mutter`, `_smirk` (ch2.js). Painted for review in `art/review/laundry/`; the
   user rejected the card with "i think she had more sprites". She has eight in the game (idle, glance, peg, shake,
   talk1-3, shock), all used; the old `npc_laundry_b` was dropped long ago. Asked the user what they meant; no answer.
C. **Other story frames that were never painted** (the game skips them silently): `celeste_shock` (the bath),
   `duarte_play4/5/6` (fado flourishes), `npc_bench_greet`, Vasco's optional extras (`vasco_idle4`, front/back walk
   frames, `vasco_hook` and the other reaction variants in se.js). Offered to the user; no answer yet.
D. The bench man's `npc_bench_wistful` paints him bareheaded (his cap in his hands): offered to paint the cap on.
0. **Walks, entry 23's plan:** Step B (Alan's 12-painting side walk, "more fluidity").
1. **Walks towards and away from the camera: Alan and Inês only** (the user, 2026-10-22: "I don't think Vasco needs
   them. Only Alan and Inês"; nobody else gets them). Their 4-frame cycles play again since entry 55; a new painted
   set would replace them (Alan first: the player walks him up and down rooms all the time),
   then the lantern walks (Alan's `alan_lwalk*`, Inês's `ines_lwalk*`). Same method: a Gemini sheet, then the walk
   editor for the user to arrange and approve. `walk_sheet.py`'s guide is side-view stick figures: front/back
   views need their own guide.
2. **Face kits for the rest of the cast** (Lacerda, Rui, Celeste, Duarte, then Tomás, Amália, Zé, Abílio, Lino):
   about 65 frames, roughly $20 of Gemini; their lip-sync cues are ready. Biggest visible step left.
3. **Rui's walk** (one sheet + the editor).
4. **A full playthrough test** (the old `play.mjs` is lost): plays a new game to the end through hotspots and
   dialogs. Then rewrite the README walkthrough from it (it predates the Sé chapter and the visits, and says so).
5. **Phone speed:** ask the user for `?fps` numbers per room on their phone; eight rooms became live this session
   (tavern, se_tower, cais, boat, cabin, se_museum, se_cloister, se_store).
6. Left out on purpose (entry 22): the map's boats, the armillary sphere, the shop's newspaper corner, the museum
   lectern's page.
7. **From the code reviews (entries 49, 57):** done except face kits for the rest of the cast (item 2 above) and the
   README walkthrough (the user: "leave for now"). Worth measuring on a real phone: `?fps` per room before and after
   entry 57's speed changes; the memory budget (300 MB) is a guess for iPhones, tune it with `Game.loading().held`.
8. Older threads from the 20 October archive (Phase 3 step in-betweens, the combined-sprite transition choice, the
   rig trial, the 70 frames without face sets): still open as far as I know; ask the user before picking them up.

### Rules added this session (the full list is "Standing rules" in the archive below; these come on top)
- **The faces are locked (25 Dec 2026).** `art/review/face_sheets/` holds one approved sheet per character, Alan's
  first (the user: "lock it", "lock the other faces too, keep it for the future use"). Every picture with one of them
  is made from their sheet; its README says how. All full-screen paintings share one semi-realistic oil style.
- **The room paintings (`art/bg/*.jpg`) must not change.** Moving details are drawn over them; moving parts are cut
  with `scripts/swing_cut.py`, which leaves the painting intact (at rest the layers equal it).
- **Story facts beat ambience:** Ferreira's clocks all stopped at 03:12 (only the tide clock runs), so no second
  hands or pendulums there; Lacerda's tagged clocks F, B, C stopped (J.C. waiting); nobody rings the Sé's bells, so
  they hang still. Check the story (docs/STORY.md, js/lines.js) before animating anything that could carry meaning.
- **Stills:** the user chose the Gemini cartoon style for every story painting; the title screen and the five
  puzzle close-ups stay as they are.
- **Gemini** is allowed for walks and stills (the user: "Let's do Gemini"); the key is in `.env` as
  `GEMINI_API_KEY` (git-ignored; never print, commit or deploy it). Log every call (`art/review/log.md`).
- **Approvals come from the user** (a review page's database, or their words in chat): the permission check
  refuses approving art on their behalf, rightly. Walks are approved on the walk editor page.
- **Deploy only when asked**, from a clean `git archive` export (procedure under "Key files" in the archive).
- **Sprites from 23 Oct:** Canva designs the sprites; **Ludo.ai** makes the animation sprite sheets the game uses
  (the user: "from now on we will be using canva to design the sprites, but Ludo to create actual animation sprite
  sheets and use these, for smoother animation"). The key is in `.env` as `LUDO_API_KEY` (git-ignored; never print,
  commit or deploy it).

### Tools from this session (details in the entries named)
- **Walks:** `scripts/walk_sheet.py` (Alan's sheet + fit; entries 13-14), `scripts/walk_sheet_cast.py
  generate|fit|library <char>` (the rest of the cast, SHEET / REUSE per character; entry 16),
  `walk_heel_down.py`, `walk_head_swap.py`, `walk_widen.py`, `walk_apply_cycle.py` (a cycle from the editor into
  the game; entry 19). The walk lab: `?scene=walklab` (entries 10, 14). The walk editor page:
  https://claude.ai/artifact/RoCMGALM4FXgJWdTKrg3v9, source in `scripts/review_pages/walk_editor/`.
- **Stills:** `scripts/gen_image.py --still` (the repaint recipe, entry 12), `scripts/stills_hires.py` (entry 15).
- **Rooms:** FX helpers in `js/fx.js` (flame, trickles, rain, moth, ripple, billow, twinkle, dapple, passer, sweep,
  feather, fan, sway from the top; entry 21); layers with `swing` / `bob` / `over` (render.js drawLayers) cut by
  `scripts/swing_cut.py` (entry 22).
- **Tests** (`scripts/tests/`, serve the repo on :8098 with `npx -y http-server -p 8098 -c-1 -s .`): `smoke.mjs`
  (all 38 scenes take over 15 minutes: run them in two parts), `walk_cast.mjs`, `walks_wired.mjs`, `room_shots.mjs`,
  `perf.mjs`, `profile.mjs`; plus `node scripts/validate.mjs`. A smoke run with `GEMINI=1` approves every candidate.
- **Review pages:** the walk editor (above); the stills choice (done): https://claude.ai/artifact/NXdCrquugizM39ea7bF1TN.
- **NPC checks (entry 46):** `scripts/npc_check/` (dump every room's NPC frames, measure size by head / SIFT / feet,
  feet overlap at game size, contact sheets, mid-dissolve ghosts, `propose.py`); `scripts/bench_compose.py` and
  `scripts/cards_compose.py` (furniture painted once, people painted without it and layered back). The NPC board:
  https://claude.ai/artifact/CfA6A88JFRC1yGXhhnYcAg (decisions in collection `npc_fix`).
- **Images:** `scripts/gen_image.py --key magenta` (for green subjects), `--fresh` (a painting made anew from a guide);
  `scripts/shop_patch.py` (object patches on a painting; tried on the shop and dropped). Canva full-size export: page
  22 of the scratch design `DAHYZ-SDzRE` (update_fill, commit, export png pro).
- **Previews added:** `?scene=shopjobs` (the shop, nothing scripted, Inês at her jobs).

### Lost with the sessions' containers
- Rhubarb Lip Sync 1.13.0 (download again; `RHUBARB=<binary>` for `scripts/lipsync.py`).
- The 2752x1536 Gemini originals of the 26 repainted stills (`art/review/stills/crisp2/*_raw.png`, git-ignored);
  the 1536x864 versions in the game are what matters.
- The walk sheets that weren't chosen (git-ignored); the editor library's fitted tries (rebuild with
  `walk_sheet_cast.py library`).
- Gemini spend this session: $3.57 over 52 calls (stills and walk sheets); the whole log: $97.04 over 2,068 calls.
- 22 Oct: the local game servers, the Rhubarb binary again, the raw 2K Gemini results (git-ignored). Gemini on 22 Oct:
  $15.13 over 351 calls (mostly the face kits); the whole log: $123.10 over 2,687 calls. Canva: the shop attempts.

## Story review round 2 (2026-10-20): done

The round-2 brief (Claude Doc "The Drowned Bell — Review round 2: Claude Code brief", tasks T01–T11) is in the code,
lines, docs and voices: all 72 new or rewritten lines are recorded (ElevenLabs, one take each), levelled to the
rest and lip-synced. Every voice file sits within ±1.5 LU of -21.5 LUFS integrated (one linear gain per file,
64 kbps mono; `scripts/validate.mjs` checks that lip-sync cues match their recordings). Lip-sync cues now exist for
every voiced line of every speaker but the narrator; a character's mouth moves only once their frames have
face kits (`js/faces.js`).

## Session log: 2026-10-20, second session (story round 2, visual audit, bug sweep, polish)

Newest last. Each entry: what changed, where, how it was checked. Scratch scripts and audit reports from this
session lived in the session's scratchpad and are gone; everything that matters is in the commits below.

1. **Branches.** `master` was fast-forwarded to `lore-se-museum` (361 commits, no history rewritten) and is the
   working branch from now on. `lore-se-museum` and the old `v2` (14 Oct, not in master) are left untouched.
2. **Story round 2, T01–T10** (`a67c048`). The brief's line tables applied by script (49 edits, 27 new lines,
   19 retired); story wiring in ch1–ch5, se.js, visits.js, coldopen.js, transitions.js; docs patched by a helper.
   Checked: every brief "old" text matched before editing; smoke test on all scenes; a line-order probe per scene.
   Brief acceptance items that can't hold as written (left, reported to the user): Maria's surname "Coutinho" is
   spoken in the intro; the recorded fado sings "ring it backward" in Ch. I; Vasco's "letters cut backwards".
3. **Voices (T11).** ElevenLabs connector, model eleven_v4, one take per line, cast voices from scripts/cast.json.
   The first run stopped at 22/72 (plan credits ran out); the user added credits and the other 50 were recorded.
   Each take levelled with one linear gain to -21.5 LUFS (a -1 dBTP limiter only where needed), MP3 64 kbps mono.
   15 older files that were more than 1.5 LU off were levelled too. All 1,380 voice files: median -21.5, none
   outside ±1.5 LU. Lip-sync (Rhubarb 1.13.0) redone for changed audio and run for every speaker but the narrator.
4. **Visual audit** (four parallel reviews: rooms, figures, faces, cinematics). Findings and the plan were given
   to the user in chat; phases 1 and 2 of that plan were approved and are done (below). Not done yet: phase 3
   (art needing approval: face kits for the rest of the cast, Rui's walk, Vasco's 8-pose walk, clock pendulum
   layers, higher-resolution stills) and phase 4 (performance, to be measured on a real device first).
5. **Phase 1, bug sweep** (`396c011`): Alan's 4 head-cropped walk frames re-fitted from the full-size Canva exports
   (pages 15-18 of the scratch design DAHYZ-SDzRE) with 20 px headroom, keeping the cleaned edges; morphs rebuilt
   (pass2L<>up2L restored from its valid direction, the inverse accepted at INV_IOU 0.6 after checking by eye).
   Zé/Abílio frame heights; chapter-card snap; Ken Burns endpoint clamping; slow-device detection by time plus an
   Effects button; dissolve instead of cut without the warp; jaw by the clock; no blinks mid-fade; explicit face
   approval; misplaced lights; soft-topped shafts; leaves transform; bell-tower depth map (bells capped at their
   rope's floor depth); caption reading speed; face_kit partner naming for Teixeira; validate.mjs checks; CODEMAP.
6. **Phase 2, polish** (this commit): NPC talk-frame dissolves (similar.py for every character: 13 -> 290 pairs);
   walk start/stop dissolves; turns without a front view dissolve; long vertical walks judged by the smaller end
   height; paired paintings get the GPU light through an identity mesh (never bent); glows at their own lamp's
   depth; boat and cabin rock (room.sway); lavadouro water shimmer; bedroom window fog and lamp motes; night shop
   window fog; Ferreira's ten largest clocks tick (centres measured off the painting, checked one by one); stills
   capped at zoom 1.2, captions narrower and at the top for the dawn tile and the shop epilogue; the corner
   buttons and inventory step aside during paintings; death screen fades in; title drifts; fade() doesn't wait
   when already black; Odete's caption and hover name (missed in T05). Walk-step morphs for Celeste, Zé, Vasco.

7. **Occlusion edges** (the user: "the character sprites are just cut" behind furniture). Two changes, both in
   code, for every occluder in every room: (a) render.js draws each occluder through a cached mask whose outline
   is feathered over about 2 px (`OCC_SOFT`), so the painted furniture blends into the figure instead of a
   vector-sharp cut; glows over the patch are redrawn outside the furniture's transform; (b) render.js
   `markOccluded` finds, for whoever stands behind furniture, where its top edge crosses their body, and actor.js
   darkens the figure softly towards that edge (`OCC_BAND` 0.2 of their height, `OCC_DARK` 0.6 at the edge), on
   the figure's own pixels only. Checked before/after on Rui (police desk), Lino (tavern bar) and the washerwomen
   (lavadouro basins); smoke test on the rooms with occluders.

8. **Deploy** of `042d262` (everything above): Netlify deploy `6ad779c7de2109eb583c6dac`, done by the procedure under
   "Deploy" below. Next, at the user's request: the walk cycles (Alan first, then Inês, then everyone who walks);
   the user finds the current 8-pose cycle worse than the original, "clunky" one. See the walk plan in the chat
   and, once agreed, in this file.

9. **Walks, step 0** (the user found the 8-pose cycle "very bad", the original better if clunky). The seven slot
   frames of the new cycle (`alan_walk_pre2L` … `alan_walk_up1L`) are marked `parked` in art/review/approvals.json
   (files kept; their old approval time in the note), so `loadApproved`'s all-or-nothing rule plays the original
   cycle again: walkA, walkDown, pass, walkUp, walkB, walkDown, pass, walkUp (walkStart frames unchanged).
   Diagnosis of the new cycle, for the record: the two passing frames drawn ~8-10% smaller; the bob inverted
   (lowest at passing); a high back-kick on the passing frames; three art sources (painted, Gemini, Canva) with
   different faces and shading; mesh morphs stretching legs between mismatched poses.
   **Plan agreed with the user (steps 1-4):** a walk lab test page with automatic checks; each character's cycle
   generated as one coherent 8-pose set from their own standing sprite; simpler engine playback (advance by the
   planted foot measured from the art, no mesh morph between walk frames); roll out Alan side, Alan front/back,
   Inês, Vasco, Lacerda, Celeste, Zé, Rui, others.

10. **Walks, step 1: the walk lab** (`?scene=walklab`, js/walklab.js, loaded only for that preview by main.js, which
   also registers the walk candidates' sprites there so they can be compared). Pick a character, a cycle (in the
   game now / the review screen's candidate / towards or away from the camera) and a room; walk left, right, up,
   down, back and forth; 1x, 1/2x, 1/4x, pause, frame by frame. A trail of dots marks where the feet touch the
   floor. Measured from the art per frame: size (head width against the cycle's median, limit 4%), rise (the bob),
   feet on the floor; live: how far the planted foot drifts per frame (limit 6 px). First readings: Alan's original
   cycle walkUp -4.3% size; the parked new cycle pass2L -5.3% and lowest; and in both, the planted foot drifts
   10-14 px a frame (worst ~25): the engine moves the figure continuously while each painting is held, so the
   foot skates. That is the main thing step 3 fixes (lock the planted foot for the length of a frame).
   Gemini: the user supplied a key; it is in `.env` (gitignored, mode 600) as GEMINI_API_KEY. Never print or commit it.
11. **Walks, step 3: the engine plays the walk properly** (js/engine/actor.js, js/story/core.js). Three options,
   `window.WALK = { lock, blend, timing }`, defaults `{ lock: 1, blend: 'cut', timing: 'foot' }` (`WALK_DEFAULT`);
   the walk lab has a select for each.
   - `lock` (0-1): while a painting is held, the figure is drawn where it stood when that painting began
     (`lockI/lockX/lockY`, `drawAt()`), so the planted foot stays put and the body catches up on the next painting.
   - `blend`: `cut` (hard switch, each painting held for its whole step), `dissolve` (`WALK_DISSOLVE` 0.07 s),
     `morph` (the old mesh morph between walk frames).
   - `timing`: `foot` = each frame's share of the stride from its planted-foot data (`S.walkTiming` uses per-frame
     `len`), `even` = equal shares.
   Planted-foot drift (Alan's side walk, lab measure): old (lock 0, morph, even) avg 13.8 / worst 25.3 px;
   lock 1 + cut 3.9 / 21.2; lock 1 + dissolve 3.4 / 5.7; lock 0.5 + cut 6.4 / 24.6. Frame strips: the dissolve
   ghosts a double leg at walkDown→pass even at 0.04 s; the cut reads clean, so cut is the default. The one 21 px
   worst case is a transition whose painted feet don't line up; step 2 (a coherent pose set) fixes that in the art.
   Checked: node --check, validate (0 errors), smoke: all 38 scenes pass (run in two parts; one run of the whole
   list hit my 15-minute timeout at abiliosketch, which then passed on its own).
12. **Painting styles: Gemini repaints of the oil stills, waiting for the user's choice** (not in the game).
   An agent sorted the 69 full-screen paintings: 29 already inked/cartoon (13 from the 2026-10-18 crisp round,
   shelf, and 15 inked from the start), 38 oil, 2 neither. Canva's version of the recipe only got halfway (hatched
   engraving), Gemini matched, and the user chose Gemini. The user ruled out: **room backgrounds, the title screen
   (art/bg/title.jpg) and the five puzzle close-ups (art/closeups/close_*) stay as they are**. Unused stills were
   skipped. Repainted 26 stills with the 2026-10-18 recipe (`scripts/gen_image.py --still`, refs: the still,
   still_shop_after, still_abilio_ring; prompt in art/review/log.md), $1.80 in all, into
   `art/review/stills/crisp2/<name>.png` (+ `_sbs.png`; the `_raw.png` 2752x1536 files are gitignored, so they
   exist only in this session's container). Checked each side by side: compositions, faces, text (newspaper, the
   names list) kept. Notes: still_tr2_ines gains a small puddle on the floor at the right; still_maria_dawn barely
   changes. Review page: https://claude.ai/artifact/NXdCrquugizM39ea7bF1TN (drag to compare; per painting "Use
   repaint" / "Keep oil"; no choice = repaint), choices in its db collection `choices` (`{pick: 'new'|'oil'}`).
   To apply: save each chosen PNG as `art/stills/<name>.jpg` (1280x720, JPEG quality 90, like 87cd848), then
   build-manifest, smoke, commit.
   **Applied 2026-10-20:** the user picked "Use repaint" for all 26 on the review page (db `choices`, all
   `new`); all 26 saved over `art/stills/<name>.jpg` as above. Oil originals are in git history (before this
   commit). Checked: smoke for coldopen, intro, fado, romance, copbed, visitcop, visitguitar, tr1-tr5 all pass.
   Not deployed.
13. **Walks, step 2 for Alan: one-sheet 8-pose set, waiting for the user's decision** (not in the game).
   `scripts/walk_sheet.py` asks Gemini for the WHOLE cycle in one image: walkA on green as the character, and the
   2x4 sheet of the stick figures in art/review/walkref (top row 1 3 5 7 near leg leading, bottom 9 11 13 15 far leg
   leading; guide saved as art/review/alan/walk6/guide.png). One call, $0.07. The 8 figures came back as the same
   person, light and size. The script splits them, fits each onto walkA's canvas at ONE scale (median head-to-waist
   fit; the 8 per-figure fits were 0.819-0.852), puts each row on its ground line, then:
   - **stretches the legs** below the waist by one factor (x1.092): Gemini painted the legs ~9% shorter than the
     game's frames (waist-to-floor 344 px against 372-381), so he would have shrunk on starting to walk. Heights
     now 695-700 px (walkA 694). 16 px of headroom added above walkA's canvas (meta fy 714, hh 718).
   - **puts the leading heel down** in the contact frames (`scripts/walk_heel_down.py`, a local shin stretch):
     p9's front heel hung 26-29 px above the floor.
   Candidates `alan_walk6_p1` … `p15` (art/review/candidates/, walkSlot 0-7, replacing the seven parked
   `alan_walk_*L` candidates in candidates.json; their files stay). Plant data in `S.WALK_PLANT` (core.js); step
   lengths 0.076-0.103 of his height, nearly even, and the planted boot lines up at all 8 hand-offs (overlay check).
   Walk lab (locked, cut, by the foot): average drift 4.7-5.4 px (the readout's worst value is noisy: 11.6-21 px
   between identical runs). Size column flags the bottom row's heads at -4.4 to -5.5%: that is the back of the hair
   painted slimmer; chin and crown sit on the same lines (checked side by side), so accepted.
   Review page with both walks playing as the engine plays them, approve/reject and a note:
   https://claude.ai/artifact/RoCMGALM4FXgJWdTKrg3v9 (db doc `decision/alan_walk6`: `{pick, note}`). On approve:
   mark the 8 ids approved in art/review/approvals.json (walkAll needs all 8), smoke, commit.
14. **Alan's one-sheet walk, three fixes the user asked for (1-3), still waiting for the decision.**
   - **Hair:** the far-leg row's hair was painted slimmer at the back (a flicker twice a step).
     `scripts/walk_head_swap.py` gives each far-leg frame its near-leg counterpart's head (1->9, 3->11, 5->13, 7->15),
     aligned on the face (shifts of 1-2 px) and blended into the neck over 10 px below the chin (0.15 of the figure);
     the join is invisible at 4x. Heads now agree to within 1%.
   - **Head size:** heads were 91.5 px wide (walk lab measure) against 93 in today's walk and 94.5 standing.
     `walk_sheet.py` HEAD_K x1.025 scales the whole set after the trunk fit (legs keep their stretch, so they're
     ~385 px). Figures 713-718 px tall; headroom PAD 40 (meta fy 738, hh 742). Order to rebuild:
     `walk_sheet.py --split-only ...`, then `walk_head_swap.py art/review/alan/walk6 0.15`, then the candidates'
     webp/meta and plant data (walk_plant.py) as in entry 13.
   - **Walk lab reading:** the drift number was read live, so it depended on frame timing, counted his start and stop
     frames and could pair two different boots (12-21 px for the same cycle). Now the lab computes a "slip" for each
     change of painting from the art, the plant data and the engine's walkLen: same answer every run. Each foot is
     the centre of its boot over the bottom 10% of the figure (the point walk_plant.py measures; floor-contact centres
     put a heel strike and a flat foot at different points). Floor band widened 1.5% -> 2.5% so a boot on its toes
     counts. Readings: today's walk 1.5 px average / 3.8 worst; the new set 0.8 / 2.7. The live readout stays,
     labelled as timing-dependent. (Tried and dropped: template-matching the boot between frames; the boot rotates
     as the heel rolls, and in the far-leg half it matched the wrong boot.)
   Review page republished with the fixed frames (same link).
15. **Sharper stills** (the user: "push the sharper paintings"). The game zooms stills up to 1.2x (stills.js ZMAX) on a
   1280x720 canvas, and every still was stored at 1280x720, so zooms were upscaled and soft. `scripts/stills_hires.py`
   rebuilds a still at 1536x864 from its Gemini full-size result (`<name>_raw.png`, 2752x1536), colour-matched to the
   painting in the game (match_palette), only when the raw is the same picture (greyscale correlation > 0.97).
   39 stills now 1536x864: the 26 repaints of entry 12 (raws in crisp2/, not committed, 180 MB) and the 13 crisp
   repaints chosen on 2026-10-18 (raws in crisp/, committed). It skipped the 2026-10-18 candidates the user had
   turned down (different pictures, r 0.90-0.96). The other 22 stills have no larger source and stay 1280x720.
   art/stills 18 MB. Checked: a 1.2x zoom crop before/after (rigging and outlines crisp, colours unchanged);
   smoke for coldopen, intro, fado, romance, copbed, visitguitar, tr1-tr5 pass.
16. **Walks, step 4: one-sheet walks for the rest of the cast, waiting for the user's decisions** (not in the game).
   Inês, Vasco, Lacerda, Celeste, Zé, Teixeira (cop_visit) and Duarte (guitar_visit). Rui (no walk) and the cat are
   not included. `scripts/walk_sheet_cast.py generate|fit <char>`: the same Gemini sheet as Alan's (walk_sheet.py, now
   with a pronoun, mirrored reference for frames painted facing left (Lacerda), and two prompt rules learnt here: the
   stick figures' white/dark colouring is not clothing (Lacerda's and Duarte's trousers came back half cream/grey,
   half white/black), and props stay in all eight). Fitting is generic: one scale to the median height of the
   character's current walk frames, then the head matched to those frames' heads with the legs (bottom half)
   compensating, capped at +-10%; one canvas per character; feet = blobs of the bottom 10%; the weight-bearing foot
   by pose (3/11 front, 5/13 lowest, 7/15 back; "the lowest foot" failed on heels and the long skirt); head swap when
   the rows' heads differ by >2% (Vasco); heel-down on contact frames.
   - **Tries:** 17 sheets in all ($1.20 total for step 4). Kept per character (SHEET in the script): Inês 2, Vasco 3,
     Celeste 2, Zé 2, Teixeira 3, Duarte 2, Lacerda 1 (his third prompt). Chosen by how even the eight steps are (the
     planted foot's travel per step as a share of the longest: Gemini often paints one pose with the feet a stride
     apart, and that step shrinks to nothing so the pose never shows) and by props in all 8 (Teixeira's cap and
     Duarte's case went missing in some tries). Unused tries are gitignored (they stay in this container only).
   - **REUSE:** a bad pose takes its counterpart from the other half of the stride: Inês 13<-5 (two books), Celeste
     15<-7, Zé 7<-15 (feet a stride apart in every try).
   - **Results:** steps even to 0.73-0.90 of the longest (Alan's 0.74); walk lab: slip 0.1-0.2 px average, size
     consistent (within 3.1%) for all. Plant data in core.js S.WALK_PLANT; main.js now runs S.walkTiming for every
     character (it ran for Alan only). Walk lab: `_visit` characters are listed now; floor band 2.5% -> 5% (a heel
     up on its toes is more than 2.5% of the height).
   - **Checked:** smoke with today's walks and with every candidate approved (GEMINI=1): laundry, quayfish, lacthreat,
     semuseum, vascostore, visitcop, visitguitar, ineskey, celeste, bench, intro pass; approved, all 8 walks wire in
     with their step lengths.
   - **Review page** (same link as Alan's, now one tab per character): https://claude.ai/artifact/RoCMGALM4FXgJWdTKrg3v9
     db docs `decision/<char>` (Alan's stays `decision/alan_walk6`). On approve: mark that character's 8
     `<prefix>_walk6_p*` ids approved in art/review/approvals.json (walkAll: all 8 or none), smoke, commit.
17. **Six new walks approved and in the game** (the user, on the review page, 2026-10-20 21:30-21:32): Vasco, Lacerda,
   Celeste, Zé, Teixeira, Duarte; their 48 ids are approved in art/review/approvals.json. Alan and Inês: "still not
   right", so they keep their current walks (a cycle editor on the review page comes next, see below).
   Lacerda's note: "The walk is good but he and his legs are too slim in comparison to other sprites". His walk was
   the slimmest of the cast against his current frames (chest-height width about half; the others 0.6-1.0; his old
   frames are three-quarter views, the new ones strict profile). `scripts/walk_widen.py art/review/lacerda/walk6 1.2
   0.15` widens every pose x1.2 below the chin (fading in over 24 px, head as painted), about the head's x, onto a
   canvas 41 px wider each side (candidate meta ax +41, w); plant data recomputed (steps 0.100-0.111, even 0.90).
   Re-running `walk_sheet_cast.py fit lacerda` would undo the widening: run walk_widen.py again after it.
   `walk_sheet_cast.py` refactored (fit_poses / plant_of / `library`, which fits the other tries for the editor);
   re-fitting Zé and Celeste reproduced the committed frames byte for byte.
   Checked: in the game the six walk with their new cycles and step lengths; smoke laundry, quayfish, lacthreat,
   semuseum, vascostore, visitcop, visitguitar, celeste, bench, walklab pass. Not deployed.
18. **Walk cycle editor on the review page** (the user: "allow me to move the frames and choose the remaining ones",
   "and also give you feedback for a missing frame"). Same link: https://claude.ai/artifact/RoCMGALM4FXgJWdTKrg3v9.
   Per character: the cycle as a strip of steps (drag or arrows to reorder; duplicate; remove; nudge a step 2 px at a
   time in the painting's pixels; mark a step, or add one, as a missing frame with a description), a library to
   swap or add frames from (the proposed set, the other Gemini tries fitted by `walk_sheet_cast.py library`, and the
   frames in the game now / from before), and both lanes playing with the engine's timing for the edited cycle
   (each step's bar shows the planted foot's travel; amber when under 45% of the median, i.e. it flashes by).
   Saved to db `decision/<char>` (Alan: `decision/alan_walk6`) as `{pick, note, edited, cycle: [{id, dx, dy} |
   {gap: true, text}]}`, as a draft while editing; an edit after Approve clears the approval.
   - Alan got two more Gemini tries for the library ($0.13): art/review/alan/walk6/sheet_raw_2.png, _3.png
     (walk_sheet_cast.py now has an 'alan' entry for generate/library only; `fit alan` refuses, since his chosen set
     is fitted by walk_sheet.py). Library tries are fitted into the scratchpad (LIB_OUT), not the repo.
   - **To apply a saved cycle:** for each step, the frame (a candidate, a try's pose, or a current sprite) becomes
     a candidate `<prefix>_walk7_s<i>` with its nudge baked into meta (ax -= dx, fy -= dy) and wire walkSlot i,
     walkBase = the new ids; plant data = the frame's plant + dx/h; gaps are requests to paint (walk_sheet.py with
     the description, or gen_image.py from the neighbouring frames).
19. **Alan's and Inês's walks: the cycles the user built in the editor, approved and in the game** (2026-10-20 21:57 and
   22:02, db `decision/alan_walk6` and `decision/ines`). `scripts/walk_apply_cycle.py <char> <decision.json> <library
   data.json> <library folder>` turns a saved cycle into candidates `<prefix>_walk7_s<i>` (pictures also kept in
   art/review/<prefix>/walk7/s<i>.png, since the tries' fitted poses live only in the scratchpad library), drops the
   character's walk6 candidates from candidates.json (walkAll) and prints the plant data.
   - Alan, 5 steps: proposed p1, p3, p5, then try 3's p9 and p13. Steps +0.075 +0.099 +0.207 +0.171 +0.164.
   - Inês, 6 steps: proposed p1, p3, p5, try 1's p7, try 3's p9 and p13. Steps +0.080 +0.096 +0.114 +0.090 +0.179 +0.203.
   No nudges, no missing frames. The steps are uneven where poses were left out (the long ones hold longer); this is
   the timing the page previewed. Approved in approvals.json; plant data in core.js. Checked: both wire in with step
   lengths; smoke intro, bath, ineskey, duarteines, bench, walklab, coldopen, semuseum, finale, rigtest pass.
20. **Item 5 of the to-do list ("do 5"): Amália's line, speed, README.**
   - **Amália's first hello** (`amalia_hello_2`, 13.6 s, 11.1 chars/s against her median 12.4): her pace was fine;
     seven pauses between phrases (0.3-1.1 s, 4.3 s in all) made it long. Cut to 0.35 s each and 0.55 s for the
     [beat] before "Lino", with 20 ms crossfades inside the silences: 11.95 s, -22.1 LUFS. Lip-sync redone
     (lipsync.py; Rhubarb at the scratchpad path). The original is in git history (before 7a96453).
   - **Speed:** no real phone here, and the container has no GPU (WebGL and canvas run in software), so its frame
     rates mean nothing for a phone: 5-15 fps unthrottled, ~1 fps with the CPU slowed 4x. What it does show: a CPU
     profile of the Lavadouro (the heaviest room) puts the game's own scripts under 1% of the time; 22% is
     `drawImage` (pixel copying a phone's GPU does) and the rest is the browser's own work. The depth parallax re-uploads the room picture
     each frame in rooms with moving things painted into it (`Parallax.draw(..., live)`), normal GPU work. The
     slow-device fallback (warp and parallax off after ~4 s of slow frames) is in place. Added a readout for a real
     device: `?fps` shows frames a second, the slowest frame and whether the effects are on (render.js). Next
     step: the user opens the live site with `?fps` on their phone and reports the numbers per room.
   - **README:** nineteen locations, the cast table (Vasco, Teixeira, Duarte, Lino, the washerwomen), about 1,360
     lines levelled to -21.5 LUFS, lip-sync, the one-sheet walks and the walk lab, faces (Alan, Inês, Vasco,
     Teixeira), warp, parallax, soft occlusion, sharper stills, the speed fallback and `?fps`. The walkthrough has a
     note that it predates the Sé chapter and the visits (not rewritten: a verified walkthrough should come from the
     playthrough test, to-do item 4).
   - **Not done, needs the user's call:** small moving details (pendulums, the tower bell, the boat's lanterns) and
     props over the furniture cuts both change what the rooms look like (layers cut from or painted over the
     backgrounds), and the user has ruled that the game backgrounds must not change.
21. **Small moving details in every room** (the user: "do the small moving details but review each room to add
   some"). An agent reviewed all 20 rooms (screenshots, what already moves, proposals with coordinates checked on
   zoomed crops of art/bg). Everything is drawn over the painting: no art/bg file changed.
   - **New helpers in js/fx.js:** `sway(..., up)` (free edge at the top: plants, cypresses, flames), `ripple`
     (reflections, heat), `billow` (both ends held: a dust sheet), `flame` (a small live flame on a wick),
     `trickles` (beads running down a pane), `rain`, `moth` (or a fly, darker), `twinkle` (far windows, one going
     dark now and then), `dapple` (leaf shadows), `passer` (someone behind frosted glass), `sweep` (headlights on
     blinds), `feather`, `fan`.
   - **Per room:** shop: steam off the coffee mug, condensation trickles, someone passing the door glass (day), a
     moth round the lit lamp (night); street: chimney smoke, mist down the stairs, the window-box geraniums; map:
     light on the Tejo, the steamer's smoke, haze; police: the desk fan, the coffee machine's pilot light, a fly
     round the tube; tavern: lantern flames, the night street through the door, a moth; lavadouro: three more
     sheets swaying, rain beyond the arches, the tank overflow dripping, the lamp on the wet floor; ferreira: rain
     on the door glass, the oil lamp's flame and heat shimmer, headlights across the blinds; convent: the votive
     candles, light on the font, the weeping stone weeping, mist at the far door; se_tower: pigeons breathing, the
     free bell rope stirring, a feather now and then; antiques: second hands on 8 clocks (ANTIQUE_CLOCKS), the
     curtain and the bell-pull cord; cais: the harbour clock's second hand, two gulls breathing, boats'
     reflections, lamp light on the cobbles; boat: the lantern flame, the porthole glint, drips off the boom, water
     under the next hull; cabin: the lantern flame, the oilskins swinging, fog past the porthole (0.2), a drip
     through the hatch; convent_night: candles, bats, green sparks, moonlight on the font; cistern: torch flames
     licking, their reflections, soot; cold_open: lamp flame, moonlight, condensation; se_museum: a window shaft,
     leaf shadows and bushes through the arch; se_cloister: birds over the garth (clipped to the arches),
     cypresses, dust while Vasco is in the pit, mist in the arcade; se_store: a window shaft, fog past the bars, a
     moth, the dust sheet billowing; bedroom: rain on the window, the town's windows, a moth.
   - **Fixed:** `S.windowFog` cut each puff flat at +-80 px (faint horizontal steps); the cold open's and the
     bedroom's fog rects now stay on the glass.
   - **Cost:** rooms that had no animBack (tavern, se_tower, cais, boat, cabin, se_museum, se_cloister, se_store)
     now re-upload the painting to the GPU each frame under parallax, like most rooms already did.
   - **Left for the user (need an object cut from a painting):** the Ferreira wall-clock pendulums, the tavern and
     cabin lanterns swinging, the Sé tower bells (the `bell1` layer exists, disabled), boats bobbing at the Cais
     and on the map, the street's shop sign and bracket lantern, the shop's newspaper corner, the museum lectern's
     page, the store's pendant lamp, the armillary sphere.
   - **Checked:** screenshots of all 20 rooms with crops at each addition (flames on their wicks, hands on the
     dials); smoke: all 38 scenes pass (run in two parts: the full list outlasts my 15-minute limit).
22. **Moving parts cut from the paintings** (the user: "let's do all of them and deploy", then: "not the
   pendulums", "the clocks stopped at 3:12", "also the bells... they are not being rung"). No art/bg file changes.
   - **Story fix first:** Ferreira's clocks had ticking second hands since the polish pass (e461769): wrong, every
     clock in the shop stopped at 03:12 (only the tide clock runs). Removed; also no second hands on the four tagged
     clocks on Lacerda's shelf (F, B, C stopped; J.C. waiting). No pendulums, no bells.
   - **`scripts/swing_cut.py`:** the object is found inside a box by GrabCut and saved from the ORIGINAL painting
     (art/layers/<name>.webp); what is behind it is OpenCV-inpainted a few px beyond its outline
     (<name>_under.webp, drawn still under it). At rest the two equal the painting; the small motions only uncover
     the inpainted margin. Options: `chain` (a strip up to the pivot: the tavern chains, dark on a dark wall),
     `outline` (find the object in another painting: the unlit night lantern). No Gemini: free and exact.
   - **Engine (render.js drawLayers):** layers can `bob` (px) as well as `swing` (degrees) about `pivot`, and carry
     an `over(g, t)` drawn with them (a flame that swings with its lantern); such rooms count as live.
   - **In the game:** tavern: both hanging lanterns sway on their chains with their flames (day and night cuts; at
     night the left one is out, so no flame); street: the shop sign and the bracket lantern (day and night cuts);
     cabin: the lantern swings against the roll, flame inside; lavadouro and se_store: the pendant lamps sway;
     cais: the moored boats bob and roll (1.5 px, 0.3 degrees).
   - **Not done:** the map's boats (too small and stylised to separate: GrabCut found nothing), the armillary sphere
     (turning a globe shows its other side, which a flat cut can't), the shop's newspaper corner and the museum
     lectern's page (they bend rather than swing: they need painted frames).
   - **Checked:** before/after crops (no seams, objects where painted); smoke intro, bench, lacthreat, quayfish,
     laundry, finale, tavernafter, fado, vascostore, twinswap pass.
23. **Walks: the engine fix for Alan and Inês** (the user: "a big problem with how Alan walks ... it seems to be
   getting worse"; then "both Alan and Ines are jumpy ... it might be the engine, not the actual frames").
   - **Cause:** entry 11's foot lock (`lock: 1`) holds the whole figure on one spot while a painting is up, then
     moves it the painting's full step at once. With 5-6 paintings a stride that is a stop-start jerk. Recorded in
     the street (Alan 231 px tall, 30 frames a second): at full pace he stood still on 77 of 90 frames and then
     jumped 19-48 px; Inês the same, jumps up to 44 px; Vasco's 8-pose walk 69 of 90, up to 24 px.
     A second fault: the walk's bob and head tilt ran once per painting (`sin(phase * PI)`), so with 5 uneven
     paintings they wobbled irregularly.
   - **Engine** (js/engine/actor.js): a new option `bob: 'step'` puts the rise and fall (lowest a quarter of the
     way into a step, highest three quarters) and a small head tilt on the step (`Actor.stepU()`, by ground covered,
     contacts from `walkSteps`), whatever the number of paintings. Walk options are now per character too:
     `CHARS[ch].walkOpt` over `WALK_DEFAULT`, under `window.WALK` (the lab). `WALK_DEFAULT` is unchanged.
   - **Presets** (js/story/core.js): `S.WALK_FIX` = `{ lock: 0, blend: 'cut', timing: 'foot', bob: 'step' }`
     (steady movement, a painting held as long as its foot travels, cut half way through it); `S.WALK_A` = the
     same with even timing, for the first painted cycle. `S.WALK_ORIGINAL.alan` keeps that cycle (main.js).
   - **In the game:** `S.WALK_FIX` for Alan and Inês, with their current paintings (main.js loadApproved). The user
     approved this in chat after the review page (below): "Alan - Engine fix, today's 5 paintings (but would use
     more fluidity), Inez with Engine fix looks ok". The other six walkers keep the default until they're seen.
   - **Previews:** `?walk=fix` (the fix for everyone), `?walk=a` (Step A: Alan on his first 8-painting cycle). Walk
     lab: a Bob select, "Engine fix" and "Step A" buttons, "first painted cycle" in the cycle list, URL options
     `&set=a|fix &cycle=first|game &who= &lroom= &go=0 &nofeet` for recordings.
   - **Review page** (footage from the engine, stepped 1/30 s at a time with `STEP_DT`/`HOLD`/`ADVANCE`, recorder
     script in the session scratchpad): https://claude.ai/artifact/V3SgC1xBjoyk7txRc31ASZ
   - **Plan agreed for what's left** (in chat): Step B, a 12-painting cycle for Alan (6 per step, the same poses for
     both steps with the legs swapped; a guide from Muybridge's walking-man photographs instead of the stick
     figures; checked by script for even foot travel, head lowest after contact and highest after passing, size
     within 2%); fallback, his legs on the rig (`?rig=1`). The user wants "more fluidity" for Alan: that is Step B.
     Then the engine fix for the other six (their review), then front/back walks.
   - **Checked:** node --check; validate (0 errors); smoke walklab, intro, bath, ineskey, bench, rigtest pass;
     recorded again with no preview switch: Alan 4.8 px every frame, Vasco unchanged.

24. **Walks: the engine fix for everyone** (the user: "just fix it", after hearing the other six still stopped and
   started). `WALK_DEFAULT` in actor.js is now `{ lock: 0, blend: 'cut', timing: 'foot', bob: 'step' }` (the same
   as `S.WALK_FIX`), so every walker moves at a steady speed, including the walks towards and away from the camera,
   the lantern walks and the extras; the per-character setting for Alan and Inês in main.js is gone (the
   `CHARS[ch].walkOpt` mechanism stays). The old behaviour is still in the walk lab ("locked" in its select).
   Checked: recorded in the street with no preview switch, at full pace each moves the same amount every frame and
   never stands still (Vasco 4.8 px, Lacerda 4.8, Celeste 4.1, Zé 4.9, Teixeira 3.8, Duarte 3.6, Inês 4.4); before,
   Vasco stood still on 69 of 90 frames. Smoke laundry, quayfish, lacthreat, semuseum, vascostore, visitcop,
   visitguitar, celeste, intro, walklab pass.

25. **"I'm a lot after lunch, too" restored** (the user: tweaked lines and the bath repaints "don't seem to be live").
   - **The live site was current:** its files matched `master` byte for byte (lines.js, sprites, the bath frames,
     approvals), and Netlify sends `max-age=0, must-revalidate` for them.
   - **The line was a regression in the code:** `alan_teixeira_sorry` was changed to "after lunch, too" by the story
     audit (56f8df50, 18 Oct) and re-recorded (cb2370db); the round-2 commit (a67c048) wrote the old "before lunch"
     back and dropped the recording, and the polish pass (e461769) recorded "before lunch". Restored the 18 Oct
     text, recording (-21.7 LUFS, 64 kbps mono) and its Rhubarb cues (their `src` is that mp3's sha1), all from
     cb2370db; js/lipsync.js rebundled (only this line changed); `build-manifest.mjs` re-run (the voice version
     tag, and index.html's `?v=` tags, which entries 23-24 had left stale). A search of every line's history for
     wording put back to an earlier version found only this one.
   - **Bath frames:** no frame went back to an older picture. The 17 restyles of c0a4b0a are live; wash3,
     swim_wave, trunks_down, trunks_snap, fling, trunks_step, dress1 and jump_crouch keep the first paint, as
     the user chose then. Asked the user which bath moments look old.
   - Checked: validate 0 errors; smoke visitcop, copbed pass.

26. **Bath scene: wash5 and the swim frames out; the bath frames measured** (the user: the bath frames "look
   inconsistent - Alan is too muscular on some, they have different skin colour, size of the body is different";
   "remove wash 5 and both swims"; heights may differ, "since he has different poses").
   - ch2.js `bathEgg`: the washing loop plays wash1, wash4, wash2, wash3, wash6 (wash5 out); the swim/swim2 fallback
     (used only with no wash frames) is gone. The sprites stay in art/sprites. Smoke bath passes.
   - **Findings** (contact sheet of 41 frames at game scale, scratchpad): two builds are mixed: lean (jacket,
     undress3/4, fling, jump_fall, dress1, jacket_wink/grin) and bodybuilder (undress1b, 2a, 2, 2b, belt, boot,
     unbutton, jeans, trunks_down/step/snap, jump_crouch, drip, trunks_on, dress2/3, dress_boot). Skin runs from
     deep orange (jacket, jacket_wink) to pale (undress2). Head size (the jacket frame's head template matched at
     scale, mirror and +-25 degrees; heads in the frame's own height units): most frames 107-112% of the jacket's
     head (the jacket's is ~10% small); too big: jump_crouch 154%, dress_boot 125%, wash2 122%, trunks_down 121%,
     trunks_on 119%; too small: climb 93%, undress_boot 94%, jump_rise 96%. Not measurable this way: undress2,
     jump, wash3, dress_final. (The wash frames are drawn at WASH.h, so on-screen sizes still need checking.)
   - **User's references:** build from **alan_jacket**, skin from **alan_undress2b**.
   - **Plan:** (1) repaint the bodybuilder frames with the jacket's build, pose/face/clothes kept (Gemini, one pilot
     first); (2) skin_match.py to undress2b's skin on every bath frame, after (1); (3) scale outliers by head size
     (meta only, pose heights left as they are); (4) a review page playing the scene before/after, per-frame approval.
   - **Blocked:** no GEMINI_API_KEY in this container (`.env` is git-ignored and was not carried over); the user
     is to add it as an environment variable for a new session.

27. **The bath scene painted again from scratch, for review** (the user: "fully re-paint the scene ... up to 10 [frames],
   using Alan's bodytype and skintone from Teixeira love scene"; then: keep it a skinny-dip; "he will start undressing,
   and go behind the waterpool, and this is where he will take off his trunks and throw them away"; Celeste's white
   towel for getting out and dressing; underwear, not swimming trunks). Not in the game: `?scene=bath&bath=new`.
   - **Paintings (Canva, all `generate-image` from two references):** Alan cut from `pair_cop_cuffs` (build, skin) and
     `alan_side` (face, clothes), on green, `PORTRAIT_1_2`, exported full size through the scratch design (pages 25-44).
     Eleven frames: jacket off, T-shirt over the head, hopping out of the jeans (black boxer shorts), standing in his
     underwear, waist-up behind the tank flinging the underwear, waist-up washing (hair back, splashing his face),
     out over the rim with the towel, dripping in the towel, towel on with the underwear in hand, dressed with the
     collar up. Canva refused: anything with the underwear going on or coming off below the waist, and "boxer
     briefs" wording (once). Earlier tries kept in art/review/alan/bath_new (trunks versions, jacket-as-towel, the
     cannonball, jeans under the towel; manifest.json lists them). The exports are git-ignored.
   - **Fit** (`scripts/bath_new_fit.py`): keyed, standing frames scaled to the first frame's full height (720 sprite
     px), the others by head size (template match on the first frame's head); waist-up frames stand on their cut, drawn
     at `WASH` (the tank's waterline, h 380) like the old washing frames. art/review/alan/bath_new/sprites + sprites.json.
   - **Scene** (ch2.js `S.bathNew`, used when `S.BATH_NEW`, set by main.js for `?bath=new`): undress in front of the
     tank; fade, up behind the tank's wall (waist-up at `WASH`), the underwear flung on the old `drawShorts` arc;
     Celeste's shriek, Alan's line; splash; washing loop over narr_bath; fade; out at x 770 (in front of the tank: at
     880 the tank hid his legs) with the towel; celeste_bath_2; underwear in hand; the jeans, tee and jacket frames
     played as dressing; collar up; joke; laundryRemark. The old scene is untouched and still the game's.
   - **Open:** the towel stays painted on the tank's corner after he takes it (done in entry 28); the new frames have no face kits (no lip-sync on them yet).
   - **Review board** (the user: "a tool that will let me review the frames, order them and brief in tweaks and missing
     ones"): https://claude.ai/artifact/7q45C56o77oNXSCdqt1vzc (source scripts/review_pages/bath_board/, data.json =
     the frames and the first proposed order). Scene strip (reorder, duplicate, remove, hold ms, floor/tank, a note per
     step, missing-frame cards), paintings with a note each, overall notes, Approve, Play over the room at game size.
     Saved to its db doc `board/bath`: `{steps: [{id, hold, place, note} | {gap: true, text, hold}], frameNotes,
     overall, approved}`. Read it with ArtifactData get board/bath.
   - Checked: smoke bath (the old scene) passes; the new scene played through in Chromium with no errors (screens of
     the fling behind the tank and the towel by the corner checked by eye).

28. **Bath (review): the board's order applied; the tank built taller; Celeste's towel smaller, then gone**
   (the user's notes on the board, then: "make the pool higher", "apply to preview", "make the towel on the tank
   smaller, so it matches the one alan took", "create a version without the towel for after he's taken it", "apply
   everything to the review artifact"). Still not in the game: `?scene=bath&bath=new` and the board only.
   - **Board round** (`a04511a6`): `S.bathNew` follows the board's 22 steps (db `board/bath`; the user's first notes
     kept as `board/bath_v1`); new Canva frames (jacket shrug, tee lift, belt, jeans half, zip, boxers on/up under the
     towel); the fling now behind the tank on the floor past its far rim; `alan_bn_splash` skin evened
     (`SKIN_MATCH` in `scripts/bath_new_fit.py`). Open: washing his body (Canva refused twice, a gap on the board);
     jacket_shrug shows a vest, not his T-shirt.
   - **Taller tank:** Canva repainted the Lavadouro with a taller tank (`art/review/bg/lavadouro_tall_raw.png`,
     git-ignored, like all `art/review/bg/*_raw.png`); `lavadouro_tall.jpg` is the original painting with only the
     rectangle x>=828, y>=372 taken from it (feather 24, colour matched). **`art/bg/lavadouro.jpg` is untouched.**
   - **Towel:** two more Canva repaints of that picture (smaller towel; no towel), aligned to it; only their
     difference inside x 800-1050, y 392-590 (feather 8) is added to `lavadouro_tall.jpg`, so the room is identical
     and only the towel changes: `lavadouro_tall_smalltowel.jpg`, `lavadouro_tall_notowel.jpg`.
   - **Preview** (main.js, `?bath=new`): the room's `bg` is the small-towel picture, `bgs` preloads the other,
     `bgFn` switches on `S.bathTowelTaken` (ch2.js: false at the scene's start, true in the fade before he climbs
     out); `depth` stays `lavadouro_depth`; the tank's occluder outline (`y 680`) is redrawn round the taller tank.
     `S.BATH_TALL` moves `BEHIND` to y 418 and the in-water frames (`TANK`) to y 432.
   - **Board** (scripts/review_pages/bath_board/template.html; republished, version 3): same pictures (small towel
     until the first `climb`/`towel` step, then none), the tank and behind places at the new heights, and the tank's
     outline drawn over figures placed in the tank or behind it, as the game's occluder does.
   - Checked: the preview played through in Chromium with no errors (screens: undressing, washing with the small
     towel on the corner, out in the towel and dressed with the corner bare); the board drawn in Chromium at steps
     9, 10, 13, 14 with no errors.

29. **Bath (review): the fling full size behind the tank; the swimming frames in the water; the board's buttons**
   (the user: "the flicking of the boxers should happen behind the tank and not scaled down. and the in-water sprites
   should be place in the tank"; "the buttons on the review page dont work").
   - ch2.js `S.bathNew`: `BEHIND` h 280 -> 380 (his size in the water); with the taller tank `TANK` is x 1070, y 442:
     the waterline just short of the near rim's inner edge (y 449), in the middle of the water's surface (far rim
     y 401-417), measured on the painting.
   - main.js (`?bath=new`): the back basins' occluder (y 500) now stops at x 842 where the taller tank begins; it used to
     run to x 1068 and cut a shaded band across Alan in the water.
   - Board (version 4): same places; the tank's outline only over steps placed `behind`; in the tank the game's water
     ring is drawn at the waterline. Buttons: could not reproduce a fault (clicks and taps, desktop and phone width,
     local copy of the published page, all worked); made sturdier anyway: errors now show in the status line, a
     painting that fails to load no longer stops Play, and only the thumbnail is draggable (notes and hold boxes inside
     a draggable card can't be typed in on some browsers). The user pressed Approve on the board afterwards
     (db `board/bath`, 06:00 UTC); no notes changed.
   - Checked: preview played through in Chromium, no errors (fling, hair, splash screens); board drawn at steps 9, 10,
     12.

30. **Bath board: saves merge, screens stay in step** (the user: "do the site again, something is wrong", after
   "see my comments" found no notes on the board). Likely cause: each open copy of the board saved its whole state
   and never read later saves, so a stale screen (the Approve at 06:00 UTC) could write over notes typed on another.
   - template.html now follows `board/bath` live (`onSnapshot`); a stored change shows at once, or when the note being
     typed loses focus (the cards are never rebuilt under the cursor); a save is a three-way merge (`merge(seen,
     mine, stored)`: fields this screen changed win, the rest come from the stored board; when both screens reordered
     the steps this screen's order wins); notes a save would still drop are first kept in `board/bath_backup`. Play
     moves the highlight only (`mark()`), no rebuild. The status line shows the last save's time.
   - Checked in Chromium with a stand-in store and two screens: a note typed on each at once both survive, the typing
     screen picks up the other's note after leaving the box; clicks and taps (desktop, phone width) still work.
     Published as version 5. Notes lost before this can't be recovered (the store keeps no history).

31. **Bath (review): the board's notes, round 3: mirrored steps, the throw behind the tank, torso sizes, the boxers
   thrown** (the user's board notes, then: "his bottom part needs to be occluded by the tank (he is standing behind
   it)", "closer to the western edge of it", "match the size of his torso images with his actual torso when we see the
   full body", "using code, take the boxers he is throwing in the air, and make them naturally fly to the front of the
   tank, where his character will be after getting out of it").
   - **Mirror per step:** board steps carry `flip` (a tick box on each card; drawn mirrored about his anchor); set on
     steps 3, 7, 15, 16, 19-23 as the notes ask (db `board/bath` updated, the notes kept). ch2.js `show(k, ms, flip)`
     sets `p.dir = 'w'` for those (the engine mirrors a sprite that faces east when he faces west).
   - **The throw:** `BEHIND` x 900 (the tank's west end; his torso is 32 px right of the frame's anchor), y 440 (the
     cut 40 px under the far rim, which hides him from the navel down).
   - **Torso sizes:** the waist-up frames' head match had failed (throw 1.07x, hair 1.30x too big); measured brow to
     chin on the fitted sprites (standing 56 px) and set as `FIXED` scales in `scripts/bath_new_fit.py` (fling 1.211,
     hair 1.721, splash 1.758); they are now drawn at his standing height in the room, 360 (`BEHIND.h`, `TANK.h`;
     was 380). Board places use 360 too.
   - **Boxers:** the fit script's `LOOSE` cuts anything but the figure out of a frame into its own sprite
     (`alan_bn_boxers`, with `dx`/`dy` from the throw's anchor) and crops the figure. ch2.js `S.throwBoxers`: from
     where they were painted, a thrown body's path (50 px up past his hand, then down) over the front of the tank in
     1.15 s, spinning, to land flat with a shadow at (795, 668), in front of where he climbs out; drawn in `animFg`;
     gone at `pants_on` (picked up). The board plays the same throw during the fling step and shows them on the floor
     until the boxers step.
   - Board fixes on the way: a late echo of an earlier save no longer replaces newer typing (notes 19-22 had been
     cut short by it); backups only when another screen's notes would go.
   - Open from the notes: Canva repaints (T-shirt for the tank top in step 1; off-white towel in 16-17; boxers, not
     the towel, in his hands in 17), new frames (step 9: torso reaching down behind the tank; step 13: leaning on the
     rim in the water before climbing out), more poses in the water.
   - Checked: the throw captured in Chromium every 180 ms (arc over the tank's front, landing at his feet), the
     swimming and towel frames at the new sizes, no errors; board steps 10, 11, 15, 16 drawn; published version 10.

32. **Bath (review): the Canva round from the board's notes; the cannonball** (the user: "yes, do the Canva ones";
   "we also need him in a 'cannonball' position for jumping into the tank. and he has to be naked for that, to keep
   continuity. you need to find a clever way to make canva paint it"; new board notes: "stepping forward (to go
   behind the tank", "need more different poses", "we need more stages of the previous image").
   - **Canva (generate-image, refs MAHYnPL0CuE + MAHYnEDJ7bs, exports through DAHYZ-SDzRE pages 58-68):**
     jacket shrug in a short-sleeved white T-shirt (c_A2), off-white towel stepping into the boxers (c_J2; the first
     wording refused), off-white towel with his hands on the boxers (c_K2), waist-up reaching down behind the tank
     (c_M), waist-up pushing up on the rim (c_N), relaxing arms out (c_O), tossing his wet hair (c_P; came with
     shorts, cut at y 1332; "shaking his head like a dog" refused), walking off in his boxers (c_R), sitting on the
     rim with the towel over his lap (c_S), stepping down in the towel (c_T; first painted in shorts, its recolour
     refused, painted again with the towel round his hips). Replaced versions kept in the library (`_v1`, `_v2`).
   - **The cannonball, bare:** Canva paints him in shorts whatever the prompt, and refused the skinny-dip wording. The
     trick: paint the tuck with shorts (c_Q0, kept), then a second generate-image *editing that painting*: "his short
     black shorts become exactly the same warm tan colour as his skin, completely plain and seamless..." - accepted,
     and in the tuck that reads as bare (c_Q). (A code fill of the shorts with his skin was tried first and dropped:
     it looked like skin-coloured shorts.) The same recolour on a standing figure was refused.
   - **Fit** (`scripts/bath_new_fit.py`): new frames added; `CUT_AT` (rows of the export) for the reach (hands below
     his hips) and the toss (shorts); `DESPILL` for the rim push (his body fades into the green: no green left below
     y 1200); `FIXED` scales measured as before (reach 1.58, rim 1.59, relax 1.24, toss 1.56); the cannonball, walk,
     sit and step-down by the head match (checked against the standing frames at game scale).
   - **Scene** (ch2.js): the walk round the back (hop 8 px x5; the tank hides his legs as he passes its corner); the
     reach (1 s), the throw; the cannonball from behind the tank over and into the water (700 ms, a thrown body's
     path, the tank's outline hiding him as he drops in) then the splash; the swim cycles hair, toss, relax, splash
     (the board's order); the push up on the rim (`RIM`: hands on the near rim at y 458, the water ring at 418); out
     over the rim, then sitting on the corner and stepping down (`CORNER` x 805, y 684: drawn just in front of the
     tank; both painted facing left, not mirrored), then the towel.
   - **Board** (version 11): places `rim`, `air` (the top of the arc), `corner`; the stored board updated in place
     (versions 231-232): the gaps and the duplicate steps the user marked filled with the new paintings, notes kept
     with what was done appended. 29 steps.
   - Checked: the game played through in Chromium with no errors, the new moments captured (walk, reach, the jump,
     toss, relax, rim, sit); the board drawn at steps 9-21.

33. **Bath (review): skin evened out across the scene** (the user, on the cannonball: "Ok, that works. Skin colour
   correction might be needed"). Measured the skin (scripts/skin_match.py's mask, Lab median) on every fitted frame:
   the cannonball came out oranger (a +3, b +4), the step down lighter (L +17), the tee lift darker (L -16), others up
   to 10 off. `scripts/bath_new_fit.py`: `SKIN_MATCH` is now every frame his bare skin shows in, shifted to the median
   of those; `CLOTHED` (the jacket frames) left out, as the leather reads as skin to the mask. After: all within 2-3 of
   the median. Board republished (version 12) with the new paintings.

34. **Bath (review): natural placement - the walk round, the push out, the dive under; the user's board tweaks**
   (the user: "walking behind the tank looks off and also getting out of the tank (pushing up) doesn't seem very
   right"; "we also need to have the canon ball sprite actually fall into water"; "check my tweaks on the board").
   - **Walk:** was moved right at the front of the room (y 650), so the tank's front hid his body with a foot poking
     out below its corner. Now away up the tank's left side, (820, 650) to `WALK_TO` (790, 545) in 1 s with a step bob,
     smaller by the room's depth, then he fades and is found behind the tank.
   - **Push out:** the old painting had his hands 40 px below where his body ended, so with the hands on the near rim
     his body floated mid-tank. Repainted (c_N2: palms on the ledge at waist height, elbows up; the shorts Canva added
     between his hands removed by `NOT_SKIN`; scale 1.75 measured), placed with the palms on the near rim's top
     (fingertips at y 461, over its edge) and his waist in the water 30 px behind (the ring at 432). Old one kept
     as `alan_bn_rim_v1`.
   - **The dive under:** the jump ends with his feet on the water (TANK.y), the tank's outline off from half way down
     (`onTank`, a new switch on the occluder's `when`), then the splash, the water ring and `p.sink` from 0 to 0.6 in
     260 ms: the engine draws him lowered and cut at his foot line, so he goes under at the waterline.
   - **The user's board** (db version 247, approved): hair mirrored, the toss dropped, splash mirrored (swim: hair,
     relax, splash); sitting moved to before climbing out ("position correctly on the tank edge"): now seated on the
     front rim (`SEAT` x 910, y 615, h 360: the painting's seat on the rim's top, his legs over the front; `onTank`
     keeps the tank from hiding him), the towel snatched off the corner beside him; then out over the rim, down,
     the towel; the boxers going on mirrored. Board: places `rim` moved, `edge` added; republished (version 13).
   - Checked: Chromium with the game clock slowed for the short moves: the walk, the cannonball over the water and
     going under in the splash, the push out, sitting on the edge; no errors.

35. **Bath (review): ripples behind his hands; realistic splashes** (the user: "the ripple effect should be occluded by
   his hands"; "we need realistic water splashes").
   - **Ripples:** in the push out his arms reach past the water to the rim, and the swim ripples (drawn over
     everything, in `animFg`) crossed them. ch2.js `armsOut`: the ripples are drawn on their own canvas, the
     painting's arms (all but its middle fifth, his body) cut out of it with `destination-out`, then laid over the
     room; elsewhere they still cover the cut at his waist. The board does the same for its `rim` place. The rim
     painting also lost the last of Canva's shorts (a drawstring strand: grey-black removed across the strip, the box
     widened to x 180-700).
   - **Splashes:** `S.splashAt(x, y, s)` replaces the 26 white dots on a half circle. Seeded (the same each time):
     30-120 drops (mostly fine, a few heavy) each on its own thrown path (`SPLASH_G` 1100 px/s2), drawn as small
     rounded drops drawn out a little by their speed, soft dark edge, a glint on the big ones; each makes a small ring
     where it comes down; a churned white patch and foam rings spreading flat (ry = 0.13 rx); for a big one (s > 0.6:
     the cannonball) a crown of two thin water sheets curling out either side, a column rising out of the middle and
     collapsing (0.12-0.9 s), and spray. Used by the cannonball (s 1), the face-splashing pose in the swim (0.3), the
     push out (0.35); the old scene's splashes go through it too (s 0.8).
   - Checked: the game in Chromium with the splash clock stepped 110 ms a frame (crown, column, drops, rings), the
     small splashes, the ripples behind his arms (before/after crops); no errors. Board republished (version 14).

36. **Bath (review): the walk behind the tank lined up** (the user: "the walking behind the tank scene alignment is
   still not right"). The walk ended small on the floor (by the room's depth), then a fade, and he came back behind
   the tank at the front-of-room size (360): two places and two sizes for one man.
   - Measured: his height by depth (`height()` with no `h`: 371 at y 650, 276 at 560, 218 at 500); the tank's back
     wall meets the floor at about y 563 (front wall 240 px = 0.58 of his height there; the far rim at ~405).
   - ch2.js: `WALK` on the floor all the way: up the tank's left side to (800, 560), then along behind it to (900, 555),
     no fade; there the waist-up paintings take over at his size there (`BEHIND` x 900, y 420, h 271: his waist half
     his height above his feet, just under the far rim, which hides him from about the navel down). The cannonball
     grows from that size to his size in the water (`TANK.h`) as he comes over.
   - main.js: the tank's occluder gets a floor edge (`base` [[843, 563], [876, 692]]: the left wall's foot): beside
     the tank he is in front of its left wall (before, his hip was cut by it); behind it, hidden.
   - Board: `behind` place moved to match (version 15).
   - Checked: the walk stepped 200 ms a frame in Chromium (up the side, along behind, the reach at the same size), then
     the throw, cannonball, sit, climb, step down; no errors.

37. **Bath (review): the frames doubled - an in-between after every step** (the user: "double the number of frames,
   and have at least one transition frame added for each existing, to make the movement more fluid").
   - **22 new Canva paintings** (pages 70-91 of DAHYZ-SDzRE; i01-i22_export.png), each `generate-image` with three
     references: the build/skin one, the painting before and the painting after, asking for the pose half way
     between. Refused once: lowering his arms and leaning back in the water (retried as hands coming down to his
     shoulders). Two water frames came with shorts (wiping his face, up on locked arms): removed by `NOT_SKIN`.
   - **Reused for the dressing half** (played backwards): jeans at the knees, unbuttoning, tossing the tee, tee up
     to the armpits, an arm out of the jacket. So 27 in-betweens from 22 paintings; the board has 55 steps (was 28).
   - **Fit:** `alan_bn_x_*` in `scripts/bath_new_fit.py`; upright ones by full height (`STAND`), the rest by the head
     match; the head match runs a few % big on turned and bent figures, so their scale was measured by the size of
     the dry hair's mass against the standing frames and set in `FIXED` (also for jeans_off, climb, walk, sit,
     step down, cannonball: all now within a few % of the standing frames). Skin matched like the rest.
   - **Scene** (ch2.js): `IB` 420 ms per in-between, main holds trimmed ~10-20%; the walk alternates its two strides
     every 280 ms as he moves; the swim loop is hair, hands down, relax, scoop, splash, wipe; up on locked arms
     after the push out; legs round off the edge, climbing down, the towel tucked, the boxers picked up (the thrown
     ones on the floor go as he picks them up), up to the knees, jeans held open; then the reused ones dressing.
     Facing per step as the board's (in-betweens of the left-facing half mirrored).
   - **Board** (version 16; db version 249): the in-betweens inserted after each of the user's steps, notes kept,
     "✓ in-between" on the new ones; the towel now gone from the corner from when he sits on the edge.
   - Checked: the scene played through in Chromium logging every pose and facing (62 changes, the order above, all
     55 steps), screenshots of the in-betweens in the room; the board drawn; no errors.

38. **Bath (review): cross-fades between all the frames; the frames aligned one to the next** (the user: "makes sure
   that there is a smooth crossfade between the frames. And ideally align them all so that the transition is as
   little visible as possible"; also asked whether Google could make background-free video for scenes like this).
   - **Cross-fade:** actor.js `crossFadeAll(dur)`: while set, every frame change of that actor dissolves over `dur`
     (through the existing forced cross-fade, `xfNext`); ch2.js `S.bathNew` sets 0.16 s at its start and 0 at its
     end. The board's Play dissolves 160 ms between steps too.
   - **Alignment:** the paintings were anchored at their feet (the middle of the bottom 6%), so the body jumped up to
     ~45 px sideways when the stance changed. `scripts/bath_new_fit.py` now anchors at the body (`body_x`: the middle
     of the widest run at the hips, or chest for waist-up; the old one kept as `foot_ax`); then the new
     `scripts/bath_new_align.py` (run after the fit) slides each painting to where its shape overlaps the one before it
     most (IoU of the alpha masks at game size, mirrored as played, -90..+90 px), chained through each run of the scene
     (`RUNS`: floor undressing, behind the tank, in the water, at the rim, dressing). A painting used twice keeps the
     place it got first (so the five reused in-betweens fit the undressing better than the dressing). The thrown
     boxers' offset follows the fling's anchor.
   - Checked: onion-skin sheets of every consecutive pair before and after (the bodies now overlap, the limbs change);
     the scene in Chromium with each step screenshotted (walk, behind the tank, the dive, the water, the rim, the
     climb out); board Play and buttons; no errors. Board version 17.

39. **Bath (review): the dressing half's own in-betweens** (the user: "Maybe you could do those dedicated paintings to
   fix", of the five undressing in-betweens played backwards while dressing, which could only be aligned for one).
   Five Canva paintings (pages 92-96, d01-d05_export.png), each from the frames either side: pulling the jeans up,
   buttoning them, the tee held up to put on, the tee pulled down, swinging the jacket on. `alan_bn_y_*` in the fit
   (upright: by full height; the tee-down and jacket ones left out of the skin match, too little bare skin to measure),
   `scripts/bath_new_align.py`'s dressing run uses them; ch2.js plays them in place of the reversed ones; the board's
   five steps swapped (db 250, board version 18). The undressing in-betweens now appear once each, aligned for their
   own place. Checked: the scene's pose log in Chromium (the dressing run as above), no errors.

40. **Duarte's upstairs scene rewritten (review, `?duarte=new`)** (the user: the horseplay "doesn't work with Duarte's
   playful, nonchalant personality... slightly romantic, but with mutual agreement of no strings attached"; then: more
   kisses standing and on the bed; Alan's T-shirt has no buttons, so he unbuttons Duarte's shirt; continue with a push,
   Alan falling back on the bed, arms behind his head, legs apart, Duarte kneeling with his hands on Alan's thighs and
   his head down, painted on his own). The game's scene is unchanged until approved.
   - Script (approved): Duarte browses ("best stock"), sets the terms (no second acts; Alan has a bell to stop by
     06:25, so neither is free for one), a chord lesson that was "the excuse", a slow kiss, jackets, a longer kiss, the
     T-shirt, shirtless, the push, the bed, then two bed paintings (kiss; laughing, new narration) and the afterwards
     with "Tuesdays, then? Or not. No promises." / "No promises. Bring the guitar." Lines `guitar_r1..r6`, `alan_r1/r2/r4`,
     `narr_room_guitar_r`, `guitar_room_3r`, `alan_room_guitar_2r` (js/lines.js), voiced with the ElevenLabs connector
     (eleven_v4, cast.json voices, take 1 in audio/voice; take 2 on the board), Rhubarb cues, manifest rebuilt.
   - Paintings: Canva, Duarte left, Alan right, on green: 12 pair frames (6 keys, 5 in-betweens, the push; the jacket
     frame repainted for the T-shirt; Canva refused a shirtless standing kiss three times, so there are two standing
     kisses, not three), Alan lying, Duarte standing and kneeling (solo), two bed stills (edits of one painting).
     Exported through `DAHYZ-SDzRE` (the design is at Canva's 100-page limit: reuse pages 3, 4, 6, 7, 22 by
     `update_fill`). `scripts/duarte_new_fit.py` keys and fits them into `art/review/alan/duarte_new/` (pairs: Alan
     720 px tall, anchored between his legs, Duarte's feet as px/pfy, no overlap sliding; a magenta boot recoloured;
     `--solo` for the bed sprites, with `lap` and `hands` points); stills in `art/review/stills/still_duarte_bed_*.jpg`.
   - Code: main.js loads the sprites and stills on `?duarte=new` (`S.DUARTE_NEW`); visits.js `S.visitGuitar` plays the
     new sequence in that case (the pairs dissolve as rigid pairs do; Duarte kneels where his palms meet Alan's lap).
   - Checked: `?scene=visitguitar&duarte=new` in Chromium, each step screenshotted, the hands 12 px from the lap point,
     no errors. Board: https://claude.ai/artifact/Lnt7GxLaAP37ukzBXXwCAb (notes in db docs `duarte/*`).
   - To do on approval: replace the old sequence, promote the sprites, update docs/STORY.md (line ~687).

41. **Sound pass (review, `?sound=new`)** (the user: "review the sound effects added to the game, and do a comprehensive
   sound design for each room and situation (sound FX, keep the music as it is)"). Full write-up: `docs/SOUND.md`.
   - Review found:
     - The Cistern, Cais do Sodré and the Maria Fé's deck had their `ambience` and `floor` swallowed by a `//`
       comment on the same line (silent rooms, no steps).
     - The cabin played the deck's bed, though it has its own.
     - 33 clips start late, up to 0.44 s of silence in front.
     - `dial_click_3` is silent.
     - Drips, settling stone, a night dog and paper shuffles were scheduled but never recorded.
     - Footsteps were synthesised.
     - Alan's room used the shop's bed, and the tavern at night had none.
   - New recordings: ElevenLabs sound generation (`eleven_text_to_sound_v2`, flow safhod95hJQa6sNqOwhU, 4 variations
     each, about 2,200 credits in all), cut and levelled by `scripts/sound_new_prep.py` into `audio/sfx`:
     - footsteps `step_{wood,stone,cobble,tile,wet,deck}` (4 takes each);
     - details: dog, paper, drips, stone, canary, voices at a window, wind through arches, dial clicks _4-_7;
     - loops: `amb_bedroom` (30 s), `bell_hum_soft`, `water_lap`.
   - Code, all behind the flag:
     - `js/audio.js` `SOUND_NEW`: `LEAD` offsets (clips start where their sound starts), `BROKEN` takes, recorded
       footsteps (random take, ±6% pitch, `STEP_VOL` 0.32), the new beds and details, attic and cold-open acoustics.
     - `NEW_ONLY` keeps every new file out of the game without the flag (some fill names the game already asks for).
     - `js/story/main.js`: the room fixes (ambience and floor for cistern/cais/boat, deck floors, the cabin's,
       bedroom's and night tavern's beds; the calm cistern after the rite).
   - Checked: Chromium visiting 14 rooms with and without the flag. With it, every room loads its bed and the
     recorded steps play. Without it, unchanged: cais, boat and cistern still silent. No errors.
     Board: https://claude.ai/artifact/EEpFmqUk8Tv7pfZU49RW3j (each room before/after, footsteps, notes in db `sound/*`).
   - Not checked by ear (no listening here): the takes were picked by measurement (single clean step, level, the
     steadiest loop), so some may need swapping on the user's notes.

42. **Approved and deployed: the new bath, Duarte's rewritten scene and the sound pass** (the user: "Deploy all", and
   asked, "Make all three default, then deploy").
   - The three switches are now defaults: `?bath=old`, `?duarte=old` and `?sound=old` bring back the earlier versions
     (`js/story/main.js`, `js/audio.js` `SOUND_NEW`).
   - `.gitattributes` lets into the export only what the game loads from `art/review`:
     - the bath and Duarte sprite sheets (`sprites.json`, `sprites/`);
     - the two taller-tank paintings;
     - the two Duarte bed stills.
     The review sheets stay out.
   - docs/STORY.md: Duarte's upstairs scene as it now plays. docs/SOUND.md: status.
   - Checked before deploying, at default URLs in Chromium: 14 rooms (beds and recorded steps), the Duarte scene to
     the afterwards, the bath scene's 60 poses. No errors.
   - Deployed: commit `3c1d770f`, Netlify deploy `6ad948e0972297b45a1ffdcc`. Live checks: the page, the review sprites
     and stills, the new sounds all 200; `/.env` and the review sheets 404; the live JS has the new defaults.
   - Still to tidy (no change to what plays): fold the flags and the room fixes into the rooms themselves
     (docs/SOUND.md, last section), and promote the review sprites out of `art/review`.

43. **Faces for the new paintings (review)** (the user: "since many new sprites were added, I think we need to add
   talking and blinking to them").
   - 69 face sets, off in the game until approved (`"ok": false`; `?faces=all` shows them):
     - Alan: 57 sets (the bath scene's frames, `alan_dn_lie`, the Duarte pairs).
     - Duarte: 12 sets (`FACE_CHAR=guitar`): `duarte_dn_*`, and in the pairs as `<frame>__guitar`.
   - Mouths (A-F) only where someone speaks over the frame: `alan_bn_fling`, `duarte_dn_stand`, and both faces in
     `pair_duarte_{book,terms,lesson,jackets,shirts}`. Every other frame blinks only.
   - Left out:
     - `pair_duarte_tee` for Alan (his face is under the shirt);
     - the three kisses (eyes shut already);
     - `x_wipe`, `splash`, `x_surface` (hands over the face, eyes shut);
     - the unused `_v` variants.
   - About $5.70 of Gemini (`art/review/log.md`). Four edits were truncated when the first run was killed;
     regenerated.
   - `scripts/face_kit.py`:
     - reads frames from the review sheets (`REVIEW_SRC`);
     - `NEW`/`TALKS` pick mouths or blinks;
     - `find <frames>` merges into the index;
     - each set records the painting it was cut from (`src`).
   - `js/engine/faces.js`: a review-sourced sprite now keeps the face sets cut from that same painting. Before, it
     dropped every face.
   - Checked: the Duarte scene in Chromium with `?faces=all`: every patch loads, Duarte's mouth moves on his line
     and Alan's stays still, no errors. Review page: https://claude.ai/artifact/BpsVxYMnqoVjAssVKxBMmx (db
     collection `faces_new`). Set `"ok": true` in `js/faces.js` for the approved ones.

44. **Every new Alan frame talks; Inês behind the desk.**
   - Faces (the user: "make all the sprite with visible mouth be able to talk, in case the script changes"; then "stop,
     don't do the speaking on all cast; do just the new ones for Alan"):
     - All 58 of Alan's new sets now have mouths A-F as well as blinks. Duarte's 12 are as in entry 43 (mouths only
       where he speaks).
     - A run for the rest of the cast was set up (`CAST` in `scripts/face_kit.py`: Rui, Amalia, Tomas, Lacerda,
       Celeste, Ze, Abilio, Lino, the speaking extras, Duarte's and Teixeira's other solo frames) and stopped before
       any edits: only Rui's faces had been found, and that index was removed.
     - About $12.70 of Gemini for Alan's 310 mouths.
     - Review page republished (each set's patches packed into one strip, `t/<set>.webp`):
       https://claude.ai/artifact/BpsVxYMnqoVjAssVKxBMmx. All 70 sets are still `"ok": false`.
   - Inês behind the desk (the user's screenshot: her legs over the grandfather desk while she shelves books at 345, 550):
     - The shop had no occluders. It now has one: the desk's right pedestal and the hutch's side
       (`js/story/ch1.js` `ROOMS.shop.occluders`, front on the floor at y 560).
     - Checked in Chromium: Inês at the shelving spot is hidden by the desk's side; Alan in front of it is not; no errors.

45. **Two engine audits (agents), merged; the new faces approved.**
   - Cross-fades (the user: "make sure that all of the sprites across all of the game use the same cross-fade natural
     transition between the frames. I think even Inês at the beginning loses it"). `js/engine/actor.js` `drawBody` and
     `composeFrames`: any frame change that isn't a morph or a near-identical pair now dissolves (`XFADE` 0.2 s standing,
     `WALK_XF` 0.14 s walking, `XFADE_SHORT` 0.1 s per hand-over in a turn through the front view). Before, these cut:
     - talk gestures (Inês's alone, about 37 cuts in 5 minutes);
     - poses with no morph data (Inês's jobs, Alan's yawn and swoon, Vasco's reactions...);
     - front-view turns and facing changes;
     - the review sprites;
     - a solo frame into a pair painting;
     - a failed warp;
     - a change mid-dissolve, which popped (now the more visible painting is the one kept).
     A hidden figure comes back without a ghost of its old frame. Kept on purpose: walk steps (entry 11: a dissolve
     ghosts a double leg) and a figure appearing. Agent commit b70b50f2; one conflict with `walkOpt(this)`, resolved.
   - Breathing and head tilt (the user: "check if the script responsible for making the characters look like they are
     breathing, head tilting etc is applied to all"). All 731 frames go through `Actor.motion`. Two gaps fixed:
     - the 19 waist-up bath paintings tilted about the face, not the neck, and six had no tilt at all: `waistDrop(sp)`
       places a `waist` painting on his whole standing figure;
     - the bench man had no tilt (his painting counted as a group): new `anim.wide`, and `npc_bench` has
       `anim: { wide: false }`.
     Left by design: the pair paintings (never bent), Light mode (breath only), groups, lying figures, the cat, the tram.
     Agent commit 42f04a1d.
   - Faces: the user approved Alan's and Duarte's new sets. All 70 are `"ok": true` in `js/faces.js`.
   - Checked after both merges: validate 0 errors; Chromium: the bath scene (60 poses) and Duarte's scene, no errors.
   - Deployed (the user: "Deploy all"): commit `9c9cde46`, Netlify deploy `6ad9600e5645b03d56620317`. Export smoke test:
     Duarte's scene, the bath and the shop desk, no errors. Live checks: the page 200, `/.env` 404, new face patches and
     review sprites 200, the live `js/faces.js` has all 70 new sets on, the live `actor.js` has `waistDrop`, and the live
     `ch1.js` has the shop's desk occluder.

46. **NPC size and feet check; fixes proposed, not in the game** (the user: "some, especially background character, have
   uneven sprites when they animate - different sizes. Please check this and everything else we checked about Alan";
   faces left out on purpose: "They are not meant to speak and blink yet").
   - Measured every frame of the 32 NPC figures in every room (`scripts/npc_check/`, run from a scratch folder against
     a server on :8098: `dump.mjs` lists each room's NPCs and frames; `reg.py` SIFT similarity against the base frame;
     `head.py` / `two.py` the base head and feet matched across scales; `feetjump.py` the feet overlaid at game size;
     `sheet.py` contact sheets at game size; `ghost.py` mid-dissolve overlays; `propose.py` the fixes).
   - Size is fixed only where two measures agree, against the character's idle/talk frames. Feet anchors are fixed
     where the feet overlap well (IoU >= 0.6): moved to where the base frame's feet stand.
   - **Found (8 characters, 51 frames; `art/review/npc_fix/proposal.json`, old -> new `h` / `ax` / `fy`):**
     - Abilio: his two idle paintings alternate and `abilio_idle2` is 13% small; `read`, `point`, `shout1` jump a fifth
       of his height sideways (anchors at one edge).
     - Vasco: about half his frames anchored on one foot, the rest between the feet (5-12% jumps); coffee, coffee_sip,
       amused, stand_up small, fluster large.
     - Ze: `ze_hammer` 25% small (the hammer was counted in his height); toss, burst and the undressing set 5-12% small;
       `ze_strip3` jumps sideways.
     - The washerwoman in black: `npc_washer1_b` 10-15% small. Celeste: `celeste_wring2` 6% small.
     - Rui: feet shuffle 2-5% between frames. Lacerda (robe): `robe_read` jumps. The bench man: `doze2` sinks.
   - **Checked and fine:** the rest of the cast and extras (Ines, Lacerda, Amalia, Tomas, the nun, Lino, the menders,
     cards, couple, fish seller, guard, volunteer, Teixeira, Duarte, the laundry woman, the second washerwoman).
     Breathing, tilt and cross-fades already cover every NPC frame (entry 45). Skin tone read by face-patch Lab is
     too noisy to act on; by eye the sheets are even. Left alone: `tomas_kneel` (ch5.js places him for it), the
     lying/reclining figures, Pessoa (each cat pose has its own `h` in ch1.js).
   - Noticed, not a size issue: `npc_bench_wistful` paints the bench man bareheaded (his cap is gone).
   - Review board: https://claude.ai/artifact/CfA6A88JFRC1yGXhhnYcAg (per character: now vs proposed, dissolving as
     the game does; decisions in its database, collection `npc_fix`). On approval: write the approved characters'
     values from the proposal into `js/sprites.js`, rebuild morphs for the changed frames if any, validate, smoke.
   - **Decisions (board, 22 Oct):** approved Celeste, Lacerda (robe), the washerwoman in black, Rui, Vasco, Ze;
     rejected Abilio ("abilio_idle2 is much bigger") and the bench man ("we need to redraw his sprites so the bench
     doesn't move").
     - Applied the six to `js/sprites.js` (59 values, file order kept). Also `vasco_coffee_talk` scaled with the
       other two coffee frames (the validator's 4% talk/idle size rule caught it).
     - Rebuilt the 77 morph pairs touching changed frames (`FORCE=1 scripts/morphs.py`), the washerwoman's with
       `INV_IOU=0.68`. Lost: `npc_washer1_b>npc_washer1_gossip` and `>npc_washer1_howl` (overhead pose too far
       apart; those two swaps plain-dissolve). `scripts/similar.py` rerun: 305 pairs, changes only in Rui and Vasco.
     - Checked: validate 0 errors (7 old warnings); smoke romance, finale, laundry, celeste, stationafter, sepit,
       sepitgame, thursday, vascostore, vascolove, cop, quayfish, bench, abiliosketch all pass.
     - Abilio revised for round 2 on the same board: sizes kept, feet anchors only for read, point, shout1, shout2
       (`art/review/npc_fix/abilio_revised.json`). The bench man waits on a repaint (bench fixed, man redrawn).
   - **The bench man repainted for review (not in the game).** Aligning on the bench can't fix it: even the best
     affine fit overlaps his painted benches only 45-78% (each painting draws the bench differently, some front-on,
     some three-quarter). So: one empty bench (`art/review/bench/bench_empty_front.png`, Gemini from
     `npc_bench_talk1`, new `gen_image.py --key magenta` since the bench is green; a first try from `npc_bench`
     came back restyled and was dropped), and his ten poses painted without the bench (`man_<frame>.png`, Gemini,
     $0.62). `scripts/bench_compose.py` sits each man on that bench where his own painting had him (bench width and
     bottom mapped) at one size; `art/review/bench/sprites/` holds the ten frames at game resolution with one shared
     meta (`meta.json`: same w, hh, h, ax, fy for all, so the bench lands on the same pixels). His face stays within
     5% of its old size and spot; the front-on bench reads about 10% narrower than the old ones. On the board as
     round 2 with Abilio. On approval: copy the ten webps over `art/sprites/npc_bench*.webp`, write the meta into
     `js/sprites.js`, rebuild his morphs and `similar.py`, `build-manifest.mjs`, validate, smoke `bench`.
   - **Round 2 (board):** the bench man approved: the ten webps copied over `art/sprites/npc_bench*.webp`, their
     shared meta written into `js/sprites.js`, his 45 morph pairs rebuilt (90 stored), `similar.py` (307 pairs),
     `build-manifest.mjs`. Validate 0 errors; one new warning, `npc_bench_talk3` "draws at 96%": it compares the
     top of the figure and he leans lower in that painting; changing its `h` would move the bench again, so it
     stays. Smoke bench, visitcop pass; Chromium street shots: the bench holds still across his frames.
     Abilio's round 2 was rejected: "abilio_shout1 seems to have different colours".
   - **Abilio round 3 (on the board):** `abilio_shout1`'s face and hands had a green-yellow cast (face Lab a 137 vs
     his main frame's 145). Proposed `art/review/npc_fix/abilio_shout1.webp`: the skin (hue <= 28, saturation > 85,
     upper 60% of the figure) shifted by (+3, +8, +5) in Lab, then the whole figure matched to `abilio`
     (`gen_image.match_palette`). Feet anchors as in round 2. On approval: copy it over `art/sprites/abilio_shout1.webp`,
     write `abilio_revised.json` into `js/sprites.js`, rebuild his morphs, `similar.py`, manifest, validate, smoke.
     Approved (board, round 3) and applied as described; validate 0 errors (8 warnings, as before); smoke abiliosketch passes.
   - **The card players (Taberna), on one table, for review** (the user: "The same problem as with the man on the
     bench we had with 2 men playing cards in the tavern"). Their two paintings draw the table and chairs differently
     (and Gemini, asked to repaint frame A with B's gestures, recomposed the whole scene again). So:
     `art/review/cards/furniture.png` (empty table, deck and two chairs, from `npc_cards`) and `men_<frame>.png`
     (both men without furniture, per frame), $0.29 with the first try. `scripts/cards_compose.py`: each man placed
     by SIFT on his own original frame, that frame mapped to the furniture by the chairs' outer edges and the floor;
     layers chairs < left man (below the tabletop's front edge) < table < left man (above it) < right man; in frame B
     the slapping forearm is bent up 110 canvas px (about 45 at game size) so the hand lands on this tabletop (it was
     painted for a taller one). Output `art/review/cards/sprites/` + `meta.json` (one shared w/hh/h/ax/fy). On the
     board as round 4. On approval: copy over `art/sprites/npc_cards*.webp`, meta into `js/sprites.js`, morphs for
     npc_cards<->npc_cards_b, `similar.py`, manifest, validate, smoke `tavernafter` / `fado`.
     Approved (the user: "card game approved") and applied as described: morphs 2/2 (iou 0.98); validate 0 errors (8 warnings, as before); smoke tavernafter, fado, guitar pass.

47. **The shop repainted at a real scale, for review** (the user: "the objects inside (lamp, counter, cashtill, paper,
   answering machine) are out of proportion and way too big in relation to the characters. Let's redraw it with Canva
   so it is more realistic"; then "we lost the phone which is essential for the gameplay"; "The till should be facing
   the door, we should see the back of it"; "make the sugartin larger"; "now do an artifact with Inez doing her actions
   in this space. rememeber about the kettle, desk occlussion etc").
   - Canva `generate-image` from `art/bg/shop.jpg` + a screenshot with Alan and Ines for scale, then two edits (the
     telephone and the answering machine readable at real size; the till turned to the door and a bigger sugar tin).
     Full-size export through page 22 of the scratch design. `art/review/shop/redraw{1,2,3}.png`; the one in review:
     `art/review/bg/shop_new.jpg` (1280x720). **`art/bg/` is untouched.**
   - `?shop=new` (js/story/main.js, day only): the painting, no parallax (no depth map yet), the desk occluder redrawn
     (y 598), every hotspot rect, the kettle/book on the sideboard (`S.SIDEBOARD`, ines.js; kettle at 0.85), her dusting
     spot (`S.INES_JOBS`), Pessoa's spots (`S.PESSOA_AT`, ch1.js), the lamp light / `lampOut` / moth, the machine's light,
     the kettle steam, window fog, trickles, birds, the door passer. New preview `?scene=shopjobs` (nothing scripted,
     Alan at the front left). The default game is unchanged: validate 0 errors; smoke intro, ineskey pass.
   - Review page: https://claude.ai/artifact/KFM5gf9jcadm5ZFW1srL9v (a recording of Ines doing all five jobs in it, a
     before/after slider, the verdict in its database at `shop/verdict`).
   - Still to do on approval: night, drawer-open and no-magnifier versions in the same style, a depth map, then make it
     the room's painting (that changes `art/bg/`, so only with the user's go-ahead).
   - **Rejected, redone as patches** (the user: "The texture of the image became lower quality, especially visible
     on the furniture. The books lost their shape too. Also, I did nt ask to scale down the desk, it was right scale,
     only the lamp on it was bit too big"; then "the book shapes are distorted"). A whole-painting Gemini edit
     (`still_edit1`) changed too little and blackened the counter; so each object is edited in a crop at 2-3x
     (`art/review/shop/crops/`: lamp, counter (two passes: turned, then half size), tin) and `scripts/shop_patch.py`
     pastes each back only inside boxes around it (feathered; the counter's box split so the door glass keeps its own
     pixels). The shelf behind the old shade is rebuilt from the painting's own books (standing books' bottoms carried
     down, plank and lying books continued from their left, mirrored, light evened along each row), never repainted.
     The drawer / no-magnifier variants patched alike (`art/review/bg/shop_new_*.jpg`); the night painting not yet.
     `?shop=new` now keeps the original layout, desk outline, kettle, jobs and depth map; only the six hotspots, the
     lamp light / off-look, the machine's light and Pessoa's machine spot move. The page (same link) re-recorded.
   - The user: "yeah, but now the counter is original". A slip of mine had folded the counter entry of `PATCH` into a
     comment, so the counter objects were not patched in that version; fixed, all four day paintings rebuilt, the
     video re-recorded. Counter height: beside Alan it already reaches his hip (about 90 cm); a lowered version
     (Gemini crop edit `counter_full_edit.png`, pasted over the old counter's footprint only:
     `art/review/shop/option_b_lowcounter.jpg`) is offered as option B on the page (choice saved as `counter` in
     `shop/verdict3`). Not yet wired into `shop_patch.py`; do that if the user picks B.
   - The user: "draw it from scratch, this piecing up doesn't work". `gen_image.py --fresh` (new: a painting made anew,
     the first image only a guide to layout and camera; extra refs sent as they are). With the old painting as the
     guide (`fresh1/2`) the model copied it, old sizes and all; so `art/review/shop/layout_guide.jpg`: the old painting
     with the lamp, till, machine, phone, newspaper and tin inpainted out, blurred (sigma 3.2), plus Alan's and Ines's
     sprites for scale and the real sizes in the prompt. `fresh3` (camera a touch closer, desk smaller) and `fresh4`
     (closest to the old layout), 2752x1536 raw, `art/review/bg/shop_fresh{3,4}.jpg` at 1280x720. On the page (same
     link) as Version 1 / 2 with in-game shots; the pick goes to `shop/fresh`. The patch work above is superseded.
   - **Closed: the shop keeps its original painting** (the user: "ok, keep the original one, these tweaks don't work").
     The `?shop=new` switch is removed from main.js; `art/bg/` was never changed. Kept, harmless: the exposed
     `S.SIDEBOARD`, `S.INES_JOBS`, `S.PESSOA_AT` (same values as before), `?scene=shopjobs`, `gen_image.py --fresh`
     and `--key magenta`. The review files under `art/review/shop/` and `art/review/bg/shop_*` stay as a record.
   - **Deployed** (the user: "deploy all and prepare for handoff to the new session"): commit `e9bb754c` from a clean
     `git archive` export (no `.env`), smoke on the export: intro, bench, laundry, tavernafter, fado, sepit, vascostore,
     romance, abiliosketch, shopjobs, visitguitar, bath all pass. Netlify deploy `6ad996fe597c28c865322321`. Live: the
     page 200, `/.env` 404, the new bench / cards / Abílio sprites byte-identical to the repo, the live sprites.js
     carrying the size and feet fixes, no `?shop=new` left in main.js.

49. **Code review and lift-ups** (2026-10-22, the user: "Analyse the game code and propose lift-ups", then "Do batch A,
   then B - don't wait for my approvals"; then "Work on your branch and merge when done"). Two read-only reviews
   (engine; story) plus measurements; the full list went to the user in chat. Done here: batch A (bugs, entry 50)
   and batch B (loading, entry 51). Proposed and **not done** (in "Open" above): phone speed (the parallax texture
   uploaded every frame in live rooms, the 120-canvas face cache, per-frame shadow blur), accessibility (keyboard
   play, focus in modals, subtitle size, 44 px buttons, reduced motion), new writing (an "already done" line instead
   of `alan_fail_04`, used 23 times; Ch. V hints), the README walkthrough, small story helpers. Work on branch
   `claude/modest-cray-12ezwn`, merged into master by the user's instruction. Nothing deployed.

50. **Batch A: things that could cost a player their game.** No art, no lines, no story beats changed.
   - **Saves** (saves.js, engine.js): a save holding an item this build doesn't know no longer breaks the inventory
     bar on Continue (unknown ids dropped); if loading throws anyway, Continue says so and starts a new game instead
     of a black screen. The menu's Load still restores the menu's save, but when that is older than the autosave it
     asks for a second press ("Your save is from 2 hours ago: press Load again to go back to it").
   - **Input never stays locked:** try/finally round `busy` in `goRoom` (a throwing `leave` hook is logged and the
     room still entered; a bad room id throws before anything changes), `say` and `lyrics`; `showStill` no longer
     throws when the still was already cleared.
   - **Lost WebGL context** (warp.js, parallax.js): the lost canvas is dropped and a fresh one built on the next draw;
     meanwhile figures and paintings draw flat. Three losses and the effect stays off.
   - **Touch:** a long-press to examine no longer has its line skipped by the click the browser sends on lifting the
     finger; a finger that moves over 10 px is a drag, not a press.
   - **Small:** the Voices setting is remembered (`drowned-bell-music-volume-voice-off`); a second toast keeps its own
     time; a hidden tab goes quiet (the audio context sleeps, so the line being spoken waits).
   - **Story:** Ch. II, everything done but Ferreira's drawer: Inês now says `ines_hint_clocks` (it pointed at the
     closed convent). The shop's entry checks the chapter end afresh (`S.checkCh2()`): using the case file on
     Celeste as the last clue never set `ch2_ready`, so the chapter didn't end. Ch. III: once Alan has chosen the
     Chiado, Inês follows the same thread as the map marker (Lacerda's case first). Two conditions that could never
     be true removed (`lampOff2`, `slip_said`): no change in play.
   - **validate.mjs:** flags read as `G.flags.x` or through `const f = F()` count (7 false warnings gone);
     `lipsync.js` / `faces.js` no longer count as using a line, which shows **70 recorded lines nothing plays**
     (retired in story round 2; listed by the validator: left for the user to decide). The review and walk-lab tools
     are left out of the flag check.
   - **Checked:** a Playwright script (scratchpad, not kept) for each case: unknown item, throwing load, throwing
     leave hook, bad room, throwing line (`busy` back to 0 every time), toasts, voices setting across a reload, the
     two hints and the Ch. II end on entering the shop, GL context loss (two contexts lost, two fresh ones, no
     errors), long-press on a touch screen (the line survives the lift; a second tap skips it). All pass.

51. **Batch B: streaming the images.** The title used to wait for every image (803 files, about 75 MB; 42 s and 100 MB
   with the music before the title on a 20 Mbit/s link).
   - **js/engine.js:** every image is registered at start and loaded through one queue. The title waits for none of
     it. `goRoom` waits, on black, for the room's art and the stand/walk/talk frames of whoever is there now
     (`E.roomReady`; their other poses go to the front of the queue next); `showStill` for its painting; the chapter
     transitions for all their paintings. While anything is waited on the background stream pauses (8 at a time for
     the urgent, 4 for the stream). A frame drawn before it lands is fetched next (actor.js `place`), and shows the
     idle frame meanwhile, as a pose not painted yet always did. A request that stalls gives up after 25 s (it used
     to hold the loading bar forever) and a failed one is tried once more. "Loading…" shows in the corner if a wait
     passes 0.4 s. `?preload=all` (and `?review`, the walk lab) load everything first, as before.
   - **"Is this art in the game?"** checks in the story used `G.image(key)` (loaded); they now use `G.hasArt(key)`
     (main.js opening and bedroom, coldopen.js, ch3, ch5 `S.still`, se.js, visits.js, transitions.js), so a slow
     connection can't quietly get a fallback scene.
   - **js/morphs.js** (3.5 MB) loads `async`: every use already checked it was there.
   - **Measured** (scratchpad scripts, 20 Mbit/s and 60 ms emulated): the title after 1.4 s and 2 MB (was 41.9 s,
     100 MB); a new game played at real speed waited 0.9 s in all, once, for the first painting, and everything had
     streamed in by 50 s, during the cold open. Every room entered with its art in place (20 rooms), no errors.
   - **Checked:** the smoke test on all 38 scenes and a new game (two halves): all pass; the batch A checks again on the
     final loader: all pass; `node scripts/validate.mjs`: 0 errors.

52. **The 70 recorded lines nothing plays, deleted** (the user: "DELETE"). Retired in story round 2 and earlier; the
   validator showed them once `lipsync.js` stopped counting as a use (entry 50). Each was checked by exact word in the
   code first (no id is built at run time; the only hits were comments and the reactions table in se.js). Removed
   from js/lines.js with their mp3s (70), lip-sync files (65) and docs/script_full.md; the dead keys in se.js's
   reactions table (8); voice manifest and js/lipsync.js rebuilt (1174 -> 1109 lines, the difference exactly the
   deleted ones). The history docs (docs/reviews/, bible_full.md) are left as they were.

53. **New lines: "already done", and Chapter V hints** (the user: "DO IT"). Eleven Alan lines, written to the humour
   rules in docs/STORY.md, recorded and wired. **Story:** docs/STORY.md (failed uses; V.1 "Hints with Inês gone").
   - **"Already done":** `alan_fail_04` ("No. And I say that as a man who has said yes to a lot of bad ideas.") was the
     reply to 23 things already done; it reads as a refusal. 18 of those (every one guarded by a done flag) now call
     `S.done()` (core.js): `alan_done_1`..`_3` in turn ("Been there. I'm turning over a new leaf, not the same one
     twice."), and in Chapter V the short `alan_done_ch5` ("That's done. Keep moving, Alan.": the cistern rite is no
     place for a joke). The other 6 uses are real refusals and keep `alan_fail_04`.
   - **Chapter V hints:** Inês is gone until the cistern, so there was no "What now?". Reading the notebook (the
     ✎ button, N, its Read tab; also looking at it) now ends with Alan asking himself what she'd say (`S.ch5Hint`,
     core.js): `alan_ch5_hint_cat`, `_machine`, `_rui`, `_vasco` (only while the call is due), `_carmo`, `_tomas`,
     `_grate`. Nothing in the cistern (she hints there herself) or before Chapter V.
   - **Voices:** ElevenLabs connector, eleven_v4, Alan's cast voice (scripts/cast.json), one take each, in the flow
     "Drowned Bell: Alan's done lines and Ch. V hints (2026-10-22)" (about 861 credits). The four tagged takes were
     transcribed (Scribe): the words match, the tags not spoken. Installed with scripts/install_voice.sh (to Alan's
     median, -21.5 to -21.7 LUFS after encoding); alan_done_1 peaked at -0.7 dBTP and was limited (now -2.0).
     Lip-sync: Rhubarb 1.13.0 downloaded again into the scratchpad (gone with the container), 11 written.
   - **Checked:** a browser script: the done lines take turns (1, 2, 3, 1) and Chapter V gives the short one; the shop
     phone after ringing Rui says it; each Chapter V state gives its hint, none in the cistern; reading the notebook
     speaks the hint in Chapter V and nothing extra in Chapter III. `node scripts/validate.mjs`: 0 errors, 1302 lines.

54. **Deploy of both sessions' work** (the user: "just deploy", after warning that the other session had deployed the
   cleaned cut-outs, `69cffcd6`, Netlify `6ada17253b1f63adf4b4bd09`). That commit was only on
   `claude/zen-dijkstra-o7cgsv`, not master: deploying master as it was would have put the old sprites back. Merged
   that branch first (`114b77d9`): conflicts only in generated files (rebuilt) and this handoff (headers combined,
   this branch's entries renumbered 49-53); none of the 70 deleted lines is used by the merged code; validate 0
   errors. Checked the live site still ran `69cffcd6` and the branch had nothing newer. Smoke test on the merged
   code: all 38 scenes and a new game pass; on the `git archive` export (own port, no `.env`): intro, bath,
   visitguitar, laundry, bench, finale, tr5, new game pass. **Deployed:** master `114b77d9`, Netlify
   `6ada200f9bea9a1e50d5061a`. Live: page 200; `/.env` and review sheets 404; the live JS has the streaming loader;
   `alan_ch5_hint_cat.mp3` 200, a deleted line's mp3 404; cut-out sprites (cards_listen, alan_side) and a bath sprite
   byte-identical to the repository.

55. **Front and back walks play again (Alan, Inês)** (the user: "we had it for Alan, please check, must've been
   removed at some point"). The cycles were still wired (`alan_front_walk*`, `alan_back_walk*`, Inês's front/back
   walk and pass frames), but by 19 October `walkDir` (actor.js) wanted a vertical leg to cover 0.8 of the figure's
   height on the floor (two painted steps); the `v2` branch (14 Oct) had no such limit. The rooms are shallow (the
   whole floor depth is under 0.8 of his height in the police station, tavern, boat and Ferreira's), so the walks
   all but never played: none in 662 recorded frame changes. Now 0.4 (one step). Checked by walking straight down
   and up: front and back cycles in the shop, street, tavern, antiques, lavadouro; Inês's front walk in the shop; the
   police floor (0.39) stays side-on. Smoke intro, bench, copreturn pass. Vasco never had front/back walk paintings
   and doesn't need them (the user).

56. **Morphs for the cast** (the user: "do the morphs, starting with Lacerda"). Before: of 388 pose changes recorded in
   8 scenes at real speed, 51 dissolved for want of morph data (scripts/tests/morph_coverage.mjs + morph_report.cjs).
   - **Lacerda's mirrored paintings:** his idle/talk set mixes paintings facing each way (idle3, talk3, talk4 face
     left), so one of a pair is drawn mirrored and morphs.py (facing rule) never paired them: 21 of his 33 changes
     dissolved. morphs.py now measures such a pair against b's mirror image and stores it as `a>b~`; actor.js uses it
     only when the two are drawn with opposite flips (same facing on screen: the facing rule holds). 30 pairs.
   - **The cast:** every pose against its character's standing and talking frames (and those among themselves):
     1,036 new pairs, 3,086 in all (Alan 217, Vasco 532, Inês 164, Lacerda's robe 29, Abílio 20, Zé 18, Rui 12,
     Teixeira in bed 12, Pessoa, Celeste, Amália, Tomás, Maria a few each; the pose-to-pose changes seen in play:
     Vasco's delight/laugh/scandalised, Inês amused/eyeroll, the washerwoman, the guitarist). 382 pairs too far apart
     stay dissolves (the quality gate; e.g. `alan_fluster` just under it). Checked frame by frame at a slowed clock
     (scripts/tests/morph_shot.mjs: Lacerda, Vasco, Inês): no doubling, the pocket square stays on its side.
   - **The file:** js/morphs.js is stored as differences along the mesh rows and decodes itself on load (34 ms):
     brotli 1.44 -> 1.18 MB. Lossless (all fields identical after decoding); morphs.py reads and writes it.

57. **Engine round 2** (the user: "Do all except 9", from the list in chat; 9, face kits, left for later).
   - **Memory on phones** (js/engine.js): a budget of 300 MB on a phone or small-memory device (1.2 GB elsewhere;
     `?mem=<MB>`): on room changes and every 15 s, images unused for 8 s are let go, oldest first, never the current
     room's art, the stand/walk/talk frames of who is there, or the painting on screen; let-go images come back when
     wanted; the background stream pauses past 60%. Checked at `?mem=150`: 110-148 MB through six rooms, every room
     complete on entry (scripts/tests/memory.mjs).
   - **Saves** (saves.js): a version (`v`) and a MIGRATE table; Save to file / Load from file in the menu (also from
     the title screen); Continue runs the room's `resume` hook, so a chapter end due in the shop plays (main.js).
   - **Double-click** (input.js): straight through an exit; any other walk at twice the pace.
   - **Show hotspots:** H, or the new ◎ button top left, marks everything clickable for a moment.
   - **Accessibility:** Text size (S/M/L), Motion (Full/Calm: no camera drift, rocking boat or panning paintings;
     follows the device's reduced-motion setting), Voice and Effects volume beside Music's; keyboard play (Tab /
     Shift+Tab through the room, Enter acts, L looks, 1-9 with the inventory open, arrows in dialogue and close-ups,
     Escape closes a close-up); modals take focus; 44 px corner buttons on touch.
   - **NPCs** walk round the floor's furniture like Alan (route() keeps a straight line when an end is off his floor).
   - **The bath and Duarte frames** (77) are ordinary sprites (art/sprites, js/sprites.js); `?bath=old`,
     `?duarte=old`, `?sound=old` are gone (the old scenes' code is unreachable now; scripts/bath_new_fit.py and
     duarte_new_fit.py still write to art/review if run again).
   - **Phone speed:** soft shadows from a quarter-size silhouette instead of a blur filter per light per frame (side
     by side the same); a 24-face LRU instead of up to 120 canvases; a live painting uploaded every other frame;
     no preserveDrawingBuffer.
   - **Tests** kept in scripts/tests (CODEMAP, Testing): robustness, loading, touch_press, story_hints, qol, a11y,
     memory, front_back_walk, morph_coverage/morph_report, morph_shot. A full playthrough test (play.mjs) was being
     written by a separate agent at the time of this entry.
   - Each step checked in Chromium (the scripts above) and with smoke runs of the scenes it touches.

58. **Deploy of entries 56-57** (the user: "deploy when both pass": the smoke test and the playthrough). The full
   playthrough test, scripts/tests/play.mjs (written by a separate agent; 135 player steps from a new game to the end,
   flags only read, fails at the named step with the hint and flags), reaches `{"won":true}` in 1,056 s; no softlock
   found. Smoke: all 38 scenes and a new game pass; on the `git archive` export (no `.env`): intro, bath, visitguitar,
   twinswap, sepit, finale, tr5, new game pass. The other session's branch had nothing new; the live site still ran
   `114b77d9`. **Deployed:** master `04abe388`, Netlify `6ada4183ea37bfbb3c0d0eb5`. Live: page 200 with the ◎ button;
   `/.env` and the old review sprites.json 404; the memory budget and the morph file's new form are live; the
   promoted bath frame, a cut-out card player and alan_side byte-identical to the repository; the tall-tank painting 200.

59. **Pessoa back on the desk, deployed** (the user: "the cat disappeared!", "just re-instate the cat mechanics we had
   in the past", "yes, deploy"). His code was as on 20 Oct (desk, radiator with the lamp off, the machine in Ch. V, the
   sardine). The shop's desk occluder (cf7e17f9, 21 Oct: Inês hidden behind the desk) was drawn over anyone whose feet
   are above y 560, and he lies on the desk at y 452. render.js: an actor's depth is max(feet, `def.sortY`) for the
   sort and the behind-furniture shading; Pessoa's sortY is 565 (in front of the desk, behind Alan). Checked on the
   desk and the radiator, Inês behind the desk still hidden; smoke on the export passes. **Deployed:** master
   `c388e53b`, Netlify `6ada46760f238df80eba64a2`; live: the cat on the desk (screenshot), `/.env` 404.

60. **First-time tips** (the user: "do the first-time tips"). js/engine/tips.js: one line in the corner under ◎, once
   each (`localStorage['drowned-bell-tips']`), never over a scene, a line or a choice, one at a time, gone after a few
   seconds or on ✕; the menu's Tips: On/Off. Touch screens get tap / press-and-hold wording. The moments: control in
   a room (walk, act, look closer), a long walk (double-click to hurry / through a door), three clicks on nothing or a
   minute idle (H / ◎), the first thing picked up (the bag), the first line (skip), the first choice (numbers), after
   the first chapter card (saving, ☰ settings), three minutes with no story flag changing in Ch. I-IV (ask Inês), and
   Ch. V's empty shop (the notebook: `Game.tip('ch5')` in ch1.js). Off under `window.FAST`, so the tests don't see them.
   Checked with scripts/tests/tips.mjs: each tip at its moment, none over a line, none repeated after a reload, the
   menu turns them off. **Deployed** (the user: "yes, deploy"): master `0a33dd60`, Netlify `6ada54644db56a081518c03c`.
   The tips test on the live site then failed: over the network the opening took over a minute, and the "a minute
   without acting" clock had counted from page load, so the hotspots tip came first. Fixed (both idle clocks run only
   while the player has control; tips.mjs DELAY_MS sits on the title first) and redeployed: master `1c9a6ef6`, Netlify
   `6ada56d83afeec5886cd899a`; the tips test passes on the live site, `/.env` 404.
61. **A new level: Prof. Bastos's flat, Graça (Chapter III)** (the user: "we need to add a level - Bastos' apartment
   investigation, where Alan learns about the sea"; Ch. III; Inês comes along; "a lot of artifacts from different
   cultures (including pre-hispanic gran canaria), each one matching a book, where Inez will read about the myths";
   the baptism lore: the Brotherhood meant to call the dead, and the sea answered in waves). Script approved in
   `docs/bastos_level.md`; story in docs/STORY.md III.4 (Puzzles III-E and III-F); code in `js/story/bastos.js`.
   - **Art (Canva, each approved):** the room, first as a bedroom-like study ("too close to Alan's bedroom. Make it a
     study/living room. And not as dark"), then bright with sun, then the same picture with fog outside ("there
     should be fog outside, not sun"): `art/bg/bastos.jpg` (MAHYw-NyuDY, 1680x944 cut to 1280x720) and its depth map
     (Depth Anything V2 small, scripts/depth_map.py). No bed in the flat (the user: "we only need the living room");
     he died in bed in his siesta, as Rui's recorded lines say, so the last reel is hidden in Iemanjá's boat instead
     of the bed, and his last tape ends "now I am going to lie down. Only for a minute." The recorder close-up
     (`art/closeups/close_recorder.jpg`, 1536x864, MAHYwwEQlyI; the user: "we will need the close up of the tape
     recorder for the recording riddle"). Eight object pictures (`art/closeups/bastos/*.jpg`, 400 px; since entry 115 cut-outs, `*.webp`; Matsya and the
     Iemanjá boat redone on the user's word; the first Gran Canaria idol was refused by Canva's filter and reworded).
     Full-size exports through pages 97-100 of the scratch design DAHYZ-SDzRE (it is at Canva's 100-page limit:
     reuse those pages with update_fill).
   - **Voice:** Bastos is "European Portuguese Paulo Silva" (FfDQWz2XO4Zsxl1uwh0e; the user picked C of three),
     in scripts/cast.json. 73 lines (Inês 28, Alan 27, narrator 9, Bastos 9) recorded with eleven_v4 in the flow
     "Drowned Bell: Prof. Bastos's flat (2026-10-22)" (8,862 credits with the redone take; the three voice samples 717 more); every take transcribed locally
     (faster-whisper base.en): words match, no direction tags spoken; bastos_last_2 repeated a phrase and was redone.
     Bastos's takes carry a light tape sound (band 130 Hz-6.2 kHz, a little pink hiss) and are levelled to -21.5
     LUFS with a limiter; the rest through scripts/install_voice.sh (which now falls back to -21.5 for a speaker with
     no other lines). Lip-sync: Rhubarb 1.13.0 for Alan, Inês and Bastos.
   - **Code:** the room (walk polygon in front of the desk and case, round the side table, short of the sofa; fog
     drifting past both windows; the tall plant swaying); Inês in it (her hints: `S.bastosHint`); the collection
     close-up `#bshelf` and the recorder close-up `#brec` (built in JS, styled in css/style.css); the map pin; the
     unlock in the shop after the decode (wraps `ROOMS.shop.enter`); `S.hint` and `S.pinNext` lead there once the
     tongue thread is done; the notebook's "The Sea" page (`F().sea`); the Chapter III end (main.js and ch1.js) waits
     for `bastos_done` (`S.bastosOpen`). New flags: bastos_known, bastos_entered, bastos_shelves, bastos_m,
     bastos_case_open, bastos_case_seen, bastos_rec_seen, bastos_threaded, bastos_lessons, bastos_box_seen,
     bastos_reel_found, bastos_done, sea. Captions name him "Prof. Bastos, on tape".
   - **Checked:** `node scripts/validate.mjs` 0 errors (1387 lines); smoke.mjs `bastos` and `bastosunlock` pass;
     play.mjs (now 147 steps: the unlock, a wrong pair then the eight, Play with nothing threaded, the lessons, the
     empty box, the boat, the last tape) `{"won":true}`, 147 steps, 1006 s; smoke.mjs `bastostapes` passes too.
   - **The reels turn** (the user: "have another close up with tapes on, which you can make look spinning with
     code"): `art/closeups/close_recorder_reels.jpg` (Canva MAHYxax_rKE, the approved close-up with both reels on)
     plays under the tapes; stills take `opts.over(g, t, im)` (js/engine/stills.js), and bastos.js turns each reel
     (painted as an ellipse: un-squashed, rotated, squashed back; the spindle redrawn still). Preview:
     `?scene=bastostapes` (the recorder, the collection already back).
   - **Deployed** (the user: "once done, deploy it and send me a link to the scene for preview"): master `6697511b`,
     Netlify `6ada7bb298af05ba4af58289`; live: `/.env` 404, the new art and voices 200, smoke.mjs `bastos` and
     `bastostapes` pass on the live site.
62. **Bastos's flat moved to Chapter II** (the user: "I'd move bastos to chapter 2 and make a smooth reason for them to
   go there"; then "go ahead, and deploy when the tests pass"). The reason: Ferreira's key board (ch2.js) now gives,
   with Lacerda's vitrine spare, a spare tagged "Prof. H. Bastos · Graça" (item `bkey`, the key icon;
   **alan_spare_bastos**); in the shop Inês sees it and names him (the recorded unlock lines, unchanged); the door
   takes the key. Chapter II ends only after his last tape (`S.checkCh2` with `S.bastosOpen`); the Chapter III end no
   longer waits. Inês's Chapter II hint: **ines_hint_spares** (the board), then **ines_hint_bastos**; the map's
   next-place glow follows. Chapter III, Tomás: once the tapes are heard Alan asks only **alan_ask_tomas_godparent**
   ("Professor Bastos said your Brotherhood baptised the bell in the sea. On tape. Who stood godparent?") and Tomás
   answers with tomas_godparents (`S.tomasGodparent`; the 'reverse' and 'godparents' notebook lines as before).
   Re-recorded for the move: **alan_bastos_door** (no grandfather's key: the tide clock has usually taken it) and
   **alan_myth_jewels** (in Ch. II Alan may not have heard of the cream suit yet). Five takes, Alan and Inês voices,
   transcribed (words match), installed and lip-synced. Old saves: one in Chapter III with the decode and no flat
   still gets Inês's old unlock and the pin; a Chapter II save past the key board gets the spare from the board
   again (Ferreira's pin stays open until it is taken). Previews `bastos`, `bastostapes`, `bastosunlock` now start
   in Chapter II. STORY.md II.3b (Puzzles II-F, II-G). Checked: validate 0 errors (1390 lines); smoke.mjs on the
   three previews and story_hints.mjs pass; play.mjs (Bastos now after Ferreira's workshop, the godparent question
   at the Carmo) `{"won":true}`, 147 steps, 1016 s.
63. **Inês never repeats a score** (the user: "give Ines more funny lines commenting on Alan's jokes, so that she never
   repeats herself"; the 30 lines approved as drafted). `ines_score_11`..`_40` added (Inês's voice, transcribed:
   words match; installed, lip-synced; poses: eyeroll, laugh, write). `S.joke` (core.js) now draws from all 40
   without repeats, kept in the save as `F().scores_used`; 13, 24, 34, 40 (the cat, the kettle, Pessoa, the counter)
   only in the shop; with none left she rolls her eyes silently. Checked in a browser: 80 jokes in Bastos's flat gave
   35 scores, 35 different, no shop-only line. Deployed with entry 62.
64. **Bastos's flat: the case's key, the sea's rules, the exits** (the user: the case opening by itself "makes no sense
   ... he found a key to the cabinet in the last book"; "a conversation between him and Ines ... the sea seems to be
   an old entity recognised by all the cultures and it has some rules that all of them knew ... after the riddle with
   the books and objects and before the tape recorder"; "leave the flat hotspot often gets occluded by the
   inventory"; the lines approved as drafted). The last book placed drops Bastos's key (item `ckey`, the key icon;
   narr_bastos_case re-recorded); then the conversation (`ines_sea_1`..`_7`, `alan_sea_1`..`_4`, the last a ★ joke);
   the notebook's "The Sea" page gains the rules first; the key on the case opens it (`alan_bastos_case_open`, then
   the index card as before). Re-recorded: narr_look_bastos_case, ines_bastos_case_locked (both said the case opened
   by itself); new hint ines_hint_case_key. 16 takes, transcribed (words match), installed, lip-synced. The flat's way
   out is now the left edge (it was a strip along the bottom, under the inventory box), and Lacerda's shop gained its
   two bottom corners as a way out. play.mjs: the key on the case is a step. Checked: validate 0 errors (1433 lines);
   smoke.mjs bastos, bastostapes, bastosunlock, lacthreat, twinswap pass; play.mjs `{"won":true}`, 148 steps, 987 s.
   - **Deployed** (the user: "All ok"): master `ac5421ad`, Netlify `6ada8efb8d17c96ed9001097`, from a clean
     `git archive` export (smoke `bastos` passed there); live: `/.env` 404, `ines_sea_7.mp3` 200.
65. **Alan's 24-painting walk** (the user sent a 6x6 sheet: "replace alan's main walking sprites with these and show
   it to me on a test board"; approved: "apply the new walking"). Frames 0-23 of the sheet are one cycle (24 = 0),
   cut to `art/sprites/alan_w24_00..23.webp` and scaled x2.15 from 330 px cells to his 695 px height (an upscale, so
   softer than his other paintings), one head anchor for all, feet line per frame (js/sprites.js). core.js
   `S.WALK24` with even plant data: 0.66 of his height a cycle, measured from the sheet's planted heels; heels land on
   paintings 5 and 17. main.js puts it in as his side walk; `?walk=old` shows the 8-painting cycle. The front, back
   and lantern walks are unchanged. Walk lab (`?scene=walklab`): size even across the frames, the planted foot 4.4 px
   off on average, 13.5 px at worst (the sheet's frames 3, 14, 15 jump), against 1.5/3.9 px for the old cycle.
66. **The cistern ending, staged more naturally** (the user: "apply all the code-only fixes from the review"; the
   review was a recorded, frame-probed run of `?scene=finalerace`). ch5.js unless named:
   - Frames: the finale's frames (now with robe_lunge and alan_pull) are loaded before the first strike, so his
     commanding pose shows; `robe_realise` (the old design, holding the ledger) is no longer used.
   - Lacerda: a `race` set (core.js) keeps him commanding between moves from "...Then I'll take the hand" on.
     Stages 2 and 3 moved to [372,520] (Inês between him and the bell) and [500,462]. Each surge gathers (a drift
     back), launches fast and settles past its mark, with a smaller crest each time (0.42, 0.32, 0.22) and its own
     rising-water sound; the last step onto the platform is a lunge straight into the grab, held (Alan braced in
     `alan_pull`) through the un-ringing, "Come", the renunciation and "Let it go".
   - The water: the stir is three small arms by Lacerda, leaning to his hand, then turning to the bell as they
     hesitate. The throw rises at Inês's side as "Gladly" starts; she goes at its peak, in a short arc that turns her
     over (actor.js: an actor's `rot`), into the lit water in front of the walkway ([540,500]). The ankle arms cup at
     Alan's feet, and he glances down. The drag rises on Lacerda's own side ([585,470]), peaks as "Let it go" ends,
     and pulls him back and down off the stone. The sink takes 3.5 s and speeds up; the whirl ring reaches his
     chest, and it closes on the beat he goes under (last splash, `splash_4`).
   - The bell: no swinging; after the fourth note its rings and ripples close in, the shudder grows over the 9.2 s
     sound and stops dead, then a low rumble. `narr_ring` starts 1.5 s into the sound, and a second of silence
     follows the sound before "Come".
   - The room: the shake is now a shift (render.js: a room's `shake`) that knocks and dies away: surge launch and
     landing, both splashes, a rumble when the bell goes quiet.
   - The mark names are drawn over the figures. Sounds: crash_wave (the throw), water_seep (the ankles),
     water_drain (the stir slumping back, the final drain), water_lap under Inês afloat. At the end she swims to
     the floor's edge and climbs out, instead of appearing there.
   - Not done (new art or recordings, need approval): an angry Lacerda talking, him dragged with a fist still closed,
     Alan's strike follow-through, Inês tumbling or gasping, voice efforts. Open question for the user:
     `alan_ringback` ("Let's start with you") plays after the fourth note.

67. **Ludo.ai movement for Alan (and Teixeira's pairs): 75 runs, 776 frames, on the Ludo board** (the user, 23 Oct:
   "create new sprites for Alan, including transitions ... fully smooth animations in all cases ... exported
   upscaled"; then "Always do the free 1.5x upscale, always use hydra ..., always use 'improve details' and always
   review if Alan looks consistent ... all Alan movements within the Ludo budget. Don't do the sprites that are not
   used in the game"; "if something gets refused, try forge"; "starting with Teixeira").
   - **Pipeline:** `scripts/ludo.py` (key `LUDO_API_KEY` in `.env`, never printed or committed): hydra keyframe runs
     between his own paintings (2 or 3 keyframes), the improve pass (`edit_mode: improve`), the free 1.5x export
     (`frame_size -1`), download; hydra moderation refusals retried on forge (no improve pass exists for forge).
     Every paid call in `art/review/ludo/log.md`: 143 calls, 847.5 credits (134 left of 981.5). Raw downloads are
     git-ignored (`art/review/ludo/*/up/`).
   - **What was made** (`scripts/ludo_alan.json`, from recording every scene's frame changes plus the code's poses;
     the old bath's frames are dead code and were left out): talking and his two stances, turning to/away from us,
     every pose taken from standing, the cigarette, the fado, dressing, the side/front/back/lantern walk cycles, walk
     start and stop, the new bath's steps, Teixeira's visit (into the pair, the four steps) and the police station's
     two pairs. Seven runs refused by hydra were made on forge (dress_a, bn_fling, bn_swing, bn_climb, bn_pants_up,
     cop_c, cop_d).
   - **Fitting:** `scripts/ludo_fit.py` (in-betweens: his paintings fitted into Ludo's canvas, still ends trimmed,
     frames sampled by motion, colours moved toward his paintings; standing runs placed by each frame's measured
     height and feet, after the user's note on talk_c that he grew and slid), `scripts/ludo_walk_fit.py` (cycles;
     the side walk's foot data from its two contact frames), `scripts/ludo_pair_key.py` (the two standing figures
     composed where a pair painting has their feet, as the run's first keyframe). Consistency read on every frame
     (colour drift, head, height) and every strip checked by eye. Candidates `alan_lu_*`, `pair_lu_*`.
   - **Engine:** a run plays at its own frame rate, frame to frame (actor.js `ibFps`; frames still loading are
     fetched and the change is plain that once); whole walk cycles wire in only when every frame is approved
     (main.js `walkCycle`, so the walk the user built stays meanwhile); pair runs (core.js `pairRun`, `pairRunIn`;
     waits for the frames, follows the pair he is in, slides his place between the two paintings' spots).
   - **Review:** the Ludo board https://claude.ai/artifact/N278871yDs6XcuU5RqW5ip (collection `decisions`), built by
     `scripts/ludo_review.py`; `scripts/ludo_apply.py` writes the user's board decisions into approvals.json.
     Approved so far: the reach and talk_b (17 frames). talk_c re-placed after the user's note, waiting.
   - **Checked:** validate 0 errors; smoke (all candidates approved) visitcop, copguard, bath, fado, copbed, intro
     pass; the approved runs play from approvals.json alone (`scripts/tests/ludo_shot.mjs`, fixed clock: 50 ms a
     frame); Teixeira's visit at real speed plays through every pair run end to end.
   - **Open:** climb (his climb painting is the old bath's, shirtless: reject); props that grow in (ring's clapper,
     wring's sheet, the lantern); Teixeira puts his cap on in the neck run; dress_a's jeans turn grey (forge); the
     side walk wants a try in the game before it replaces the user's; faces: run frames have no mouth or eyelids
     (short, so the mouth rests during them). Other characters' pairs (Duarte, Zé, Vasco) not started: no credits.

68. **Faces on the Ludo frames; the climb out of the Sé pit** (the user: "Check if the existing mouth movement and blinking
   works with the current sprites. Maybe we can re-use assets created for Alan"; "fix the Climb ... Canva ... Ludo ...
   when Alan climbs out of the pit"; "don't use the ladder"; the side-on paintings "will not work with the pit"; chose
   "over the near rim, facing us"; "the sequence ... seems to be cutting alan's head"; "once you're finished, deploy").
   - **Faces:** lip-sync and blinks worked on his paintings (scripts/tests/face_check.mjs: 24 of 29 speaking frames) and
     not on the Ludo frames (0 of 17). `scripts/face_transfer.py --ludo` carries alan_side's 18 mouths and 2 eyelid states
     onto every Ludo frame whose face lines up with his (each frame at its own size; head from its anchors and a
     template match; ECC fit >= 0.80, scale and turn checked; 469 turned or bath frames left without). Kits carry the
     candidate's src (js/engine/faces.js wants it) and go in with their frames: `scripts/ludo_apply.py` turns a kit on
     when its frame is approved (17 so far). With every kit previewed: his mouth moves on 12 of 18 speaking Ludo frames.
   - **Climb:** in the game he never climbed (alan_climb is the old bath's; the pit exit jumped him to the rim). Three Canva
     paintings, front view (generate-image, refs alan_front on green MAHY1V7pcIo + MAHYnEDJ7bs; exports through a new
     scratch design DAHY1e3W5ko, the old one is at Canva's 100-page limit): hands on the near rim, a knee over, kneeling;
     `scripts/climb_fit.py` (keyed, scaled by his head to alan_front, meta.rim = his hands' height); Ludo runs climb_out
     (k1 > k2 > k3) and climb_up (k3 > alan_front; take 2 with margin_ratio_vertical 0.3: take 1 cut his head off at the
     top of Ludo's canvas); `scripts/climb_wire.py` (the 26-frame order, each Ludo frame's rim). se.js `S.climbOut`: in
     the pit each frame stands on the rim line sunk to his hands; kneeling on the lip he comes forward onto the floor at
     his own size; pitStage leaves him alone meanwhile. Used at the pit exit once climb_out and climb_up are approved;
     main.js `wire.seq` (game frames like alan_front need no approval). Checked in the room at a fixed clock: ends at
     (770, 642), sink 0, size restored. Ludo credits: 36 (98 left). Side-on Canva tries kept unused in art/review/alan/climb.
   - Checked: validate 0 errors; smoke sepit, sepitgame, visitcop, bath, fado, intro, bench pass; play.mjs `{"won":true}`,
     148 steps, 1068 s.
   - **Deployed** (the user: "once you're finished, deploy it all"): branch `claude/gifted-allen-1kh10k` at `fe65d2c`
     (PR kubajugo-alt/alansanchez#2; master does not have it until that PR is merged), Netlify `6adb7b788dfcb77661464edb`,
     from a clean `git archive` export; the export leaves out the face patches of kits not switched on (1940 files,
     ~66 MB: the game never loads them). Export smoke sepit, visitcop, bench pass; live: `/.env` 404, se.js has
     S.climbOut, 17 Ludo frames approved, smoke bench and sepit pass on the live site. What players see from this work
     today: the engine changes and the two runs the user approved (the reach, talk_b) with their lip-sync; every other
     run, the walks, the Teixeira pairs and the climb wait on the Ludo board.
69. **Deploy of master after merging PR kubajugo-alt/alansanchez#2** (the user: "Can you merge", then "yes, deploy
   master"). Master had master's own entries 65-66 (the 24-painting walk, the cistern ending) beside this branch's
   67-68; merged with no conflicts. Checked: validate 0 errors; smoke on the working copy (sepit, visitcop, bench,
   finalerace, walklab) and on the `git archive` export, own port, no `.env` (intro, bench, sepit, visitcop, walklab,
   finalerace, bath, visitguitar) all pass. **Deployed:** master `c4dba398`, Netlify `6adba8b9413bc8e9f11726cf`. Live:
   page 200, `/.env` 404, js/sprites.js byte-identical, the new walk's paintings served; live smoke intro, finalerace,
   sepit pass.
70. **Pair paintings that never loaded** (the user: "teixeira flirt in the station has a problem - joint sprite doesn't
   show, teixeira disappears"). A pair painting (`pair_cop_chest`, `pair_cop_arm`, and every other `pair_*`) is used
   as a pose name, not listed in Alan's frames table, so only the background stream fetched it, and that stream stops
   past 60% of the memory budget; with the new walk and the Ludo frames in, it stopped before the pairs. Teixeira
   faded out and Alan's standing frame was drawn in the painting's place (`cur` stayed `alan_side`). Fixed: core.js
   `pairReady` fetches the pair painting before `S.pairIn` hides the partner (while Alan walks over) and before
   `S.pairStep` changes to it; actor.js `frameKey` asks for any pose not in yet (it used to show the idle frame and
   never ask). Checked: the flirt in `?scene=copguard`, recorded in Chromium: both paintings drawn, Teixeira in them;
   validate 0 errors; smoke on the pair scenes (cop, copguard, copreturn, romance, guitar, visitcop, visitguitar,
   vascolove) and sepit, bench.
71. **Deploy of entry 70** (the user: "merge and deploy"). PR kubajugo-alt/alansanchez#3 merged into master
   (`ac52b9a9`). Smoke on the `git archive` export (own port, no `.env`): copguard, copreturn, visitcop, intro,
   finalerace, sepit pass. **Deployed:** Netlify `6adbe8a0c9335180fa13e110`. Live: page 200, `/.env` 404, core.js
   byte-identical; the station flirt replayed on the live site draws `pair_cop_chest` and `pair_cop_arm`.
72. **Every Ludo run approved** (the user: "check if definitely all alan sprites that were meant to be replaced with the
   Ludo ones were replaced and are working in the game", then, told only pilot_reach and talk_b were in: "approve all").
   All 77 board runs written to approvals.json by `scripts/ludo_apply.py` (863 frames, talk_c's refit and the climb's
   three paintings included; 194 face kits switched on with them); note on each: the user in chat. In the game (a probe
   of S.CHARS.alan.frames): 122 Ludo in-betweens, the front and back walks, the lantern walk, the Teixeira pair runs
   (8 between paintings, 3 into one), the 26-frame climbOut; all 791 frames referenced are sprites. Played live in
   Chromium: flirt, phone, smoking each way through their runs at 40-60 ms a frame.
   - Fix (actor.js `between`): his idle swapping his two standing paintings in the middle of a run restarted it (seen:
     flirt back to standing went a10..a07, then a10 again); a run whose way to the new target is the same frames now
     carries on.
   - **The side walk: the user's 24-painting walk stays** (shown both side by side in the street on a fixed clock; the
     user: "keep my 24 walk"). S.WALK24 is put in after the approvals (main.js loadApproved), so the approved Ludo side
     walk (`walk_side`) is not used; `?walk=ludo` shows it, `?walk=old` the 8-painting cycle.
   - Checked: smoke on every preview scene; play.mjs `{"won":true}` (148 steps); S.climbOut in `?scene=sepit` plays all
     26 frames (k1, the run, k2, the run, k3, the run up, alan_front), ending on the floor at (770, 642). The user on the
     new Vasco takes: "much better".
73. **Inês in front of Pessoa** (the user: "ines should be occluding pessoa"). Pessoa's sortY (565, so the desk cut-out
   never covers him on it) ordered him among the figures too: Inês at her ledger spot (760, 565) in front of the radiator
   and at the shelves (345, 550) by the desk was drawn behind him. render.js: figures are sorted by their own feet; a
   figure with sortY lying on a piece of furniture (`lyingOn`) is drawn again by that furniture, inside its outline
   only (`drawOccluder(o, onTop)`). Checked in the shop (screenshots): she covers him on the radiator; on the desk he
   still shows over the desk.
74. **Vasco re-voiced** (the user: "re-voice Vasco entirely. The voice is ok, but in some parts he is overly
   exaggerated, sometimes whispers without a reason ... more natural"). Same voice (Jarnathan, scripts/cast.json),
   eleven_v4, one take each, flow "Drowned Bell: Vasco re-voiced, natural (2026-10-24)". The cause: tags the model acts
   out (stage business: "very still, barely breathing", "not letting go of it, very close"; and breathless, softly,
   very quietly). Every tag rewritten in js/lines.js (scripts/vasco_revoice.json): how the line is said, at most one
   mild tag, no whisper or breath tags; words and subtitles unchanged. 105 takes (about 7,100 credits with 7 redone:
   still 4-7 dB soft with shy or sad tags, now untagged or warm). Checked: every take transcribed (faster-whisper
   base.en), the words match (the mismatches are numbers and "Senhor Sanches"); voicing (the share of loud 40 ms frames
   with a pitch): the old files had ten lines almost wholly whispered (0.00-0.15: after_2, shirt_2, dust, kneel, quiet,
   idle_17, love_romans, close, after_1, collar_2), the new ones none (lowest 0.25, median 0.59). Levelled to -21.5
   LUFS (all -22.3 to -21.6), -1 dBTP limiter, 64 kbps mono. Lip-sync: Rhubarb 1.13.0, 105 written.
75. **Deploy of entries 72-74** (the user: "keep my 24 walk, merge and deploy"). PR kubajugo-alt/alansanchez#4 merged
   (master `520014b2`). Smoke on the `git archive` export (own port, no `.env`): intro, bench, sepit, visitcop,
   copguard, shopjobs, vascolove, vascostore, finalerace, bath pass. **Deployed:** Netlify `6adc25cfdd6c1ef6dc13e0b6`.
   Live: page 200, `/.env` 404, render.js, lines.js, approvals.json and a new Vasco take byte-identical, a Ludo frame
   served; live smoke sepit, shopjobs, vascolove pass.
76. **Alan talks mostly in his standing pose** (the user: "Alan talking has too much animation. I think he should talk in
   his idle pose a bit more, and switch to talking sprites every so often"). actor.js talk rhythm: a character's
   `talkRest` (Alan: [2.5, 5.5] s) makes the rest, his standing painting with the lip-sync on it, the default: a line
   starts at rest, each gesture (`talkGesture`, Alan [1.2, 2.2] s) always goes back to it, and the gestures take turns
   (talk, talk2). Everyone else keeps the old rhythm (gestures held 0.8-1.8 s, a rest only 30% of the time).
   Measured over the same eight long lines (90-100 s of speech): in a talking pose 94% of the time and 63 changes a
   minute before, 38% and 26.5 a minute now. Checked: validate 0 errors; smoke intro, bench, visitcop, vascolove,
   shopjobs pass.
77. **Teixeira's bedroom scene flows** (the user: "there is a lot of unnatural breaks in their movement, to allow for the
   spoken bits ... Alan should be speaking while he is undressing etc, not between the stages of it"). visits.js
   `along(lines, at, move)`: a move starts `at` (a share of the first line's length, from js/lipsync.js) into its
   lines, and both finish before the scene goes on. Each bookshelf painting now comes inside the line that goes with it
   (into his neck as Alan crosses on "let me do the talking", the wrists on "Hands where I can see them", the jacket as
   he squeaks "that's my line", the t-shirt on "Is that allowed?", the buttons on "Too many buttons", the belt on
   "what's all this for", the trousers on "illegally good arse" and "Is there a form?", the cuffs on their three
   lines); the same order and lines, the "Yes" still before the buttons. The gasps and moans play under the other
   one's line, never the breather's own, and no longer force a 1.3 s hold. The dressing afterwards (`afterwards`,
   Duarte's too): each stage a quarter of the way into its lines. Measured at real speed, the whole upstairs, old code
   against new: 181 s to 158 s; silent stretches over 0.7 s 15 (39.8 s) to 7 (16.3 s, the still's fades, the bed
   painting, walking out); moves inside a line 0 of 14 to 12. Checked: validate 0 errors; smoke visitcop, copbed,
   visitguitar pass.
78. **Deploy of entries 76-77** (the user: "merge and deploy"). PR kubajugo-alt/alansanchez#6 merged (master
   `b32075c1`). Smoke on the `git archive` export (own port, no `.env`): intro, bench, visitcop, copbed, visitguitar,
   vascolove, sepit, shopjobs pass. **Deployed:** Netlify `6adcabcf4c2e47f091f4b028` (the first upload got a 503 from
   Netlify; a fresh one went through). Live: page 200, `/.env` 404, core.js, visits.js and actor.js byte-identical; live
   smoke copbed, visitcop, bench pass.
79. **Drawn at the screen's resolution** (the user: "Why do both characters and backgrounds look lower quality than they
   are drawn and how to fix it", then "Please do"). Measured in the shop at 1920x1080 against the paintings scaled
   straight to that size (edge energy, also normalised by the patch's own contrast so the room's lighting drops out):
   the room kept 57% of the painting's detail (64% normalised), Alan's face 21% (37%). Causes: a fixed 1280x720 canvas
   stretched by the browser (x1.5 at 1080p, x2.25 on a Retina laptop); each figure composed into a 1280-scale buffer
   (his 720 px painting drawn at 480, then stretched back to 720), then resampled by the mesh and the parallax zoom;
   the parallax redrawing the room at 1280 with its 2.2% zoom (57% with it, 71% without).
   - engine/base.js render scale `E.RS`: the canvas is the size it is on screen times the device pixel ratio, over
     1280 (in eighths; 1 to 2, touch screens at most 1.5); render.js sets `g.setTransform(RS, ...)` each frame, so every
     drawing stays in 1280x720 scene px. `?rs=` fixes it (tests). RS 1 under Light effects or FAST.
   - The parallax buffer and its GL canvas (parallax.js), the furniture cut-outs (occMask, drawOccluder) at RS.
   - Figures (actor.js draw): composed at q = RS x the parallax zoom (never above the painting's own density), lit
     (lightSprite, lightParams with q, groundShadows with q) and bent by the mesh in buffer px, drawn back at 1/q.
   - Slow frames: the fallback first drops to RS 1 (`window.RS_CAP`), and only if still slow turns the effects off.
   - Measured after (RS 1.5, effects on): room 68% (76% normalised), Alan's face 42% (72%); what is left is mostly the
     rooms' own grade and fog. Software rendering here: median frame 133 ms at RS 1, 233 at 1.5, 350 at 2 (no GPU in
     the container; a real device's GPU does this work).
   - Checked: validate 0 errors; screenshots at RS 1, 1.5 and 2 of bath, sepit, visitcop, bench, finalerace, intro,
     coldopen, fado, laundry, celeste, semuseum, copbed, visitguitar, romance, thursday, bastos, twinswap: no errors,
     figures in place; smoke intro, bench, sepit, visitcop, bath, copbed pass.
   - Not done: the room paintings themselves are 1280x720 JPEGs, so on larger screens they are still upscaled; a 2x
     AI upscale (new files, the user's call: the paintings never change without approval) is being tried on two rooms.
80. **Deploy of entry 79** (the user: "Merge and deploy"). PR kubajugo-alt/alansanchez#8 merged (master `394bcdd0`). On
   the `git archive` export (own port, no `.env`): smoke intro, bench, sepit, visitcop, copbed, shopjobs pass;
   shopjobs, sepit, bath at RS 1.5 with effects on, no errors. **Deployed:** Netlify `6ae0f495e700c5fb8cdf3879`. Live:
   page 200, `/.env` 404, base.js, actor.js, render.js, parallax.js, lights.js byte-identical; at 1920x1080 the live
   game picks RS 1.5 itself (shopjobs, sepit, no errors); live smoke bench, visitcop pass. Still open: the 2x room
   upscale trial (Real-ESRGAN, run locally, was stopped by the session's safety check as code from outside: the
   user's call).
81. **Room paintings upscaled 2x: a trial on two rooms** (the user, after the safety check had stopped it: "I want to
   allow the upscaler"). Real-ESRGAN run locally on the CPU (torch 2.14 CPU, spandrel 0.4.2; the official weights
   RealESRGAN_x4plus_anime_6B and RealESRGAN_x2plus, sha256 f872d837... and 49fafd45..., kept out of the repo), 192 px
   tiles with a 16 px overlap, 30-50 s a room. The illustration model sharpens but smooths the brushwork flat; the
   general x2plus keeps the painted texture and grain: x2plus chosen. `art/review/bg2x/shop.jpg`, `se_cloister.jpg`
   (2560x1440, JPEG 92, about 650 KB against 150-190 KB); art/bg unchanged. `?bg2x` (engine.js register, main.js
   `window.BG2X`) loads them in place of the paintings, for review only (art/review is not deployed). Seen in the game
   at pixel ratio 2: the picture frame, the register's engraving, the cloister's capitals and far arches hold their
   lines; in the cloister the far arches show a little more through the fog. Waiting on the user: all 34 rooms or not.
82. **All 33 room paintings upscaled, on a board** (the user: "Go ahead and" (the message cut off there), after the
   trial). Real-ESRGAN x2plus on every painting in art/bg but the title screen (the user's standing rule), about 30 s
   each: `art/review/bg2x/<room>.jpg`, 2560x1440, JPEG 92 (about 21 MB in all; not deployed). The variants that swap in
   place agree with their base outside what changed: shop / nomag / drawer / drawer_nomag differ by 0.01 grey levels
   there, ferreira's drawers 0.6, the tavern without the guitar 0.26 (the paintings themselves 0 to 0.4). Board:
   https://claude.ai/artifact/TmtrrJCTe6SPkiNSfkLJhZ (source scripts/review_pages/bg2x_board/index.html; collection
   `decisions`, one document per room: approved / redo / keep, and a note). Each card: the painting as the game
   stretches it today left of a draggable line, the upscale right; 100% shows real pixels and pans. Nothing goes in
   until the user decides; then the approved ones go into the game for screens drawn above 1280 (render scale > 1).
83. **The 2x room paintings in the game** (the user: "Just deploy what we have", with no decisions on the board: taken as
   approval for all 33). `art/bg2x/<room>.jpg` (moved from art/review/bg2x; shipped); art/bg unchanged. engine.js
   register: a screen drawn above 1280 px (render scale > 1, read before the art streams in) loads the room's upscale
   from art/bg2x where `window.BG2X` (main.js) lists it; at RS 1 (a 1280 screen, Light effects, FAST) the paintings in
   art/bg. `?bg2x=0` never uses them. Checked in Chromium: 1280x720 at pixel ratio 2 and 1920x1080 load
   art/bg2x/shop.jpg (2560 wide), 1280x720 at ratio 1 and `?bg2x=0` art/bg/shop.jpg; 14 scenes at ratio 2 (shopjobs,
   sepit, bath, visitcop, bench, fado, laundry, celeste, semuseum, romance, thursday, bastos, finalerace, coldopen)
   with no errors; smoke intro, bench, sepit, visitcop, copbed pass; validate 0 errors.
84. **Deploy of entries 81-83** (the user: "Just deploy what we have"). PR kubajugo-alt/alansanchez#9 merged (master
   `a7fcbd59`). On the `git archive` export (own port, no `.env`, the 33 art/bg2x files in): smoke intro, bench, sepit,
   visitcop pass; shopjobs, sepit, bath at pixel ratio 2, no errors. **Deployed:** Netlify `6ae1498ab246bdf2ff2a7dcb`.
   Live: page 200, `/.env` 404, art/bg2x served, engine.js, main.js and art/bg2x/shop.jpg byte-identical; pixel ratio 2
   and 1920x1080 load art/bg2x/shop.jpg, 1280 at ratio 1 and `?bg2x=0` art/bg/shop.jpg; live smoke bench, sepit pass.

85. **Game II started in `sequel/`** (2026-10-27, the user: "Use the same repo to build the sequel - but make sure the
   first game stays intact and I can still edit it, prepare a new netlify project for it"). The Shortest Night lives in
   `sequel/`, its own web root with a forked engine (copied at `394bcdd0`); it has its own handoff,
   `sequel/docs/HANDOFF.md`, which logs its work from now on. For Game I only two things changed: `.gitattributes`
   adds `sequel/ export-ignore`, so Game I's `git archive HEAD` export is what it was; `CLAUDE.md` points at the sequel.
   Game I's code, art, tests and Netlify project are untouched; `node scripts/validate.mjs` reads as before (0 errors).
   The sequel's Netlify project: `alan-sanchez-shortest-night` (`a5e71264-d9a4-439a-b1e5-60ec3f98812d`), not deployed.

86. **Both games share one engine; each got the other's tools** (2026-11-04, the user: "Apply everything that Game II has
   to Game I. And the other way around"). Branch `claude/dazzling-wright-lm7a2y`, PR kubajugo-alt/alansanchez#16 (draft).
    - **One engine.** `js/engine/*`, `engine.js`, `fx.js`, `audio.js`, `warp.js`, `parallax.js`, `css/style.css` are now the
      same files byte for byte in both games (`cmp` each against the other game's copy). What is one game's is data:
      `js/game.js` (new, loaded first: `GAME_KEY` for every localStorage key, so the keys are unchanged, `SAVE_SLOT`,
      `SAVE_VERSION`/`SAVE_MIGRATE`, `FIRST_ROOM` (Game I), `FOOTSTEPS`, `TURNERS`, `MUSIC_LEGACY`, `GAME_TIPS`,
      `STUCK_TIP_WHEN`), `SPEAKERS`/`CALLED` in `js/lines.js`, `PAINTED_ICONS`/`FAIL_BY_CHAR` in `js/story/core.js`, and a
      room's `door` / `quietTo` / `quiet` for the sound between rooms (Game I's hard-coded door table moved onto its rooms:
      shop, police, tavern, Ferreira, antiques, cabin, Sé tower stairs; convent <-> convent at night and the cistern silent).
      A fix wanted in both is now made once and copied. See each game's CODEMAP.
    - **Into Game I from Game II's engine** (none of it shows until the story uses it): Ludo runs (`talkFps`, a pose as a
      run, `viewTurn`, `turnLR`, `walkStep`/`frontStep`/`backStep`: what the Ludo board's runs need), talk loops that keep to
      frames with a lip-synced mouth, emotions on faces (`Engine.LINE_EMO`; needs `emo` art in a face set), interactive
      close-up pages, a placed figure's `size`/`z`/`rot`/`speaker`, `cut` sprites, nameless ambient extras clicks pass
      through, an outfit's frames preloaded, the luggage-tag icon for an item without one, the sand footstep.
    - **Into Game II from Game I's engine**: a room painting picked by screen (`window.BG1X`: on a screen drawn at 1280 px or
      less, `art/bg1x/`, the 2560 paintings scaled to 1280x720 by Lanczos, q90, 6.8 MB for 31; above 1280, `art/bg/` as before).
    - **Bugs fixed on the way**: in Game II the engine read `PAINTED_ICONS` and `FAIL_BY_CHAR` before the story set them, so no
      painted inventory icon ever showed (0 loaded at HEAD, 10 now) and no character's own "won't take that" line played; now
      read when needed. In both, a touch press held over about 2 s skipped the look line it had started (the lift's click
      was only swallowed within 1.5 s of the look; the window now starts at the lift). Game II's sunburn moved from the
      engine to the end of `js/story/tue.js` (`E.skinTint`, unchanged).
    - **Game I's new tools from Game II**: the validator checks every speaker has a caption name and every room painting
      (and `BG2X` copy), still, close-up and frame is on disk. Water loops (`js/story/sea.js`, `sea_clips.js` with an empty
      `S.SEA`, `scripts/sea_clips.py`; `S.seaLoop(g, key)` / `S.seaOn(key)`, because `S.sea` is already the notebook's
      page): wired at the quay, the boat, the Lavadouro (its loop must come from `art/review/bg/lavadouro_tall_smalltowel.jpg`,
      the painting it shows), the cistern's torch reflections only, and the map; with no clip each room draws exactly as
      before (hash-identical draws). No clips made: paid, and it needs the user's approval. Recording a scene with its sound
      (`scripts/tests/record_scene.mjs`, `record_steps.mjs`, `scripts/record_mix.py`; trial on `quayfish`, mix and picture
      within 10 ms). The placement tool for the people already in the rooms (`scripts/tests/placer_dump.mjs`,
      `scripts/placer_build.py`, page source `scripts/review_pages/placer/`, `scripts/placer_install.py` writes
      `js/story/placed.js`, applied by `js/story/layout.js`); `placed.js` ships empty, so nothing moved; the page is not
      published yet (a private artifact with a database, when the user wants to place people).
    - **Not done**: emotion art for Game I's faces (paid painting, needs approval); there are no keys in this container.
    - Checks: `node --check` on every file; validate 0 errors (both games); Game I smoke intro, tavernafter, vascostore,
      bath, fado, sepit, copbed, quayfish, laundry, celeste, finale, finalerace, semuseum, romance pass; Game I touch_press
      passes; both games load with no page errors at 1280 and 2400 px with the right paintings and icons.
87. **The placement page; Game II's emotions on Alan, for review** (2026-11-04, the user: "please do" (publish the
   placement tool); "Can you try to apply Alan from Game II expressions to Game I, blending it?").
    - The placement page: https://claude.ai/artifact/6WyHswfjdRcBYeP5sb1zrE (private, db collection `placements`), built by
      `scripts/tests/placer_dump.mjs` + `scripts/placer_build.py` into the scratchpad (19 rooms, 43 people). When the user
      says it's done: read `placements`, save it as JSON, `python3 scripts/placer_install.py <file>` writes
      `js/story/placed.js`. Store checked empty after publishing.
    - Emotions: `scripts/face_emotions_g2.py build | sheet | clip` aligns Game II's patches (from `alanv_side_k`,
      `alanv_front_k`; ECC affine fit 0.91-0.98) onto `alan_side`, `alan_idle2`, `alan_talk`, `alan_talk2`, `alan_front`,
      `alan_lantern`, keeping Game I's colour and strokes; all eight emotions on five frames, seven on the lantern
      (embarrassed left out). Patches, sheets, clips: `art/review/emotions_g2/`. `js/story/emo_preview.js`, loaded only
      with `?emo=1`, wires them and proposes 38 of Alan's lines (reasons in the file). Weak spot: the talk frames' quiet
      faces keep a faint lighter patch on the lower cheek in fear, anger, sadness, concern. Not installed: waits for the
      user. To install: `faces/*` into `art/faces/`, `emo.json`'s entries into `js/faces.js`, the line list into a
      `js/story/emotions.js` (and `face_kit.py` must keep `emo` when it rebuilds a set).
    - Checks: validate 0 errors; with `?emo=1` the emotions draw on the tagged lines, without it nothing changes.
88. **The emotions installed** (2026-11-04, the user: "Install the expressions in Game I and deploy both games"). Entry 87's
   94 patches copied into `art/faces/`; `emo` entries for the six frames in `js/faces.js`; the 38 tags moved to
   `js/story/emotions.js` (loaded after core.js, as Game II's); `js/story/emo_preview.js` and `?emo=1` removed.
   `scripts/face_kit.py` and `scripts/face_transfer.py` keep a frame's `emo` when they rebuild its set. Checks: validate 0
   errors; in the game 38 tags, the patches load from art/faces with no 404 and no page errors; smoke shopjobs, intro,
   finale, bastos pass.
89. **Deployed: both games** (2026-11-04, the user: "Install the expressions in Game I and deploy both games"). Branch
   `claude/dazzling-wright-lm7a2y` at `2a411813` (PR kubajugo-alt/alansanchez#16, not merged into master). Game I:
   `git archive HEAD` export (no `.env`, no `sequel/`), smoke intro, shopjobs, sepit, bath, finale pass on it; Netlify
   `6aeabe9971da605008112955`. Live: page 200, `/.env` 404, `/sequel/` 404, `js/game.js`, `js/story/emotions.js` and the
   emotion patches served, engine/actor.js, faces.js, emotions.js byte-identical; live smoke intro, shopjobs pass.
   Game II (its entry 155): Netlify `6aeac26654f79b344ac09d36` (made from master's older Game II: see Game II's 156).
90. **Game II's two lines combined; the engine takes Game II's newer engine work** (2026-11-04). See Game II's HANDOFF 156.
   Another session's Game II work (its entries 105-152) is merged here; its six engine changes are in Game I's engine too,
   so the two stay byte-identical (`js/engine/actor.js` a front or back walk each on its own, `lights.js` a contact shadow
   for two, `render.js` an optional water pass, `smoke.js` a story's own timings, `fx.js` the `?env=2` sway masks and
   lazy icons, `style.css` photo pages and the offline panel). None changes what Game I shows (its walkers have both
   front and back cycles; no water pass, sway masks or smoke timings here). Smoke intro, shopjobs, quayfish, bath,
   finale, fado pass; validate 0 errors. Deployed (the user: "yes deploy both and merge into master"): export at `b2ee494b`,
   smoke intro, shopjobs, sepit, bath, finale pass on it; Netlify `6aeb4ef0f1de5b5119e67a10`. Live: page 200, `/.env` and
   `/sequel/` 404, the engine files byte-equal; live smoke intro, shopjobs pass. Merged into master by PR #18.
91. **Play offline, from Game II** (2026-11-04, the user: "add the play offline functionality to game 1"). Game II's
   (its HANDOFF 127): `js/offline.js` (the title's and the menu's Play offline, the panel, the resumable download, Remove)
   and `sw.js` are now the same files in both games (the key from `GAME_KEY`; the cache names unchanged, each game being
   its own site). `scripts/build-manifest.mjs` writes `offline.json` (every exported file the game loads, size and hash;
   not scripts/, docs/, lipsync/, sequel/; 10,308 files, 582 MB, 501 MB to download with one music format); with no git
   (Netlify's build) it keeps the committed list. `manifest.webmanifest` and `art/app/icon-192/512.png` (the title
   painting's drowned bell, cropped: the painting is 1280 wide, so the 512 is soft) make it installable; `netlify.toml`
   keeps the worker, the list and the manifest always checked. Test: Game II's `scripts/tests/offline.mjs`, made to fit
   both and copied here. On a copy of the export: the download (paused, reloaded, continued) in 41 s locally; with the
   server stopped and the browser offline, intro, shopjobs, quayfish, bath, finale play with no page errors, no failed
   requests; an update fetched only the changed file (19 KB); Remove leaves no cache or worker. validate 0 errors.
   PR kubajugo-alt/alansanchez#19. Deployed (the user: "Yes please"): export at `d955eda0` (595 MB), smoke intro, shopjobs,
   bath pass on it; Netlify `6aeb56afc699109e2131af08`. Live: page 200; `/.env`, `/sequel/` 404; sw.js (no-cache),
   offline.json, manifest.webmanifest (application/manifest+json), js/offline.js, the icons served; offline.json,
   index.html, sw.js, offline.js byte-equal to the repository's (so Netlify's build kept the list); the live panel offers
   the 501 MB download; live smoke intro, shopjobs pass.
92. **The round contact shadow gone** (2026-11-04, the user: "...one round dark one under every sprite. I don't like that
   round one - I'd remove it from the engine totally, for all games"). `js/engine/lights.js` (shared with Game II, its
   HANDOFF 161) no longer draws the dark ellipse under every figure's feet; the shadows cast by the rooms' lights stay (13
   Game I rooms have lights that cast them). Game I's painted shadow of the officer on the bedding (visits.js) is a layer,
   not this, and stays.
   Deployed (the user: "yes"): export at `56c8bb00`, smoke intro, shopjobs, sepit, bath, finale pass on it; Netlify
   `6aeb8e977b2565722bac0623`. Live: page 200, `/.env` 404, lights.js byte-equal; live smoke intro, shopjobs pass. Game II
   deployed with it (its 161). Merged by PR kubajugo-alt/alansanchez#21.
93. **The shared engine guarded** (2026-11-05). `scripts/sync-engine.mjs`: `--check` (the 24 shared files equal in both
   games), `--from game1|game2` (copy a fix across; refuses a file changed in both since HEAD). `scripts/validate.mjs`
   errors while a shared file differs (Game II's validator too). CLAUDE.md: the shared engine, and start every branch
   from master. Checked after entry 92: Game I's lamps cast shadows where the round one was (`shadow` unset is on):
   the tavern, the cistern, the bedroom and the quay at 0.53-0.62 opacity.

94. **Three engine bugs and the sound's memory** (2026-11-09, the user: "Do an in depth analysis of the game engine and
   flag what could be the improvements", then "Do the three bugs and the sound memory"). The shared engine, copied to
   Game II with `sync-engine.mjs --from game1` (its entry 163). The rest of the review's list (figures rebuilt and
   uploaded every frame, captions measured every frame, Game I's data inside the shared files, the face cache, no fast
   tests) was given in chat and is **not done**.
   - **The image stream keeps its story order** (js/engine.js `want`): a key asked for again while it waited was moved
     to the back, and `order()` names every image twice, so after the first four the stream ran in registration order
     (every room painting, then every sprite). Now it keeps its place; only a `front` request moves it.
   - **The Voice volume reaches the room's reverb** (js/audio.js `voiceSend`): voices went straight into the room's
     convolver, past the slider, so at 0 their echo was still heard (the cistern most).
   - **The hit-test cache is weak** (js/engine/geometry.js `alphaCache`, a WeakMap): an image the memory budget let go
     of was kept alive by it.
   - **Sound memory** (js/audio.js): every short clip was decoded soon after the first tap and kept (271 clips, 717 s:
     about 187 MB of PCM, measured with ffprobe), and every ambience bed heard stayed decoded (about 11.5 MB each). Now
     the clips' mp3 bytes are fetched up front (12 MB) and decoded when first played; decoded clips are kept up to
     48 MB (24 MB on a phone or small-memory device), least recently played let go first; a bed is held only while
     its ambience plays (handed on if the next room plays the same one). `Sound.memory()` reports it.
   - **Checked** in Chromium (scratch scripts, not kept): requests now go title, the shop's art, Alan's frames; 271 clips
     fetched, 0 decoded at rest, 47.7 MB held after playing all 280 one after another; a first play of an undecoded
     clip starts in 4-6 ms; beds follow the ambience (cistern, harbour, boat, shop, none); at Voice volume 0 the voice
     reaches the reverb through a gain of 0; a figure's body is still hit and its empty corner not. `validate.mjs` 0
     errors in both games; `loading.mjs`, `memory.mjs` no problems; smoke intro, laundry, fado, boat pass (Game II:
     prologue, lobby, `loading.mjs` 30 rooms). `robustness.mjs`: two story checks fail (the Ch. II end on entering the
     shop, the Ch. III Chiado hint) and fail the same on master before this change: not looked into here.
     Manifests rebuilt in both games. Nothing deployed.

95. **The figure cache, and two stale checks** (2026-11-10, the user: "Do it all": merge, the next item of the review, the
   two failing checks, deploy). PR #23 (entry 94) merged into master first.
   - **A figure holding one painting is put together once and kept** (js/engine/actor.js `drawBody`, `this.fig`): until
     its painting, facing, face (mouth, eyelids), size or the furniture's shade on it changes, a frame only bends and
     lights what is there. Its texture stays on the GPU (js/warp.js `draw(..., keep)`, `heldTex`: the 16 used most
     recently, the rest deleted, all dropped with a lost context) and its shadow's soft silhouette is made once per
     picture (js/engine/lights.js `groundShadows(..., kept)`). Dissolves, morphs and walk-morph steps go through the
     scratch canvas as before. `?figcache=0` (or `window.FIGCACHE = false`) draws as before.
   - **Checked:** `scripts/tests/figcache.mjs` (new, kept: `node scripts/tests/figcache.mjs <url> [scene] [rooms]
     [dpr]`, `WARP=1` for the GPU path) freezes the clock and draws the same instant with the cache off, on, off, in
     each room standing, with someone speaking, with Alan walking and after: shop, tavern, street, police, cistern,
     boat, lavadouro, convent, flat and GPU paths, at 1x and 2x. The same picture, but for at most 207 of 921,600 pixels
     off by at most 8 levels in 255 at a figure's edge or in the furniture's shade; with the kept canvas made the
     scratch canvas's size they fall to 0 (flat) and 33 px by 5 (GPU), so it is the browser scaling into, and the GPU
     sampling, a canvas of another size: not something a player can see. Game II: gando passes (the hotel lobby moves on
     its own clock with the cache off too, so its shots say nothing).
   - **Speed**, in headless Chromium with no GPU and the CPU slowed four times (comparative only): the tavern, flat
     path, 6-8 frames a second before, 11-12 with the cache; with the software mesh warp 3.5-3.8 before, 4.8 after;
     the shop (three figures) within the noise. **Not measured on a phone**: `?fps` with and without `?figcache=0`.
   - **scripts/tests/robustness.mjs**: its two failing story checks were stale, not bugs. The Chapter II end waits for
     Prof. Bastos's flat since the Bastos level (the check now sets `bastos_done`), and Inês names Lacerda's shop before
     its case (`case_known`; the check now asks for both). 12 of 12 pass.
   - `validate.mjs` 0 errors in both games; smoke intro, bench, tavernafter, romance, bath, finale (Game II: prologue,
     lobby, tue); copied to Game II with `sync-engine.mjs --from game1` (its entry 164); manifests rebuilt.
   - **Deployed** (2026-11-11, the user: "You can deploy"): clean exports of master `b598b158` (PRs #23 and #25 merged).
     On Game I's export `play.mjs` ran to `{"won":true}` (148 steps). Netlify `6af4b9ffe34fdef76d990bc9`. Live: page 200,
     `/.env` 404, engine.js, audio.js, warp.js, actor.js, lights.js, geometry.js byte-equal to the export; live smoke
     intro, shopjobs pass. Game II deployed with it (its 164).
   - **The session's network:** the Default cloud environment blocks Netlify (the proxy answers 403); this repository's
     own environment, `alansanchez`, allows the deploy hosts, and now the two live sites too (for the live checks). A
     session on Default moves onto it with `switch_environment`; Node's fetch needs `NODE_USE_ENV_PROXY=1` for the
     `npx @netlify/mcp` upload.
   - **offline.json and mex/:** the committed pack listed the four files of `mex/` (the Mex Slots toy, export-ignored
     since PR #24), which the export doesn't hold; Netlify's build rebuilt the list without them, so the live one was
     right. `scripts/build-manifest.mjs` now leaves `mex/` out as it does `sequel/`: the committed list is the live
     one (version `8210a6aa02`).

96. **Captions, faces and furniture: three more from the engine review** (2026-11-11, the user: "Do 2, 3 and 4" of the
   list in chat). The shared engine, copied to Game II (its entry 165). Nothing the player sees changes; each is
   checked against the way it was drawn before.
   - **Captions** (js/engine/speech.js `positionSpeech`): the caption over a speaker was placed, measured (a forced page
     layout) and often placed again every frame. Now its box is measured when the line goes up, when the speaker moves
     across the room (the box narrows towards the right edge, so its size depends on where it starts), when the frame
     resizes, the Text size changes (`E.captionStale`, saves.js) or its font lands; between those the place is worked
     out from the kept numbers and written only when it moved. `window.CAPTION_OLD` places it the old way (tests).
     `scripts/tests/captions.mjs` (new): 189 places (three window sizes, three text sizes, short to very long lines,
     speakers at every edge) within 0.08 px of the old place; a frame with nothing changed writes nothing.
   - **Faces** (js/engine/faces.js `faceImage`): every combination of mouth, eyelids and emotion kept a whole canvas the
     size of its painting, 24 of them (1 to 4.8 MB each), outside the loader's memory budget. Now a figure holds at
     most three canvases (the painting up, the one it is leaving, one more), each repainted in place when its face
     changes (the face boxes put back as painted, then the patches) and used again for the next painting. The canvas
     carries `_v` (moves with its picture: the figure cache reads it) and `_sig` (what it shows). Game II's `skinTint`
     (sequel/js/story/tue.js) keys its recoloured copies by `_sig`, 24 kept, where it keyed them by the canvas.
     `scripts/tests/faces.mjs` (new) runs the engine's old faces.js (kept as `scripts/tests/fixtures/faces_old.js`)
     beside the new one: all 508 face sets of Game I, 7,112 faces (6,764 with a patch), and Game II's 85 sets, 1,190
     faces: 0 pixels differ. Sunburnt Alan in Game II: the mouth moves under the tint and comes back the same.
   - **Furniture in front of figures** (js/engine/render.js `drawOccluder`): its piece of the painting was cut again
     every frame (the whole painting drawn into a scratch canvas, masked). Now the cut is kept per room and made again
     only when the painting, the render scale or the layers lying still in it change; furniture with props drawn by
     the clock (`o.draw`) is cut every frame as before. `?occcache=0` / `window.OCCCACHE = false`: as before.
     `scripts/tests/figcache.mjs` now turns both caches off and on: shop, tavern, police, lavadouro, cistern, convent,
     boat, flat and GPU paths, standing, speaking (the mouth moving), walking: all pass.
   - **Speed** (headless Chromium, no GPU, CPU slowed four times, a caption up; comparative only): the lavadouro 7.8
     frames a second before, 9.3-9.5 after; the police station within the noise (13-15). Not measured on a phone.
   - Also: robustness 12 of 12, a11y passes, smoke intro, bench, tavernafter, romance, bath, visitguitar (Game II:
     prologue, lobby, tue); `validate.mjs` 0 errors in both games; manifests rebuilt.
   - **Deployed** (2026-11-11, the user: "Merge and deploy #27"): PR #27 merged, clean exports of master `c953e61b`;
     `play.mjs` on Game I's export `{"won":true}` (148 steps). Netlify `6af4c72a7fb591c7f5967bae`. Live: page 200,
     `/.env` 404, speech.js, faces.js, render.js, actor.js, saves.js and offline.json byte-equal to the export; live
     smoke intro, shopjobs pass. Game II deployed with it (its 165).

97. **Unit tests in node, a click that landed inside the furniture, four small guards** (2026-11-11, the user: "then do 2
   and 4" of the list in chat). The shared engine, copied to Game II (its entry 166). Deployed (last point).
   - **`scripts/tests/unit.mjs`** (new): `node scripts/tests/unit.mjs` (`... sequel` for Game II's copy), about a
     second, no browser or server. The engine files are loaded into node against a stand-in page and a five-room game
     made up for the test: floor routing, clicks clamped onto the floor, rounded corners; the loader's order (the first
     room and Alan first, then its people's poses, the stills, the other rooms), nothing asked for twice, a missing
     file tried twice and no more, the memory budget (what is let go, what never is, what comes back); rooms (leave
     hooks, a bad room id, noSave, who is there); saves (unknown items, each migration step, refused saves, the newer
     of two, checkpoints, storage off); walking (arrives exactly, never off the floor, pace, legs by ground covered,
     footfalls, a change of mind, hurrying, the facing asked for); how long one painting takes to give way to the next;
     the dialogue menu; close-ups; items. 69 checks. docs/CODEMAP.md, Testing.
   - **A bug the tests found** (js/engine/geometry.js `clampToPoly`): a click off the floor is moved to the nearest
     point of its edge and then 3 px towards the middle of the floor. Beside a cut-out (a table standing in from the
     edge) the middle is on the far side of the furniture, so the point landed 3 px inside it, off the floor, and the
     walk went there in a straight line (`route` keeps a straight line when an end is off the floor). Measured on the
     real floors with a click every 20 px: 2,536 of 38,639 clicks off the floor landed off it in Game I (street,
     lavadouro, se_tower, cais, convent_night, cistern, se_museum, se_cloister, se_store), 3,278 of 54,152 in Game II
     (hotel_lobby, isleta, archive, baute_office, cave6). Now 0 in all 49 rooms: where the old point is off the floor,
     square in from the edge, or at a corner whichever way is furthest onto the floor. A point the old way put on the
     floor is unchanged.
   - **How long a change of painting takes** is one function (js/engine/actor.js `fadeTime`, called by `drawBody`): the
     ten-way choice that was written in line, the same order, now with its table in the unit tests.
   - **One limiter before the output** (js/audio.js): voices, music and effects, and the rooms' reverb each went to the
     output on their own; they now leave through one fast compressor that acts only in the last 2 dB. A voice over
     music in the cistern: no reduction (`Sound.meter().limiting`).
   - **A browser that won't keep the save says so** (js/engine/saves.js): once, "This browser isn't keeping your game.
     Use ☰, Save to file, to keep it." (it failed unseen; a new line of interface text).
   - **A dialogue topic whose line is missing is left out** (js/engine/speech.js `dialog`), and a menu with nothing
     to offer ends: reading the missing text threw inside the menu and left the game waiting on a choice.
   - **A second close-up closes the first** (js/engine/stills.js): it took the first one's buttons and left the game busy.
   - **Checked:** unit 69 of 69 on both copies; robustness 12 of 12; captions, a11y pass; smoke intro, bench, laundry,
     tavernafter, fado, sepit, finale (Game II: prologue, lobby, tue); `validate.mjs` 0 errors in both games.
   - **Deployed** (2026-11-12, the user: "Deploy"): PR #28 merged, clean exports of master `afd3b72c`; `play.mjs` on
     Game I's export `{"won":true}` (148 steps). Netlify `6af51495ae15791d2f9aa5ef`. Live: page 200, `/.env` 404,
     geometry.js, actor.js, speech.js, stills.js, saves.js, audio.js and offline.json byte-equal to the export; live
     smoke intro, shopjobs pass. Game II deployed with it (its 166).

98. **Visual review, and fixes 1 and 2 behind `?fixes`; Tomás candidates** (2026-12-22, the user: "review the visual
   layer of the game (environments and character design) and propose re-designs where it makes sense", then "Fix 1 to 3
   first"). Review page with 6 proposals: https://claude.ai/artifact/1WvrRLAuC5xc4FbGKrvQ99. Approval page for 1-3:
   https://claude.ai/artifact/9Y7DverSyh8LGbzpFf3fUD. art/bg unchanged throughout.
   - **`S.fix(name)`** (js/story/core.js): art fixes awaiting approval show only with `?fixes` in the address; once
     approved, add the name to `FIXES_ON` and every player sees it.
   - **Fix 1, Ferreira's clocks at 03:12** (`fix('clocks')`): scripts/ferreira_clocks.py takes the painted hands
     (10:10, noon) out of 37 wall-clock faces in art/bg2x/ferreira.jpg (cv2.inpaint inside each face) and draws 03:12
     hands in the old hands' ink -> art/layers/ferreira_0312.webp, full frame at 2x, a layer of ROOMS.ferreira (all
     three paintings share the wall). The tide clock is left alone. Police tape: already painted across the door glass;
     none added (asked the user).
   - **Fix 2, the sea-monster azulejo** (`fix('monster')`): a Canva-painted 4x3 panel of a sea monster holding a bell
     (art/review/fixes/sea_monster_panel.jpg); scripts/street_monster.py turns the bell cobalt and maps its white and blue
     onto the facade's tiles, day and night -> art/layers/street_monster(_night).webp at the hotspot [300,230,120,90]. (Script and layers gone since
     entry 115: the panel is in the street painting itself.)
   - **Fix 3, Tomás at 51**: three Canva candidates from his standing sprite (A greying, B spectacles, C bearded),
     waiting for the user's pick before the 8 frames are redrawn.
   - **Checked:** in Chromium at pixel ratio 2, Ferreira lit and the street, with and without `?fixes`, no page
     errors; validate.mjs 0 errors.

99. **Father Tomás at 51, design A** (2026-12-22, the user: "Tomás A"). All 8 frames redrawn with Canva from each old
   frame plus design A as a face reference (same pose, cassock, rosary, broom, lantern), then fitted by
   scripts/tomas51_fit.py: plain ground keyed out (enclosed ground too, one-pixel edge pulled in), scaled and placed for
   the best outline overlap with the old frame (0.93-0.96), then moved onto the old head-band centre and feet line
   (at most 10 px) so js/sprites.js's ax and fy still hold; only `top` updated. Old frames kept in art/review/tomas80/.
   js/morphs.js: his 16 mesh pairs rebuilt (`FORCE=1 scripts/morphs.py` on his three frame sets; the same 16 as before).
   js/similar.js unchanged (his one pair still holds; a full rerun would also change other characters' pairs, left
   alone). The chapter IV still art/stills/still_tr3_tomas.jpg: only his head and collar replaced (a Canva repaint of
   the whole still, blended in through a soft ellipse; the rest is the original's pixels; the old one is in
   art/review/tomas80/). build-manifest.mjs rerun: offline.json and index.html's ?v= hashes now cover entries 98-99.
   Not in the game behind a switch: the frames replace the old ones on this branch; nothing deployed.
   - **Checked:** Carmo by day (sweeping) and at night (lantern) in Chromium at pixel ratio 2, no errors; the night
     lantern looks the same unlit with the old frames at that moment (checked by swapping them back); unit 69 of 69;
     smoke tr3, intro, bench pass; validate.mjs 0 errors.

100. **Approved and deployed: fixes 1-3** (the user: "Approve all and deploy"). `FIXES_ON = ['clocks', 'monster']` in
   js/story/core.js, so Ferreira's clocks at 03:12 and the sea-monster tile show for every player; Tomás at 51 was
   already in. Manifests rebuilt. PR 30 merged (`7f31c649`). Smoke on the `git archive` export (own port, no `.env`, no
   Game II, no art/review except candidates): intro, bench, tr3, shopjobs pass; Ferreira, street, Carmo no errors.
   **Deployed:** Netlify `6b2af3be1739f73410228938` (the first upload, `6b2ae7b72528a1f35ab08313`, stayed in state "new"
   for 50 minutes and never built; a fresh upload went through in 90 s). Live: page 200, `/.env` 404,
   `art/review/tomas80` 404; index.html, core/ch1/ch2/sprites/morphs.js, the three layers, Tomás's frames, his still and
   offline.json byte-identical to the export; live smoke bench, tr3 pass; Ferreira, street, Carmo no errors.

101. **The game brought into line with the final novel** (2026-12-22, the user attached the three final novels: "Compare
   the updated novels to the game bibles and the games themselves (and all the dialogues and events in them) and try to
   make the game bibles and gameplay consistent with the books"). Game II's part is its entry 167. Not deployed.
   - **The calendar** (js/story/docs.js, js/lines.js, js/story/bastos.js): Joaquim dies on Sunday 5 November 1995, fog
     day 1 is Tuesday 7, the game is **Wednesday 15 November**, the tenth dawn an ordinary Thursday. It was 31 October to
     All Saints'. Maria drowned that same morning (day 9, 04:01); the tide rows, the Diário, the deductions page and the
     label on Bastos's last reel follow. Ferreira's 03:12, Bastos's 15:38 and every clock are unchanged.
   - **People:** Prof. Bastos is Fernando, a retired schoolmaster; Zé is 45; the genealogy page (Augusto Ferreira,
     Fernando Bastos, Pedro lost at sea in 1962, Joaquim on Alan: "Raised by me. Knows nothing. Let him sleep.");
     Tomás's 1955 (water at his chin, carried on Joaquim's shoulders, Joaquim went back for the tongue alone).
   - **New lines:** `alan_let_him_sleep` (after the genealogy, ch4.js), `narr_no_floor` and `narr_turned_away` (after
     Lacerda goes under, ch5.js: the thing below turns away and never looks at Alan, which Game II rests on).
   - **30 lines wait to be recorded** (27 changed, 3 new; `scripts/voice_redo.txt`, new here). Their old takes are in `audio/voice_stale/` (kept
     out of the export by `.gitattributes`) and they play as captions until
     `node scripts/generate-voices.mjs $(grep -v '^#' scripts/voice_redo.txt)`; their lip-sync cues are deleted and
     need making again after. `scripts/validate.mjs` now warns about such lines where it failed, as Game II's does.
   - **Bible:** docs/STORY.md (dates, ages, cast; V.4 rewritten to the finale as it plays, which it no longer
     described; "Where the game differs from the novel, on purpose"), docs/CHARACTERS.md (Pedro, Eleanor, Inês's and
     Vasco's dates), docs/LORE.md (the history table; the sequel section rewritten from Novels II and III: the "true"
     bells, what founder blood does abroad), docs/bastos_level.md. `bible_full.md` and `script_full.md` marked superseded.
   - **Protected** (the user, the same day: "Vasco's twin ... of the bell and the visit at the teacher's apartment - I
     don't want to lose these"): both play as before. `docs/novel_additions.md` (Game II's additions are in it too) is the overview the user asked for,
     "so that the novel could be adjusted": what each adds, where it goes in the book, what else has to move.
     `docs/brief_novel_amendments.md` is the brief for a Claude session that makes those amendments in the .docx files.
   - **Kept different**, for the user to rule on: Lacerda throwing the ledger away (novel: he reads it and drowns with it); Inês from Salvador (novels: Setúbal).
   - **Checked:** validator 0 errors; unit tests 69/69; smoke (intro, finale, epilogue). The full playthrough reaches the ending (148 steps).

102. **The final books' facts put into the game** (2026-12-22, the user attached the three final PDFs: "please list inconsistencies
   between them and the games", then "Update the games"). The list is `docs/inconsistencies_books_games.md`; done here are the
   points it said the book was right about. Game II's part is its entry 168. Not deployed.
   - **Times of death:** Bastos 13:28, Maria 06:01, the clock for Zé 18:23, each two minutes *before* a turning (13:30, 06:03,
     18:25). Ferreira's 03:12 and every clock of his are unchanged. `S.tideRows` (js/story/docs.js) is rebuilt round the
     book's turnings, so a day has three or four; the Diário, the tide card, the deductions page and Lacerda's tags follow.
     His J.C. clock ran on and stopped at 00:35 (`narr_post`).
   - **The rule that saves them is now on Bastos's tape** (`bastos_tape_4`, `bastos_tape_4b` new, the notebook's Sea page): a bell
     answers the hand that rings it. Inês's whisper had credited him with something he never said.
   - Lacerda no longer claims to have written the rite; Zé's father was lost at sea in 1961; Rui knows the 1955 case; Celeste
     told the police about a man and a boy.
   - **Left alone:** the drawer (painted in Rui's office), and everything the list marks "your call".
   - 13 lines changed, 1 new, in `scripts/voice_redo.txt` (captions only; old takes in `audio/voice_stale/`, cues deleted).
   - **Checked:** validator 0 errors; unit tests 69/69; the Diário, deductions page, tide card, clocks and genealogy looked at. The full playthrough reaches the ending (148 steps).

103. **The final books' lines recorded** (2026-12-22, the user: "Try recording again"; the payment had gone through). All 44 lines
   of entries 101 and 102 (Game II: 57, its entry 169), same voices, `scripts/generate-voices.mjs`; mouth cues by Rhubarb;
   the ids taken off `scripts/voice_redo.txt`, which is now empty. `bastos_last_1`
   came out 11 dB quieter than his others and was raised 10 dB.
   - **Checked:** each take's length against its text and its level; validator 0 errors; unit tests 69/69; smoke (cold
     open, Bastos's flat). The takes were not listened to by a person.

104. **Repainting the rooms and cut scenes: a trial, nothing in the game** (2026-12-22, the user: "review all the backgrounds and cut
   scenes ... upgrade their quality and consistency - all of them ... keep the aesthetic ... without weird textures", then "I
   meant Game 1", then "fix any weird inconsistencies in these rooms and make the scale of the objects ... reasonable,
   compared to the character sprites"). This lifts the rule that the paintings never change for this work; each still needs
   the user's approval before it goes in.
   - **Method:** Higgsfield `generate_image`, model `auto` with `use_case: edit` (Seedream 5.5), 2k (2720x1536, 1.5 credits; 4k
     looks no better at 2560), the painting as the reference, a prompt that forbids moving anything. Whole-picture shift
     against the original: 0 to 1 px in shop, tavern and cabin, up to 4 in police. `upscale_image` was worse: it invents texture.
     It comes back a little brighter: match tones to the original before use.
   - **Trial pictures:** `art/review/repaint_trial/` (shop, police, tavern, cais, cabin, two stills).
   - **Scale, measured with Alan pasted in at each room's own `scale`:** wrong are the quay's phone box (his height) and boats,
     the cabin's lantern, kettle and boots, Lacerda's candlestick (about 85 cm) and longcase clock (about 2.8 m), the shop's
     cups (tiny), Maria's chair and crucifix. The rest is in proportion. In the trial the phone box hardly grew: do it apart.
   - **Tied to the paintings:** the quay's boats are cut-out layers over a filmed water loop, and every room has occluders and
     hotspots measured on it. Anything resized needs those redone (`layers`, `occluders`, `hotspots`, js/story/sea.js).
     Rooms with variants (shop, ferreira, tavern, bedroom) must be composited from one repaint so they still match.
105. **The whole set repainted in oil: 82 candidates, nothing in the game yet** (2026-12-22, the user: "Repaint all in oil";
     they were promised a look at every picture before any goes in). In `art/review/repaint/`: 34 room paintings (2560x1440,
     every variant included) and 48 cut scenes (1920x1080), with before/after sheets in `sheets/` and Alan at his real size in six
     rooms (`sheets/00_alan_at_scale.jpg`). Repainted from the live site's files on Higgsfield, then finished by
     `scripts/repaint_build.py` (raw PNGs in, finished pictures out, about 15 s): each is matched to its original's light, colour
     and contrast; the quay joins two repaints (phone box from one, boats from the other); a room's variants (drawer, magnifier,
     guitar) are its new base with only the changed part laid in; `shop_night` and `tavern_night` are the new day rooms under the
     old night's light; the newspaper keeps its original lettering (the repaint wrote "Neveeiro no sono dia").
     - Scale changed: phone box and boats bigger (cais); lantern, kettle, boots smaller (cabin); scales half height (antiques);
       cups bigger (shop); chair and crucifix smaller (cold_open). Pillar stripes gone (cistern and its trailer still).
     - Caught and redone: invented clocks (cistern bell, porthole, rosette, tavern sign, globe), Maria's put-out lamp lit again,
       two people painted into `still_tr5_cistern`. Clue clocks keep their hands (`still_shelf` 5:25).
     - Not repainted: the seven intimate stills (cop bed/cuffed/shelf/smoke, guitar_bed, ze_bunk, ze_kiss), six unused stills,
       the object close-ups. The title has a candidate, but entry 82 left the title alone: ask.
     - Checked: average brightness within 5 of 255 of each original; rooms shift 0-2 px (the quay apart), so hotspots hold except
       on the resized things; all 82 looked at. The game itself is untouched.
     - To install once approved: `art/bg`, `art/bg2x`, `art/stills`; recut the layers cut from paintings (`scripts/swing_cut.py`
       and the antiques, boat, cabin, cistern, convent, police, shop ones); new boxes for the cabin lantern, quay boats, phone
       box and scales in `js/story/ch3.js`/`ch4.js`; then manifest, validate, units, smoke, playthrough.
106. **The repainted set is in the game** (2026-12-22, the user: "Install all 82", title included). `scripts/repaint_install.py`
     (once, from the old state; the paintings before it are in git at 162abb79) put the 82 in `art/bg` (1280), `art/bg2x` (2560) and
     `art/stills` (now 1920x1080; the seven intimate stills and Duarte's two keep their size and style); `title.jpg` is 1920 wide.
     - **The washhouse** shows two taller-tank paintings that weren't among the 82: repainted the same way, and moved from
       `art/review/bg` to `art/bg` + `art/bg2x` (`lavadouro_tall_smalltowel`, `_notowel`; `BG2X`, `.gitattributes`, main.js).
     - **Layers:** everything cut from a painting was re-cut from the new one at twice the scene's size (`k: 0.5` in the room's
       `layers`): lanterns, signs, lamps, pendulum, weights, the bell. New outlines for the cabin lantern (whole lantern now, not
       just its glass) and the quay (only the near boat bobs; before, a rough cut of two). `scripts/repaint_variants.py`: the open
       filing drawer, the washed stone and the clapper in the case repainted with their rooms; the desk phone without its receiver
       built from the new painting. `scripts/swing_cut.py` still works, but at 1x: use the two new scripts.
     - **Rooms:** phone box outline and hotspot, boats hotspot, cabin lantern's flame and light (ch4.js); `cais_depth.png` patched
       for the bigger phone box and boat.
     - **Checked:** all 20 rooms shot in the game, and 12 states (night shop, tavern and street, open drawer, washed stone, line cast
       off, case with and without the clapper, tile taken) at 2x; every still loads, no missing file; export holds the washhouse
       paintings and none of the review ones; validator 0 errors; units 69/69; smoke and the full playthrough: see the end of this entry.
     - Higgsfield credits: about 36 left. Deployed with entry 107.
     - Smoke 43/43 (in two halves, plus a new game) and the full playthrough to the ending: passed.
107. **The repaint brought together with fixes 1-3, and deployed** (2026-12-22, the user: "Deploy Game I"). Another session's
     entries 98-100 went live while this one was testing, so master was merged in here first (this branch's entries 98-103 are now
     101-106). Its three fixes were made for the old paintings:
     - **Clocks at 03:12:** `scripts/ferreira_clocks.py` now has each face's hub, half width and half height as repainted (most are
       oval), instead of guesses refined to circles: hands on the hubs, numerals kept. `ferreira_0312.webp` rebuilt.
     - **Sea-monster tile:** `scripts/street_monster.py` rerun on the new street, less softened (blur 0.45).
     - **Tomás's still:** the repaint with the approved head at 51, `scripts/repaint_tomas_still.py` (the source with that head:
       `git show f9e5e60c:art/stills/still_tr3_tomas.jpg`).
     - **Checked:** both validators 0 errors, units 69/69; on the `git archive` export: smoke intro, bench, tr3, shopjobs, finale, and
       `play.mjs` `{"won":true}` (148 steps).
     - **Deployed** from branch `claude/awesome-knuth-u7vrhe` (holds all of master `f9e5e60c`; its PR #31 merged
       straight after, master `090890fe`). Netlify `6b2afb283be68a687ec91b0d`; the first upload, `6b2aea3bd79b9d4d41e3ef14`,
       stuck in "new" and was skipped, as in entry 100. Live: page 200, `/.env` 404; every painting, still and layer, Tomás's
       frames, the changed js and offline.json byte-equal; live smoke bench, tr3, shopjobs pass. Game II deployed the day after (its 170).
     - Don't run `build-manifest.mjs` in the middle of a merge: git lists a conflicted file three times, so offline.json does too.
108. **The scene list for the one-by-one review** (2026-12-23, the user: "let's list all the scenes in all the rooms, as we will be
     reviewing and making amendments in them one by one"). `docs/scene_review.md`: every scene of Game I, numbered, by room, with its
     chapter, whether it always plays, a live `?scene=` preview where one exists, and a status column. Keep the numbers fixed; put
     agreed changes under the room's table. Built from the rooms' code, `docs/STORY.md`, the steps of `scripts/tests/play.mjs` and
     `PREVIEW` in `js/story/main.js` (all used but `cop`, the same flirt as `copguard`). No game file changed; nothing deployed.
109. **The room-by-room review** (2026-12-23, the user: "create an agent for each room that will review each scene in it"). Review only:
     no game file changed. One agent per room (and one for the opening, transitions, epilogue and documents) filmed the scenes in real time
     and reported 321 findings: 56 serious, 148 medium, 117 small; 72 need new art, 4 of them serious (scenes 43, 93, 101, 115). All with cause and fix in
     `docs/scene_review_findings.md`, by room. The serious ones were checked against their film frames or the code. New tools:
     `scripts/tests/film.mjs` (films a scene with a log of positions, facing and frames) and `scripts/tests/film_sheet.py` (contact sheets).
     Not judged: smoothness (9-14 fps on this machine), sound, phones. Fixes wait for the user's approval.

110. **The 52 serious findings fixed** (2026-12-23, the user: "Fix the 52 serious ones": the ones of entry 109 that need no new art; 43, 93's
   blow, 101's strike and 115's phone wait for art). Not deployed. Status per scene: `docs/scene_review.md`. The room paintings are unchanged.
   - **Where people stand and face:** Rui's, Lino's, Rosa's, Celeste's (quay) and the display case's spots; the ex-votos; the family tree; after the pit
     (`S.vascoOut`), the fragment, "Not here"; Zé and Alan after the fling; Inês's ropes; Alan at the boat's rail (walk area, `PULL_AT`); the shelf
     scene upstairs (`pair()` loads its painting first). `facesLeft` was wrong on ten frames of Rui, Abílio and Lacerda (`js/sprites.js`,
     `scripts/matte.py`); their morph pairs were rebuilt.
   - **Cut-outs:** the pit's rim (`clipY` on an actor), Abílio's stool, the footboard in front of Alan in the bed (an occluder of `ROOMS.bedroom`),
     the cistern bell and the plate behind it (`art/layers/cistern_bell.webp`, `cistern_plate.webp`), holes in Alan's shirt (`alan_coffees`).
   - **Paintings missing at the moment they are needed:** the bath, Zé on deck, Father Tomás kneeling. Engine: `evict()` keeps the frames of everyone
     who can appear in the room, and an actor whose next frame isn't loaded keeps the one he has.
   - **Effects:** the tram (its painting is fetched, it moves by the clock, its click area goes with it, a night tint); the bath's splash
     (`S.bathSplashAt`; the cistern's had overwritten it) and water; Ferreira's darkness on its own canvas; the tile's shards settle; the water arms;
     the tenth morning is clear, with Inês there.
   - **Alan's lantern** stays in his hand: side views only, and his reach stops at `alan_lu_lantern_reach_a07` (`js/story/main.js`).
   - **Reading:** captions show over black (`index.html`), the charter and the notebook's Bell and Sea run on to further pages (`S.listPages`), the
     engraved name fits the bell, Lesson one can't be skipped by the last reel, map pin and Hammer spots.
   - **Not settled in the review, looked at on film:** 28 was real and is fixed as described below; 50's captions were missing and show now; 61's
     glints were real and are clipped to the water.
   - **Checked:** every changed scene filmed again (`film.mjs`) beside its earlier film; the whole game played to the end (`play.mjs`: won, 148 steps), smoke all
     43 pass, validator 0 errors, unit 69/69 in both games. Not deployed.

111. **No light on the characters, no expressions on Alan** (2026-12-23, the user: "remove ... the light effects on the characters - they make them look
   flat", "I don't like Alan's face expressions, I'd rather keep it to sprites we have, without changing his face. Just keep his blinking and talking
   the way he normally did"). Standing rule from now on, Game I (the expressions; the light went back on, below):
   - `window.FIGURE_LIGHT = false` in `js/game.js`: `Actor.draw` lays no room colour, light, rim or haze on a figure; they are drawn as painted.
     Kept: the shadow on the floor, the shade where someone stands behind a counter, and the whole picture's grade (night stays night). Game II
     doesn't set it, so it is lit as before (`js/engine/actor.js` synced).
   - `js/story/emotions.js`, the `emo` sets in `js/faces.js` and the 94 `art/faces/*_emo_*` patches removed (entry 88 undone; in git before this).
     His lip-sync and blinks are the sets he had before them, untouched. `js/engine/faces.js` still knows emotions, for Game II.
   - **Checked:** 14 rooms side by side with and without the light, night rooms too; a line that used to carry an expression, spoken: only his
     mouth shapes and eyelids are drawn, no errors or missing files; validator 0 errors, unit 69/69.
   - **Changed the same day** (the user: "ok, keep the light effects, only remove alan's expressions"): the light on the characters is back exactly as
     it was (`FIGURE_LIGHT` gone from `js/game.js` and `actor.js`). What stands: no expressions on Alan's face, only his sprites, his blinks and
     his lip-sync. Never deployed in between.

112. **The cast's missing movement** (2026-12-23, the user: "create an agent for each character of the game and analyse their scenes ... either missing
   sprites for realistic movement, or ... missing animations connecting different sprites - use ludo to create whatever is missing"). **In progress, not
   deployed, waiting for the user's look.** 132 gaps found, character by character.
   - **Paintings made (19, Higgsfield, 19 credits):** Alan `ring_ready`, `strike`, `strike_low`; Vasco `climb_k1..k3`, `coffee`, `coffee_sip`; Celeste
     `wring_full`, `basket_talk`; Teixeira `visit_key`, `phone_door_blush`; Tomás `night_talk2`, `night_empty`; Abílio `read_pad`; Lacerda `pair_lacerda_grab`;
     Zé `climb` (not used); `npc_washer1_shock`, `npc_fish_b`. **Five replace paintings that were in the game** (`npc_phone_door_blush`, `vasco_coffee`,
     `vasco_coffee_sip`, `npc_washer1_shock`, `npc_fish_b`), so they need the user's yes.
   - **Repairs to existing paintings:** Teixeira's trousers in one navy (`scripts/cop_navy.py`: `cop_visit_talk`, `pair_cop_chest`, `pair_cop_arm` and the
     `pair_lu_cop_in_*` frames); a hole in Vasco's shirt (`vasco_talk`) and collar (`vasco_pass2`); white scraps in the mender's net (`npc_mender1*`).
   - **Animation runs (Ludo.ai):** 77 in `scripts/ludo_cast.json` and `ludo_cast2.json`; keyframes on one canvas by `scripts/ludo_compose.py`; settings and
     wiring per run in `scripts/cast_plan.py`; `scripts/cast_fit.py fit` / `install` writes the frames, `js/sprites.js` and `js/story/cast.js`, which
     `S.applyCast()` (`main.js`) puts in. Without that script tag the game plays with its paintings only. A run the budget skips or a stop cuts off goes on
     where it was: run the same `batch` again. 76 wirings in, about 790 frames, 36 MB. Looked at and left out (`off` or a note in `cast_plan.py`): `du_visit_gesture`,
     `celeste_sheet_down`, `lac_talk_hand`, `mender1_mend` (faces, the sheet or the crate go wrong on the way),
     `lino_walk_cycle`, `lino_carry_cycle` (uneven steps), `cards_turn_to_listen` (one usable frame). All runs are back; Ludo has 21.91 credits left.
   - **Story wiring:** Rui walks out by himself; the cat leaps and walks to the radiator and to the sardine; Lino comes round the bar; the blow
     with the clapper (`S.swing`: ready, back, strike; on the tile bent low); Celeste wrings and talks where she stands; Tomás's hands empty after the
     lantern; Vasco climbs out of the pit like Alan (`S.climbOut`); Duarte plays on through the song; the lunge and the tug (`ch5.js`).
   - **Tests:** `scripts/tests/smoke.mjs` opens two scenes at a time (`JOBS=1`: one by one).

113. **Lip-sync for everybody, every sentence** (2026-12-23, the user: "Make sure that every character has a lip sync ... I'd review them all, at every
   sentence"). Not deployed. Seventeen people had no mouth shapes at all (Amália, Rui, Tomás, Lacerda, Celeste, Zé, Abílio, Lino, the card players, the
   fishwife, the menders, the nun, the washerwomen, the woman with the washing, the man on the bench); Teixeira, Duarte, Inês and Vasco lacked them in some
   paintings, and none of the Ludo runs had any.
   - **Mouths:** one chart per person (six shapes, half and closed eyes, Higgsfield, 17 credits; `scripts/mouth_grid.py`, `art/review/mouths/`), laid on every
     painting and run frame he can talk in (`scripts/mouth_carry.py <char>`: landmarks, then the face lined up; a bad fit is left out and printed).
     Paintings with a wide open mouth close their own instead (`scripts/mouth_own.py`). `scripts/mouth_sheet.py` shows the sets. Adding frames for a
     character: `FACE_CHAR=<c> python3 scripts/face_kit.py find`, then `mouth_carry.py <c>`, then the manifest.
   - **Engine** (synced to Game II, its entry 172): a speaker's mouths are asked for before his line starts (`wantFaces`), so the first word moves them too;
     a talk loop uses only the paintings whose mouth moves.
   - **Story:** what Vasco says laughing he says in `vasco_amused` (`se.js`): in the painted laugh his hand is over his mouth.
   - **Two timings were missing** (`fish_after_first`, `ze_talk_bunk`).
   - **Kept without:** a hand, a cup or a paper over the mouth, a turned back, the kisses, sleep, and Alan's bath paintings (his grin stays).
   - **Tests:** `scripts/tests/lipsync_live.mjs` (everybody on stage saying every line he has, counting the shapes drawn), `lipsync_frames.mjs` (paintings
     without a set), `AUDIT=<file>` on `smoke.mjs`/`play.mjs` with `lipsync_audit.mjs` (what was really on screen at each line).
   - **Checked:** `lipsync_live.mjs`: 23 speakers, all 1230 lines move the mouth (Bastos's 10 are a recording, nobody on screen); playthrough won, 148 steps; smoke 43 scenes
     of Game I and all of Game II pass; validator 0 errors, unit tests 69/69; Amália and Teixeira filmed with their recordings running.
114. **Duarte's new song, and both singers' mouths** (2026-12-23, the user sent the recording and its words: "we need to replace duarte's song with this one").
   Not deployed. "Rima para Livreiro" (3:00) takes the place of "Meu Lindo Guarda-Livros" in `S.duarteSong` (`visits.js`): the title card, new English captions
   timed from the recording (`docs/MUSIC.md`), -23 LUFS like the rest; the old files are gone (git has them). The lyrics sheet Duarte gives him is Amália's
   fado, as in the book, and stays.
   - **Singing mouths:** a recorded song moved nobody's lips. `scripts/song_cues.py` makes `js/songcues.js` from the sung words; `actor.sings = {el, cues}` drives
     the mouth (`js/engine/faces.js`, synced to Game II). Amália's `sing3`-`sing5` got mouths of their own (`mouth_own.py`); with the recording she uses the
     `amalia_sing4` painting, not its Ludo run, whose lips move at random.
   - **Checked** with `scripts/tests/song_live.mjs` (both songs, real time).
115. **Six checks by agents, and their fixes** (2026-12-23, the user asked for one agent each: Alan facing whom he talks to; the others facing him; nobody
   changing direction between poses; no clothed sprite between poses in the bath and love scenes, no flicker; Duarte's and Teixeira's paths in the bookshop;
   no sound or phrase twice). Not deployed.
   - **Duarte's goodbye** is "Bring coffee!" (the user: "Shorten the goodbye"): `guitar_after_1` cut at 1.3 s.
   - **Direction between poses:** Inês turned her head away from her listener before each line (`ines_talk_a`, off: `ines_talk_b` reversed serves both ways), swung
     the wrong way at the start of a turn (its first four frames are out), and snapped from profile to front after a walk (`walkStop`/`walkStart` go through her
     front); spoken to while reading, she comes round by `ines` (`via`, main.js). `facesLeft` on the paintings that look left: Vasco's kneel, trowel and coffee
     (his sip run's `cast.json` too), Inês's kettle. Out of the loops: `lacerda_idle2`, `npc_washer1_laugh`, `guitar_visit` while he talks. Shorter runs: Lino's
     offer, the robe's command and surge, the bath's kick (`candidates.json`).
   - **The bookshop's floor:** both visitors walked through the counter every time they came in or left, and Alan stood in it in `duarteInes`. The way in and out is now
     along the bottom of the frame, round the counter's corner (`DOOR_WAY`, `comeIn`, `goOut`, `along2` in `visits.js`); Alan leaves the bedroom clear of the bookcase; Inês
     walks to the kettle before she steams the pages. (NPC `walkTo` goes straight when one end is off the floor: give it points.)
   - **Doors that open** (`js/story/doors.js`, new; `S.DOORS`): the painted leaf turns on its hinges, cut from the painting itself, with a small picture of
     what lies behind it (`art/layers/door_*.webp`, `scripts/door_views.py`). The shop, the police office, the bookshop and the tavern from the street, Ferreira's, the
     museum's reserve, and the hatch of the *Maria Fé*. Alan, Rui, Teixeira and Duarte go in and out by them (`S.leaveBy`, `S.comeInBy`; `DOOR_WAY` above is now
     `S.DOORS.shop`); a double-click still goes straight through. On the street the bookshop is entered by its own green door; the brown one is "House door".
   - **Everything carried can be looked at** (`S.inspectItems`, `USES`, core.js): a Look or Read tab on every icon; Alan's own remark the first time, and always a
     vague word about the use (36 new `alan_use_*` lines, voiced); some change with the story. The papers open again to be read.
   - **Nothing said twice:** an answered question isn't offered again, in this talk or a later one (`F().asked_topics`); `S.tideToday`, Duarte's second wink,
     Teixeira's blush, Rosa and Zé answer once; sounds that doubled one another removed; the cistern's hints wait three times longer before the same words.
   - **Chapter V gates:** the shop door stays shut until message 3, Rui and (with the card and the Thursday) Vasco. The tram stop holds him until he has seen
     Amália (`alan_call_amalia_first`, new). Then the Carmo opens on the map (`carmoOpen`) and the Alfama closes.
     **Open:** the Sé's pin has no chapter limit (`ines_plan` alone opens it), so it is still lit beside the Carmo in Chapter V.
   - **The Sé is one pin,** the museum: cloister and pit through it, the tower by the cloister's stair, and down again to the cloister (`se_tower` no longer leads to the
     map). Once the ledger is decoded the chain is gone from the stair (`se_stair_open.webp`, `_morning`) and the look says so (`narr_look_stair_open`, new).
   - **Inês in one place:** `S.inesGone` keeps her out of the shop while she is at the Sé, walking home from it, or at Bastos's flat (until his last tape).
   - **Rui at the Carmo** speaks only when spoken to (`rui_nothing` no longer follows the lantern).
   - **Objects in the room paintings** (`scripts/room_objects.py`: only the outlined patch changes; `art/bg` and `art/bg2x`): the police typewriter turned to its
     typist; a smaller till facing the shopkeeper; an open public telephone on the quay for the red box (hotspot "Public telephone", occluder, `narr_look_phonebox` rewritten
     and recorded; while Alan rings, `cais_hook.webp` takes the receiver off its hook and a cord runs to his ear); a smaller music box on Lacerda's shelf; the sea-monster
     panel in the bookshop's wall, day and night (`street_monster.py`, its two layers and `fix('monster')` gone). The police desk phone has two states: as painted, on
     its cradle; `police_cradle.webp`, receiver lifted, while Teixeira is on duty.
   - **Lacerda and the music box:** he comes back with the key, goes to the shelf and winds the box there (`lacerda_wind` repainted: bent over, a small key in
     his fingers); he no longer holds a box of his own.
   - **The weeping stone** is one design throughout: the bell under a crust of salt by day (`convent_stone_salt.webp`), washed (`convent_stone.webp`), and washed at
     night (`convent_stone_night.webp`). Before, unwashed or at night, the painting's coat of arms showed.
   - **Paintings:** new `still_bookshop` for `narr_intro_3`; repainted or corrected: the widows in the cistern (`still_fado_cistern`), Maria's bed (`still_tr1_maria`), the reserve
     (`still_se_reserve`, now a store and not the museum), the phone call (`still_phone`: one receiver, a smaller till), the epilogue's shop (`still_shop_after`: no tongue on
     the counter; `narr_epi_shop2` shortened to match and recorded), Lacerda's tagged clocks and the shelf (`close_clocks`, `still_shelf`: the hands at the story's times,
     `scripts/clock_hands.py`). The tongue's two icons redrawn.
   - **Bastos's bookshelf close-up is painted** (`#bshelf`, `bastos.js`, `style.css`): a bookcase with eight bound books (`bookcase.webp`, 1600x875, laid out on
     1920x1050), motif and title drawn on each spine's paper label, spines that light up when pointed at or picked; the eight objects cut out on a tray under it
     (`tray.webp`), each going up over its book once matched. The old square pictures (`*.jpg`) are gone; the puzzle is the same. The tide jewels' motif redrawn.
   - **The tape recorder:** in the threading close-up the reels are painted (`reel_l`, `reel_re`, `reel_r.webp`) and the tape runs in two stages, to the head and to the
     take-up reel. While a tape plays the reels turn as a film (Higgsfield, from the painting itself): `art/video/reels.mp4` / `.webm`, a loop of 108 frames at 24 a
     second (4.5 s; its last ten dissolve into the ones before the first), 768x448, laid over reels, tape and meter through a feathered mask (`reels_mask.png`,
     `S.SEA.reels`), fetched when the recorder is opened (`S.seaLoad`). `close_recorder_reels.jpg` is now the film's own still, in the old painting's colours, so nothing
     jumps when it starts. Until the film can play, or without video, the painted reels are turned by code as before. `scripts/water/reel_loop.py` records how it was made; its sources
     aren't in the repository.
   - **The bookshop's objects at real proportions:** the banker's lamp from about 70 cm to about 45, the newspaper and the answering machine, and
     the shelf books smaller and more numerous (more shelves); the telephone and the magnifier keep the size they had, near enough. New composite in `art/bg` and `art/bg2x` for `shop`, `shop_nomag`, `shop_drawer`, `shop_drawer_nomag`, `shop_night`; the
     room itself is unchanged. Moved to match: the lamp's light and glow, the moth, the lamp switched off (`S.lampOut`), the hotspots, the counter's occluder, the street
     door's clip, the machine's red light, and Pessoa's place on the machine. No script makes this composite: `room_objects.py` run again for the till would bring the old
     sizes back. The stills of the shop (`still_shop_after`, `still_phone`) still show the larger lamp and books.
   - **Left to do:** `css/style.css` is a shared file and differs from Game II's copy (the validator's one error): `node scripts/sync-engine.mjs --from game1`.
     `alan_tide_card` is no longer used.
   - **The final scene's water** (the user: "try to make it look better, more realistic ... satisfying to an art director"; then "the ripple in the finale look cheap"). Filmed with Higgsfield (six films, one remade; about 245 credits, the reels 80 more), cut by `scripts/water/` (its README says how).
     - The pool (`art/video/cistern.*`, 124 frames) and the flood over the floor (`flood.*`, 80 frames, from a new painting of the hall under water) are loops of the painting itself. The flood follows the old levels: it lies under the figures, thins at its shore, climbs the big pillar's plinth, and a patch of it goes over the feet of whoever stands in it (`S.drawFlood`, `S.drawWading`).
     - The living water: arms, the breaking wave, the whirlpool and the splash are films on black keyed to sheets (`art/layers/film_*.webp`), played by the same moves as before (`S.living`, `filmPart`; the drawn water stays as the fallback until they load). The arms' bright edges are cut down so they read as water, not glass, and their feet sink into the dark.
     - The rings are no longer drawn: `js/story/swell.js` (WebGL) bends the picture of the water by real wave trains, so the torches' and the bell's light break on the crests; the note in the air bends the hall the same way, faintly. Kept off the walkway, the platform and the pillars. Drops, the bell's blows, the splash, the arms and Inês afloat all send waves. On a computer too slow for it, half as fine, then the old rings at a fraction of their strength.
     - A loop returning to its start used to show the old water for a frame or two: the last frame is held (`S.seaFrame`).
   - **The museum's model ship** stood through its glass lid (the user saw it): the ship repainted smaller inside the case (Canva), only the inside of the case and the strip of wall over it set into `art/bg/se_museum.jpg` and `bg2x`.
   - **The Sé's pin** goes dark in Chapter V too: on the last night only the Carmo is lit.
   - **Light on the figures** (`js/warp.js`, `lights.js`, `actor.js`, `render.js`): the edge light follows a blurred outline and takes the paint's own colour, so it fades
     instead of ending in a line; shadows ease; "Visual effects: Light" brightens rather than covers.
   - **From the facing and flicker agents:** the old mender turns only his head to Rosa (`npc_mender1_turned`); Inês's work never puts her on top of Alan; Teixeira's
     cord ends at the receiver in every pose of the pair; second talks with Amália, Tomás, the lyrics sheet, the tide card and the washers no longer repeat. An
     in-between frame let go for memory while its run plays is passed over (a washerwoman vanished for half a second on a phone).
   - **From the gates agent:** people in an open doorway or the hatch are drawn at last (`drawInDoor`, doors.js: `draw()` did nothing while `visible` was false, and
     parallax painted over them) and go through it back or front on (`faceWalk`); a new room never opens on the last one's painting (`Parallax.draw(…, 'now')`);
     the banker's lamp goes out and the answering machine blinks (the desk's and the counter's cut-outs covered both: `draw` on the occluder); the cat takes a click
     over his whole width (`hitW`); one cord on the quay telephone; no magnifier on the desk at night once Alan has it (`shop_night_nomag.webp`); the locked door and
     the telephone in Chapter V name what is really owed; Ferreira's map label no longer lies over the Sé.
   - **Eleven points from an outside playthrough** (`docs/qa/external_2026-12-23/`, of the version live then): the bell's marks win over Alan standing in front of
     them (a small target that takes the item in hand); the countdown goes when the ritual ends (`S.dawn`); the harbour clock tells the story's time
     (`S.harbourClock`, `cais_dial.webp`: the dial without its painted hands) and so does the map; no doubled figures with "Visual effects: Light" (`FLAT_XF`); a wrong
     move at Bastos's recorder leaves it open; the shelf's pictures load as Alan comes into the flat; the ledger's cipher keeps its words whole; Celeste's sheet is
     marked on the cloth (`mark`); a song says it can be ended with a click; the menu reads "Visual effects: Full/Light", "Music: On/Off", "Voices: On/Off".
     Lacerda's tagged clocks were already right (above).
   - `alan_tide_card` (never spoken) is gone, with its recording. `scripts/room_objects.py` run again would bring back the old sizes in the bookshop.
   - **Checked:** validator 0 errors in both games, unit tests 69/69 in both; doors, hatch, clock, lamp, map, recorder, cord and the finale seen in the browser. The first runs caught an error of this entry's own (the answering machine's light read `E`, not in scope in `ch1.js`), fixed; then the full playthrough won (147 steps), smoke 43 scenes passed, `story_hints` clean (it needs port 8098).
116. **Eight small fixes** (2026-12-23, the user: "Add the small fixes to this deploy, all except 9"; nine suggestions of mine, the ninth being screen reader support).
   - **What moves time on:** Alan says it at the start of Chapter II (`alan_time_2`) and III (`alan_time_3`); IV already has `ines_time`, V its clock.
   - **The two tongues:** a notebook page from `knows_twin` on, which says where each one is now (`js/story/docs.js`).
   - **Hints that came too early:** `alan_use_glass0` before Chapter III, `alan_use_matches0` before Ferreira's shop has been seen.
   - **The blue tile** is a bell in the waves everywhere: the icon, and on Zé's bunk a layer over the painted flower (`art/layers/cabin_belltile.webp`; the painting is unchanged). In the bag he says `alan_look_bunktile`.
   - **Keys:** `bkey` and `ckey` have icons of their own. **Bells:** a close-up each (`close_bell_<id>.jpg`; Coutinho's is the old picture).
   - **The weeping stone:** the outer ring turns, as Alan says; the pairs of letters are the same as before (`js/story/ch3.js`).
   - **The map on the last night:** `art/bg/map_night.jpg` + 2x, made from the day map (same drawing, median shift 1 px), used from Chapter V; the river's day film is off then.
   - Pictures: Higgsfield, seven edits at 1.5 credits. Five lines recorded (about 230 credits).
   - **Checked:** all of it seen in the browser, the validator and unit tests; by the user's wish no further full playthrough.
117. **Prof. Bastos's building, and Dona Ofélia** (2026-12-23, section 1 of `docs/proposals/new_rooms.md`, approved by the user). Built in a worktree; not deployed.
   - **Three rooms** before the flat, `js/story/graca.js` (new): `bastos_out`, `bastos_stair`, `bastos_landing`, with their own paintings (`art/bg`, `art/bg2x`, depth maps). The
     map's pin leads to the street, then to the landing once the street door is open, then straight into the flat (`S.bastosGo`, the pin's `go`). The flat's way out is the
     landing; from there "Stairs down" is the map once the key is won.
   - **The puzzle:** a menu of three wrong answers (each once; the same one twice gets `ofelia_again`, once in the game, and then the tried ones go) and the right one, offered
     once the letter boxes and the photograph have both been looked at. `bkey` out, `bkey2` in (own icon, look and hint); `bkey2` goes when they leave after the last tape.
     Inês's hints on the spot (`S.graceHint`) and in the shop (`ines_hint_ofelia_shop`). `alan_bastos_door` retired for `alan_bastos_door_2`.
   - **Movement:** Inês walks beside him (`tagAlong`), follows him through each door (it stays open for her: `S.leaveBy` `keep`) and up the stairs (`climb`). A room can stage its
     own ways out: `room.wayOut(to)`, called by doors.js. The letter boxes and the photograph are looked at from either side, never through somebody.
   - **Dona Ofélia's mouth:** every line recorded and lip-synced (`lipsync/ofelia/`), with a face set for each pose she speaks in, the hand with the key too; checked line by
     line in the browser. Her key is a brass Yale type (`art/icons/bkey2.webp`), as painted in her hand; Alan takes it from her palm.
   - **Laid over the paintings:** Bastos's drawings, the umbrella stand, the photograph, the police tape (its left ends come away as the door opens and are stuck back). The
     texts for the house front, the letter boxes and the view follow the paintings, not the proposal.
   - **Old saves:** in the flat already: it stays open and Ofélia only has her talk. Chapter III without the spare: the street door is on the latch, and she says `ofelia_give_short`
     (the same recording, stopped after "ruin the curtain").
   - **Tests:** `play.mjs` plays the whole way (every wrong answer, one twice, down for the letter boxes, the key, the after-talk); previews `?scene=graca`, `?scene=ofelia`.
118. **The outsides and the way under the Carmo** (2026-12-23; `docs/proposals/new_rooms.md`, sections 2 to 5, approved by the user with the paintings).
   - **Five outsides** (`js/story/outside.js`): the Judiciária (I, II), the washhouse (day, dusk), the Largo do Carmo (day, midnight), the Sé (I, III, Thursday
     morning), Lacerda's shopfront. A pin goes by the outside the first time in each light, then straight in. Fog, lamp glow, wet reflections, steam and drips
     are drawn live; the tickets, the lit window, the tin sign, Rui's car, the barometer, the gold lettering and the dry stones are layers
     (`scripts/outside_layers.py`): the paintings are untouched. Every door opens, the Carmo's and the Sé's with two leaves (`twin` in `doors.js`).
   - **Inês** walks ahead into the Sé in Chapter I. **Rui** stands in the square at midnight instead of in the nave. **Thursday** begins with the tram going
     by the steps before the cloister.
   - **Three passages** (`js/story/passages.js`): the grate leads to the stair, the gallery and the gate, then the recorded cistern scene. The voices ahead are
     caption lines that never stop him, muffled by room (`scripts/deep_voices.py`). The gate needs the lantern's oil. No saves, as in the cistern.
   - **Doors:** whoever goes through a door keeps their back to us while it opens and shuts (everybody used to turn to the front for a moment).
   - **Old saves:** one in the night nave goes on by the grate; one past `finaleIntro` or a death in the cistern stays in the cistern.
   - **57 lines** voiced, Alan's 22 with lip-sync cues.
   - **Checked:** screenshots of every outside in every light and every door; the passages by clicks from the grate to the cistern; old saves (nave, cistern,
     a death); `validate.mjs`, `unit.mjs`; `play.mjs` follows the new route and won (162 steps, with the recorder step as corrected in 18f9fcdf).
   - **116 to 118 together:** each branch's own playthrough won (160 and 162 steps); on the merged game every outside door, Bastos's stairs, the gate into the cistern and the
     lines at the start of Chapters II and III were clicked through; smoke passed 43 scenes, `story_hints` clean. No full playthrough of the merged game, by the user's wish.
119. **Deployed: entries up to 118** (2026-12-23, the user: "Merge, then deploy", "I just want one complete game"). PR kubajugo-alt/alansanchez#34 merged (`3cfe7536`); Game I only, from a clean export; Netlify `6b2c3d92c39f53c4d1f9f27c`.
   - **Before:** smoke 57 scenes passed on the export of `b20c5288`; story hints clean; validator 0 errors, unit 69/69.
   - **Live:** the page and the new scripts, voices and paintings match the export byte for byte; a sample of 300 files all answered 200; `/.env`, `/sequel/`, `/docs/qa/` and `/.claude/` 404; two outside doors walked through.
   - The committed `offline.json` listed ten files more than once (built while git still held the merge's conflicts); rebuilt. The live one, built by Netlify, never had them.
120. **The right item refused when Alan stood in front of the object** (2026-12-23, found by game-qa on the live build; the user: "make the tweak the game qa found"). Not deployed.
   - `targetAt` in `js/engine/input.js` (shared; copied to Game II): whoever or whatever takes the item in hand wins over Alan, however big it is, unless he has a use for it himself. Entry 115 had done this for small targets only.
   - **Checked:** `scripts/tests/items_on_alan.mjs` (new) stands him in front of every object that takes an item, whenever in the story: 20 were refused in the live version (coffee machine, the tide clock, drawer, Bastos's doors, the Se's reserve, the iron gate...), none now.

121. **Full QA of the live version** (2026-12-24, `game-qa`, report only; no game file changed). Live deploy `6b2c3d92c39f53c4d1f9f27c` played from New Game to The End by mouse, about 3 h 50 of play, no blocker, one hint. 51 findings: P0 0, P1 1 (the refused item, fixed in 120), P2 18, P3 29, P4 3. Report, register and evidence: `docs/qa/2026-12-23b_drowned-bell/`. No finding is to be fixed without the user's go-ahead.

122. **Nine points of the user's own play-through, and their 42 new lines** (2026-12-24; words and pictures approved by the user). Not deployed. Point 1 (Zé's cabin floods): entry 124.
   - **Finale** (`ch5.js`, `core.js`, `se.js`): Lacerda falls on the right, Inês on the left and loses the lantern (`S.throwInes`, `lamp_lost`); out of the water she is wet and drips (`S.drawWet`, `S.drawPuddle`). A retry resets it. In Thursday's scene the standing shirtless moment is gone: after the kiss, the sitting scene.
   - **Map** (`outside.js`): every pin lands outside its place; only the map leads out of the street side. New outside `ferreira_out` (its clocks at 03:12).
   - **Duarte** leaves both songs (`lyrics_sheet`, `sino_sheet`; `SAVE_VERSION` 2); Alan and Inês talk over O Sino Afogado (`S.sinoTalk`). Rui at the Carmo's gate (`S.talkRuiGate`) and Tomás about the grate at night (`S.tomasGrate`) say more. The tavern at night: the same table with its chairs upside down, and Duarte's stool (`scripts/tavern_night_furniture.py`).
   - **Calmer talk**: `window.TALK_CALM` (read by `engine/actor.js`, `faces.js`): a new position every 3 to 5 lines. Rui's walk is 14 frames, forwards.
   - Inês steps out from behind Alan before they talk at the stool. Her idle life (`ines.js`) stopped any walk a scene asked for within 200 ms; now it only stops its own errands.
   - **Checked:** each scene in the browser; the later checks under 123. Not checked: old real saves, Alan's turn at Lacerda's door.

123. **Ten fixes from the QA of 23 December** (2026-12-24, asked for by the user). Not deployed. Engine files copied to Game II.
   - **Clicks during a line** (TDB-002, `engine/input.js`): the last click is kept for up to a second and carried out; the cursor says busy (`c-busy`) or skippable (`c-skip`).
   - **The bag** (003): shut while a line, scene or painting is up (`staged`), and opens again only when the pointer has been above it.
   - **The four strokes** (015): once he has struck, the marks take the tongue without picking it from the bag.
   - **The finale's clock** (014) runs 00:15 to 00:35 (`passages.js`, `RITE`, `S.riteClock`). Lacerda raises his hand 6 s before he gains a stage; Alan stands braced between blows. Inês's hint used to start Lacerda's 25 s again and so could hold him for ever: a line now only pauses it.
   - **The tank** (011): when a forced dissolve on Light would leave the old painting beside the new one (he is set down more than 6 px away), `drawBody` cuts (`drawnAt`, `posNow`).
   - **Dawn** (023): one long look at the river for both lines; `still_tr5_receiver` is unused.
   - **Credits** (036) remove only the autosave. **Keyboard** (018): I, arrows, Enter, L, R, Escape work the bag, and the rite can be played by keys alone. **Text: Large** (017) enlarges documents (songs in more pages, a mark when a page scrolls). **Phones** (016): 44 px buttons apart, the menu in reach in portrait, a note to turn the phone.
   - **Checked:** new `scripts/tests/input_ui.mjs` passes; bath recorded frame by frame on Light (one figure); rite at real speed (31.5 s to his next step with one hint in between); smoke all pass; story_hints, items_on_alan (0), a11y, robustness, tips, captions, touch_press; lip-sync: every character on stage, Alan's first 170 lines (his others not rerun; the 13 `_deep_` lines are spoken out of sight); unit 72/72 both; validators 0 errors. `qol.mjs` keeps its two old failures. Game II: documents at Medium and Large, smoke (30 scenes and the new game; not every scene was reached in the time). No full playthrough.

124. **Zé's cabin fills (Chapter IV)** (2026-12-24; point 1 of the user's play-through; its pictures and 15 lines approved by the user). Not deployed.
   - On the way down the hatch slams and black water rises in four steps (`F().cabin_water` 1 to 4, 42 s of free time each, and once for the hammer), held under the bench top: it never drowns them. The ladder is refused until the tile breaks. Hammer and tongue strike on the bench (`TILE_AT`, `BENCH_AT`), Zé at `ZE_AT`, clear of the swing. The break drains the cabin, opens the hatch, shows the quay in fog at 18:25, then both men wet (`S.soak`, `S.dryOff`).
   - The water is `js/story/water.js`, ported from Game II, with a 2D fallback (`?water=2d`). `S.romanceArt` loads the next scene's pictures ahead (TDB-006); the skies of its two stills are graded live, files untouched. New: 6 sprites, 2 layers, preview `?scene=cabin`. `alan_tile_pocket` is no longer used.
   - The 15 lines are recorded with mouth cues; `ze_shout` and `ze_brace` have mouths of their own (`scripts/mouth_own.py`).
   - A loaded save skips a room's `enter`, so the hatch stood open and Zé calm after a reload in mid-flood: `S.cabinRestore`, on the first frame drawn.
   - **The user's decision on TDB-005:** the love scene with Zé is not optional (it never was). He is also how Alan finds out that he no longer needs fun but love, and Vasco. Lines that say so are drafted, waiting for approval.
   - **Checked:** played by mouse at normal speed on Full and Discreet from an older save, with a reload in mid-flood; lip-sync 34 of 34 of Zé's lines; smoke (cabin, romance, finale, bath, tr4, new game); unit 72/72; validator 0 errors. Not checked: a real phone; `play.mjs` (its new step not run).

125. **Alan wears a T-shirt, not a shirt** (2026-12-24; user: he has no shirt to button; "focus on sprites at Zé's, especially double sprites"). Not deployed.
   - Every painting of Alan was looked at. Wrong: `alan_button` (a white shirt with buttons) and Alan's open placket in `pair_kiss` and `pair_brow`. The pose `button` now shows `alan_dress_final` (jacket collar over the T-shirt); `alan_button` is no longer used. The two pairs have the round neck of `pair_unbutton`, painted by `scripts/ze_pair_tee.py` (it needs the originals, in git before this entry), which also removes the white specks at Alan's hair, the pale gap inside Zé's strap and the blue on the tee, and brings Zé's trousers in `pair_unbutton` to the yellow of the other two.
   - While they dress Zé stands a step further off (`home - 165`).
   - `still_cop_bed` (Teixeira's pale shirt on the chair) stays as it is: the user's decision.
   - The words of `ze_rom_3` followed in entry 127.
   - **Checked:** the scene played at normal speed on Full, every pose photographed; smoke romance and cabin; unit 72/72; validator 0 errors.

126. **The T-shirt pose with the jeans too low is gone** (2026-12-24; user: replace it everywhere). `alan_dress3` is no longer shown; `S.dressKey(3)` (core.js) gives `alan_undress2a` instead (jeans belted, the jacket over the same shoulder as in `alan_dress4`), in all three places that dress him: after Teixeira and after Duarte (`afterwards`, visits.js), Zé's cabin (ch4.js), and the older bath (ch2.js). Not deployed.
   - **Checked:** photographed after Teixeira and at Zé's; after Duarte it is the same function (`afterwards`), run by smoke; the older bath is no longer reachable. Unit 72/72; validator 0 errors.

127. **What the scene with Zé is for** (2026-12-24; the user approved the eight lines). Not deployed.
   - Six new lines between the tide-tables joke and "Thursday. I'll tell him Thursday" (`alan_rom_tell`, `ze_rom_tell`, `alan_rom_today`, `ze_rom_trowel`, `alan_rom_vasco`, `ze_rom_other`): Alan hears himself say that it isn't fun he wants, it's Vasco. In Full and in Discreet. "The other thing" is what the narrator takes up in `narr_fun_4`.
   - Two recorded again: `ze_rom_3` ("Get your jacket on, bookseller": he has no shirt to button) and `narr_rom_choice` (Zé is no longer the first move he ever meant). STORY.md IV.6 follows.
   - **Checked:** the words by transcription; mouth cues for all; the scene played at normal speed; lip-sync of these lines.

128. **Every spoken line checked, 37 changed** (2026-12-24; user: "check every single line", then approved 37 of the 40 findings). The review is `docs/line_review_2026-12-24.md` (1,610 used lines read in their scenes; 53 unused ones left out). Not deployed.
   - **Changed:** all of its findings except 10 ("Grandfather's flat"), 14 ("the last one I have") and 19 ("Mãe"), which stay by decision. Mostly wrong times, a missing name or year in a clue (Lacerda's confession, Bastos's rule, the Lacerda priest), and the two tellings of 1955 (Celeste and Tomás now agree). Vasco says on the phone that Thursday is tomorrow.
   - **New line:** `narr_look_housedoor`, the house door in the street (it repeated the old tiles' line).
   - **Two small departures from the review's text:** Bastos says "seventeen fifty-five" in words; Alan's last line in the cistern is "Come on. Up. Inês, I want to see it without the fog." (the first take ran "Up, Inês" into one word).
   - **Sound:** 37 lines recorded with the cast's voices, levelled to -21.5 LUFS. Bastos's keeps the light tape sound. `bastos_tape_4` and `bastos_last_3` were 9 to 10 dB quieter than his other tapes: raised to match, same takes.
   - **Checked:** every take transcribed against its text (the only differences are how the Portuguese names are spelled); the mouths move on every new line of the cast on stage (`lipsync_live.mjs`, which now takes `IDS=`); smoke street, tavern, cistern, ending, bastostapes, cais pass; unit 72/72; validator 0 errors. No full playthrough.

### 129. The cigarette painting repainted (24 Dec)

`still_cigarettes.jpg` (visits.js, over `narr_key_later`): Alan had a film star's face, a nearly black jacket and a lighter. Repainted on Higgsfield (model `auto`, edit, 2k, four tries, 6 credits) after the user saw a before/after and said yes: his face and hair as in `still_phone`, brown jacket, warm white T-shirt, a match; same street and tiles. The boxes' false lettering was painted out by code. What works for the others: the tool keeps an old face it can see, so blur the figure out of the scene first and give it `still_phone` (cropped to the man) and the sprite as references. Checked: looked at full size beside `still_phone` and the sprite; validator. Not played through.

### 130. Twenty-nine cut-scene paintings redone (2026-12-24)

The rest of `docs/stills_review_2026-12-24.md` after the cigarette picture (129), each looked at and corrected by the user, then put in the game under its old name: tr1_se_fog, tr2_ines, tr3_case, tr4_shop, 1955_a/b/c, amalia_box, tavern_full, city_morning, drawer, abilio_ring, newspaper, maria_tile/list/water/dawn, fado_harbour/cistern/lowering/wave/alfama, store_kiss, ze_kiss, ze_bunk, cop_shelf, cop_bed (`art/stills/`), duarte_bed_kiss, duarte_bed_laugh (`art/review/stills/`). `still_tr5_dawn` was tried and left as it was: the old one has the better light.

- **What the user asked for**: one realistic oil style with the game's own faces (Alan stubble only, Duarte and Zé moustached, Teixeira clean-shaven; nobody cartoonish); deep shadow and lamplight kept; Alan's bed as it stands in his room; Zé's scene in the evening, so a dim blue-grey hatch; the second Zé picture is the two of them afterwards, Zé smoking; the second Duarte picture is him playing the guitar in bed; Teixeira's shirt whole and open at the bookcase; Teixeira cuffed to the headboard, helpless, hunting for the key that is in the band of his own cap (`alan_key_1`) while Alan, seen from behind down to the waist, watches.
- **Code**: the fog drawn over the old hatches (`skyOver`, ch4.js) is gone, the new pictures have it painted in; camera moves re-aimed for ze_kiss, ze_bunk, cop_shelf, cop_bed, duarte_bed_laugh (visits.js, ch4.js) and maria_dawn (coldopen.js: the tile is on the pillow now, so its caption is back at the bottom).
- **Checked**: every painting photographed in the running game at the start and the end of its camera move; validator, unit tests, smokes of the scenes that show them. Not deployed.

### 131. The washhouse bath rebuilt as continuous movements; Celeste's flicker (2026-12-24)

The user approved the new scene from a video, and calls it the benchmark for every scene that combines several sprites.

- **How it works.** `S.bathNew` (`js/story/ch2.js`) plays runs of frames (`S.BATH_RUNS`, `js/story/bathruns.js`): jacket, tee, boots,
  jeans, the walk in his trunks (`alan_bn_tw*`), rise, bathe (loops), haul, down, shorts (with the towel let down), dress, coat,
  settle. Each run begins on the picture the last one ended on, at one scale (540), cut frame to frame (`cut`), never dissolved.
  Sounds and props hang on frame numbers. His clothes are painted into the runs; while he is away they are props
  (`S.drawBathThings`). Each run is loaded just ahead (`need`), and the poses are taken off him afterwards.
- **The method, for the next scene.** Film one movement at a time between approved paintings; key out; line up on his feet;
  then correct every frame against the approved paintings: build (shoulders and body drawn in 3 to 6%), skin (shading, colour
  variation and brush grain measured from ten paintings), leather colour. Where a take didn't match (the throw), the approved
  paintings are used, with the movement done in code. Then film the game itself and compare every frame with its neighbour.
- **Engine** (`actor.js`, synced to Game II): a loop's frames hand over inside half a frame, and the loop waits on its first frame
  until the actor has come into it. Before, every 0.11 s frame got a 0.2 s dissolve: Celeste's wringing always showed two of
  her, and on her way back to it she jumped to folded arms again and again. New `noShade` on an actor: no shade from furniture
  they are walking round (his legs looked see-through beside the tank).
- The first throw's code (`S.throwBoxers`) is gone. The preview `?scene=bath` starts him where he undresses (770, 650).
- **Checked:** the whole scene filmed frame by frame; Celeste's flicker measure from +0.60 to below 0; validator 0 errors; unit 72/72 in both
  games; smoke `bath laundry celeste outlav`; in real time on a phone's memory budget (300 MB): no picture late, no errors,
  the most held 430 MB.

### 132. The morning-after dressing as continuous movements; Zé's undressing (2026-12-24)

First of the 19 scenes measured against the bath (131). The user approved it from a video.

- **Alan** dresses the same way everywhere now: `S.dressing(side)` (`js/story/dressing.js`) gives `stand, jeans, tee, teeOn, jacket, done`
  from the bath's runs, with 27 frames of him coming up from the floor with each garment (`alan_bt_up_t/s/j*`). Used after Teixeira and
  Duarte (`visits.js`) and in Zé's cabin (`ch4.js`).
- **Zé**: `S.zeRun(ze, 'un' | 'dr')` (`ch4.js`) plays `S.ZE_RUNS` (`js/story/zeruns.js`, generated): 84 frames off (braces down, bib folded,
  sweater over the head, let fall, arms crossed) and 78 on, at 17 a second, sounds on frame numbers. The straps hang and his torso is
  bare (`ze_bare`), as the user asked. The sweater he drops (`ze_heap.webp`, painted for the cabin's lamplight) is drawn by the
  cabin from `S.zeHeap` until the night is over. In the morning he talks as `ze_dr00`, the sweater in his hand; he dresses beside Alan.
- **The method.** Approved key pictures as start, middle and end references to an image-to-video model (one 8 s take, 192 frames, plain green
  ground); key; one affine fit on the first and last picture; colour graded to `ze` and `ze_bare`; every second frame; the first and last
  six frames melt into the standing sprites. A close-up of the face as reference makes the take zoom in; a reference with a grin or
  without the moustache passes that on. "Eyes to the right" kept him looking at Alan.
- **Checked:** both parts filmed frame by frame in the game with their voices, no jump between frames and no page errors; the heap keeps its
  colour from the fall on; validator 0 errors; unit 72/72 in both games; smoke `copbed visitcop visitguitar romance`. Not measured on a phone's memory
  budget. Not deployed.

### 133. Mouths of the five new dressing pictures (2026-12-24)

Found on the way to the deploy, in the pictures entry 132 brought: `ze_bare` and `ze_dr00` had mouth patches cut from the old painting, so a
blue collar and a yellow strap showed round his chin while he spoke bare-chested; `alan_bt_up_t8/j8/s8` lost the chin at D. New patches parted from
each picture's own lips (`js/faces.js`, `art/faces/`); no G and H for the three of Alan (the engine falls back, as for the rest of the cast).
Checked enlarged in every shape, before and after. The same repair for the rest of the cast is waiting for the user's look.

### 134. **Deployed: entries up to 133** (2026-12-24, the user: "Deploy")

Game I only, from branch `claude/awesome-knuth-u7vrhe` at `937fd1c5` (holds all of master; PR kubajugo-alt/alansanchez#35 not merged yet), from a
clean export. Netlify `6b2d73031d290368da71f684` (the first upload got a 500 from Netlify; a fresh one went through). Before: all 61
scenes of the smoke test passed on the export of `97bbd3dd`, and `romance visitcop visitguitar bath` again on the final one. Live: page 200,
`/.env` 404, offline.json, index.html and 13 changed files byte-identical; live smoke `romance bath visitcop`. Not in it: the repaired talking faces for the
rest of the cast, and the embrace in Zé's cabin (in work).

### 135. The talking faces, every speaker (2026-12-24)

The user: every mouth in every pose checked in fine detail, three independent reviewers, then the changes made. Shown before and after, approved ("Yeah").

- **What was wrong.** Mouth patches cut from another drawing of the same person: wrong angle or size, a second lip line, chins stretched or
  doubled, collars torn away, moustaches on people without one, a shout for a plain "ah".
- **What is new.** 935 of 1,260 sets in `js/faces.js` with their patches in `art/faces/` (boxes changed too: the two go together). Each mouth is made
  by parting the painting's own lips and moving its own jaw, so skin, light and angle are the painting's; teeth a dim upper strip, tongue
  and dark the rest; round shapes softened. Alan's 211 approved in-between poses (`alan_lu_*`, put in by `S.loadApproved`) are among them.
- **Four pictures painted in mid-shout** (`ze_shout`, `npc_fish_b`, `celeste_shout`, `ines_tied_shout`) now have a painted closed mouth to talk from.
- 28 patches no set lists any more are deleted. The patches weigh 76 MB, before 165 MB.
- **Known, small:** a soft shadow under the chin in `alan_lu_wobble_a04`-`a09`; the wide shape is a big step in Alan's washing and swimming
  poses (nothing is said there); `vasco_lu_vasco_clapper_lift_run_a06`, `_a09` keep still behind the bell.
- **Checked:** three reviewers' findings worked through; every set enlarged on sheets; `lipsync_live` 107 of 107 lines; validator 0 errors;
  unit 72/72 in both games; the smoke walk of all 61 scenes passed. Not deployed.

### 136. Inês's eye-roll has eyes (2026-12-24)

- The user: the rolled eyes "look creepy", keep the sprite, add the pupils, just looking up. `art/sprites/ines_eyeroll.webp` and
  its three talking heads `ines_lu_ines_eyeroll_a06/a07/a08` were painted with blank whites. Dark brown irises now sit tucked
  under the upper lids, looking up and away, the whites shaded under the lid; the lids, brows and mouth are as they were.
- The mouth and blink patches of the four (`art/faces/ines_eyeroll_*`, `ines_lu_ines_eyeroll_a06-08_*`) got the same eyes, so
  they don't go blank while she speaks. Game II has no such sprite.
- Checked: before and after side by side, enlarged; her lines spoken live (`lipsync_live`), the shop's smoke scenes, validator, unit. Not deployed.

### 137. The embrace in Zé's cabin, one movement (2026-12-24, the user: "Yas" to the film)

- No. 2 on the list of scenes to bring up to the bath scene. Was: three paintings (`pair_unbutton`, `pair_kiss`, `pair_brow`)
  one after another, Zé 7% smaller in them than standing, a brace back on his shoulder.
- Now 120 frames `art/sprites/ze_em000-119.webp`, about 8 s at 17 a second, both men in each: he uncrosses his arms, draws Alan in, the kiss,
  his hand to Alan's neck, forehead to forehead. Cut from one take made from `ze_bare` and `alan_side`; its second half came as a
  close-up and is set back, at its size, on the standing legs. Colours matched to the two sprites; the first six frames melt
  from the standing sprites into the take.
- `js/story/embrace.js` (generated: frame list, sounds by frame, `S.ZE_RUNS.dist`, sizes), played by `S.zeRun(ze, 'em')` in
  `S.romance` (`js/story/ch4.js`) on Zé's place and scale; Alan's own figure goes once he is in the frames and is back after the bunk.
  Fetched while they talk before it. Skipped in Discreet, as before. The three pair paintings stay in the folder, unused here.
- Decoded size about 129 MB while it plays; not measured on a phone.
- Checked: filmed in the game with voices and sounds and looked at frame by frame at the start; smoke, validator, unit. Not deployed.

### 138. The sound effects, reviewed and improved (2026-12-24, the user: "install the sounds")

All 296 files of `audio/sfx/` measured (onset, level, bandwidth, clipping, loop joins) and read against every `sfx()` call. 237 left alone; 39 repaired (same recording: trim, level, EQ, loop join);
20 replaced by new recordings (ElevenLabs sound effects, about 560 credits); 39 further takes (`_2`, `_3`, `_4`) for sounds that repeat; 17 sounds that had no recording: 115 files, 7.6 MB. The worst before: `ui_click`,
`relay_click`, `corridor_steps`, the `cloth_*` and `sardine_catch` all but silent; `tavern_laugh` a glass; `cuckoo_clock` without a cuckoo; the ticking loops stumbling at the join; locked doors, the shop bell, Alan
landing on the bed with nothing. Code: 13 lines in `ch2.js`, `ch5.js`, `se.js`, `visits.js` (`sheet_slap` was doing duty for shirts and jackets; new names `water_scoop`, `water_lick`, `bed_land`).
Story sounds: `drip_hangup` keeps its drips and their spacing, 1.55 s less silence before them; `clock_chime` is one stroke; Ferreira's clocks untouched. No shared engine file changed. Judged by measurement, not by ear
(the user had the before/after page). The sequel has 59 of the old files as its own copies: not touched.
Checked: validator, unit tests, smoke on the scenes that use them.

### 139. Duarte's flat: one continuous movement, Alan lands on the room's own bed (2026-12-24, the user: "Please do")

`S.visitGuitar`, third of the list after the bath (131). Eight runs of frames, both men in each (`pair_dr1`..`pair_dr8`, 17 a second, 666 frames, about 40 MB), take the place of the still pairs' fades: the book,
the arm, the kiss, the jackets, the shirts, the push, the fall, the lean. The user's directions: Alan is pushed, falls and lies on the bed, which is the painting's, not the sprite's; no kneeling; Duarte leans
towards him for the instrument line; a new painting after it.
- `js/story/duarteruns.js` (`S.DUARTE_RUNS`, generated) and `S.duarteRun(k, to)` in `visits.js`. Where they stand is worked out backwards from where Alan lands (`BED`): the hips travel about 300 px, he meets the
  mattress sitting and tips back, so nobody slides. `upstairs(who, at, vx, vy)` now takes the visitor's spot too: that is what sets the place.
- The bedpost stands in front of him, `duarte_bed_shade` lies on the blanket under him, shed clothes stay on the floor (`duarte_heap_2/4/5`).
- The lean is not from a film: a filmed deep bend pushed his head out like a turtle's (the user, twice). It is his own upright painting bent 17 degrees along the torso with 3 more in the head, neck and shoulders as painted.
- `guitar_room_9` is lip-synced on `pair_dr8_end` (`FACES['pair_dr8_end__guitar']`). `still_duarte_bed_kiss` repainted: his hand on Alan's stomach, both laughing.
- Not measured: memory on a phone.
- Checked: the scene filmed from start to end and looked at, no errors; smoke, validator, unit. Not deployed.

### 140. Breath and heads: only the chest and the head move (2026-12-24, the user: "Please do"; both games)

After Matt Long's figures. `motion()` in `js/engine/actor.js` rewritten: per person a chest oval that swells and a head that turns on its own neck, hands and what they hold kept still; `js/warp.js` a finer mesh for small chests.
`js/breath.js` (generated, one per game; 3967 paintings here) says where each head, neck, chest and held thing is; in paintings of two each has a breath of their own. Head travel, thousandths of the height: Alan standing 17.5 to 6.7,
Duarte playing 65 to 13, his guitar 15.5 to 0; chest in a pair 0 to 11.
- **After adding or redrawing sprites**: `scripts/breath/run.sh 1 <address>` (2 for Game II), about six minutes. A painting it does not know moves at half strength, a pair not at all.
- Left: kissing faces are held still; a guitar still shifts a little between its painted frames; a bare-chested man on the floor moves almost only his head; with Light effects or on a slow device figures stand still.
- Checked: every room of both games and a walk, a pair and a run in each, no errors; 24 lines of lip-sync; 11 smoke scenes with 139 in; validators, unit (both games). Not tried on a phone. Not deployed.

### 141. Deployed: entries 135-140 (2026-12-24, the user: "Ok then I like the game to go live")

Game I from a clean export of `66ed675c`, on the user's word. Netlify `6b2d939dd90242414e68b97d`. Before, on the export: six smoke scenes, lip-sync on 62 lines (0 bad). After: `offline.json`, all code and 100-odd
pictures and sounds byte-identical, `.env` 404, live smoke on three scenes. Not in it: the moving details (`life.js`), not yet shown to the user. Game II not deployed. No full playthrough.

### 142. Small life in the rooms: water, fog, gulls, pigeons, with their sounds (2026-12-24, the user: "Looks good, do these have sound effects?")

`js/story/life.js` (new) and `art/life/`; the paintings and the engine are untouched. The painted water moves inside hand-traced masks (quay, boat, washhouse with its running tap, map), fog lies behind things by the depth
maps in twelve rooms, painted gulls glide in place of the pen strokes, the two on the quay and two pigeons in the tower are alive, pigeons peck in five squares by day and go up when Alan comes near. `?life=0` turns it all off.
Light effects keep the birds and drop the rest; calm motion stops what crosses the picture. No gull lands (`mender1_talk_1`). Cistern, tank, fountain, clocks and bells untouched.
- Sounds: the rooms' ambience already had the tap, water, gulls and pigeons at random. New: `hear()` plays the same recordings from the bird one sees: `pigeon_wings` as each goes up, `pigeons` now and then as one looks
  about (not within 22 s), `gulls` on about 70 % of passes. None but the wings while somebody talks. No new file.
- Heaviest to draw: the quay and the boat (about 3 ms a frame here, in software); if a phone finds them slow take their two lines out of `FOG`. Not tried on a phone.
- Checked: every room filmed before and after; the three sounds seen to fire at the bird's place; six smoke scenes, unit, validator. Not deployed.

### 143. Birds behind what stands in front of them (2026-12-24, the user: "Work on occlusions, the birds should be flying behind some objects nearby")

`life.js`. Each painting with birds has the outline of its open sky (`art/life/sky_<painting>.webp`, 13 of them, cut from the painting by colour and depth, church fronts, the pine, the other boat and the phone closed by hand);
a bird shows through that only: it goes behind the quay's clock, lamps and masts, the boat's ropes, trees, roofs, laundry, columns, the shop's window bars. They are drawn inside the painting (`animBack`), so the parallax carries
them with it; what a room draws in its `anim` (quay, boat, Carmo, shop) is kept a frame and laid there (`LATER`). The night's bats at the Carmo too. Pigeons going up pass behind whatever the depth map says is nearer than the
spot they rose from. The bird that crossed the bell loft in front of the bells is gone. The quay's fog no longer half covers the middle boat, and drifts over the far masts (`art/life/f_cais.png`) instead of leaving a dark slot round each.
A new painting with birds needs its own outline and a line in `SKY`; without them its birds are drawn over everything, as before.
- Checked: twelve rooms photographed with the sky filled with birds, thin masts and ropes enlarged; smoke, unit, validator.

### 144. Deployed: entries 142 and 143; the QA agent briefed on every change since its last run (2026-12-24, the user: "once done deploy everything and after that run the qa agent")

Game I from a clean export (commit of entry 143). Netlify `6b2d998077941a62dbf76239`. Before, on the export: nine smoke scenes. After: 187 files byte-identical (all code, `art/life/`, a sample of sprites and sounds), `.env` 404,
live smoke on three scenes. Game II not deployed.
`docs/qa/changes_drowned-bell.md` (new): nineteen rows for entries 120-143, regression risks, the user's decisions; the agent reads it only after its blind phase and gives each row a verdict (`.claude/agents/game-qa.md`,
`docs/qa/README.md`). **Whoever changes the game adds a row; it is emptied after a full run.** Full run started on this build, report only.

### 145. The user's first batch of 39 amendments: the code part (2026-12-24/25; NOT deployed, waits for the user)

The list with a status for each point: `docs/amendments_2026-12-24.md`. New and changed words, the short buttons and the
tide clock proposal (37/38): `docs/amendments_lines_2026-12-24.md` (nothing recorded yet). By point:

- **5** `ch1.js` COP_WALK: Alan passes in front of Teixeira. **7** `life.js` `way()`: each pigeon picks a heading that takes
  it out by the frame's edge. **11** `ines.js`: she reads the paper from [1026, 655], her finger on the print.
- **13** `fx.js` motes: soft specks that drift and fade in and out (shared engine, synced). **14** six exhibits before Vasco.
- **16** the pit: Look first. **17** `se.js` pitStage eases; `h` of 16 Vasco frames in `js/sprites.js` set to his standing
  height. Left: `pair_vasco_lanyard` draws Alan ~48 px low. **18** `core.js` lineTo: Alan's pit lines go to Vasco.
- **19** Ines catches at 40% of the flight. **21** everyone uses the cloister arch, smaller with distance (`far` in `doors.js`).
  **22** she walks in on `narr_key_back`. **23/25** `S.readRegisterPages()`: the register read in the shop, set in Fell type.
- **20** `S.LABELS` in `core.js`: 88 short buttons; the line is still said whole. `play.mjs` finds a button by its line.
- **24** the tram keeps to the front rail and only passes when Alan is behind the rails. **28** Amalia first, then the paintings.
- **26** Duarte's own mouths for `pair_guitar_lesson` (`__guitar`, made from the painted face, no redrawing).
- **30/31** the second click on Celeste wrings the sheet; she is one size alone and in the pair (0.93).
- **33** new sound `bath_plunge` (-18 LUFS, a short deep plunge) for the washhouse jump in place of the two-second hiss.
- **34/35** Teixeira's visit and the key talk: level with each other; `speech.js` `stillUp()`: the first line after a painting
  is spoken by the figure, with lips (shared engine, synced). **32** `docs/CHARACTERS.md`: his mother is Lorraine (Novel IV).

Checked: films of each scene, validator 0 errors, unit 72/72 in both games, smoke street, celeste, sepit, guitar.
A full playthrough was still running when this was written.

### 146. The clothes on the cabin floor (2026-12-25, not deployed)

The user's new comic beat in Zé's cabin: one painting of the two men's clothes on the boards while we hear Zé thank Alan for
saving his life with a spanking. `S.romance` (`ch4.js`), between the kiss and the bunk; Discreet skips it with the rest.
- New painting `art/stills/still_ze_clothes.jpg` (Canva, from the bunk painting and the sprites' clothes; jacket and T-shirt
  hang off the bunk, as in the next painting). 16 lines `ze_slap_*`, `alan_slap_*`, two of them the user's own words.
- Hard slaps, no laughing (the user's note): five different sounds `cabin_smack_a` to `_e` (a recorded crack with a palm and a
  light thud laid under it, `rate` fixed) and Alan's cries `v_alan_ow`, `v_alan_ouch`, `v_alan_howl`.
- Checked: the words by speech recognition, validator 0 errors, unit 72/72, the scene recorded in real time with its sound.

### 147. The clothes scene: a painting for every slap, and slaps that sound like slaps (2026-12-25, not deployed)

At the user's word ("start with the clothes on the floor, then follow to other paintings"; "change exactly at each slap").
- Five cutaways, painted in Canva from the cabin, boat and quay paintings and the two women's sprites:
  `still_ze_cut_lantern`, `_table`, `_rings`, `_women`, `_gulls` (seagulls at the user's word, all in the air: the mender says they
  won't land). `slap()` in `S.romance` cuts to the next one in the same frame as its sound (`stillTo`, `rate: 1000`: no dissolve).
- The slaps "sound more like punches": half their energy was a thud under 200 Hz. Rebuilt without it: high-passed at 330 Hz,
  the crack at 1-3 kHz, edge of the hand, palm and fingers a few milliseconds apart. Same files `cabin_smack_a` to `_e`.
- After each slap, the sound of what we see (user's word): `cabin_cut_lantern`, `_tins`, `_boat`, `_gulls` (sound effects) and
  `_women` (Rosa's gasp and Celeste's chuckle, in their own voices).
- Checked: validator 0 errors, unit 72/72, the scene recorded in real time and every cut measured against its sound.

### 148. The quay heard everything (2026-12-25; user's words approved; not deployed)
- Eight new lines (`celeste_heard_hello/_laugh/_ze`, `fish_heard`, `fish_heard_first`, `fish_heard_ouch`, `mender1_heard`, `mender2_heard`),
  recorded in the speakers' own voices, with mouth cues. The old lines stay for Discreet, where the cabin scene is skipped.
- `S.romance` sets the flag `quay_heard` when the clothes are on the floor; the quay's talks in `ch4.js` choose by it.
  A save made after the old scene has no such flag and keeps the old lines. Preview `?scene=quayfish` has it set.
- Checked: validator 0 errors, unit 72/72, every talk on the quay played in both modes in the right order, the cabin scene played in both
  (flag set only in the full one), smoke romance and quayfish, the mouths move on all eight, takes transcribed.

### 149. Clean edges, right views through the doors, electric kettle, painted props, stairs to scale (2026-12-25; user's yes; not deployed)
- Edges (amendments 1, 2, 3, 10): 1277 sprites, 5930 face patches, 26 inventory pictures and `layers/ines_lamp` cleaned of left-over white;
  Inês keeps her teeth when she speaks laughing. The pale line round the hair was the light: `lightSprite` (`js/engine/lights.js`, shared,
  synced to Game II) now makes the soft edge solid while the light goes on.
- Doors (6): 19 views through the doors repainted or re-cut to what is really behind; by night too for shop and tavern; the tavern's open door by day.
  Kept: Dona Ofélia's, and Carmo at midnight, whose green light is the bell's (STORY.md). The museum's arch shows the fog in Chapters I to IV.
- Kettle (12): one electric kettle with base and lead (`shop_kettle`, `_base`, `_dry`), in Inês's hands too; `narr_look_kettle_dry` re-recorded.
- Matches, glass, the two song sheets painted (27). The Graça hall is the new painting `bastos_stair_b` (`bastos_stair.jpg` untouched), with walk area,
  climb, rail and hotspots moved to it; people on the landing grow properly (39).
- Left: about 17 laughing or shouting poses with a dim row of teeth; still drawn by code: the wrung sheet, the loose mooring rope.
- `scripts/door_views.py` and `outside_layers.py` would overwrite the new views: don't run them again without changing them.
- Checked: full playthrough on the edges, doors and props `{"won":true}` (196 steps); validator 0 errors, unit 72/72 in both games; smoke finale, police, visitguitar, and Game II prologue and dinner, all pass; nine rooms photographed.

### 150. The map: every place stays open until the quay (2026-12-25; the user's rule; not deployed)
- The rule: a place Alan has unlocked stays on the map, finished or not, until he comes to the quay in Chapter IV (`cais_entered`). From then it is evening and there is one way: quay, boat, shop and tavern, Carmo. `S.dayOpen` in `js/story/core.js`, used by every pin; `S.ferreiraDone` is gone. Before, the Judiciária closed after Chapter II, the workshop when finished, the Carmo, Lacerda's and Bastos's after Chapter III.
- Late visits, no new lines: in Chapter IV Rui is not at his desk (Inês is ringing him, `ines_kettle`), Inês is not in Bastos's building (she is in the shop), the stairs in Graça keep their later light; Lacerda's door is shut once Alan has the tongue (`alan_lacdoor_shut`, already there).
- `docs/STORY.md`: the map rule. New test `scripts/tests/map_rule.mjs <url>` (about 20 seconds): the pins at each step, every place opened in Chapter IV.
- Checked: `map_rule.mjs` all pass; Bastos's building walked alone in Chapter IV, in and out, no errors; validator 0 errors, unit 72/72, smoke finale and police pass; full playthrough with the rule: won, 196 steps, 1429 s.

### 151. Teixeira's walk, Inês's dusting, Alan's hands (2026-12-25; amendments 36, 4 and 8; user's yes; not deployed)
- **Teixeira's walk:** 20 paintings (`cop_walk8_00..19`) made from his own standing figure: shoulders 174 px against 103 in the old walk (192 standing, at 720 high).
- **Inês's dusting:** 192 paintings (`ines_dust_*`, `ines_dustend_*`), one movement at 15 a second: duster out, uneven strokes, a look at it, away again. Called away, she stands at once. She steps aside when Alan comes to the desk she is working at (`js/story/ines.js`).
- **Alan's hands:** four new poses, `stoop`, `table`, `push`, `up`, beside the old `reach` and `pickup`. Which one is chosen by the height of the thing against his own, with a short list by name: `js/story/moves.js` (new), asked by `E.reachPose` from `js/engine/input.js`. His mouth in the new poses was laid back to his usual slight smile (tracked from each run's first painting), so no new expression.
- Standing places moved so that the hand lands on the thing: magnifying glass, sugar tin, evidence bag, newspaper, bottom drawer, key board, tide clock, bell-plate, Bastos's case, matches (he used to lean into Amália) and the empty glass.
- Shared engine: `actor.js` (a pose drawn as a run plays its way out), `input.js`. Game II has no `reachPose`: as before, except that its Alan turns round for 0.28 s before reaching from facing away.
- A pose drawn as a run starts only when all its paintings are in (`reach` in `input.js`; `E.reachWarm` fetches them at the first click; the dusting likewise, `S.dustReady`). Before that the first reach showed him standing for a moment, half way through.
- `js/breath.js`: the 288 new paintings added; the entries of the older ones kept as approved (a full rebuild moves about 1,200 of them slightly, some more).
- Checked: validator 0 errors, unit 72/72 in both games; smoke prologue and visitcop, Game II prologue and dinner, `map_rule.mjs`: all pass; 40 things in 19 rooms photographed with his hand at them; real clicks in the shop with Effects on Light, every painting of the reach in order, none missing. Not measured on a phone.

### 152. Zé's scene: tempted on the boat, sorry on the quay (25 December 2026, not live)

- Asked for: near Zé, Alan says nothing of Vasco or of having someone; he is tempted and not convinced. A joke about being sore while he dresses ("Yes, Captain." stays). Zé only offers to show him again what a real man of the sea can do. Off the boat Alan thinks of Vasco and is sorry.
- Eight new lines, words approved before recording: `alan_rom_tempted`, `ze_rom_ladder`, `narr_rom_ladder`, `alan_rom_sore`, `ze_rom_bench` (these two not in Discreet), `ze_river_sea`, `alan_quay_vasco`, `alan_quay_sanches`. Nine old ones removed with their recordings and cues.
- `S.quayGuilt` and `S.quayBack` (`js/story/ch4.js`): once, on the quay after the boat, before Celeste teases him. He lands facing the river (`entries.boat` is a getter), and turns when Celeste speaks. Preview `?scene=quayafter`.
- Checked: both scenes filmed at normal speed with sound, no errors; from the cabin to the quay in Full and Discreet, he faces the river, then turns; smoke romance pass; validator 0 errors. A full playthrough with logs 151 and 152 was won (196 steps, 1233 s).
- Open: Celeste's and Rosa's quay lines still count "five" (new words with the user).

### 153. New words, the clock that opens the bench, ten fixes, the shirt and the collar (25 December 2026)

- **Words** (amendments 9, 14, 15, 29, 32; approved, 33 takes recorded with mouth cues): the opening says more of Grandfather and of why both are afraid
  for Alan; in the museum Inês says aloud that the fourth name is Sanches before she wants the Sé; four funnier answers from Vasco; the drawer that "won't
  open"; his mother is Lorraine, as in Book IV; Celeste and the fish-seller no longer count. Vasco's flirts come one at a time (`se.js`), none twice.
- **The tide clock opens Ferreira's bench** (37, 38; `js/story/ch2.js`): the front is carved wood (`ferreira_waves`); winding the tide clock slides a strip aside
  (`ferreira_waves_open`, `ferreira_lock`) and shows the four-wheel lock, 0312, unchanged (the user: keep the code lock). The tide table from the drawer on
  the notebook gives the turnings. Rui's newspaper is only to look at; the item is gone (old saves drop it).
- **Ten fixes** (QA and the user's report): close-ups wait for their decoded picture and stay until closed (`stills.js`); no two Alans in a crossfade when the head
  moves (`headGap`, `actor.js`); on phones the tip, the bag (48 px, in rows), the title and its help text; drawn gold arrows, the cipher wheel in carved stone
  (`scripts/cipher_wheel.py`), it turns by dragging too; Inês without her book in the cistern once untied (`freed`); a click on the empty corner of a person's box goes to
  what is behind (`input.js`); Inês never in Alan's way at Bastos's door, and she moves on when hidden behind him; names on the bell drawn behind people; pigeons under the tram.
- **Choices in columns** (the user): short choices stand in two or three columns, by the longest of them (`--ch`, `speech.js`; `#dialog` in `style.css`), long ones
  one under another; on touch at least 40 px high (they were 11 to 20), never fewer than two columns when short. Arrow keys move by row and column. Vasco's four exchanges in the pit show Alan's full
  words again, since the wrong tone costs a turn there (the user); three vague labels made plainer (`S.LABELS`).
- **`pair_vasco_lanyard` is gone** (17). My warp of it pinched Alan's forearm (the user: redraw it). Two new paintings (Canva, from the height-corrected
  figures): `pair_vasco_shirt`, his hands on the fourth button (`S.fixShirt`), and `pair_vasco_collar`, his near hand at the collar (after the key comes back). Equal heights,
  the key on its cord. Vasco's shirt and the mud on his trousers brought to his other paintings. Mouths: Vasco's and Alan's carried (`mouth_carry.py`), the beard's tone
  matched; for Alan's bowed head in `shirt` a sheet of its own. `js/breath.js`: only these two entries added.
- Checked: validator 0 errors, unit 72/72 in both games, `map_rule.mjs`, `input_ui.mjs`, `tips.mjs`, `touch_press.mjs`; the bench, the wheel, the bag and the title photographed on desktop
  and phone, both new pit pictures in the room; the full playthrough on the release is in entry 154.

### 154. Deployed: Game I with entries 142 to 153 (2026-12-25, the user's ask)

Live since 2026-12-25: Netlify deploy `6b2e3356f9228cc4176deb28` (before it `6b2d998077941a62dbf76239`), from a clean export of `ec085713`, offline version `d1dafe19e3`.
Everything marked "not deployed" in entries 145 to 153 is live with it.
- **Before**: the full playthrough on the export, 196 steps to the ending; smoke police, outferreira, sepitgame; validator 0 errors, unit 72/72 (both games).
- **Two tests were out of date, not the game**: `input_ui.mjs` still opened the newspaper; `qol.mjs`'s chapter two save lacked the visit to Bastos (`bastos_done`), which the end of the
  chapter needs. Both corrected. `qol`'s "double-click goes straight through an exit" still fails its time limit (5.1 s against 6.8 s): the walk is hurried, the door's opening is not. Open.
  `input_ui`'s "documents: Large is 1.25 times Medium" failed once under load; measured by itself all 27 pages pass.
- **Live**: 326 files compared (all code, a sample of art and sound, every new picture), none different; `/.env` 404; live smoke intro, police and sepitgame pass.
- Game II: engine synced in the repository, not deployed.
- **Under way in worktrees, not in the game** (each needs the user's yes): Vasco's and Teixeira's scenes made continuous, Lacerda's shop repainted (the user: fill the space round the music
  box, bring back the grandfather clock with its pendulum, smaller).

### 155. Lacerda's shop repainted (2026-12-25; the user's yes; not deployed)

- The user: too much about clocks (that is Ferreira), goods far too big. Same layout, same furniture; saints, ship pictures, a chart, a votive lantern, tiles, porcelain, silver, instruments, books. Then: "too much empty space around the music box" (a shelf added, small antiques round it) and the grandfather clock back, "a bit too big" (now about 2.2 m; it was about 2.9 m).
- Scale: 175 px per metre at the back wall, from the room's own scale (Alan 1.80 m).
- `antiques.jpg`, `antiques_out.jpg` (1x and 2x), `antiques_depth.png`, layers `antiques_case` (empty case), `antiques_pendulum`, `door_antiques_in`, `out_barometer` (now hung on a wood mount). No longer drawn: `antiques_clock`, `antiques_weights`, `antiques_case_tongue`, `antiques_photo`.
- `ch3.js`: the wall clocks' moving hands are gone; the four tagged clocks are painted at the times on their tags (F 03:12, B 13:28, C 06:01, J.C. 18:23). The grandfather clock goes: painted at 16:40, pendulum layer and second hand in code. Hotspots: Pictures, Tagged clocks, Grandfather clock, Ship's bell, Curios, Photograph.
- Checked by posed pictures in the browser (Alan at every spot, Lacerda at the counter, by the case and winding the box, case full and empty, hotspot outlines, outside) and a 30 fps recording of the pendulum. 
- Installed after the user's "Install and record": `narr_look_antiques` and `narr_look_clocks` reworded and recorded (narrator). The room's sound (`clocks` in the shared `audio.js`, used by
  this room only) is now one tall clock: the chorus, cuckoo, chimes and synthetic ticks are out. Paintings at full size and the build scripts: `art/review/lacerda_repaint/`.
- Checked in the running game: every hotspot says its line; the whole swap (asking for the box, his walk, key, twin, winding, out to the street), `lacthreat` and `outlacerda`; no missing file, no page error;
  validator 0 errors, unit 72/72 in both games. Known: the clock's hands stand at 16:40 also in the short scene at a quarter past five. Not run: the full playthrough (before the next deploy).
- Proposed, waiting for the user: Lacerda tells true Lisbon history about the things on show (`docs/proposals/lacerda_history.md`).

### 156. The washhouse from outside: the way back to the map is the steps (2026-12-25)

- The user's request. `js/story/outside.js`, ROOMS.lavadouro_out: "Back to the map" is now the flight of steps on the left (it was a strip in the lower left corner, now plain floor). The separate "The steps"
  hotspot is gone; looking at the steps (right click) still says `alan_look_lavsteps`. Arriving from the map, Alan stands at the foot of the steps; the floor he can walk on reaches their first tread.
- Checked in the running game by mouse, by day: the corner has no hotspot, the look, the walk and the exit. The scene by day and at dusk through `smoke.mjs`; validator and unit tests.

### 157. Lacerda tells Lisbon's history (2026-12-25)

- Approved by the user ("Record all nine"). Sixteen lines (`lacerda_hist_*`, `alan_hist_*`) recorded, levelled, lip-synced; text and sources in `docs/proposals/lacerda_history.md`.
- `js/story/ch3.js`: `S.lacerdaTells(k)` with nine hotspots in ROOMS.antiques. Each fact once (`F().lac_tells`), only while he is in the room; otherwise and afterwards `narr_look_antiques`.
- Checked: all nine clicked in the running game, right lines in order, both facing each other, no missing file; validator 0 errors, unit 72/72. Not run: the full playthrough.
- **The objects repainted to match** ("we need to match the artifacts to their story"; installed on the user's yes): `art/bg/antiques.jpg`, `art/bg2x/antiques.jpg`. Tiles = Lisbon from the river, the big painting =
  wrecks in the mud, the second = the wooden palace (that story moved there from the lantern), the chart = the 1502 world, a jug with its arms upside down, a bronze rhinoceros, St Vincent with ship and ravens, a timber cage
  model (in place of the inlaid casket; the ship in a bottle stays, silent). Canva repaints and the script that fits them: `art/review/lacerda_objects/`. Checked again after installing: all nine clicked, the swap scene.

### 159. Alan on the quay: sorry, but he owes no confession (2026-12-25)

(158 is kept for the pit's painted movements, on the branch `vasco-smooth`, waiting for the user's yes.)

- The user: after Zé, Alan feels bad, but not responsible for telling Vasco; he wants him, but they barely know each other. Three of the four lines of `S.quayGuilt` (`js/story/ch4.js`) reworded, approved, recorded, lips redone: `alan_quay_vasco`, `alan_quay_sanches`, `alan_rom_guilt`. `alan_rom_tell` unchanged. Nothing later in the game brings Zé up with Vasco.
- The take of `alan_rom_guilt` said "Thursday" twice; the repeat was cut out in a silence. The transcript that comes with a take repeats the prompt, so it doesn't show such a fault: check new takes with a separate recogniser (pocketsphinx, offline).
- Checked: validator 0 errors, unit 72/72, smoke `quayafter`, and the scene played at normal speed (four lines in order, no errors); the three takes and the sixteen of log 157 compared with their texts by that recogniser (weak on Portuguese names: "Madre de Deus" and "Ajuda" still want a human ear).

### 160. The kiss in the reserve as one movement (2026-12-25; goes in with "deploy all the changes done so far", for the user to review live)

- **What changed.** Before, they dissolved straight into the kiss and spoke the two tie lines while kissing. Now
  (`S.vascoLove`, se.js): Vasco's hand rises to Alan's cheek and rests there, he steps in, foreheads together
  (`pair_vasco_brow`, with mouths for both: they say `alan_love_tie` and `vasco_love_tie` in it), then the lean and the kiss.
  Words and recordings are the same. The discreet version takes the same way, then the dark.
- **Pictures.** Two Canva sheets, cut out and matched in colour to `pair_vasco_kiss`; the rising arm is two stiff parts of
  the painted one, its forearm at natural length. 21 sprites, 20 mouths. Alan's leather is fitted in each of them to his
  standing sprite (`alan_side`), and in `pair_vasco_after` (sitting on the floor), which was redder.
- **Code.** `pairCut` (core.js): a pair named there comes to a stand first and changes picture by straight cuts, never a
  dissolve, so there are no two of either man. Only the kiss uses it; every other pair plays as before. The lean and the
  kiss are fetched while they talk. No shared engine file changed.
- **The pit is not in this.** Its preview (the old log 158) was turned down; it and the new pictures for the fall are kept on
  the branch `vasco-pit`. The new pit is entry 161.

### 161. The pit as one movement: slip, fall, catch, turn, shirt, collar (2026-12-25; approved by the user; not deployed yet)

- **The user:** "the scene in the pit might need some more work - especially alan falling and being caught by vasco - they
  suddenly change position/direction, Alan's jacket is different colour"; then "Poses are right" and "Yes, the fall is right"
  (the fall, the catch and the turn), and "Pit is fine" to the whole scene with the new slip and the key off its cord.
- **Pictures.** Seven Canva films (H3 Max) between approved paintings, cut out picture by picture and baked as the two stand in
  the pit, the rim's edge already in them: `alan_lu_vasco_{fall,land,turn,shirt,collar}_fNN` and, with the key off its cord,
  `..._{shirt,collar}_nk_fNN`. The holds `pair_vasco_{catch,shirt,collar}` and their mouths were moved, sized and coloured to
  match the film's last picture. In the slip film Alan's size jumped at one picture: evened out by code.
- **Code** (`se.js`, `core.js`, `vasco.js`; no shared engine file). `RUNS`, `runPair`, `runLoad`: the films are fetched before
  they are needed and stand in the frames table only while they play. `pitStage` draws them as they are. `pairRun` keeps time
  by the clock (30 pictures a second in the fall, 18 at the shirt and collar). `S.keyOff`: Vasco's `_nk` paintings while the
  key is in Alan's pocket. He kneels and gets up in one painted run. `S.climbOut` starts with the climber turning to face us
  and bending his knees behind the rim. `alan_collar_2` is now said with his hands on the collar, not before.
  `pitPair`: Alan stands 76 px from Vasco before and after the shirt and the collar, where the films have him.
- **Slip and lips** (`0264d8ba`): the user: "Alan should slip and react to losing balance, maybe because of distraction after Ines's comment". Two
  new lines, `ines_pit_ladder` and `alan_pit_slip`; 1.7 s of fighting for balance on the rim, from its own film, before the approved fall.
  The mouths of the pit's lines follow the voice's loudness (`scripts/lip_level.py`; ids in `scripts/lip_open.json`). The way out: nobody stands
  inside anybody, no climb hangs in the air.
- **Unchanged:** every other word and recording, the choices and their order, the room painting.
- **Checked:** the whole scene played in the game (`?scene=sepit`) at a fixed clock with voices, 9360 pictures, 46 lines, no page
  errors; the walk-off at the end recorded again after its last change. Every fall, landing and turn picture looked at
  enlarged, the slip's at three times the game's size in samples. Where a film meets a standing or held painting, heads and
  bodies are within 2.3 px (measured on the figures, not on a box with background in it: that read 0 for a 12 px step).
  Validator 0 errors, unit tests 72 of 72, playthrough with 163. Not checked: a phone, the scene at real speed on a slow machine,
  the slip's sounds by ear, and Ch. III's climb (`S.cloisterCh3`), which uses the same `S.vascoOut`.
- **Sources:** the seven films in `art/review/pit_fall/` (not in the export). At deploy: `node scripts/build-manifest.mjs`.

### 162. Teixeira upstairs, moving (2026-12-25; branch `teixeira-smooth`, the user: "Yes, Teixeira's scene can go into the game"; not deployed yet)

- The visit is played as painted movements, both men in every picture, like Duarte's (139): `js/story/copruns.js` (`S.COP_RUNS`, generated: frames, speed, place, clothes on the floor), `S.copRun`, `copSecond` and `closeUp` in `js/story/visits.js`, pictures `art/sprites/pair_ck_*`, `cop_heap_*`. Order: cap, arms up on "Arrest me", jacket, T-shirt, shirt buttons, kiss painting; then shirt off, belt in a close-up (waist-up, only heard), trousers, Alan's jeans, handcuffs, bed painting. Words, still paintings and `art/bg` unchanged. No engine file changed.
- Second half made livelier by code (`js/story/copmoves.js`, "Teixeira second part need more fluidity"): pulls at the belt, he covers himself (his own arms as layers), one hop, the handcuffs turn round Alan's finger and drop (drawn as an overlay; `cop_cuff`, `cop_finger`), small shifts in every held picture. `S.copLife(true|false)`, `S.copMark(name)`. Off with Effects: Light or calm motion.
- One metal for his badge (silver) in every picture, `pair_cop_neck`, `pair_cop_shelf`, `pair_cop_buttons` included.
- Lips: the painted mouths of both in these pictures were nearly one size, so 12 sets were opened further with the jaw (`art/faces/pair_c*`). Timing from the sounds themselves: `scripts/lip_align.py` with the phones in `lip_align.json`. **After `scripts/lipsync.py --force` run `python3 scripts/lip_align.py <ids>` for these twenty, and no other levelling:** `phone_room_1`, `alan_room_cop_1`, `phone_room_2`, `alan_room_cop_2`, `alan_room_cop_5`, `phone_room_5`, `phone_room_6`, `alan_room_cop_6`, `teixeira_yes`, `alan_room_cop_4`, `phone_room_4`, `alan_room_cop_7`, `phone_room_7`, `alan_room_cop_8`, `phone_room_8`, `phone_room_9`, `alan_room_cop_9`, `alan_cuff_1`, `phone_cuff_1`, `alan_cuff_2`. Two stressed syllables of 137 stay nearly shut (the hummed m in "man", `phone_room_1`); at most 9 changes in any second.
- Preview: `?scene=visitcop` (all), `?scene=visitcop2` (second half alone).
- Open: the walking pictures have no mouths, so Alan's first bedroom line is said for about 1.3 s with still lips. The clothes seen on the floor afterwards are painted in `art/bg/bedroom_after_cop.jpg`.
- Checked: validator 0 errors, unit 72/72, smoke `visitcop`, `visitcop2`, `copbed`; the whole visit recorded at 30 pictures a second (3 min, 0 errors) and looked through in sheets; hands of the films at every second or third picture; the 29 paintings with new or changed faces against the old face code (0 differ); a line of 10 Mbit/s, full (longest wait 2.0 s, at his arrival; no picture missing on screen) and Discreet (skips the visit upstairs as before; longest wait 2.3 s, in the dressing, which is not new); calm motion and Effects: Light; a save from the build before it, continued into the visit, saved after it and reloaded. About 22.5 MB of new or changed art. Not run: the full playthrough, a real phone, Play offline.

### 163. Every mouth opens on the syllable (2026-12-25; the user: "Yup" to doing the whole game before the deploy)

- Rhubarb's cues don't hear loudness: over 1,482 lines the mouth was nearly shut on 26% of 19,099 stressed syllables and open in 9% of the
  pauses. `scripts/lip_open.py` (new; all 1,387 lines not already fitted by 161 and 162) opens it on every stressed syllable, shuts it in
  pauses, keeps m, b, p shut, nothing wide on a quiet sound, at most 8 changes a second. Now 1% and none; lips-together kept in 92.5%.
- **Order after a new recording:** `lipsync.py <id>`, then `lip_open.py` (marks a line `"o":1`, so never twice). No engine or painting change:
  1,236 painted sets measured, the 40 that open least looked at; two of Vasco's hide the mouth behind the clapper.
- Checked: one line of 12 characters each side by side, old and new, in the browser.

### 164. Three specialist QA agents prepared (2026-12-25; the user: "3 qa agents ... each one of them to have a different set of aspects", "laser precision"; no game file changed)

`.claude/agents/qa-picture.md` (what is seen), `qa-voice.md` (what is heard and read), `qa-play.md` (what is done): each lists every unit first, gives each a verdict, measures and then looks, tries to disprove its own findings, and writes to its own folder in `docs/qa/`. Shared rules stay in `game-qa.md`. Not run yet: they start on the live build. (158 was the first pit, not taken.)

### 165. Deployed: Game I with entries 155 to 164 (2026-12-25, the user's ask)

Netlify `6b2e88c57706365e0c64d6c9`, from a clean export of `f061a04e` (branch `claude/awesome-knuth-u7vrhe`; it holds all of master). Before: full playthrough of that
export, 196 steps, won, 1167 s; validator 0 errors, unit 72/72, smoke `sepit vascolove visitcop visitcop2 copbed sech3`, map rule, 41 lines of 14
speakers move the mouth; Vasco's climb filmed in Ch. III and on Thursday (`?scene=sech3`, `thursday`), both right. Live: 327 files compared, all the same
but `offline.json` (the committed one listed `js/lipsync.js` three times, built in the middle of a merge: build the manifest after the
merge is staged; Netlify's own build made it right); `/.env` 404; smoke `sepit visitcop2 vascolove`. 718 MB in all, 35 more than before. Game II not deployed.

### 166. A save from the end of Chapter III goes on (2026-12-25; found by qa-play, PLA-001, P0; not deployed)

`S.ch3End` set `ch3_done` at its start, and Duarte's visit saves the game inside it: Continue from such a save (page closed or reloaded before Inês has read
the pages out) left Alan in Chapter III with no ledger, nothing due in the shop and no quay on the map. Now `S.ch3Resume` (`ch3.js`) picks the ending up:
from the shop's enter and resume (`shopChapterEnd`, `main.js`: `ch3_done` without `genealogy_read`), and from the antique shop, where the Chapter IV card's own
save stands. The ending's second half is `S.ch3Close`. It rescues saves already stuck. Checked: every save made on the way, both answers to Duarte (6 of 6
reach Chapter IV with the quay open), the new `scripts/tests/ch3_reload.mjs <url>` 4 of 4, smoke `visitguitar duarteines`, validator, unit; at real speed
as far as the song sheet, which waits for the player.

### 167. No way out of the casting pit by the museum door (2026-12-25; found by qa-play, PLA-005, P1; not deployed)

With Alan down in the pit the Museum door still worked: he walked out through the pit's wall, and kept the pit's height (262 px) in every room after it. Now
the door has no `exit` while `in_pit` (he answers `alan_fail_04`, as for the ladder), `se_cloister.leave()` clears the height whenever it is the pit's, and a
save made after leaving that way puts him back beside Vasco in the pit (`enter()`). `js/story/se.js`. Checked in the browser: door in the pit, the old
save, the door again after the pit; smoke `sepit sepitgame`; validator; unit.

### 168. Two more QA agents: a first-time player, and phones (2026-12-25; the user: "Add both")

`.claude/agents/qa-newcomer.md` plays once, blind, from the screen alone, keeps a diary, writes down the story as it understood it, and only then compares it
with `docs/STORY.md`. It plays through `docs/qa/tools/blind.mjs`: one held browser, commands (click, drag, key, wait), a picture after each, small pictures of
what happened in between, and the words that stood on the screen; it shows no code and no state. Tried on the title, the content choice and the opening.
`.claude/agents/qa-device.md`: loading, memory, smoothness, touch, reading on small screens; it says what this machine can't know (there is no Safari engine and
no real phone here) and writes a 20-minute check for a person. Neither has run yet: both wait for the next deploy, the newcomer last.

### 169. The bath's scoop of water sounds once a wash (2026-12-25; VOI-001, and the user's own point 11 of the second list)

`S.BATH_RUNS.scoop` (the picture of `bathe` where the hands leave the water) was never written into `js/story/bathruns.js`, so the
wait between two scoops in `S.bathNew` (ch2.js) came out as nothing and `water_scoop` started on every turn of the loop: 89 to 367
times in 9 s, a steady noise under the narrator. Now `"scoop":17` (the hands break the surface at picture 18). Checked with
`docs/qa/2026-12-25_drowned-bell_voice/tools/bath_rt.mjs` at real speed: 3 scoops, 3.1 s apart. Whoever generates the file again must write the number.

170. **The second list's new words, and the new start and end of Zé's scene** (2026-12-25; on the branch, not live). The 63 lines the user
     approved are recorded, lip-synced and wired (ch1, ch3, ch4, bastos, core, docs, lines.js): Lacerda's shop is known from the newspaper's
     advertisement, Bastos's last reel is an item used on the machine, the police station rotation, the times of death in the notebook, the quay
     and Zé rotations. `S.romance`: Zé's wet jumper comes off first; after the bunk Alan stands in his boxers with a hand to his back
     (`alan_sore00-50`, js/story/dressing.js `sore`/`soreRub`/`soreOff`, from one Canva film, blush softened), says the sore lines, then dresses.
     Checked: validator 0 errors, units 72/72, a real-time film of the whole scene with sound looked through (0 browser errors), the
     conversation order test. Not yet: a full playthrough; the smokes of the other touched rooms.

171. **"Way too big": six lines at the end of the slaps** (2026-12-25; on the branch, not live). After `alan_slap_sir` in `S.romance`
     (not in Discreet) the picture cuts to Alan's frightened face (`still_ze_big`, Higgsfield, the user's choice of version: first
     composition, a little older, real oil) and Zé is only heard: `alan_big_1-3`, `ze_big_1-3`. `ze_big_1` was cut to one "I know"
     (the take says it twice). Checked: transcripts, validator 0 errors, units 72/72, the whole scene filmed in real time with sound
     (285 s, 47 lines, 0 browser errors) and the new part looked through.
     The bunk painting after it (`still_ze_bunk`) is new too: blanket at the waists, Zé hairier and stronger, no clothes on the bed.

172. **"Way too big": six shots under the conversation** (2026-12-25; on the branch, not live). The user: Alan's face alone was not enough
     for so long a conversation, zoom out on both, more chest hair for Zé, then "a couple more shots, to fully illustrate it". Six paintings
     (Higgsfield, same cabin, heads the same size): `still_ze_big` (Alan looks up), `still_ze_proud` (Zé looks down, proud), `still_ze_mean`
     (Alan's palm up), `still_ze_look` (Alan's back to Zé, looking over his shoulder), `still_ze_yes` (the same from the side; repainted once,
     the first head turned unnaturally), `still_ze_hold` (a hand on the rope). `shot(name, ...)` and `said(line)` in `S.romance` cut hard to
     whoever speaks; the last line begins on Zé and cuts to the hand at "Now hold on". Zé wears no oilskins or trousers in any of them.
     Checked: validator 0 errors, units 72/72, the whole scene filmed with sound (295 s, 47 lines, no errors) and looked through.
     Tools for the repaint of all the paintings: a sheet of each character's head made from the game's own sprites, one reference per
     person in the picture, then the original's light laid back over the result (local mean and contrast in Lab).

173. **Teixeira, "the hard way": eleven paintings with 21 new lines** (2026-12-25; on the branch, not live). The user chose and
   ordered the paintings and wrote the lines on a review page; the wording was tidied and approved ("Record Teixeira"). After
   `alan_cuff_2` ("the hard way. Wrists.") the scene goes straight into the paintings, no click: `copHard()` and `HARD` in
   `js/story/visits.js`, called by `S.visitCop` and `S.copSecondOnly`. Stills `still_cop_wall/floor/serve/salute/train/cuffs/key/
   cap/wrist/bed/bliss` (`still_cop_bed` replaced). Lines `phone_hard_1..9`, `alan_hard_1..12`; `phone_key_1` and `alan_key_1`
   reworded and recorded again (the key was in the hat all along). `narr_cuff` is no longer used. Checks: the whole visit filmed
   with sound (437 s, no page errors, every new line over its own picture, no caption over a face), validator 0 errors, units 72/72,
   smokes `visitcop` and `visitcop2`.

174. **Teixeira: four lines changed and one painting flipped** (2026-12-25; on the branch, not live). The user's words: `alan_hard_4`,
   `phone_hard_4` (out of breath), `phone_hard_8` ("PLEASE, be gentle!"), `phone_hard_9`. One take each; `phone_hard_4` came back saying the
   line three times and was cut after the first. `still_cop_floor` mirrored, its slow pan too; the paintings under the longer lines
   move for longer (`train` 15 s, `bed` 19 s, `bliss` 14 s). Validator 0 errors, units 72/72; the second half filmed again with sound (170 s): every line over its own picture, no caption over a face.

175. **Teixeira: Alan's close-up on "Shall I stop?"** (2026-12-25). A twelfth painting, `still_cop_push` (the user's choice: face B from the front, arms
   holding his weight, nothing below the chest), between `bed` and `bliss` in `copHard()`; a thirteenth, `still_cop_effort`, after `bliss` on "I've only just begun." Also `scripts/tests/play.mjs`: Bastos's
   last reel was handed to the display case as a verb, so the full play stopped at step 102 after log 170; the game itself was right
   (checked with real mouse clicks), the test now passes the item.

176. **Teixeira: the ending shortened, twelve paintings** (2026-12-25). The user cut the scene to twelve and ended it on "Shall I stop?" / "Don't
   you dare!" (`phone_hard_9`, new words, one take). `still_cop_push` repainted with Alan's locked face, `still_cop_dare` new (Teixeira
   surprised, his locked face); `still_cop_bliss`, `still_cop_effort` and `alan_hard_12` are gone from the game. The painted faces had
   drifted (Teixeira towards animation, Alan away from his own): each head was repainted against its face sheet.

177. **Deployed: Netlify `6b2f0294893a1d92171b89d3`** (2026-12-25), from commit `cb70c3ac`, a clean export: logs 165-176 (Zé's and Teixeira's
   scenes over paintings, the repairs PLA-001, 002, 005 and VOI-001). The first two uploads failed at Netlify (500, 503), the third went
   through. Before: full playthrough 201/201 on the version just before log 175's last pictures, smokes on the export. After: 323 live
   files compared, 0 different; `/.env` 404; live smokes `visitcop2`, `romance`, `start` pass.

178. **Teixeira's scene: the user's chosen voice takes (2026-12-26).** The user chose a take for each of the 20 lines on a listening board. Ten lines got their second
   take (`alan_hard_1, 3, 6, 7, 8`, `phone_hard_1, 2, 5, 6, 8`), eight kept the first, and two were recorded again to the user's notes and chosen as take 3:
   `alan_hard_4` (slow, low, savouring; one extra "Oh yes" cut out at the pauses) and `phone_hard_9` (low, calm, relieved, a little tense).
   - **Where:** `audio/voice/`, `lipsync/`, `js/lipsync.js`, and the directions in `js/lines.js`. The words are the same; the captions' punctuation follows the delivery in four lines.
   - **Checked:** each new take transcribed (right words), validator 0 errors, units 72/72 for both games, smokes `visitcop` and `visitcop2` pass. In the tree, not deployed.

179. **The repainted pictures, the plain bell with its letters, the pit pair, tied Inês (2026-12-26).** The user went through a before/after board of 80
     pictures and accepted all but twelve; those twelve were painted again and wait for the user's choice (not in the tree). In: 47 full-screen paintings
     (`art/stills`), 18 rooms added in December smoothed of their grain (`art/bg`, `art/bg2x`; the user asked for it) with the door and sign layers cut again from them.
     The cistern bell is plain, without its tongue (`cistern_bell`), and the founders' marks are four glowing letters, F C S B (`mark_*`, `MARKS`, `LETTERS`,
     `S.drawMarks` in `js/story/ch5.js`): they come up one after another in the lamp's light, turn blue-green when the lamp drowns and green when struck, and swing
     with the bell; the family names under them are gone. Alan and Vasco sit in the pit as mates, a coffee each (`pair_vasco_ladder`), and Inês at the pillar is
     angry and afraid (`ines_tied`); faces cut again, breath boxes set by hand (`js/breath.js`). Checked: validate, units 72/72, smokes thursday, bastos, finale,
     finalerace, outcarmonight, the three passages; looked at in the game: the bell in all its states, the pit, Inês, twelve of the rooms. Full playthrough still to run.

180. **Zé's scene, the user's own story (2026-12-26).** Between the embrace and getting dressed the scene is new: 34 paintings (`art/stills/still_ze_*.jpg`) in the order
     the user set on the board, with 61 lines written from the user's notes and passed as a film ("Build it into the game"). Zé keeps to the left and Alan to the right
     (six paintings mirrored for it). Alan scared and a little cheeky, few jokes; the slaps heard, never seen; the Sea Monster has no other name.
   - **Where:** `js/story/zenight.js` (new: `S.zeNight`, a table of painting, camera, lines and sounds), called by `S.romance` in `js/story/ch4.js` inside the kiss's `showStill`.
     Each painting is a clean cut; the slaps `cabin_smack_a` and `_b` fall on the cut itself. The boat (`still_ze_boat`) is bent on the GPU through the still's `over` hook: it turns
     about its waterline, harder and harder, with rings on the water; no shared engine file changed. The next four paintings are fetched as it goes.
   - **Gone:** the clothes painting, the five cutaways, the six pictures after them and the old bunk, `ze_slap_*`, `alan_slap_*`, `ze_big_*`, `alan_big_*`, `narr_rom_2`, and eight sounds only they used.
   - **The quay afterwards:** the fishwife quotes him as he now says it, "Thank you, Captain" (`fish_heard`, `fish_heard_first`, recorded again).
   - **Checked:** each take transcribed (right words); recorded from the running game: 85 lines in order, each over its own painting, no page errors; validator 0 errors, units 72/72 for both games. Deployed with logs 178 and 179 (entry 181).

181. **Game I deployed (2026-12-26).** Live = Netlify `6b2f4a261327ca8cbfcec378`, from commit `6c44bb1d` (logs up to 180): Teixeira's chosen voices (178), the accepted repaints, smoothed rooms,
     plain bell, pit pair and tied Inês (179), Zé's new scene (180). Before it: the full playthrough on a clean export, 201 steps, won (on `c7257ffd`; the fishwife's two lines came after it and were
     smoke-tested: quayafter, quayfish, romance). After it: the live files compared with the export, the same scenes loaded from the live address. Not in it: the twelve repaints sent back, Duarte's and
     Vasco's new scenes, the two unmerged repair branches (90a0fda0, d6f2d8ad).

182. **Fixes from the picture, voice and play reports of 25 and 26 December** (2026-12-26; user: "fix everything that you can, based on these reports"; not deployed). The numbers are the reports'.
   - **Shared engine:** fonts in the game's own files, nothing asked from Google (`css/fonts.css`, PLA-019); the offline copy no longer lists its whole cache at every start (PLA-020); menu hidden until it works (006); M opens
     and closes the menu, top buttons unreachable under the title (010); a double-click on a door goes straight out (011); a damaged save falls back on the other one, is told to the player and kept as `…-damaged` (013);
     looking, reading and combining save too (014); a finger's margin round small hotspots (017); long captions move off another person's face, `opts.low` puts one in the bottom box (VOI-021, 023); a corner in a walk
     keeps its step (PIC-005, partly); first pictures of a room's people are fetched with the room (022); washhouse bed lower (VOI-012). Same files in Game II, which has the local fonts too.
   - **Story code:** the lock can be worked from the keyboard (PLA-016); Chapter V has its own refusals (VOI-004); no save lost in a `?scene=` preview (PLA-007); Lacerda gone after a reload while he is away (004), twin swap state (003);
     order of the first lines in his shop (VOI-002), his shop's name on the door by night (PIC-029), his size at the counter changes with the ground he covers (PIC-012, `counterH` in ch3.js); planted feet brought over each
     other (`S.plantFeet`, layout.js, PIC-004); objects no longer handed back and forth at the Sé (PIC-001 to 003, 006, 015), so Vasco's sip of coffee at Thursday is gone; steps, shop bell, catch, cloth, water laps in time (VOI-005, 006, 007, 015, 022).
   - **Art:** Vasco's brow patches opaque (PIC-001); dark lids on `alan_coffees` (003); the white fleck out of Zé's hair in ten stills and his face sheet (024); the tide card's icon shows the hours of the story (017);
     light bits of paper out of the hair of 377 sprites (020).
   - **Sound:** 59 effect takes levelled (`scripts/takes_level.py`, brought from 90a0fda0), peaks of effects and voices under -1 dBTP, seven lines brought to the level of the rest, five cut-off endings faded (VOI-013, 014, 016, 029). Lengths
     did not change, so the lip-sync files were only stamped again (their `src`).
   - **Left:** PIC-007, 014, 016, 018, 019, 021, 023, 025 to 028 (painting), PIC-008, 009, 010, PLA-018; everything that needs new words (VOI-003, 008 to 011, 017 to 020, 024 to 026, 028, PLA-008, 009, 012, 015, 021) waits for the user.
   - **Checked:** units 72/72 for both games, validators 0 errors, smokes sepit, vascostore, thursday, visitguitar, visitcop2, vascolove, outlacerda, twinswap, sech3, quayafter, passgate, finale, Game II's start; browser checks of menu, M, fonts,
     damaged save; Thursday and the pit filmed and looked through. full playthrough 201 steps, won, 1403 s, no failures.

183. **Five small repairs in the paintings, and three in the movements** (2026-12-26; user saw the before-and-after sheet: "Yes please"; not deployed). All from the game's own art (Canva's credits are used up as well; the user: Canva
     never for full-screen paintings, it adds grain; small sprites and objects are fine).
   - `still_cop_cap`: the star badge of `still_cop_salute`; `still_cop_dare`: the steel key of `still_cop_key`, the brass one gone (PIC-025); `still_tr5_cistern`: no rod under the bell (PIC-027); `still_newspaper`: the tile of
     `still_maria_tile` in grey (PIC-028, first half); two new heaps on the bedroom floor, `cop_heap_trousers` (from `pair_cop_trousers`) and `cop_heap_boots` (from `alan_bt_boots024`), with the others in `S.COP_RUNS.heaps` (PIC-010).
   - `S.toPlatform` (ch5.js): with Lacerda on the walkway he shrinks to its far edge ('terror') and Alan goes by in front of him (PIC-008). The nun at the candles is no longer mirrored when spoken to: Alan comes round to where she looks (PIC-021, in part;
     Tomás: see 184).
   - `alan_bt_dress096` has a mouth set (`alan_rom_3`, `alan_rom_sore` were spoken with closed lips, PIC-014): `mouth_carry.py`, then the gap it left under the chin filled.
   - **Checked:** the walkway filmed picture by picture; smokes visitcop, finale, sech3, romance; validator 0 errors, units 72/72.

184. **Father Tomás's broom, the floor's flicker, the loading sign** (2026-12-26; user: "Do the still open with no painting needed"; not deployed).
   - Tomás (PIC-021): his even sweep of 44 paintings and `scripts/tomas_sweep.py`, taken alone from the unmerged 90a0fda0 (the other nine repairs there still wait for a yes); he keeps facing the grate (`fixedDir`), Alan comes round to him, and
     he doesn't turn at the grate any more.
   - Things on the bedroom floor (PIC-009): with the parallax on, the painting goes to the GPU every second picture, so what was put down at a cut came one picture late. A room can now name what must show at once: `backKey()` (render.js; the
     bedroom's names what lies on its floor).
   - `#loadnote` (PLA-018): past 2 s a larger sign on a dark plate with a turning ring, over a lit room too; it stays while any other wait goes on. Shared engine: copied to Game II.
   - **Checked:** the Carmo filmed, both talks and the grate; five changes of the floor, none late; the sign with pictures held back 5.5 s; smokes of both games, validators, units.

185. **41 new or changed lines after the QA of December** (2026-12-26; user: "Record all the lines"; not deployed). The list as approved is in the lines file under this log number and in the ids below.
   - Changed in place: narr_look_bell, narr_bell_lit, narr_look_arches, narr_tr5_1, ines_salt_pages, alan_sq_mother, rui_sq_mother_1/2, alan_stall_rule, fish_more_1b, vasco_sleep, celeste_file_again, alan_npc_cards, alan_coffee_ch1.
   - New looks: narr_look_lamp_ch5 (if he switched the lamp off), narr_look_vasco_nokey (`S.keyOff`), narr_look_poster, narr_look_shopwindow, narr_look_ines_loose (cut free) and narr_look_ines_free (after the water: "soaked"), alan_shelf_dark,
     alan_machine_once. Two more deaths, narr_death_order and narr_death_slow (`S.cisternDeath(step5, why)`). Hints of things already used: `alan_done_*` (core.js, USES).
   - Things shown to people: `S.INES_ITEMS`, `S.VASCO_ITEMS` (core.js) and the items of Amália, Tomás, Celeste, Abílio; what is out of date falls back on the usual answer.
   - Notebook page 'rules' and the credits (Higgsfield, "Rima para Livreiro", thanks to Lisbon). Retired: narr_look_tavern.
   - Not put in: Duarte on his own song (recorded): he has left the tavern for good by the time Alan has the song.
   - **Checked:** each take transcribed; levels; 55 checks in the running game that the right line plays in its state and the old one outside it; smokes finale, sech3, thursday; validators, units.

186. **Two dead ends the newcomer met** (2026-12-26; user: "ok, fix those 3 problems"; not deployed). NEW-001: the bell's tongue used on the tile while it lies on the bunk (or on the bunk) is the solution:
   Alan picks the tile up himself and goes straight on (`S.tileTaken(then)`, ch4.js). NEW-002, first half: whoever looked into the empty box before the lessons never heard about the rose; now ines_hint_reel follows the lessons (bastos.js).
   - Four lines (user: "Record all four"). ines_tape_stay: leaving the flat with the lessons heard and no last tape, Inês stays with the shelves (`staying()`, graca.js: she is then in the flat only) and calls it through the door, once;
     ofelia_rose: "The rose on the empty box." in Dona Ofélia's menu while it is missing (NEW-002). ines_kept_alive after alan_let_him_sleep (ch4.js) and tomas_fog_called after tomas_godparents (ch3.js): why Lacerda kills, who calls the fog (NEW-003).
     Dona Ofélia's voice is now in `scripts/cast.json`.
   - **Checked (lines):** transcripts; levels; in the running game each in its place, once, and Inês back at his side when the tape is found.
   - **Checked:** a real mouse click with the tongue on the tile after the hatch has slammed (solved, lines in order), the bunk; the lessons with the box before and after (the hint once each); smoke cabin; validators, units.

187. **Duarte's love scene is his song** (2026-12-26; user: "use this and implement it in the game as a song, with english subtitles over the paintings"; not deployed). Accept path of Duarte's visit, Content: Full: after "the river keeps a timetable" the room goes dark and "A Flauta de Pé" (the user's Suno take) plays over 22 paintings, one per sung line, the English line under each; then the afterwards as before, "Rima para Livreiro" included. It replaces the conversation upstairs and its sprite runs; `?duarte=talk` still plays those, and Discreet is unchanged.
   - Paintings `art/stills/still_flauta_01..22.jpg`: the user's picks, order, crops and English words from the love scene board (https://claude.ai/artifact/1gcuJUS5bLrEzwV6UQwDo8, its Duarte tab), with the board's "Room light" colour baked in.
   - Audio `audio/music/a_flauta_de_pe.*`: the user's file with 7.6 s cut off the intro and 9.4 s out of the middle guitar break (they had asked for very little instrumental), crossfaded, -23 LUFS; 145 s. The words as sung match the Portuguese (speech-to-text). Line times are in `js/story/duartesong.js`.
   - `duartesong.js` loads after se.js on purpose: se.js assigns `window.EXTRA_STILLS` instead of adding to it (loaded earlier, the paintings were never registered and stayed black).
   - Built on `claude/awesome-knuth-u7vrhe` (entries 186 and before; not yet in master), pushed to `claude/optimistic-mccarthy-ztcyu6`.
   - **Checked:** validator; smoke visitguitar, visitcop, newgame; the scene in real time in Chromium with pictures at six points (painting and line in step). Not checked by ear.
188. **Zé's and Teixeira's love scenes, the user's own cuts** (2026-12-26; user: "I want you to deploy the game with all 3 ready love scenes"; for Zé's opening: "should be about ze taking off his sweater because it is wet, alan admiring his masculinity, ze making a suggestion, Alan going for a kiss, and mid kiss we cut to the paintings"). The cuts were approved as videos made from the love scene board (Ze-scene-10, Teixeira-scene-4); here they are in the game, with Duarte's song (187) the third. Vasco's new scene is kept for later: his reserve scene stands as it was.
   - **Zé** (`S.romance`, ch4.js): the wet sweater and Alan staring (recorded lines, as before), Zé's suggestion, Alan crosses and goes for the kiss (the embrace movement, cut at frame 82 of its list by the first painting), 56 paintings, then "Ow. My arse." / "Jacket on, shrimp." / "Same time Friday, Captain?" while they dress. It replaces the 34 paintings of 180 and their lines (deleted: `still_ze_<name>`, `*_night_N`, narr_rom_1, alan_rom_sore, alan_sore_rough, ze_sore_red, ze_rom_bench). Discreet keeps its words.
   - **Teixeira** (`S.visitCop`, visits.js): up to "Senhor...", then 31 paintings instead of the movements and the twelve paintings (`?teixeira=old` plays those). Afterwards Alan dresses from the first word (jeans on "Alan? The key."), the user's note.
   - **How:** `js/story/zenight.js` holds both tables and the player (each painting comes on as the last sound ends, its line starts with it). Paintings with the board's order, crops, flips and room light baked in, 1536x864. 120 new lines in js/lines.js (`*_boat_N`, `*_cuffs_N`), the takes of the approved videos under one gain, so whispers stay whispers (not levelled line by line); one effects file per painting (`audio/sfx/scene_*`). Mouth cues only for the three lines said in the room.
   - `se.js` now adds to `window.EXTRA_STILLS` instead of overwriting it.
   - **Duarte, after his song** (user: "after duarte we can cut directly to Alan going downstairs"; "would it not make more sense if he gave Alan the songs before leaving the shop?"): `S.visitGuitar` goes from the last painting to black, the stairs, "Bring coffee!", **narr_fun_2**, then Inês. The two sheets are handed over in the coffee scene (`S.duarteInes`), at the door as he leaves, with the same lines (**duarte_lyrics** to **duarte_sino_2**), and the talk about "O Sino Afogado" (`S.sinoTalk`) follows there. So in every version. "Rima para Livreiro" and the dressing upstairs now play only in Discreet mode and in `?duarte=talk|old`. His sheet now carries the song he sang (flag `flauta_sung`: "A Flauta de Pé" in Portuguese, then "The Standing Flute", the caption lines); where he never sang it (Discreet, declined, older saves) it is still "Rima para Livreiro".
   - **Checked:** validator 0 errors. Played in real time: Zé 56 paintings in 190 s, Teixeira 31, no silent line, no missing file, every line within half a second of its painting (the first, after the kiss, 1.1 s); the cut from the embrace to the first painting; Duarte's stairs and the handover. Smoke: romance, visitcop, visitcop2, copbed, visitguitar, duarteines, newgame; Discreet for all three; `?teixeira=old`, `?duarte=talk`. See 189 for the playthrough. Not checked by ear.
189. **Game I deployed (2026-12-26).** Live = Netlify `6b3045c779ffd6522f4c3c09`, from commit `846bd15d`: the three love scenes (187, 188). Before it: smoke on the clean export (romance, visitcop, newgame). After it: 16 changed files, live against export, identical; `/.env` and `/sequel/` 404. No full playthrough of this exact commit, at the user's word; one of `3dab3235` (the same but for Duarte's sheet) was still running when this was written. Not in it: Vasco's new scene (kept for later; its first kitchen paintings missed the style of the other three), the twelve repaints sent back, the two unmerged repair branches (see 181).

190. **The ten repaints made after the user's notes, in the game** (2026-12-26; user saw them beside the old ones: "Add all ten and deploy"). They had waited on the board "Repainted pictures: old and new" since entry 179 with nothing chosen, so no live version had them: `still_maria_list`, `still_maria_water`, `still_tr1_maria`, `still_1955_b`, `still_amalia_box`, `still_tavern_full`, `still_shelf`, `still_tr3_case`, `still_tr3_tomas`, `still_drawer`. From the full-size Higgsfield files (2720 wide), each matched to its picture on the board, at 1920x1080. The other two of the twelve (Zé's clothes) are not needed: his scene is new (188).
   - Checked on the way: no picture in the game equals an older version of itself in the history; every picture accepted on that board is in the game.
   - `still_shelf`: the raw file's clock stands at 12:25; the board's had its hands corrected to 12:35 ("twenty-five to one", narr_post), so its dial is pasted in. The other nine are the board's pictures unchanged.
   - **Deployed (2026-12-26):** commit `8c77eeac`, merged to master first (PR 37), Netlify `6b3049fac7b3412f4871eb89`. Validator 0 errors; all ten shown in the running game; smokes on the clean export: newgame, tr1, romance, finale. Live: the ten pictures, `index.html` and `offline.json` identical to the export, `/.env` and `/sequel/` 404, smokes newgame and tr1 pass. No full playthrough.
191. **Ten points from the user's own playthrough** (2026-12-27; "the moment it's done, deploy").
   - **Figures and rooms soft again, and later chapters not loaded ahead.** Two causes. (a) `render.js` took about four seconds of
     slow frames, loading hitches included, as a slow device and drew at 1280 px for the rest of the session. Now frames count
     only while nothing loads, and sharpness goes last: 1.5, 1.25, then the effects off (drawn at 1.5), then 1280 px; a new chapter
     starts from the top (`E.fullQuality`). Light effects draw at up to 1.5 (they were 1280). `?fps` shows the scale. (b) The art
     decoded is 7.7 GB and the loader holds 1.2: the 172 paintings, first in the queue, filled it, so nothing after them came in
     before it was wanted. `engine.js` now fetches the *files* of the chapter being played, then of the next, and keeps them
     compressed (`chapterAhead`, `chapterReady`); `window.CHAPTER_ART` (`js/story/main.js`) says what each chapter is (124, 80, 87,
     29, 5 MB new). `S.chapter` waits for them before its card, at most 30 s, with the Loading note. Phones: rooms, people and
     paintings of the one chapter only. A new sprite's name goes in the table if its chapter doesn't match it: `scripts/tests/chapters.mjs`.
   - **Zé's end:** Alan dresses on the open floor (735, 668), Zé 230 to his left, not behind the bunk (`ch4.js`).
   - **Skin:** Alan's undressed sets (`alan_bt_*`, `alan_sore*`, `alan_bn_*` and their in-betweens and face patches) and Duarte's were
     yellower than he is dressed and than Teixeira beside him. `scripts/tone_match.py` (run on the files of `8c77eeac`, never on
     its own output) takes the yellow of the skin down, nothing else.
   - **Teixeira at the station:** uniform of the pair paintings, their runs and his reactions matched to `npc_phone_door1` (same script);
     `npc_phone_proud` (long sleeves, tie) no longer used by the door set; the pair is entered and left in one frame (`pairCut`), as
     the dissolve showed two of him. Logged every frame of copguard and copreturn: always exactly one.
   - **Squeaks:** the generated "kiss" in `scene_ze_01`, `scene_cop_01`, `scene_cop_13` slid through 3 to 5 kHz; those files rebuilt without it.
   - **Duarte's song:** the title over black, the first painting only after it (`duartesong.js`). He does come down in the game, after the
     café that ends Chapter III (`S.duarteInes`); the `visitguitar` preview now goes on into it.
   - **The rhythm in Zé's scene** broke off at each painting, just as a line began: it is one sound across paintings 37 to 42 and 49
     to 53 now (`BUNK` in `zenight.js`), about 3 dB louder. Over the outside of the boat (54, 55) it is the hull
     knocking on the quay, under the narrator too, and it ends as Zé's long groan (`ze_boat_34`) begins (the user's word).
   - Checked: both validators 0 errors, unit tests 72 of 72, smoke newgame, tr1, tr2, romance, visitcop, visitcop2, copbed, visitguitar,
     duarteines, copguard, copreturn, bath, finale; `loading.mjs rooms` 33 rooms, no gaps; `memory.mjs`, `robustness.mjs`; the endings, the
     title and the rhythm logged or filmed in real time. Not checked by ear, nor on a real phone; no full playthrough.

## Archive: the handoff of 2026-10-20 (superseded by "Start here"; history only)

Much of this is out of date (Alan's and Inês's walks, the phases, the deploy steps' test scripts). Kept for the
reasoning and the rules it records.

### Where things stand (session handoff, 2026-10-20)

**In the game now** (all deployed; the user approved each, and on 2026-10-20 said of the walk: "Don't expect my approval - if works for you, works for me"):
- **Alan's walk: the 8-pose cycle of the user's reference chart.** The chart (a classic walk sheet: near limbs light, far limbs dark, poses 1-3-5-7 on the near leg, 9-11-13-15 on the far leg) is redrawn as stick figures in `art/review/walkref/pose<N>.png`. Slots: 1 `alan_walkA`, 3 `alan_walk_pre2L`, 5 `pass2L`, 7 `up2L`, 9 `contact_farL`, 11 `pre1L`, 13 `pass1L`, 15 `up1L`. 5/7/11/13/15 are Canva paintings from the stick figures (`art/review/alan/walk5/`), fitted onto walkA's canvas at one shared scale by `scripts/walk_canva_fit.py`; 9 is composited by `scripts/walk_far_step.py` from walkA's own far leg. The earlier Gemini / composite versions are kept as `art/review/alan/walk2/*_gemini.*` and `*_before_canva.*`. All seven candidates are approved in `art/review/approvals.json`, so `loadApproved` (js/story/main.js) puts the cycle in.
  - Lesson: Gemini and plain prompts kept painting the NEAR leg forward. What worked: a stick figure with the near limbs white and the far limbs dark, given to Canva with the sprite as the character reference, and the prompt spelling out which leg is which.
- **Alan's restyle**, **Teixeira's faces, skin and blush**, **Teixeira's door set and bed pose**, **Inês's faces**: see the sections below.

**In progress: Inês's walk** (same problem as Alan's had: both paintings have the near leg forward).
- Done: pose 9 (far leg forward), Canva media `MAHYgyU9to4`, fitted: `art/review/ines/walk/pose9.png` (Canva original beside it).
- To do: poses 1, 3, 5, 7, 11, 13, 15. Everything needed is in `art/review/walkref/jobs.json`: the queue, the pose descriptions for the prompt, the Canva media ids of each stick figure (`pose`) and of the character reference (`ref.ines` = `ines_walk1` on green). Prompt pattern: as for Alan (see the git log of `alan_walk_*`), "Paint the woman from the first image (...) in the exact pose of the stick-figure diagram in the second image. WHITE limbs are her near side, DARK her far side. So: <pose description>. Full figure, side view, plain flat green background (#00B140)."
- Canva paces generations (about one per 5 minutes, `quota_cooldown`). Export at full size through the scratch design `DAHYZ-SDzRE`: `update_fill` an existing page's image, then `resize_element` + `crop_media` both to 896x1541 (Canva's walk images come out about 0.58 wide), commit, `export-design` png pro, curl, crop the bottom of the 896x1776 page off (keep `round(H*1541/1776)`).
- Then: `python3 scripts/walk_canva_fit.py ines_walk1 <export> <out> <scale>` (one median scale for the set), add them as walk candidates for `ines` (as `scripts/review_candidates.py` WALK2 does for Alan; Inês's cycle is `S.CHARS.ines.frames.walk` in js/story/ines.js / core.js), approve, test with `?scene=rigtest`-style checks, deploy. Her lantern walk (`ines_lwalk*`, `ines_lpass*`) has the same problem; it needs the same 8 poses with the lantern held out.
- Vasco's walk was fixed earlier the same way as Alan's first attempt (a composited far-leg step); check it against the chart too.

**Waiting on the user:** nothing blocking. The Walk Cycle Bench (https://claude.ai/artifact/5FjWPSkEw2pYHNmV8nqskq) predates the chart and is superseded for Alan and Inês.

**Tools added this session** (all in `scripts/`): `walk_far_step.py`, `walk_canva_fit.py`, `skin_match.py` (one skin tone across a character's frames, face patches alike), `blush_tone.py` (scale a painted blush), `restyle_partial.sh` (restyle only the upper body when the whole frame is refused), `canva_restyle_fit.py` (Canva/Gemini restyles onto a sprite: `FIT_MODE=stand`, `FIT_TOP`, alpha input). Face kit: `FACE_CHAR=cop` is Teixeira (frame list `COP`); `alan_undress4` is in `SMILING`.

**Live deploy:** commit `ec5cd10`, Netlify deploy `6ad828ca60f1b5df2eba0553` (2026-10-21, the user: "do all of them and deploy"): the small moving details in every room (entry 21), the cut-out moving parts (entry 22), the Ferreira clocks kept still, Amália's tightened line, the `?fps` readout and the README (entry 20). Smoke on the export: intro, bench, quayfish, laundry, tavernafter, fado, coldopen; live files checked byte for byte, `/.env` 404. (Before it: `fb14daf`, deploy `6ad7e93c84d2806cc3aee6a8`.)

**Session tooling that does not survive a new container:**
- Tests: `scripts/tests/smoke.mjs` (copied into the repo 2026-10-20), `walknew.mjs` (walk frame order), `copbed2.mjs`. Serve the repo on 8098 and run `node scripts/tests/smoke.mjs http://localhost:8098/ [scenes]`. `probe.mjs` and `play.mjs` (CODEMAP) were not copied and are gone with the old scratchpad.
- Rhubarb Lip Sync 1.13.0 (for `scripts/lipsync.py`) has to be downloaded again; point `RHUBARB` at the binary.
- The Canva helper `up.sh` (create-upload-url, then `curl -X POST --data-binary @file -H "Content-Type: application/octet-stream" <url>`; the response's `mediaId` is the reference id).

**Alan's restyle (done 2026-10-20).** Approved: 17 frames are now his sprites (wash1/2/4/5/6, wash_surface, swim, swim2, climb, jacket, jacket_grin, jacket_wink, undress3/4, jump, jump_rise, jump_fall). The user kept the original painting for wash3, swim_wave, trunks_down, trunks_snap, fling, trunks_step, dress1 and jump_crouch ("use original"). The 17 frames' lip-sync and blinking were rebuilt from the new paint and approved (undress4 redone as a smiling painting first): https://claude.ai/artifact/QtQZhV4rahcCnThCjy7DJs. Candidates and tools stay in `art/review/alan/restyle*`, `scripts/canva_restyle_fit.py`, `scripts/restyle_partial.sh`.

**Teixeira's faces (lip-sync and blinking, approved 2026-10-20, in the game).** 15 frames (`FACE_CHAR=cop`, the frame list is `COP` in `scripts/face_kit.py`), approved and on (`"ok": true` in `js/faces.js`); his 32 lines have mouth cues (`lipsync/phone/`). Review page: https://claude.ai/artifact/Mu3CWPyS1CgokjxAZFMizA (db collection `faces`). Set `"ok": true` for the approved ones.

**Teixeira (in the game, approved 2026-10-19).** The station set facing the door (`npc_phone_door*`: four idles, talking, and the shocked / embarrassed / blushing reactions through `S.copReact`; earpiece removed by Gemini) and the bed pose chained to the headboard (`cop_bed1-4`, shadow layer `art/layers/cop_bed_shadow.webp`) are the defaults, in `art/sprites/`. `?copdoor=old` and `?copbed=old` bring back the old sets. His skin is evened out to one tone across all 17 of his frames and his blush toned down to Alan's strength (approved 2026-10-20; `scripts/skin_match.py` at L 54, a 19, b 33, then `scripts/blush_tone.py k=0.45` on the blush, shock and embarrassed frames). Rebuilding his face patches with `face_kit.py build` brings back the old tone: run both scripts over the new patches again.

**Vasco (in the game; the user approved moving forward and will flag anything odd in play).**
- 44 new frames are game sprites (`scripts/promote.py`). They're painted by `scripts/gen_vasco.py` from `scripts/vasco_frames.json`.
- Wired in `se.js`:
  - the 8-step walk on both legs;
  - talk4 and talk_count in his talk cycle;
  - the moods (worried, amused, scandalised, hopeful, stern);
  - holding while talking (sets trowel, coffee, clapper, kneel);
  - the crouch as the in-between for kneeling.
- Story moments:
  - the inscription: kneel_look, kneel_lookup, talking on his knees;
  - the Roman floor: brushing;
  - stepback and callup in the pit game;
  - the twin: keys, back_read, clapper_lift / hold / give;
  - Thursday: coffee_sip, stand_up, hand_out.
- Not used: back_unlock (the store is unlocked under the fade) and talk_point (pose `point`, no line asks for it yet).
- Idle jobs in the pit: `js/story/vasco.js`. He's in the pit all of Chapter I.
- Walk: the same fix as Alan's, with a far-leg step from `scripts/walk_swap_cut.py`.
- Love scene:
  - `pair_vasco_after` is the two of them on the store floor against the background shelves (no crate), with the clapper between them.
  - The Canva stills `still_store_kiss` (MAHYYLvMwYE) and `still_store_after` (v2 MAHYYyNgV2U, against the shelves) are painted in the user's Canva. They're waiting on Canva's export cool-down to be brought in.
- The clapper matches the finale's (`alan_ring`: long, heavy banded head, ring loop) on Vasco's frames, `pair_vasco_clapper` (replaced) and its two in-betweens.
- Faces: every Vasco set is on in play.
  - Lip-sync cues: `scripts/lipsync.py --speaker vasco`.
  - Face sets: `FACE_CHAR=vasco scripts/face_kit.py find|gen|build`.
  - His face in the pair paintings is a partner set `<frame>__vasco` (`js/engine/faces.js`): only the speaker's face moves. Before this, Alan's lips moved to a partner's lines.
  - Review page for his faces: https://claude.ai/artifact/2RPS8ao2m3tQgTr4KhSfGp

**Faces for Alan's other frames (done: every set in `js/faces.js` is approved, `"ok": true`, as of 2026-10-20).** History:
- 13 side-like frames take alan_side's set through `scripts/face_transfer.py`; the smoking frames blink only.
- 42 have their own Gemini set (`scripts/face_kit.py gen`: mouths A-F and shut eyes at 1K, about $0.04 an edit), cut by `face_kit.py build`.
- 3 borrow the set of a frame with the same painted head (`face_kit.py borrow`): trunks_step (fling), undress_belt (front_walk1), write (read).
- Review page: https://claude.ai/artifact/BermCuEtYFLfErj9WBMnPw (db collection `faces`, one doc per frame: `decision` approved/rejected). Set `"ok": true` in `js/faces.js` for the approved ones.
- **Blocked: the Gemini prepaid credit ran out** (HTTP 402) after about $12 of this run. 70 frames still need a set: most undress/trunks/wash frames, all the cop/guitar/Vasco pair paintings except pair_vasco_coffee, alan_ring, alan_wring, alan_walkUp (their side transfer was wrong), alan_wobble. Once the credit is topped up, `python3 scripts/face_kit.py gen` resumes (finished edits are kept), then `build`.

**Skeletal rig trial (built, waiting for the user's verdict).** Alan's side view as a rig, for walking and standing (and talking):
- `scripts/rig_cut.py` cuts `alan_walkA` (both legs and arms show apart) into torso (with head), near arm, near leg; the far arm and leg are the near ones in his shadow (the painting hides too much of them). Parts and bones: `art/rigs/alan/side/` (`rig.json`).
- `js/engine/rig.js`: each part bent through the mesh with soft joints (`Warp.drawMany`, one pass, one texture), legs by two-bone IK from where the feet go (the stride advances by ground covered, so a planted foot stays put), hips lead, arms swing against the legs and never mirror, idle drifts on non-repeating noise; the face (lip-sync, blinking) goes into the head first. The rig is a sprite (`rig:alan`), so lighting, shadows and room scale work unchanged.
- Switch: `?rig=1` / `?rig=0`, or `localStorage['rig-alan'] = '1'`; the frame-based Alan is the default. Review screen: tab **Rig**, "compare side by side" (the scene `?scene=rigtest` twice: frames left, muted; rig right).
- Not done (by the brief, steps 1-6): the state-by-state classification, part swaps (hands, coat), the rig editor, talk gestures, turn/reach/pick-up, rig<->sprite blending, front and back views. No Gemini was used (the credit is out).

### Standing rules (from the user)

- **Gemini** (`gemini-nano-banana-2.1`, key in `.env` as `GEMINI_API_KEY`, git-ignored; never print it, commit it or use it on the live site):
  - Use it only for variations of existing Canva art, and always edit an existing image of the same character.
  - Send the style refs and the fixed style text on every call.
  - Lock the palette and key out the background.
  - Match the canvas and the feet anchor.
  - Generate each set in one run.
  - Log every call in `art/review/log.md`.
- **Approval:** nothing goes into the game until the user approves it (review screen `?review`, or a review page's db). No GIFs. Exception given 2026-10-20 for the walk work: "Don't expect my approval - if works for you, works for me" (applied to Alan's 8-pose walk; ask before reading it as a blanket rule for other art).
- **Walks** (2026-10-20): every walk follows the user's 8-pose reference chart (`art/review/walkref/`), far leg forward on 9-15.
- **Combined sprites:**
  - Never warp or scale them.
  - Alan stands exactly where his solo sprite stood, and neither character jumps on the way in or out.
- **Facing:** a frame facing right must never morph into a frame facing left, for any character (stated 2026-10-18).
- **Canva first, Gemini when Canva refuses** (stated 2026-10-19): art goes to Canva (`generate-image` with the sprite and Canva-style references, exported full size through the scratch design `DAHYZ-SDzRE`, fitted back with `scripts/canva_restyle_fit.py`). Whatever Canva refuses (its content-safety filter, or a failure) is done with Gemini instead, matching Canva's style (an edit of the same image, style references `alan_side` and `alan_undress2a` for Alan, a style-only prompt that names the ink outlines, brush texture and less gloss), and repeated until it is acceptable before it goes to the user. Canva allows one generation every several minutes ("quota_cooldown"): pace it, don't retry in a loop.
- **Instructions apply everywhere:** a rule given for one example applies to every scene with combined characters, and to everything else in general, not only the example.
- **Other characters:** don't change their solo sprites.
- **Text:** spell the name "Sanches".
- **Story changes are additive.**
- **Git and deploy:**
  - Commit and push often.
  - No PRs.
  - Deploy only a clean `git archive` export, and only when the user asks.

### Per character

**Alan**: the only character in the four-phase plan so far. Once the user approves Alan, he becomes the template for the rest of the cast.

| Phase | What | Status |
|---|---|---|
| 1 | Gemini setup, frame inventory, alignment (one height, feet anchor), state map, palette unification (leather/denim), bath and dress frames | **Done and approved**, deployed in `e13beed` |
| 2 | Smoothing in code (eased cross-fades for near-identical frames, in-betweens, walk start and stop, walk ground lengths), plus 24 Gemini in-betweens | **Code done, art awaiting approval.** The 24 in-betweens are candidates on the review screen. Proposals A to D are waiting for answers (below). |
| 3 | Review screen (Part A); combined-sprite alignment and transitions (Part B) | **Part A done** (`5e2b771`). **Part B in progress**: see "Where it stopped". |
| 4 | Lip-sync (Rhubarb) and blinking, solo and in combined sprites | **Not started.** Brief received 2026-10-18 (see below). |

**Inês** and **Vasco**: no phase of this plan has been run for them. Earlier, separate passes (before the four-phase plan) integrated Inês's v2 sprite set and Vasco's frames, expressions and staging. Those were reviewed and deployed. Both characters will follow the four phases with Alan as the template once he is approved.

### Where it stopped (Phase 3 Part B)

The user asked to stop mid-task. The work is committed (`2f3b066`) and, since then, deployed (`f2b227f`).

What this means on the live site:

- The combined sprites already stand on Alan's feet, draw rigid, and cross-fade in and out (0.25 s).
- No Gemini frames are live: `approvals.json` is `{}`, and the game loads only approved candidates.
- `?review` works on the live site. Decisions made there are kept in that browser, and "save" downloads `approvals.json` to send back for committing.

**Done:**

- **`scripts/pair_anchors.py --apply`:**
  - Every `pair_*` sprite in `js/sprites.js` now has `ax`/`fy` on Alan's feet, `px`/`pfy` on the partner's feet, and `h` set to Alan's standing height.
  - Frames where Alan stoops below 690 px or isn't standing keep `h` at 720, so the painting is never enlarged.
  - Every pair sprite carries `rigid: true`.
  - The report is in `art/review/alan/phase3/pair_anchors.json`.
- **Engine (`js/engine.js`):**
  - Rigid frames get no mesh warp, no breathing, no morph. One pair painting dissolves into the next over 0.16 s (`PAIR_STEP`).
  - `actor.fade(to, dur)` fades a whole figure (the partner melting into the pair); shadows fade with it.
  - `actor.crossFade(dur)` turns the next frame change into a dissolve (`PAIR_FADE` 0.25 s).
  - Mouth-overlay hook for Phase 4: a `window.MOUTHS[key][speaker]` placeholder, not populated yet.
  - `player.pairWho` makes the partner's lines speak from the pair.
  - Facing rule: `sameFacing()` blocks every right-to-left morph. 174 such pairs were also removed from `js/morphs.js`, and `scripts/morphs.py` no longer builds them.
- **Story (`js/story/core.js`):**
  - `S.pairSpot`, `S.pairPartnerAt`, `S.pairIn(npc, key, {walk})` and `S.pairOut(npc, {pose, dir})`.
  - Every pair scene uses them: police station (ch1 flirt and Rui's return), guitar lesson (ch1), Celeste and the sheet (ch2), Zé (ch4), Vasco (`S.withPair`/`S.vpair` in `se.js`), and the bedroom visits (`pair()` in `visits.js`; the partner steps to the spot the painting needs).
  - `S.pairMode()` reads `localStorage['pair-transition']`: `xfade` (the default) or `gemini`.
- **Gemini in-betweens:**
  - `scripts/gen_pair_ibs.py` with `scripts/pair_ibs.json`.
  - **26 in/out frames**, `art/review/alan/phase3/ib_<pair>_<in|out>.png`. They are wired as candidates (`kind: pair-inbetween`) by `scripts/review_candidates.py` and played through `frames.pairIb[key].in/out` (wiring in `S.applyCandidate`, `js/story/main.js`).
  - The first tries at `vasco_shirtless` in/out and `vasco_card_in` were wrong (jackets put back on; Alan's back to us). They were redone with a note, and the old ones moved to `phase3/rejected/`.
- **Review screen:**
  - The Combined tab lists all 50 pair sprites by scene, each with a "view" button, plus the 9 stills that paint Alan with someone.
  - Transition test for the police station: cross-fade vs Gemini, played on its own.
  - Hide-panel button.

**Not finished (pick up here):**

1. **31 step in-betweens.** These are the frames between one pair painting and the next: Teixeira 8, Duarte 19, Zé 2, the sheet 2. They are generated (`art/review/alan/phase3/ib_<a>__<b>.png`, listed in `pair_ibs.json` under `"steps"`) but **not wired**:
   - Add them to `review_candidates.py`.
   - Add a `pairIb['a>b'].step` wiring to `S.applyCandidate`.
   - Make `pair()` in `visits.js`, the Zé sequence in `ch4.js` and the wring loop in `ch2.js` play them in `gemini` mode.
   - Nobody has looked at them yet; check the `_sbs.png` files for wrong clothes or extra figures.
2. **The full playthrough** (`play_v9.js`) was stopped before it finished. The smoke tests passed on all 14 pair scenes. Re-run the playthrough before any deploy.
3. **Delivery for Phase 3** (not sent yet): a checklist of what to check on the review screen, the Gemini cost, and `git diff --stat`.
4. **Phase 4** (brief received, not started):
   - Rhubarb Lip Sync installed locally, run at build time on every Alan line (convert to WAV, pass the text with `-d`), cues saved as JSON per line id.
   - Mouth overlays A to H and X for each head angle (side, three-quarter, front) and for every combined sprite. Only the speaker's mouth moves; no warping.
   - Blinking: eyes half-closed and closed overlays; a blink every 2 to 6 s, about 150 ms, sometimes double; none when his eyes are already closed or mid pose change; in pairs, independent of the other character.
   - A lip-sync section on the review screen.
   - Deliver: a checklist, the total Gemini cost for all four phases, and `git diff --stat`.

### Also changed this session (outside the phases)

- **Walk regression (reported by the user after the last deploy).** Phase 1 had re-anchored the walk frames on the hips with a per-frame scale "bob", so his feet slid. The walk cycle frames are restored to their old hand-tuned `ax`/`h`, the original 8-frame cycle is back (with `walkDown`; no `walkLen`), their morphs are rebuilt, and `scripts/align_alan.py` now leaves the walk cycles alone. **Deployed** (`f2b227f`).
- **Rui's newspaper (the user was stuck after the clockmaker).** The desk hotspot sat behind Rui. Now he hands the Diário over when he offers it, and a save past that point gets "Your Diário, Inspector?". Commit `faa267c`. **Deployed** (`f2b227f`).

### Waiting for the user

- **Transition type for combined sprites.** **No choice made yet.** The game defaults to the cross-fade (0.25 s). The user said they would pick after comparing on the review screen: Combined tab, the radio buttons and "Transition test".
- **Approve or reject** on the review screen (New frames tab; decisions go to `art/review/approvals.json`, currently `{}`):
  - the 24 Phase 2 in-betweens;
  - the 26 Phase 3 pair in/out frames;
  - later, the 31 step frames once they're wired.
- **Phase 2 proposals:**
  - (A) use `alan_untie` for the successful haul on the mooring line (this is the `wire_alan_untie` candidate);
  - (B) leave `alan_hands` out (Gemini refused to paint it; the scene uses the towel pose);
  - (C) keep `alan_asleep` unused;
  - (D) an optional extra "weight shift" frame at the start of a walk.
- **Deploy.** Only when asked. The last deploy was `f2b227f`, on request.
- **Feedback on the live build:**
  - Is the walk smooth again?
  - Is the Diário reachable now?
  - Do the pair scenes enter and leave without jumps?

### Things I was unsure about

- Restoring the old walk anchors overrides part of the Phase 1 alignment the user had approved, on the user's own report that the walk got worse. Worth a look on the review screen (Walk tab).
- `pair_vasco_kneel` and `pair_vasco_thumb` are painted but not placed in any scene.
- Pair scale: frames where Alan stands under 690 px keep `h` at 720 instead of matching his height. That's a judgement call between "never scale" and "same height as his solo frames".
- `pair_wring_3` has Alan's feet 37 px further left in the painting than `wring_1`/`wring_2`, so Celeste shifts a little on that frame now that pairs stand on Alan's feet.
- The bedroom visit with Teixeira lines his back up against the bookshelf per frame (`TORSO` in `visits.js`), so Alan moves between those frames. I left that as it was.
- The stills with Alan and a partner fade in and out over the scene. Whether Phase 4 should add blinking or lip-sync to them hasn't been decided (in most of them his eyes are closed or nobody speaks on screen).
- The guitar-lesson spot can fall outside the tavern's walkable area. `S.pairIn` puts Alan on the spot after the walk anyway.

### Key files

- **Gemini:**
  - `scripts/gen_image.py`: one call; it handles refs, keying, palette, framing, the side-by-side image and the log.
  - `scripts/gen_pair_ibs.py` with `scripts/pair_ibs.json`: the pair in-between batches.
- **Style references:** `art/style_refs/` (`alan_side.png`, `alan_front.png`, `pair_cop_belt.png`).
- **Call log and cost:** `art/review/log.md`. The total so far is **$9.79 over 135 calls**: Phase 1 and earlier about $3.14, Phase 2 $2.14 (30 calls), Phase 3 $4.51 (60 calls).
- **Approvals:**
  - `art/review/approvals.json`: committed decisions, written by `scripts/review-server.mjs` (`POST /api/approvals`) on localhost.
  - A reviewer's own decisions are kept in `localStorage['review-approvals']`.
  - Candidates are in `art/review/candidates.json` and `art/review/candidates/*.webp`, rebuilt with `python3 scripts/review_candidates.py`.
  - Only approved candidates load into the game (`loadApproved` / `S.applyCandidate` in `js/story/main.js`).
- **Review screen:**
  - `js/review.js`, loaded only when `?review` is in the address (`js/story/main.js`). Never shown in normal play or the menus.
  - Run `node scripts/review-server.mjs` on port 8099 and open `http://localhost:8099/?review`.
- **State maps and reports:**
  - `art/review/alan/phase1/state_map.png` and `.svg`, plus `REPORT.md` and `alignment.json`.
  - `art/review/alan/phase2/REPORT.md` and `_inbetweens.jpg`.
  - `art/review/alan/phase3/pair_anchors.json`.
- **Generators for engine data:**
  - `scripts/align_alan.py`: solo anchors.
  - `scripts/pair_anchors.py`: pair anchors.
  - `scripts/morphs.py`: `js/morphs.js`.
  - `scripts/similar.py`: `js/similar.js`.
  - `scripts/unify_palette.py`: palette.
  - `node scripts/build-manifest.mjs`: asset version hashes in `index.html`.
- **Engine and story:** `js/engine/actor.js` (Actor, `composeFrames`, `sameFacing`; the engine was split into `js/engine/*.js` after this handoff, see `docs/CODEMAP.md`) and `js/story/core.js` (Alan's frames, the pair helpers).
- **Tests:**
  - Smoke test: a Playwright script that opens each `?scene=` preview and checks for page errors (scene keys in `PREVIEW`, `js/story/main.js`).
  - Full playthrough script: plays the game to the end and must finish with `won: true` and no errors.
  - Both scripts lived in the old session's scratchpad and **did not survive**, so rewrite them if needed.
  - Serve the working tree with `npx http-server -p 8097 -c-1`. Chromium for Playwright is at `/opt/pw-browsers/chromium`.
- **Deploy (only when the user asks):**
  1. `git archive HEAD | tar -x -C <empty dir>`, then `git init` and one commit there.
  2. Smoke-test that folder on its own port.
  3. Call the Netlify MCP `deploy-site` tool with site id `9d2c5b0d-c539-48f1-ab5a-acdc2920aae9`.
  4. Run the `npx -y @netlify/mcp@latest --site-id … --proxy-path …` command it returns, from the export folder.
  5. Check the live JS and that `/.env` returns 404.
  6. `.gitattributes` keeps `art/review/**` out of the export, except the candidates and `approvals.json`.
