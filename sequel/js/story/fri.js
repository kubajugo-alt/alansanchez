// The Shortest Night — Friday 21 June: the solstice. Rewritten from the novel's Chapters Four and Five (2026-10-30):
// the fight at five in the morning (the van, the mist told at last, "sunburn", the coffee by the bed, Lorenzo, "go
// home"); the sea wall all day, and Chano with two beers ("I went to Telde"); Carmen's coffee and how the cave works
// ("go home before Sunday"); back on the wall at dusk, the mist comes up the steps and Alan walks inland into Vegueta;
// the bar with no name: Rafa, the rum, the napkin; three tries to leave (eleven, midnight and the telephone, two
// o'clock); Yeray talking at the end of the bar to a man too busy to hear; "Is there someone?" "No." The studio and
// Santa Ana's bells at three.
// Room first seen today: Rafa's bar.
(function () {
  const S = window.S, { G, F, say, ROOMS, T } = S;

  S.startFri = async function () {
    await S.morning(4);
    await S.fight();
  };

  // ---------------------------------------------------------------- the fight
  // Five in the morning; neither of them slept. The player picks how Alan answers "sunburn"; it changes the tone, not
  // what happens.
  S.fight = async function () {
    const f = F();
    if (f.fight_done) return;
    // (2026-10-31, less narrator: Vasco's back, his turning round, the window, the dressing and the door are done, not told;
    // what Alan tells him about the mist he now says himself; the empty cup is Alan's)
    const v = G.npc('vasco'), p = G.player;
    await G.busy(async () => {
      if (v) v.dir = 'w';   // (on the edge of the bed, his back to Alan)
      if (p) p.dir = 'w';
      await say('narr_f_1');
      await say('vasco_f_1', 'vasco_f_1b', 'alan_f_1', 'vasco_f_sunrise', 'alan_f_told');
      await T(1200);
      await say('alan_f_ask', 'vasco_f_2', 'vasco_f_2b', 'vasco_f_2c');
      // Montesdeoca's van: the red herring, answered
      await say('alan_f_monte', 'vasco_f_chano', 'alan_f_chano', 'vasco_f_lottery');
      if (v) v.dir = 'e';   // (he turns round on the bed at last)
      await T(800);
      await say('vasco_f_van', 'vasco_f_van_2');
      // the mist, told at last
      await say('alan_f_else', 'vasco_f_course', 'alan_f_mist', 'alan_f_told_all', 'alan_f_told_all_2');
      await T(1500);
      await say('vasco_f_tuesday', 'alan_f_vasco', 'vasco_f_tuesday_2', 'vasco_f_sunburn');
      await G.dialog([
        { line: 'alan_f_choice_c', run: () => say('vasco_f_3c', 'alan_f_spoil', 'alan_f_spoil_2', 'vasco_f_eighty'), bye: true },
        { line: 'alan_f_choice_a', run: () => say('vasco_f_3a'), bye: true },
        { line: 'alan_f_choice_b', run: () => say('vasco_f_3b'), bye: true },
      ]);
      await T(1000);
      // the coffee by the bed: he goes to the window and stands with his back to the room
      if (v) { await Promise.race([v.walkTo(960, 640), T(window.FAST ? 50 : 4000)]); v.dir = 'e'; }
      await say('vasco_f_4', 'vasco_f_coffee', 'vasco_f_coffee_2', 'alan_f_4', 'vasco_f_true');
      if (v) v.dir = 'w';   // (he turns round)
      await say('vasco_f_true_2', 'vasco_f_true_3', 'vasco_f_true_4', 'alan_f_5', 'vasco_f_know');
      // Lorenzo
      await T(1200);
      await say('vasco_f_tell', 'vasco_f_lorenzo_1', 'vasco_f_lorenzo_1b', 'vasco_f_lorenzo_2', 'vasco_f_lorenzo_2b',
        'vasco_f_lorenzo_flat', 'vasco_f_lorenzo_4');
      await T(1200);   // (his voice catches, and he waits until it doesn't)
      await say('vasco_f_lorenzo_5', 'vasco_f_lorenzo_6', 'vasco_f_lorenzo_7');
      await T(1000);
      await say('vasco_f_lorenzo_3', 'vasco_f_lorenzo_8');
      await say('narr_f_19'); S.sfx('cloth_shirt', 0.5);
      // he dresses for the field, and goes to the door
      await T(1200);
      if (v) await Promise.race([v.walkTo(1140, 650), T(window.FAST ? 50 : 4000)]);
      // at the door
      await S.paint('still_fight', async () => {
        await say('vasco_f_leave', 'vasco_f_leave_2', 'alan_f_you', 'vasco_f_needed');
        S.sfx('door', 0.6); await say('narr_fight');
      }, { zoom: [1.0, 1.06] });
      G.endStill();
      f.fight_done = true; G.refreshNpcs();
      await G.fade(false);
      S.sfx('corridor_steps', 0.4); await T(2500);
      await say('alan_f_cup', 'alan_f_alone');
    });
  };

  // ---------------------------------------------------------------- the sea wall: all day, and Chano with two beers
  // (on the first visit to Las Canteras after the fight; the enter of tue.js and wed.js is chained, not replaced)
  const canterasEnter = ROOMS.canteras.enter;
  ROOMS.canteras.enter = async function (entry) {
    if (canterasEnter) await canterasEnter.call(this, entry);
    const f = F();
    if (f.ch === 4 && f.fight_done && !f.wall_fri) { f.wall_fri = true; await S.seaWall(); }
  };
  S.seaWall = async function () {
    await G.fade(true);
    const p = G.player; p.x = 360; p.y = 660; p.dir = 'w';   // (on the wall by the kiosk, Chano beside him)
    await G.fade(false);
    // (2026-10-31, less narrator: the solstice and the coffee are Alan's own thoughts now; the tide and the bonfires are
    // on the painting; Chano walks over with the beers and back)
    await say('narr_f_wall_1', 'alan_f_wall_1');
    S.sfx('water_lap', 0.3); await T(1500);
    await say('alan_f_wall_2', 'alan_f_wall_3');
    const c = G.npc('chano');
    if (c) await Promise.race([c.walkTo(280, 655), T(window.FAST ? 50 : 4000)]);
    S.sfx('glass_set', 0.4);
    await say('narr_f_chano_1', 'chano_f_1', 'alan_f_chano_1', 'chano_f_2', 'alan_f_chano_2');
    await T(1000);
    await say('chano_f_3', 'alan_f_chano_3', 'chano_f_4', 'chano_f_5');
    if (c) await Promise.race([c.walkTo(160, 650), T(window.FAST ? 50 : 4000)]);
    await say('alan_f_wall_end');
  };

  // ---------------------------------------------------------------- Carmen, Friday afternoon: how the cave works
  // (wed.js S.talkCarmen: her toll of Coronas first, then this)
  S.carmenCave = async function () {
    const f = F();
    if (!f.fight_done) return say('carmen_f_early');
    if (f.dusk_fri) return say('carmen_f_bye');
    if (!f.cave_explained) {
      // (2026-10-31, less narrator: the coffee, the photographs and the drawer are heard, not told; her fear is in her
      // own last line)
      S.sfx('coffee_cups', 0.5); await T(1200);
      await say('carmen_f_1', 'alan_f_carmen_1', 'carmen_f_coffee', 'alan_f_carmen_1b', 'carmen_f_island', 'alan_f_carmen_2');
      S.sfx('paper_shuffle', 0.5); await T(800);
      await say('carmen_f_photo', 'carmen_f_beam', 'carmen_f_beam_2', 'carmen_f_triangles', 'alan_f_carmen_and',
        'carmen_f_discs', 'carmen_f_door', 'alan_f_door', 'carmen_f_sentence', 'alan_f_carmen_friend', 'carmen_f_dead');
      S.sfx('paper_shuffle_2', 0.5); await T(800);
      await say('carmen_f_san_juan', 'carmen_f_san_juan_2');
      S.sfx('drawer_open', 0.4);
      await say('carmen_f_san_juan_3', 'alan_f_carmen_why', 'carmen_f_friend', 'alan_f_carmen_3');
      await T(1200);
      await say('carmen_f_go_home');
      f.cave_explained = true;
    }
    // the depth, for those who ask; then the afternoon goes, and the dusk comes
    await G.dialog([
      { line: 'alan_ask_carmen_friend', once: true, run: () => say('carmen_f_friend_2') },
      { line: 'alan_ask_carmen_sunday', once: true, run: () => say('carmen_f_sunday') },
      { line: 'alan_ask_carmen_dinner', once: true, run: () => say('carmen_f_dinner', 'carmen_f_dinner_2') },
      { line: 'alan_bye_carmen', bye: true, run: () => say('carmen_f_bye') },
    ]);
    await S.duskFri();
  };

  // ---------------------------------------------------------------- dusk: the mist up the steps, and the walk inland
  // Back on the sea wall late in the afternoon (the car he doesn't hire); at nine the mist comes in thicker than on
  // Tuesday, up over the sand and the first steps; he walks away from the sea, through Triana, into Vegueta.
  const canterasMist = S.mistNow;   // (tue.js; heavier while Friday's dusk plays)
  S.mistNow = () => (F().ch === 4 && F().dusk_mist && !F().rafa_bar_in) ? 0.85 : canterasMist();
  S.duskFri = async function () {
    const f = F();
    if (f.dusk_fri) return;
    f.dusk_fri = true;
    await G.busy(async () => {
      await G.fade(true);
      await G.goRoom('canteras', null, { instant: true, noEnter: true, noSave: true, pos: [700, 615, 'n'] });   // (at the rail, facing the sea)
      await G.fade(false);
      // (2026-10-31, less narrator: the mist is drawn coming in, the dog and the water heard; what Alan sees in it he says)
      await say('alan_f_dusk_0', 'alan_f_dusk_1', 'alan_f_dusk_2');
      await T(1200);
      await say('narr_f_dusk_3');
      S.sfx('crash_wave', 0.35); f.dusk_mist = true; await T(1500);
      await say('alan_f_dusk_3');
      S.sfx('dog_distant', 0.4); await T(800);
      await say('alan_f_dusk_4');
      S.sfx('water_lap', 0.35);
      await say('alan_f_dusk_5');
      await G.player.walkTo(30, 670);   // (inland, fast: the way to the city)
      await G.fade(true);
      S.sfx('step_cobble', 0.4);
      await say('narr_f_walk_1');
      S.sfx('step_cobble', 0.4); await T(800);
      f.rafa_bar_in = true;
      await G.goRoom('rafa_bar', 'map');
    });
  };

  // ================================================================ RAFA'S BAR
  ROOMS.rafa_bar = S.room({
    music: 'rafa_bar',
    name: 'A bar in Vegueta', bg: 'rafa_bar', floor: 'tile', ambience: 'tavern', door: 'door_tavern',
    light: { ambient: 'rgb(200,160,120)', base: 0.8 },
    entries: { default: [1120, 660, 'w'], map: [1120, 660, 'w'] },
    npcs: [
      { id: 'rafa', ch: 'rafa', x: 520, y: 610, h: 370, dir: 'e', name: 'Rafa', at: [640, 660], look: () => say(F().rafa_talked ? 'alan_look_rafa_2' : 'alan_look_rafa'), talk: () => S.talkRafa(),
        items: { napkin: () => say('rafa_napkin_back'), any: 'alan_fail_rafa_item' } },
      // (Yeray drunk at the corner table, a seated sprite with the table and the Arehucas, 2026-10-30; the empty table is a layer)
      { id: 'yeray', ch: 'yeray_drunk', x: 858, y: 563.5, h: 236.5, dir: 'e', fixedDir: true, name: 'A boy at the corner table', when: () => !F().yeray_left, look: 'alan_look_yeray_bar', talk: () => S.talkYerayBar() },
      // (he doesn't leave: he falls asleep on the table, the user 2026-10-30; f.yeray_left now means asleep)
      { id: 'yeray_asleep', ch: 'yeray_asleep', x: 859, y: 564, h: 220, dir: 'e', fixedDir: true, name: 'The boy asleep at the corner table', when: () => !!F().yeray_left, look: 'alan_look_yeray_asleep', talk: () => say('alan_yeray_asleep') },
    ],
    hotspots: [
      { name: 'Bottles', rect: [60, 230, 800, 70], at: [500, 650], look: 'alan_look_bottles' },
      { name: 'The faces on the walls', rect: [440, 85, 560, 210], at: [760, 650], look: 'alan_look_portraits' },
      { name: 'Domino table', rect: [880, 470, 160, 80], at: [940, 650], look: 'alan_look_domino', when: () => false }, // (the painted domino players went with the repaint, 2026-10-30)
      { name: 'Door', rect: [1160, 250, 110, 320], at: [1200, 650], exit: 'map', entry: 'rafa_bar', locked: () => true, lockedLine: () => S.tryLeave() },
    ],
    async enter() {
      // (2026-10-31: the bar, its faces and its dominoes are the painting and the room's sound; no narration)
      if (!F().bar_intro) { F().bar_intro = true; F().rafa_bar_in = true; await say('alan_bar_in'); }
    },
    // the two lanterns burning, a moth at one, the street lamp outside, and the smoke of the evening under the beams
    lights: [
      { x: 403, y: 138, rgb: '255,200,120', kind: 'flame', seed: 1, glow: 70, ga: 0.15 },
      { x: 901, y: 178, rgb: '255,200,120', kind: 'flame', seed: 6, glow: 60, ga: 0.15 },
      { x: 1242, y: 258, rgb: '255,215,150', kind: 'gas', seed: 2, glow: 26, ga: 0.2 },
    ],
    animBack(g, t) {
      if (!smoke) {
        smoke = FX.makeFog(19, '228,218,204', 0.6);
        fade = document.createElement('canvas'); fade.width = 1280; fade.height = 720;
        const fg = fade.getContext('2d'), gr = fg.createLinearGradient(0, 40, 0, 360);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); fg.fillStyle = gr; fg.fillRect(0, 0, 1280, 360);
      }
      FX.masked(g, fade, m => FX.drawFog(m, smoke, t, 0.24, 7, -220));
      FX.moth(g, t, 902, 182, 26, 18, 5);
    },
  });
  let smoke = null, fade = null; // the bar's smoke bank and the mask that keeps it up under the ceiling

  // the door: before Rafa, "two drinks"; after, three tries to leave (eleven; midnight and the telephone; two o'clock
  // and the question). Each try is a scene, started here and played once the door's first line is said (one voice at
  // a time: the engine queues it). The third needs Rafa to have drawn him.
  const LEAVE = ['narr_leave_1', 'narr_leave_2', 'narr_leave_3'];
  S.tryLeave = function () {
    const f = F();
    if (!f.rafa_talked) return 'alan_stay_0';
    if (f.rafa_night) return 'alan_stay_3';
    const n = f.stay_n || 0;
    if (n >= 2 && !G.has('napkin')) return 'alan_stay_napkin';
    f.stay_n = n + 1;
    const scene = [S.leaveEleven, S.leaveMidnight, S.rafaQuestion][Math.min(n, 2)];
    G.busy(async () => { await T(0); await scene(); });
    return LEAVE[Math.min(n, 2)];
  };
  // eleven: "Nobody leaves after three"; and nobody is waiting for him
  S.leaveEleven = async function () {
    S.sfx('coins_clink', 0.4);
    await say('alan_leave_1', 'rafa_leave_1', 'rafa_leave_1b', 'alan_leave_1b', 'rafa_leave_1c', 'alan_leave_1c');
    await say('alan_stay_1');
    S.sfx('pour', 0.5);
  };
  // midnight: the telephone, the museum's night guard, the camp's radio switched off; "Is it an emergency?"
  // Then Yeray goes, and Alan doesn't ask.
  // (2026-10-31, less narrator: Rafa hands over the telephone himself; the guard's long wait is a pause; the rum is poured)
  S.leaveMidnight = async function () {
    await say('alan_leave_2', 'rafa_phone');
    S.sfx('payphone_coins', 0.6); await T(500); S.sfx('phone_dial', 0.5); await T(1200);
    await say('alan_leave_2b');
    await T(2500);
    await say('guard_f_1', 'guard_f_2');
    await T(1200);
    await say('alan_leave_2c');
    S.sfx('phone_hangup', 0.6);
    await say('alan_stay_2');
    await T(800); S.sfx('pour', 0.5); await T(1000);
    if (!F().yeray_left) await S.yerayLeaves();
  };
  S.yerayLeaves = async function () {
    const f = F();
    f.yeray_left = true; G.refreshNpcs();   // (asleep on the table, not gone)
    await T(1200);
    await say('alan_yeray_face', 'rafa_yeray_1', 'rafa_yeray_2', 'alan_yeray_3', 'narr_yeray_go_3');
    S.sfx('pencil_scribble', 0.4); await T(1200);   // (Rafa, on the back of the napkin he drew Yeray on: Saturday's sketchbook)
  };
  S.talkRafa = async function () {
    const f = F();
    if (!f.rafa_talked) {
      f.rafa_talked = true;
      // (2026-10-31: no narration; Rafa as the painting and Alan's look show him, the rum is poured and drunk)
      await say('rafa_1', 'alan_rafa_1', 'rafa_2', 'rafa_2b');
      S.sfx('pour', 0.5);
      await S.posed('drink', () => T(1200));
      await say('alan_rafa_rum');
      S.sfx('pour', 0.5);
      await say('rafa_3', 'alan_rafa_2', 'rafa_4', 'alan_rafa_3', 'rafa_5');
      return;
    }
    await G.dialog([
      { line: 'alan_ask_rafa_paint', once: true, run: () => say('rafa_paint', 'rafa_paint_2', 'alan_rafa_paint', 'rafa_paint_3', 'alan_rafa_flatter') },
      { line: 'alan_ask_rafa_island', once: true, run: async () => { await say('rafa_island'); await T(900); await say('rafa_island_2', 'alan_rafa_island', 'rafa_island_3', 'alan_rafa_island_2', 'yeray_bar_3'); } },
      { line: 'alan_ask_rafa_draw', once: true, when: () => !G.has('napkin'), run: async () => {
        await say('rafa_draw_1'); S.sfx('pencil_scribble', 0.5);
        await say('yeray_bar_1', 'rafa_draw_2'); await T(1200);
        S.give('napkin'); await say('alan_rafa_napkin_0', 'alan_rafa_napkin', 'rafa_draw_3', 'yeray_bar_2');
        // someone at the tables calls him: he goes up the bar, a hand on Alan's shoulder as he passes
        const r = G.npc('rafa');
        if (r) await Promise.race([r.walkTo(260, 610), T(window.FAST ? 50 : 3000)]);
        await say('alan_rafa_touch');
        if (r) await Promise.race([r.walkTo(520, 610), T(window.FAST ? 50 : 3000)]);
      } },
      { line: 'alan_ask_rafa_another', run: async () => { S.sfx('pour', 0.5); await S.posed('drink', () => say('rafa_another')); f.rums = (f.rums || 1) + 1; } },
      { line: 'alan_bye_rafa', bye: true, run: () => say('rafa_bye') },
    ]);
  };
  // the boy at the end of the bar tells the truth to a man too busy to hear it
  S.talkYerayBar = async function () {
    const f = F();
    if (f.yeray_talked) return say('alan_yeray_1', 'yeray_bar_4');
    f.yeray_talked = true;
    await say('alan_yeray_1', 'yeray_bar_4');
    await T(900);   // (he goes back to talking to his glass, as if Alan had never asked)
    await say('yeray_bar_5', 'yeray_bar_6', 'alan_yeray_2');
  };
  // two o'clock: the chairs on the tables, "Me too", the studio upstairs, and the question. Both answers are "No."
  S.rafaQuestion = async function () {
    const f = F();
    if (f.rafa_night) return;
    if (!f.yeray_left) await S.yerayLeaves();
    // (2026-10-31, less narrator: Rafa puts the last chair up and comes round the bar to stand close to him; the quiet is
    // a pause; of Alan's thoughts the narrator keeps only the two rules, and the rest he thinks himself)
    S.sfx('chair_scrape', 0.5);
    await say('alan_leave_3');
    const r = G.npc('rafa'), p = G.player;
    if (r) await Promise.race([r.walkTo(Math.max(300, p.x - 110), p.y - 5), T(window.FAST ? 50 : 4000)]);
    await say('alan_stay_3', 'rafa_closing', 'rafa_upstairs');
    await T(1200);
    await say('rafa_someone');
    await T(1800);
    await say('narr_q_5', 'narr_q_6', 'alan_q_1');
    await G.dialog([
      { line: 'alan_someone_no', run: async () => { f.lie = 'no'; await T(900); await say('alan_someone_no2'); }, bye: true },
      { line: 'alan_someone_no2', label: '…No.', run: async () => { f.lie = 'no2'; await T(900); await say('alan_someone_no'); }, bye: true },
    ]);
    f.rafa_night = true;
    await T(1800);   // (Rafa looks at him a long moment, the way he looked at Yeray; then he takes his hand, and the stairs)
    if (r) { r.walkTo(260, 610); await Promise.race([p.walkTo(340, 650), T(window.FAST ? 50 : 4000)]); }
    S.sfx('stairs', 0.5);
    // the studio under the roof; Santa Ana strikes three (the still shows it: one line)
    const night = async () => {
      await T(2500);
      S.sfx('church_bells_distant', 0.4); await T(1500);
      await say('narr_rafa_night_6'); S.sfx('bell_hum_soft', 0.3);
      await T(2000);
    };
    if (!S.discreet()) await S.paint('still_rafa_night', night, { zoom: [1.0, 1.1] });
    else { await G.fade(true); await night(); }
    G.endStill();
    await S.startSat();
  };

})();
