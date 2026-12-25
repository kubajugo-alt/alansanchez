// Chapter IV — The Founders' Blood: shop (genealogy), Cais do Sodré, the Maria Fé.
(function () {
  const { G, F, say, ROOMS, posed, joke, give, sfx } = window.S;
  let chimeN = 0; const clock = t => { F().harbour = F().clock = t; G.setClock(t); sfx('harbour_chime', 0.45, [1, 0.97, 1.03, 0.95][chimeN++ % 4]); };

  S.ch4Start = async function () {
    const ines = G.npc('ines'); if (ines) ines.pose = null;
    await say('ines_genealogy');
    await G.closeup(S.genealogyPages());
    await joke('alan_genealogy');
    await say('alan_let_him_sleep'); // no joke, no score
    await posed('read', () => say('alan_read_coutinho'));
    F().genealogy_read = true;
    if (F().saw_jc_clock) { await say('alan_jc_click', 'ines_time'); if (F().met_celeste) await say('alan_celeste_sweaters'); }
    else await say('alan_jc_unknown');
    await say('ines_kettle', 'alan_ledger_with_ines');
    await say('alan_thanks_ines', 'ines_worried');
    await say('ines_later'); // she's found something about Lacerda's father: it comes back in the cistern
    G.setClock('17:20'); F().clock = '17:20'; // Inês: "It's twenty past five" (the map's clock with it)
    G.autosave(); // a reload after this point must still find the quay open
  };

  // ================================================================ CAIS DO SODRÉ
  const DIAL = new Image(); DIAL.src = 'art/layers/cais_dial.webp'; // the middle of the harbour clock's face without its painted hands
  S.harbourClock = function (g) {
    if (!DIAL.complete || !DIAL.naturalWidth) return;
    const [hh, mm] = String(F().harbour || F().clock || '17:20').split(':').map(Number), x = 274.8, y = 119.3;
    g.save(); g.drawImage(DIAL, x - 24.75, y - 24.75, 49.5, 49.5); g.translate(x, y); g.lineCap = 'round'; g.strokeStyle = g.fillStyle = 'rgba(30,24,26,0.95)';
    const hand = (a, len, w) => { g.save(); g.rotate(a * Math.PI * 2); g.beginPath(); g.moveTo(-w, 4); g.lineTo(-w * 0.8, -len * 0.62); g.lineTo(-w * 1.7, -len * 0.74); g.lineTo(0, -len); g.lineTo(w * 1.7, -len * 0.74); g.lineTo(w * 0.8, -len * 0.62); g.lineTo(w, 4); g.closePath(); g.fill(); g.restore(); };
    hand((hh % 12 + mm / 60) / 12, 16, 1.05); hand(mm / 60, 25, 0.8);
    g.beginPath(); g.arc(0, 0, 2.1, 0, 7); g.fill(); g.restore();
  };
  ROOMS.cais = {
    name: 'Cais do Sodré', bg: 'cais', music: () => F().ze_saved ? { id: 'quay_cais_do_sodre', vol: 'low' } : 'quay_cais_do_sodre', // after 18:25, low ambience: 'harbour', floor: 'cobble',
    fog: 0.34, fogRGB: '200,205,210',
    // clear of the crate stack, and of the fishwife's stool, the big bollard and the menders' crates: round the front of them
    walk: [[150, 462], [500, 456], [522, 466], [522, 598], [548, 606], [620, 606], [620, 640], [548, 640], [548, 713], [960, 713], [960, 652], [1119, 720], [0, 720], [0, 604], [150, 596]], // (down to the frame's edge, so the strip in front of the menders is wide enough to walk)
    scale: [460, 222, 716, 420],
    light: { ambient: 'rgb(170,175,185)', base: 0.78 },
    lights: [
      { x: 373, y: 203, rgb: '255,190,110', kind: 'gas', seed: 3, glow: 90, ga: 0.35, power: 0.45, reach: 700, floor: [373, 470], height: 380 },
      { x: 474, y: 299, rgb: '255,190,110', kind: 'gas', seed: 7, glow: 60, ga: 0.3, power: 0.3, reach: 500, floor: [474, 470], height: 260 },
      { x: 273, y: 122, rgb: '255,235,190', glow: 50, ga: 0.18, power: 0.12, reach: 500, shadow: false },
    ],
    entries: { default: [140, 640, 'e'], map: [140, 640, 'e'],
      get boat() { return [1000, 702, F().ze_romance && !F().celeste_after ? 'e' : 'w']; } }, // after Zé's boat he comes up facing the river (S.quayGuilt)
    anim(g, t) {
      if (!S.seaOn('cais')) FX.water(g, t, 700, 560, 580, 160, '200,210,220'); // (the river's shimmer: only while there's no water loop, js/story/sea.js)
      for (let i = 0; i < 4; i++) FX.wisps(g, t + i * 2.2, 760 + i * 130, 600, { n: 3, rise: 40, spread: 70, rgb: '215,220,228', a: 0.05, size: 60, speed: 0.05 });
      FX.birds(g, t, { y0: 80, y1: 200, n: 3, period: 15, color: 'rgba(230,232,235,0.8)', size: 11 });
      g.save(); g.globalAlpha = 0.35; g.beginPath(); g.rect(330, 470, 100, 140); g.clip(); FX.water(g, t * 0.5, 330, 470, 100, 140, '255,200,130'); g.restore(); // lamp light shivering on the wet cobbles
    },
    // the near boat bobs and rolls a little (scripts/repaint_install.py)
    layers: [
      { img: 'cais_boats_under', x: 862, y: 272, k: 0.5 },
      { img: 'cais_boats', x: 868, y: 278, k: 0.5, pivot: [1040, 580], bob: t => 1.5 * Math.sin(t * 0.9), swing: t => 0.3 * Math.sin(t * 0.9 + 0.8) },
    ],
    animBack(g, t) {
      const im = G.bgImage(), sea = S.seaLoop(g, 'cais'); // the river's loop, if it has one (js/story/sea.js); else the canvas ripple below
      S.harbourClock(g); S.clockSeconds(g, t, [[274.8, 119.3, 34]]); // the harbour clock tells the story's time (its painted hands are under a clean dial)
      FX.breathe(g, im, [678, 448, 68, 52], t, 0.02, 3.1); FX.breathe(g, im, [532, 404, 42, 42], t, 0.02, 2.6); // the two gulls perched on the quay
      if (!sea) { g.save(); g.beginPath(); g.moveTo(1000, 560); g.lineTo(1280, 540); g.lineTo(1280, 720); g.lineTo(1130, 720); g.closePath(); g.clip(); FX.ripple(g, im, [990, 560, 290, 160], t, 2, 0.3); g.restore(); } // the boats' reflections
    },
    layers: [{ img: 'cais_hook', x: 152, y: 298, k: 0.5, when: () => !!S.quayCall }], // its receiver is in Alan's hand (S.quayPhone)
    // street furniture on the promenade, each hiding whoever walks behind it
    occluders: [
      { y: 500, polys: [[[117, 284], [124, 263], [150, 250], [180, 252], [200, 264], [202, 276], [181, 366], [150, 369], [150, 481], [165, 486], [165, 493], [148, 498], [118, 490], [133, 480], [133, 369], [118, 366]]] }, // the public telephone, on its post
      { y: 550, polys: [[[266, 220], [292, 220], [292, 420], [312, 480], [312, 552], [248, 552], [248, 480], [266, 420]]] }, // harbour clock post
      { y: 468, polys: [[[373, 225], [386, 225], [386, 400], [394, 440], [394, 468], [362, 468], [362, 440], [372, 400]]] },            // gas lamp
      { y: 469, polys: [[[316, 424], [366, 424], [366, 470], [316, 470]]] },                                 // crate
      { y: 468, polys: [[[459, 395], [491, 395], [493, 468], [457, 468]]] },                                 // small bollard
      { y: 522, polys: [[[528, 436], [560, 436], [562, 522], [522, 522], [522, 470]]] },                       // gull bollard
      { y: 628, polys: [[[680, 446], [745, 446], [745, 500], [752, 505], [748, 540], [752, 600], [758, 625], [740, 632], [668, 632], [662, 622], [668, 595], [672, 540], [665, 505], [680, 498]]] }, // big bollard
    ],
    // the cord from the public telephone to the receiver at Alan's ear
    animFg(g) { if (S.quayCall && G.player.pose === 'phone') { g.save(); const c = g.createLinearGradient(166, 0, 208, 0); c.addColorStop(0, 'rgb(98,98,102)'); c.addColorStop(0.5, 'rgb(52,48,48)'); c.addColorStop(1, 'rgb(36,31,29)'); g.strokeStyle = c; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(166, 385.5); g.bezierCurveTo(178, 391, 196, 388, 209, 366); g.stroke(); g.restore(); } },
    npcs: [
      { id: 'celeste', x: 360, y: 556, dir: 'w', set: 'basket', fixedDir: true, at: [235, 606], face: 'e', name: 'Dona Celeste', look: 'narr_look_celeste', talk: () => S.talkCelesteQuay(),
        items: { tidecard: () => say('celeste_hint_ze'), any: 'alan_fail_06' } },
    ],
    ambient: [
      { id: 'npc_mender1', at: [566, 712], face: 'e', poses: { turned: 'npc_mender1_turned' }, name: 'Fisherman mending nets', frames: ['npc_mender1', 'npc_mender1_b'], talkFrames: ['npc_mender1_talk', 'npc_mender1'], talk: () => F().ze_saved ? S.menderAfter(1) : S.chat('chat_mender1', ['mender1_talk_1'], ['mender1_talk_2'])(), x: 650, y: 712, h: 290, look: 'alan_npc_menders', variantHold: [2.4, 3.6] },
      { id: 'npc_mender2', dir: 'w', at: [744, 722], name: 'Fisherman mending nets', frames: ['npc_mender2', 'npc_mender2_b'], idleHold: [5, 11], variantHold: [2, 4], talkFrames: ['npc_mender2_talk', 'npc_mender2'], talk: () => F().ze_saved ? S.menderAfter(2) : S.chat('chat_mender2', ['mender2_talk_1', 'alan_mender2_1'], ['mender2_talk_2'])(), x: 835, y: 714, h: 292, look: 'alan_npc_menders' },
      { id: 'npc_fish', name: 'Fishwife', frames: ['npc_fish', 'npc_fish_b'], talkFrames: ['npc_fish_b', 'npc_fish'], talk: () => S.fishTalk(), x: 485, y: 592, h: 282, at: [598, 624], face: 'w', look: 'alan_npc_fish' }, // past the right end of her stall, across the crate from her
    ],
    hotspots: [
      { name: 'Harbour clock', rect: [224, 30, 96, 525], look: 'narr_look_harbourclock' },
      { name: 'Public telephone', rect: [112, 246, 94, 252], at: [230, 520], face: 'w', look: 'narr_look_phonebox', use: () => S.quayPhone(), items: { vasco_card: () => S.quayPhone() } },
      { name: 'Crates', rect: [0, 395, 160, 213], look: 'narr_look_crates' },
      { name: 'Gulls', rect: [500, 400, 260, 130], look: 'alan_npc_gulls' },
      { name: 'Fishing boats', rect: [555, 280, 690, 340], at: [1000, 702], face: 'e', look: 'narr_look_boats', exit: 'boat', entry: 'cais', locked: () => F().ze_saved },
      { name: 'Way out', rect: [0, 660, 60, 56], at: [30, 690], exit: 'map', entry: 'cais', locked: () => F().ch === 4 && !F().ch4_done, lockedLine: () => F().ze_saved ? 'alan_ring_first' : 'celeste_hint_boat' },
    ],
    async enter(entry) {
      if (F().ch >= 4) await S.ensureTideCard();
      if (!F().cais_entered) { F().cais_entered = true; clock('17:40'); await joke('alan_enter_cais'); await say('celeste_quay_hello'); }
      else if (F().ze_saved && !F().celeste_after) await S.quayBack();
    },
  };
  // off the boat, alone on the quay for a moment, before Celeste has seen him: it isn't fun he wants any more, it's somebody to
  // come home to, and who. He feels bad about it, but he owes Vasco no confession yet: they barely know each other (the user, 25 December 2026)
  S.quayGuilt = async function () {
    const T = ms => G.wait(window.FAST ? 20 : ms);
    G.player.dir = 'e'; // to the river, his back to the quay; Celeste turns him round
    await T(500); await say('alan_rom_tell'); await T(700);
    await say('alan_quay_vasco'); await T(500);
    await say('alan_quay_sanches'); await T(400);
    await say('alan_rom_guilt'); await T(600);
  };
  // the quay after Zé's boat, once
  S.quayBack = async function () {
    if (F().celeste_after) return;
    const T = ms => G.wait(window.FAST ? 20 : ms);
    F().celeste_after = true; const heard = F().quay_heard;
    if (F().ze_romance) await S.quayGuilt();
    // (her voice first, then he turns)
    if (F().ze_romance) T(700).then(() => { G.player.dir = 'w'; });
    await say(heard ? 'celeste_heard_hello' : 'celeste_after_hello', 'alan_after_celeste', heard ? 'celeste_heard_laugh' : 'celeste_after_laugh', 'celeste_hint_phone');
  };
  // Rosa sells loud and gossips louder; the old mender is the one who stops her.
  // Her dig about Alan's Thursdays only comes once the whole quay has heard Zé's boat (ze_romance, set in the cabin)
  // the quay after Zé's boat: something else for every further try, then round again (what they heard, only if there was
  // anything to hear: not in Discreet)
  S.quayMore = (who, list) => { const k = 'more_' + who, n = F()[k] || 0; F()[k] = n + 1; return say(...list[n % list.length]); };
  S.menderAfter = n => {
    const heard = F().quay_heard, k = 'mender' + n + '_after_said';
    if (!F()[k]) { F()[k] = true; return say(n === 1 ? (heard ? 'mender1_heard' : 'mender1_after') : heard ? 'mender2_heard' : 'mender2_after'); }
    return n === 1 ? S.quayMore('m1', heard ? [['mender1_more_1'], ['mender1_more_2']] : [['mender1_more_1']])
      : S.quayMore('m2', heard ? [['mender2_more_1', 'alan_mender2_more'], ['mender2_more_2']] : [['mender2_more_2']]);
  };
  // Zé in his cabin afterwards (the first is for the bench: once)
  S.zeAfter = () => {
    if (S.discreet()) return S.quayMore('ze_d', [['ze_post_2', 'alan_post_2'], ['ze_post_5']]);
    const L = [['ze_post_1', 'alan_post_1'], ['ze_post_2', 'alan_post_2'], ['ze_post_3', 'alan_post_3'], ['ze_post_4', 'alan_post_4', 'ze_post_4b'], ['ze_post_5'], ['ze_post_6']];
    const n = F().more_ze || 0; F().more_ze = n + 1; return say(...(n < L.length ? L[n] : L[1 + (n - L.length) % (L.length - 1)]));
  };
  S.fishTalk = async function () {
    if (!F().ze_romance) {
      if (F().chat_fish) return say('fish_talk_3');
      F().chat_fish = true;
      return say('fish_talk_1', 'alan_fish_1', 'fish_talk_2');
    }
    if (F().fish_remark) return S.quayMore('fish', F().quay_heard ? [['fish_more_1', 'alan_fish_more_1', 'fish_more_1b'], ['fish_more_2'], ['fish_more_3']] : [['fish_more_3']]);
    // "browsing again" only if he told her he was browsing
    if (F().quay_heard) await say(F().chat_fish ? 'fish_heard' : 'fish_heard_first', 'alan_after_fish', 'fish_heard_ouch');
    else await say(F().chat_fish ? 'fish_after' : 'fish_after_first', 'alan_after_fish');
    F().fish_remark = true;
    const p = G.player;
    await say('fish_remark');
    await G.wait(window.FAST ? 20 : 600);
    const m = G.npc('npc_mender1');
    if (m) m.pose = 'turned'; // he turns his head to scold her (only the head: he stays on his crate, the net in his lap)
    await G.wait(window.FAST ? 20 : 350);
    await say('mender1_shush');
    if (m) m.pose = null;
    await say('fish_huff');
    await G.wait(window.FAST ? 20 : 900);
    if (m) { window.Engine.lastPartner = m; p.dir = m.x > p.x ? 'e' : 'w'; } // (his thanks are for the old man, not for her)
    await say('alan_mender1_thanks', 'mender1_nothing');
  };
  S.talkCelesteQuay = async function () {
    // after the Maria Fé: the whole quay saw that boat rock, and Celeste is enjoying it
    if (F().ze_saved) {
      if (!F().celeste_after) { F().celeste_after = true; await say(F().quay_heard ? 'celeste_heard_hello' : 'celeste_after_hello', 'alan_after_celeste', F().quay_heard ? 'celeste_heard_laugh' : 'celeste_after_laugh'); }
      return G.dialog([
        { line: 'alan_ask_ze_ok', once: true, run: () => say(F().quay_heard ? 'celeste_heard_ze' : 'celeste_after_ze', 'alan_after_ze') },
        { label: 'What now?', run: () => say(S.quayHint()) },
        { label: 'Goodbye.', bye: true, run: () => say('celeste_quay_bye') },
      ]);
    }
    await G.dialog([
      { line: 'alan_ask_ze', once: true, run: () => say('celeste_ze', 'gag_celeste_quay', 'gag_alan_celeste_quay') },
      { line: 'alan_ask_boat', once: true, run: () => say('celeste_boat') },
      { line: 'alan_ask_wake', when: () => F().knocked, run: async () => { await say('celeste_wake'); F().wake_rule = true; } },
      { label: 'What now?', run: () => say(S.quayHint()) },
      { label: 'Goodbye.', bye: true, run: () => say('celeste_quay_bye') },
    ]);
  };
  S.quayHint = () => !F().knocked ? 'celeste_hint_boat' : !F().ze_awake ? (F().knot_tried ? 'celeste_hint_knot' : 'celeste_hint_wake') : !F().ze_believes ? 'celeste_hint_ze' : !F().ze_saved ? 'celeste_hint_tile' : 'celeste_hint_phone';
  S.quayPhone = async function () {
    if (!F().ze_saved) return say('alan_phone_cais_early');
    if (F().rang_shop) return S.done();
    F().rang_shop = true;
    S.quayCall = true;
    await posed('phone', async () => {
      sfx('payphone_coins');
      sfx('phone_dial_long');
      await G.wait(window.FAST ? 20 : 2600);
      sfx('ringout', 0.35);
      await G.wait(window.FAST ? 20 : 4500);
      await say('alan_ringout');
    });
    S.quayCall = false;
    await S.ch4End();
  };

  // ================================================================ THE MARIA FÉ (deck)
  const PULL_AT = [290, 680]; // Alan's feet when hauling the mooring line: his fists sit on the painted rope
  ROOMS.boat = {
    name: 'The Maria Fé', bg: 'boat', music: 'ze_boat_deck', // the race to 18:25 ambience: 'boat', floor: 'wood',
    layers: [{ img: 'boat_noline', x: 0, y: 0, full: true, when: () => F().line_free || F().ze_awake }],
    occluders: [
      { y: 628, polys: [[[1070, 470], [1120, 455], [1165, 470], [1178, 530], [1172, 600], [1160, 618], [1100, 628], [1040, 640], [1012, 636], [1030, 610], [1062, 560]]] }, // orange float in its net
      { y: 644, polys: [[[1170, 480], [1280, 478], [1280, 644], [1180, 644], [1175, 600]]] },                          // basket
      { y: 694, polys: [[[1206, 580], [1280, 560], [1280, 700], [1220, 694]]] },                                       // green float
    ],
    fog: 0.3, fogRGB: '200,205,210',
    walk: [[312, 612], [1060, 606], [1230, 716], [218, 716]], // inside her rail, in front of the hatch, clear of the baskets
    scale: [578, 400, 716, 470],
    light: { ambient: 'rgb(165,170,180)', base: 0.78 },
    lights: [
      { x: 1184, y: 267, rgb: '255,190,110', kind: 'flame', seed: 2, glow: 80, ga: 0.35, power: 0.5, reach: 700, floor: [1150, 600], height: 300 },
      { x: 600, y: 80, rgb: '210,215,222', power: 0.22, reach: 1200, rim: 0.3, shadow: 0.35, floor: [600, 500], height: 900 },
    ],
    entries: { default: [335, 660, 'e'], cais: [335, 660, 'e'], cabin: [560, 620, 's'] },
    // the whole deck rocks gently at its mooring
    sway: t => Math.sin(t * 0.7) * 0.004 + Math.sin(t * 0.31 + 1) * 0.0015, // the deck on a slow swell
    anim(g, t) {
      const sea = S.seaOn('boat'); // (the river's canvas shimmer only while there's no water loop, js/story/sea.js)
      if (!sea) FX.water(g, t, 0, 300, 300, 200, '200,210,220');
      S.drawRope(g, t);
      FX.birds(g, t + 5, { y0: 40, y1: 160, n: 2, period: 17, color: 'rgba(225,228,232,0.7)', size: 10 });
      for (let i = 0; i < 3; i++) FX.wisps(g, t + i * 3, 60 + i * 110, 420, { n: 3, rise: 40, spread: 60, rgb: '215,220,228', a: 0.05, size: 55, speed: 0.05 });
      FX.glow(g, 786 + Math.sin(t * 0.7) * 7, 444, 9, '255,240,210', 0.16); // the porthole catching the light as she rolls
      FX.drips(g, t, [[770, 362, 252, 5.3], [880, 352, 236, 7.1]], '200,210,220'); // drips off the boom onto the hatch
      if (!sea) { g.save(); g.beginPath(); g.moveTo(0, 460); g.lineTo(230, 460); g.lineTo(0, 630); g.closePath(); g.clip(); FX.water(g, t * 0.9, 0, 460, 230, 170, '190,200,210'); g.restore(); } // water under the neighbouring hull
    },
    animBack(g, t) { S.seaLoop(g, 'boat'); FX.flame(g, t, 1186, 292, 14, 2); }, // the river's loop, if it has one (js/story/sea.js); the lantern
    npcs: [
      { id: 'ze', x: 900, y: 618, dir: 'w', name: 'Zé Coutinho', when: () => F().ze_awake && !F().ze_in_cabin, look: 'narr_look_ze', talk: () => S.talkZe(),
        items: { tidecard: () => S.zeCard(), file55: () => say('ze_file'), any: 'alan_fail_ze_item' } },
    ],
    hotspots: [
      { name: 'Hatch', rect: [437, 341, 256, 235], at: [560, 625], face: 'n',
        look: () => say(F().ze_awake ? 'narr_look_cabin' : 'narr_look_hatch'),
        use: async () => {
          if (F().ze_awake) { if (!F().ze_believes) return say('ze_ten'); return G.goRoom('cabin', 'boat'); }
          sfx('knock'); await G.wait(window.FAST ? 20 : 600); sfx('snore'); F().knocked = true; await say('alan_knock');
        },
        get talk() { return F().ze_awake ? null : async () => { F().knocked = true; await say('alan_shout'); sfx('snore'); }; } },
      { name: 'Porthole', rect: [747, 416, 85, 75], at: [790, 620], face: 'n', look: async () => {
        if (F().ze_awake) return say('narr_look_porthole_empty');
        await S.showPorthole();
        await say('narr_look_porthole');
      } }, // once Zé is up, the bunk is empty
      { name: 'Mooring line', rect: [0, 341, 280, 200], at: PULL_AT, face: 'w', look: () => say(F().knocked && !F().ze_awake ? 'narr_look_line_2' : 'narr_look_line'),
        use: () => S.mooring(), take: () => S.mooring() },
      { name: "Ship's bell", rect: [855, 238, 40, 46], get at() { return F().ze_awake && !F().ze_in_cabin ? [795, 612] : [900, 610]; }, face: 'n', look: 'narr_look_shipbell', use: async () => { sfx('ship_bell', 0.8); await say('alan_ring_shipbell'); } }, // beside Zé when he stands under it, not inside him
      { name: 'Back to the quay', rect: [0, 540, 130, 176], at: [245, 700], exit: 'cais', entry: 'boat' },
    ],
    async enter() {
      if (F().ch >= 4) await S.ensureTideCard();
      if (!F().crossed) {
        F().crossed = true;
        const p = G.player; p.pose = 'wobble'; sfx('boat_creak');
        await joke('alan_sea_legs'); p.pose = null;
        clock('18:05');
      }
    },
  };
  // the mooring line: from the next boat (off the left edge) to the bollard; once
  // freed it slips off the coil and sags into the river
  let ropeT0 = 0;
  S.drawRope = function (g, t) {
    if (!(F().line_free || F().ze_awake)) return;
    const k = ropeT0 ? Math.min(1, (performance.now() - ropeT0) / 1400) : 1, e = 1 - Math.pow(1 - k, 3);
    const sway = Math.sin(t * 0.9) * 4;
    const A = [-6, 341], B = [206 - 70 * e, 479 + 52 * e + sway * e], C = [100 - 10 * e, 412 + 150 * e + sway];
    g.save(); g.lineCap = 'round';
    const path = () => { g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(C[0], C[1], B[0], B[1]); };
    g.strokeStyle = '#4a3b26'; g.lineWidth = 10; path(); g.stroke();
    g.strokeStyle = '#8a7350'; g.lineWidth = 7; path(); g.stroke();
    g.strokeStyle = 'rgba(40,30,18,0.8)'; g.lineWidth = 7; g.setLineDash([3, 6]); g.lineDashOffset = -k * 30; path(); g.stroke(); g.setLineDash([]);
    // where it lies in the water, the river closes over it
    g.beginPath(); g.rect(0, 494, 280, 70); g.clip();
    g.strokeStyle = 'rgba(58,64,70,0.72)'; g.lineWidth = 12; path(); g.stroke();
    g.restore();
  };
  S.mooring = async function () {
    if (F().ze_awake) return S.done();
    if (!F().wake_rule && !F().knocked) return say('narr_look_line');
    const p = G.player;
    // the line is the painted one: he stands where both fists close on it, and hauls
    p.x = PULL_AT[0]; p.y = PULL_AT[1]; p.dir = 'w';
    p.pose = F().knot_tried ? 'untie' : 'pull'; // the successful haul has its own frame once approved (poses.untie)
    if (!F().knot_tried) {
      F().knot_tried = true; await G.wait(window.FAST ? 20 : 900); p.pose = null;
      await say('alan_knot_fail'); await say('celeste_knot'); return;
    }
    await G.wait(window.FAST ? 20 : 900); p.pose = null;
    F().line_free = true; ropeT0 = performance.now(); sfx('mooring');
    // Zé, before he bursts out: he isn't one of the room's people until he wakes, so his paintings may have been let go
    const E = window.Engine, zeArt = E.ensure && !window.FAST ? E.ensure(Object.keys(window.SPRITES).filter(k => /^ze(_burst|_talk2?|_walk6_.*|_lu_(talk|burst)_.*)?$/.test(k)).map(k => 'spr:' + k)) : null;
    await G.wait(window.FAST ? 20 : 1500); await zeArt; sfx('boat_creak', 0.8);
    await joke('alan_untied');
    await G.wait(window.FAST ? 20 : 400); sfx('hatch_slam');
    F().ze_awake = true; G.refreshNpcs();
    // he bursts out of the hatch itself, then goes to stand under his bell
    const ze = G.npc('ze'); ze.x = 640; ze.y = 612; ze.dir = 'w'; p.dir = 'e';
    if (!window.FAST) await S.upHatch(ze, 640, 612);
    ze.pose = 'burst';
    await say('ze_ten'); ze.pose = null;
    await say('ze_who', 'alan_tide_sense');
    ze.walkTo(900, 618).then(() => { ze.dir = 'w'; });
  };
  S.talkZe = async function () {
    await G.dialog([
      { line: 'alan_danger', once: true, run: () => say('ze_fromyou') },
      { line: 'alan_show_card', silent: true, when: () => G.has('tidecard') && !F().ze_believes, run: () => S.zeCard(), bye: true },
      { line: 'alan_ask_ze_tile', when: () => F().ze_believes, run: async () => { await say('ze_tile', 'ze_cabin'); } },
      { label: 'Show me the cabin.', when: () => F().ze_believes, bye: true, run: () => S.toCabin() },
      { label: 'Goodbye.', bye: true },
    ]);
  };
  S.zeCard = async function () {
    if (F().ze_believes) return say('ze_cabin');
    await say('alan_show_card');
    F().ze_believes = true;
    await S.readTideCard();
    await say('ze_card', 'ze_turning', 'alan_ask_ze_tile', 'ze_tile', 'ze_cabin');
    clock('18:20');
    { const z = G.npc('ze'); if (z) z.set = 'calm'; }
    await S.toCabin();
  };
  S.toCabin = async function () {
    const ze = G.npc('ze');
    if (ze) {
      if (!window.FAST && G.player.x < 740) { await G.player.walkTo(760, 690); G.player.dir = 'w'; } // out of Zé's way to the hatch, watching him go by
      await S.downHatch(ze, { leaveOpen: true }); // he lifts the lids, and down the ladder
    }
    await G.goRoom('cabin', 'boat', { sound: null });
  };

  // ================================================================ THE CABIN
  ROOMS.cabin = {
    door: 'hatch_ladder', // the sound between rooms (engine/rooms.js passSound)
    name: 'The cabin', bg: 'cabin',
    // below decks, the same swell, gentler; with the hatch shut on them she heaves, and heels when it slams
    sway: t => Math.sin(t * 0.7) * 0.0025 + Math.sin(t * 0.31 + 1) * 0.001 + S.shutK * Math.sin(t * 1.15) * 0.0045 + lurch(0.02, 0.7, 3.1),
    shake: t => S.shakeAt(t), // (S.quake, js/story/ch5.js)
    layers: [{ img: 'cabin_notile', x: 0, y: 0, full: true, when: () => F().ze_saved || F().tile_held },
      { img: 'cabin_belltile', x: 1101, y: 487, k: 0.5, when: () => !F().ze_saved && !F().tile_held }, // the tile's own drawing, a bell in the waves, on the painted tile
      // the lantern swings against the roll, its flame with it (scripts/repaint_install.py)
      { img: 'cabin_lantern_under', x: 190, y: 152, k: 0.5 },
      { img: 'cabin_lantern', x: 197, y: 160, k: 0.5, pivot: [221, 163], swing: t => -2 * Math.sin(t * 0.7) - S.shutK * 4.5 * Math.sin(t * 1.9) + lurch(15, 0.55, 3.7), over: (g, t) => FX.flame(g, t, 221, 234, 10, 4) },
      { img: 'cabin_nohammer', x: 8, y: 377, k: 0.5, when: () => mallet }, // the bench without the mallet, while it's in Alan's hands
      { img: 'cabin_hatch', x: 420, y: 64, k: 0.5, when: () => false }], // the hatch's two boards (drawn by S.drawHatchShut)
    animFg(g, t) {
      if (S.zeHeap && S.zeHeap.im.complete) { const o = S.zeHeap; g.drawImage(o.im, o.x, o.y, o.w, o.h); } // his sweater where he let it fall (painted in this lamplight already)
      S.cabinSpill(g, t); // off the bunk into the cabin
      if (!S.strikeSettled()) S.drawStrike(g, t);
      S.drawWetDrips(g, t);
    },
    get grade() { return S.shutK > 0.01 ? `rgba(3,6,12,${(0.07 * S.shutK).toFixed(3)})` : null; }, // no daylight: the lantern alone
    animBack(g, t) {
      FX.sway(g, G.bgImage(), [738, 165, 122, 225], t * 0.44, 1.4, 0); // the oilskins swinging with the swell
      g.save(); g.beginPath(); g.arc(695, 206, 28, 0, 7); g.clip(); S.windowFog(g, t, [665, 176, 60, 60], '150,154,168', 0.2); g.restore(); // fog past the porthole
      duskSky(g); // the painting's openings are noon white: at this hour the fog is grey, as on the quay and on deck
      S.drawHatchShut(g);
    },
    music: () => F().ze_saved ? null : F().cabin_water ? FLOOD_MUSIC : { id: 'ze_boat_deck', lowpass: 900 }, ambience: 'boat', floor: 'wood', // the deck's music through the boards, then his mother's last night; Zé's scene has none
    occluders: [
      { y: 548, polys: [[[760, 387], [814, 387], [814, 548], [760, 548]]] },                                            // sea chest
      { y: 718, base: [[810, 583], [1000, 718]], polys: [[[810, 425], [840, 415], [1280, 300], [1280, 720], [1000, 720], [837, 585], [810, 585]]] }, // bunk
    ],
    walk: [[384, 522], [750, 522], [754, 600], [830, 600], [830, 716], [384, 716]], // not into the bedside chest or behind the bunk's head
    scale: [500, 330, 716, 420],
    light: { ambient: 'rgb(170,150,130)', base: 0.66, flickerShade: 0.25 },
    lights: [
      { x: 221, y: 226, rgb: '255,185,100', kind: 'flame', seed: 4, glow: 110, ga: 0.3, get power() { return 0.6 + 0.3 * S.shutK; }, reach: 800, floor: [213, 520], height: 300 },
      { x: 528, y: 80, rgb: '210,215,222', power: 0.25, reach: 700, rim: 0.5, floor: [528, 500], height: 400, level: () => 1 - 0.97 * S.shutK }, // hatch light
    ],
    entries: { default: [520, 620, 'e'], boat: [520, 620, 'e'] },
    anim(g, t) {
      S.cabinTick(t);
      if (S.strikeSettled()) S.drawStrike(g, t); // the pieces on the bench
      if (!(S.water.cabin > 0.02)) FX.drips(g, t, [[520, 560, 140, 6.2]], '190,200,210'); // rain dripping through the hatch
      else { const y = 600 - 330 * S.water.cabin; FX.drips(g, t, [[470, y, 140, 1.3], [528, y, 138, 0.9], [588, y, 140, 1.7]], '170,185,200'); } // the seams of the hatch, weeping
      if (!F().ze_saved) {
        // the puddle spreads uphill, and the tile glows faintly
        const k = Math.min(1, 0.4 + (t % 30) / 50);
        g.save(); g.globalAlpha = 0.35; g.fillStyle = '#0b1220'; g.beginPath(); g.ellipse(1135, 515, 90 * k, 26 * k, -0.1, 0, 7); g.fill(); g.restore();
        FX.glow(g, 1141, 505, 40, '120,180,255', 0.18 + 0.06 * Math.sin(t * 2));
      }
    },
    npcs: [
      { id: 'ze', x: 740, y: 640, dir: 'w', set: 'calm', name: 'Zé Coutinho', look: 'narr_look_ze', talk: () => F().ze_saved ? S.zeAfter() : say(F().tile_held ? 'ze_talk_flood' : 'ze_talk_bunk'), // ze_justdo answers alan_ask_tongue
        items: { sanches_fragment: () => S.fragmentToZe(), any: () => say(F().ze_saved ? 'alan_fail_09' : 'ze_talk_flood') } }, // after the romance he doesn't want Alan off his boat
    ],
    hotspots: [
      { name: 'Photograph', rect: [1067, 160, 64, 117], look: 'narr_look_maria' },
      { name: 'Tile on the bunk', rect: [1100, 480, 90, 50], at: [800, 650], face: 'e', when: () => !F().ze_saved && !F().tile_held, look: 'narr_look_bunktile',
        take: async () => { F().tile_held = true; give('bunktile'); await say('alan_take_tile'); },
        items: { sanches_fragment: 'alan_fragment_tile' } }, // never rung: nothing happens, nothing is used up
      { name: 'Hammer', rect: [22, 382, 142, 48], get at() { return BENCH_AT; }, face: 'w', look: 'narr_look_hammer',
        take: () => S.hammerTile(), use: () => S.hammerTile(), items: { bunktile: () => S.hammerTile(), tongue: () => S.breakTile() } },
      { name: 'Bunk', rect: [832, 340, 448, 380], look: () => say(F().ze_saved ? 'narr_look_cabin' : F().tile_held ? 'alan_bunk_flood' : 'narr_look_bunktile'),
        items: { tongue: () => S.breakTile(), bunktile: () => say('alan_fail_04') } },
      { name: 'Ladder', rect: [437, 85, 182, 416], at: [528, 560], face: 'n', when: () => !S.cabinShutNow(), exit: 'boat', entry: 'cabin' },
      { name: 'Ladder', rect: [437, 64, 182, 437], at: [528, 560], face: 'n', when: () => S.cabinShutNow(), look: 'ze_hatch_2', use: async () => { sfx('door_rattle', 0.7); await say('ze_hatch_2'); } }, // shut on them until the tile is broken
    ],
    self: { items: { tongue: () => S.breakTile() } },
    async enter() {
      if (!F().ze_in_cabin) { F().ze_in_cabin = true; }
      S.cabinRestore();
      S.romanceArt(); // the scene that follows, fetched from now on: nothing to wait for in the middle of it
    },
  };
  // ================================================================ THE CABIN FILLS
  // As they come down the hatch slams on them and the water that was in the tile comes up through the bunk: over the
  // boards, to the ankles, the knees, the thighs, the waist (js/story/water.js draws it). It climbs with time and with
  // every blow that fails, and stops just under the bench top and the bunk. It never drowns them: two things to do, and
  // starting again would only make the player hear it all twice; the hurry is Zé's. Breaking the tile lets it go.
  // F().cabin_water: the step it has reached (0: not yet begun); kept in the save.
  const LEVEL = [0, 0.13, 0.27, 0.39, 0.5], TOP = LEVEL.length - 1; // in figure heights
  const RISE_S = 42;                    // seconds of the player's own time between steps
  const BENCH_AT = [386, 532], ZE_AT = [690, 622], LADDER_AT = [528, 522];
  const FLOOD_MUSIC = { id: 'cold_open', vol: 'low' };
  S.cabinShutNow = () => !!F().cabin_water && !F().ze_saved;
  S.shutK = 0;                          // the hatch: 0 open, 1 shut
  let slamT = -99, riseT = 0, riseLast = 0, mallet = false;
  const lurch = (amp, damp, w) => { const a = performance.now() / 1000 - slamT; return a > 9 ? 0 : amp * Math.exp(-a * damp) * Math.sin(a * w); };
  const slide = (from, to, ms, fn) => { if (window.FAST) { fn(to); return Promise.resolve(); } const t0 = performance.now(); return new Promise(res => { const st = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(from + (to - from) * k); if (k < 1) requestAnimationFrame(st); else res(); }; st(); }); };
  // the bag and its label put away: a scene has begun
  S.putAway = function () {
    const E = window.Engine; E.selItem = null; E.renderInv(); E.invHover = false; if (E.hideHover) E.hideHover();
    const bar = document.getElementById('invbar'), hov = document.getElementById('hover');
    if (bar) bar.classList.remove('show', 'flash'); if (hov) hov.style.display = 'none';
  };
  // the paintings of the scene after the tile, fetched while the player is still busy with it (and kept in use, so memory
  // doesn't let go of them): no "Loading" in the middle of it
  let artT = 0;
  const ROMANCE = /^(ze_(dress|strip3|shirtless|suspenders|give|toss)|alan_(jacket|undress([1-4]|2a)|dress([1-4]|_final)|strike_table|mallet_up|mallet_down|ring|ring_ready))$|^alan_lu_ring_/;
  S.romanceArt = function () {
    const E = window.Engine, R = S.CHARS.alan.frames.pairRunIn || {}, Q = S.CHARS.alan.frames.pairRun || {};
    if (!E.want || window.FAST) return;
    artT = performance.now();
    const runs = [].concat(...Object.keys(R).filter(k => ROMANCE.test(k)).map(k => R[k]), ...Object.keys(Q).filter(k => k.split('>').every(x => ROMANCE.test(x))).map(k => Q[k]));
    const keys = Object.keys(window.SPRITES).filter(k => ROMANCE.test(k)).concat(runs).map(k => 'spr:' + k).concat(...['still_ze_kiss', 'still_ze_clothes', 'still_ze_cut_lantern', 'still_ze_cut_table', 'still_ze_cut_rings', 'still_ze_cut_women', 'still_ze_cut_gulls', 'still_ze_big', 'still_ze_proud', 'still_ze_mean', 'still_ze_look', 'still_ze_yes', 'still_ze_hold', 'still_ze_bunk', 'cais'].map(E.stillKeys));
    for (const k of keys.reverse()) if (E.IMG[k]) E.touchImg(k); else E.want(k, true);
  };

  // ---------------------------------------------------------------- the hatch
  const SKY = [[429, 72], [634, 72], [600, 138], [450, 138]];
  const trace = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };
  const openings = g => { trace(g, SKY); g.moveTo(724, 209); g.arc(695, 209, 29, 0, 7); };
  function duskSky(g) { g.save(); openings(g); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(122,125,140)'; g.fillRect(420, 60, 320, 190); g.restore(); }
  // the two boards coming together over the opening, and the daylight gone from round the ladder
  S.drawHatchShut = function (g) {
    const k = S.shutK, im = G.image('lay:cabin_hatch'); if (!(k > 0) || !im) return;
    const off = (1 - k) * 112, w = im.width / 2;
    g.save(); g.beginPath(); g.rect(415, 60, 230, 90); g.clip();
    for (const s of [0, 1]) { g.save(); g.beginPath(); g.rect(s ? 530 : 420 - off, 60, s ? 120 : 110 + off - off, 90); g.clip(); g.drawImage(im, s * w, 0, w, im.height, 420 + s * w / 2 + (s ? off : -off), 64, w / 2, im.height / 2); g.restore(); }
    g.restore();
    const d = k * k;
    g.save(); g.globalCompositeOperation = 'multiply';
    for (const [x, y, rx, ry, a] of [[530, 110, 215, 150, 0.5], [528, 330, 190, 230, 0.2], [530, 548, 190, 62, 0.4]]) {
      g.save(); g.translate(x, y); g.scale(rx, ry); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1), c = v => { const u = Math.round(255 * (1 - a * d * v)); return `rgb(${u},${u},${Math.min(255, u + 4)})`; };
      f.addColorStop(0, c(1)); f.addColorStop(0.55, c(0.75)); f.addColorStop(1, 'rgb(255,255,255)'); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore();
    }
    g.restore();
  };
  const slam = async () => { await slide(S.shutK, 1, 130, k => { S.shutK = k; }); sfx('hatch_slam', 1); slamT = performance.now() / 1000; S.quake(1.8); };

  // ---------------------------------------------------------------- the water coming off the bunk
  // from the soaked blanket's edge down over the side board, in ropes that break and join; it fails when the tile does
  let spill = 0;
  S.cabinSpill = function (g, t) {
    const want = S.cabinShutNow() && S.water.cabin > 0.004 ? 1 : 0; spill += (want - spill) * 0.04; if (spill < 0.02) return;
    const L = S.water.cabin || 0;
    g.save(); g.lineCap = 'round';
    // many thin strands, each barely there: together a moving sheet, darker than the blanket, the lantern caught in it
    for (let i = 0; i < 30; i++) {
      const r = (i * 0.618) % 1, r2 = (i * 0.755 + 0.3) % 1, x = 966 + r * 96, y = 540 + r * 66 + r2 * 16, foot = Math.min(720, 700 + (x - 1000) * 0.72 - L * 420); if (foot < y + 8) continue;
      const n = 0.5 + 0.5 * Math.sin(t * (1.3 + r2 * 2.2) + i * 1.9), bend = 5 * Math.sin(t * 1.1 + i * 2.7), lit = i % 4 === 0;
      const f = g.createLinearGradient(0, y, 0, foot), c = lit ? '168,160,146' : '58,68,80', a = (lit ? 0.10 + 0.16 * n : 0.16 + 0.14 * n) * spill;
      f.addColorStop(0, `rgba(${c},0)`); f.addColorStop(0.25, `rgba(${c},${a.toFixed(3)})`); f.addColorStop(1, `rgba(${c},${(a * 0.8).toFixed(3)})`);
      g.strokeStyle = f; g.lineWidth = lit ? 1.2 + r2 * 1.4 : 3 + r2 * 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 3 + bend * 0.4, (y + foot) / 2, x - 6 + bend, foot); g.stroke();
      if (lit) { const u = (t * (0.9 + r2 * 0.5) + r) % 1, py = y + (foot - y) * u; g.fillStyle = `rgba(214,204,184,${(0.4 * Math.sin(Math.PI * u) * spill).toFixed(3)})`; g.beginPath(); g.ellipse(x - 5 * u + bend * u, py, 1.3, 5 + 6 * u, 0, 0, 7); g.fill(); }
      if (i % 3 === 0) { const q = (t * 0.8 + r2) % 1; g.strokeStyle = `rgba(190,186,174,${(0.28 * (1 - q) * spill).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x - 6 + bend, foot, 3 + 16 * q, 1 + 4 * q, 0, 0, 7); g.stroke(); }
    }
    g.restore();
  };

  // ---------------------------------------------------------------- wet through
  // their clothes darkened up to where the water came, and dripping (E.skinTint, js/engine/actor.js: a painting is
  // changed before it is lit); not on the paintings of them undressed, or together
  let wetTo = { alan: 0, ze: 0 }, wetK = { alan: 0, ze: 0 }, wetVer = 2e9;
  const BARE = /undress|dress(\d|_final)|jacket|shirtless|strip|pair|ze_dress|ze_b(are|races)|ze_(un|dr)\d|suspenders/, wetCv = new WeakMap();
  S.soak = v => { wetTo = { alan: v, ze: v }; };
  S.dryOff = () => { wetTo = { alan: 0, ze: 0 }; };
  function wetTint(actor, key, im) {
    if (!E0.room || E0.room.id !== 'cabin' || !im || !im.width) return im;
    const who = actor === E0.player ? 'alan' : actor.id, k = Math.round((wetK[who] || 0) * 12) / 12; un = /^ze_(?:un(\d\d)|bare)/.exec(key); if (!(k > 0) || (BARE.test(key) && !un)) return im;
    const top = !un ? 1 : un[1] ? Math.max(0, Math.min(1, (36 - un[1]) / 9)) : 0; // Zé pulling his jumper off: his chest is dry, his oilskins stay wet
    const m = window.SPRITES[key]; if (!m) return im;
    const sig = (im._sig || '') + '|' + (im._v || 0) + '|' + k; let c = wetCv.get(im);
    if (c && c._wet === sig) return c;
    if (!c) { c = document.createElement('canvas'); wetCv.set(im, c); }
    if (c.width !== im.width || c.height !== im.height) { c.width = im.width; c.height = im.height; }
    const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0);
    const waist = m.fy - m.h * 0.57, line = m.fy - m.h * (top > 0 ? 0.66 : 0.57), f = x.createLinearGradient(0, line - 20, 0, line + 70); // (up to the chest: it splashed)
    f.addColorStop(0, 'rgba(7,13,24,0)'); f.addColorStop(1, `rgba(7,13,24,${(0.46 * k).toFixed(3)})`);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = f;
    if (top > 0 && top < 1) { x.globalAlpha = top; x.fillRect(0, line - 20, c.width, waist - line + 20); x.globalAlpha = 1; x.fillRect(0, waist, c.width, c.height); } else x.fillRect(0, line - 20, c.width, c.height);
    // the cloth shining where it clings: thin runs of lantern light
    for (let i = 0; i < 26; i++) { const u = (i * 0.618) % 1, y = (un ? waist : line) + 40 + ((i * 97) % 100) / 100 * m.h * (un ? 0.44 : 0.52), X = u * c.width; x.strokeStyle = `rgba(255,214,160,${(0.26 * k).toFixed(3)})`; x.lineWidth = 1.4 + i % 3; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + 3 - i % 7, y + 12, X + 1, y + 24 + i % 4 * 7); x.stroke(); }
    c._wet = sig; c._v = (wetVer += 1);
    return c;
  }
  const E0 = window.Engine; E0.skinTint = wetTint;
  S.drawWetDrips = function (g, t) {
    for (const [who, a] of [['alan', G.player], ['ze', G.npc('ze')]]) {
      wetK[who] += (wetTo[who] - wetK[who]) * 0.03; if (wetK[who] < 0.01 && !wetTo[who]) wetK[who] = 0;
      if (!a || !a.visible || a.pairKey || wetK[who] < 0.25 || (S.water.cabin || 0) > 0.06 || BARE.test(a.cur || '')) continue;
      const h = a.height(), D = [[-0.09, 0.46, 1.1], [0.05, 0.44, 0.8], [0.1, 0.5, 1.6], [-0.03, 0.12, 0.7]];
      FX.drips(g, t + (who === 'ze' ? 0.4 : 0), D.map(([dx, up, per]) => [a.x + dx * h, a.y - 2 + dx * 20, a.y - up * h, per / wetK[who]]), '170,184,198');
    }
  };

  // ---------------------------------------------------------------- the beats
  // Zé at the hatch: up the ladder, both hands on the boards, and it doesn't give
  async function zeShoves(n) {
    const ze = G.npc('ze'); if (!ze) return;
    ze.pose = null; if (!window.FAST) { ze.set = 'calm'; await ze.walkTo(600, 548); await ze.walkTo(...LADDER_AT); } // (walking: his own steps)
    const fixed = ze.def.fixedDir; ze.def.fixedDir = true; ze.dir = 'e'; ze.h = window.Engine.scaleAt(LADDER_AT[1]); ze.footRow = LADDER_AT[1];
    ze.crossFade(0.12); ze.pose = 'shove'; ze.x = LADDER_AT[0]; sfx('ladder_creak', 0.5);
    await slide(LADDER_AT[1], LADDER_AT[1] - 40, 340, y => { ze.y = y; });
    for (let i = 0; i < n; i++) {
      await T(i ? 260 : 120); await slide(LADDER_AT[1] - 40, LADDER_AT[1] - 54, 90, y => { ze.y = y; }); sfx('shutter_bang', 0.55, 0.8 + i * 0.07); S.quake(0.5);
      await T(240); await slide(LADDER_AT[1] - 54, LADDER_AT[1] - 40, 180, y => { ze.y = y; });
    }
    return async () => { // and down again, off it
      await slide(ze.y, LADDER_AT[1], 260, y => { ze.y = y; }); ze.def.fixedDir = fixed; ze.h = null; ze.footRow = null;
      ze.crossFade(0.12); ze.pose = null; if (!window.FAST) { ze.set = 'calm'; await ze.walkTo(...ZE_AT); } else { ze.x = ZE_AT[0]; ze.y = ZE_AT[1]; }
      ze.set = 'panic'; ze.dir = G.player.x > ze.x ? 'e' : 'w';
    };
  }
  S.cabinShut = async function () {
    if (F().cabin_water || F().ze_saved) return;
    const ze = G.npc('ze'), p = G.player;
    F().cabin_water = 1; riseT = 0; S.putAway(); S.romanceArt();
    sfx('timber_creak', 0.9); S.rumble(1.2); await T(900);
    await slam(); Sound.cue(FLOOD_MUSIC, { xf: 2 }); sfx('building_creak', 0.7);
    p.dir = 'e'; if (ze) ze.dir = 'w';
    await T(700);
    if (!window.FAST) p.walkTo(400, 640).then(() => { p.dir = 'e'; }); // out of his way
    const down = await zeShoves(2);
    await say('ze_hatch_1', 'alan_cabin_shut', 'ze_never');
    sfx('water_seep', 0.8); S.waterTo('cabin', 0.05, 2600);
    await G.say('narr_cabin_water', { offscreen: true });
    const rise = S.waterTo('cabin', LEVEL[1], 3600); sfx('water_rise', 0.6);
    if (down) await down();
    await say('ze_water_1'); await rise; await joke('alan_cabin_river');
    if (G.autosave) G.autosave();
  };
  // as it was left (a save made while the water was up): the hatch shut, the water at its step, Zé as he was. A loaded save
  // skips enter(), so the first frame drawn does it (S.cabinTick)
  let restored = null;
  S.cabinRestore = () => {
    const up = S.cabinShutNow(), ze = G.npc('ze'); restored = E0.state;
    S.shutK = up ? 1 : 0; S.water.cabin = up ? LEVEL[F().cabin_water] : 0; riseT = 0; mallet = false; strike = null; wetTo = { alan: 0, ze: 0 }; wetK = { alan: 0, ze: 0 };
    if (ze && up) { ze.set = 'panic'; ze.x = ZE_AT[0]; ze.y = ZE_AT[1]; }
  };
  const CRY = { 2: 'ze_rise_2', 3: 'ze_rise_3', 4: 'ze_rise_4' };
  // a step up: with time, or after a blow that failed
  S.cabinRise = async function () {
    const n = Math.min(TOP, (F().cabin_water || 1) + 1); riseT = 0;
    if (n === F().cabin_water) { // as high as it goes: he asks for anything, once; after that only the boat complains
      if (!F().cabin_hint) { F().cabin_hint = true; await say('ze_rise_hint'); } else { sfx('timber_creak', 0.8); S.rumble(1.4); }
      return;
    }
    F().cabin_water = n; sfx('water_rise_' + n, 0.7); S.rumble(1.6);
    const up = S.waterTo('cabin', LEVEL[n], 4200); await T(900);
    if (n === 3) { const down = await zeShoves(2); await say(CRY[n]); if (down) await down(); } else await say(CRY[n]);
    await up;
  };
  S.cabinTick = function (t) {
    if (restored !== E0.state) S.cabinRestore();
    const now = performance.now(), dt = Math.min(0.25, (now - riseLast) / 1000); riseLast = now;
    if (now - artT > 5000 && F().cabin_water && !F().ze_romance) S.romanceArt();
    if (F().ze_saved || G.isBusy || E0.still) return;
    if (!F().cabin_water) { riseT += dt; if (riseT > (window.FAST ? 0 : 0.7)) G.busy(() => S.cabinShut()); return; }
    riseT += dt; if (riseT > RISE_S) G.busy(() => S.cabinRise());
  };

  // the fragment of Sanches bronze, given to Zé once the tile is broken (optional)
  S.fragmentToZe = async function () {
    if (!F().ze_saved) return say('ze_talk_flood');
    G.takeItem('sanches_fragment'); F().fragment_given = true;
    await say('alan_fragment_ze', 'ze_fragment');
  };
  // the tile set down on the bench, above the water, and what happens when he hits it
  let strike = null;
  const T = ms => G.wait(window.FAST ? 20 : ms);
  const TILE_AT = [268, 386]; // on the bench's top, under the tongue's (and the mallet's) head when he swings from BENCH_AT
  S.strikeSettled = () => !!strike && !!strike.broken && performance.now() - strike.t0 > 700;
  S.drawStrike = function (g, t) {
    if (!strike) return;
    const [x, y] = strike.at, k = (performance.now() - strike.t0) / 1000;
    g.save();
    if (!strike.broken) {
      const hop = strike.hop ? Math.max(0, Math.sin(Math.min(1, (performance.now() - strike.hop) / 260) * Math.PI)) * 10 : 0;
      g.translate(x, y - hop); g.scale(0.62, 0.62); g.transform(1, 0, -0.35, 0.4, 0, 0); // flat on the bench, in its perspective
      g.fillStyle = '#eef2f6'; g.strokeStyle = '#1d140e'; g.lineWidth = 2; g.fillRect(-22, -22, 44, 44); g.strokeRect(-22, -22, 44, 44);
      g.strokeStyle = '#1f4fa8'; g.lineWidth = 3; g.strokeRect(-17, -17, 34, 34);
      g.beginPath(); g.moveTo(-12, 8); g.bezierCurveTo(-6, -8, 4, 6, 12, -10); g.stroke();
      g.globalAlpha = 0.35; g.fillStyle = '#7ab0ff'; g.beginPath(); g.ellipse(0, 0, 40, 40, 0, 0, 7); g.fill(); // it glows faintly
    } else {
      // shards skitter over the bench, and the light it held goes out of it
      for (let i = 0; i < 14; i++) {
        // each a broken piece of its own shape, spinning as it flies, still and flat on the boards once it lands
        const a = i * 2.39, d = Math.min(1, k * 1.6) * (16 + (i * 17) % 52), r = 3 + (i * 7) % 4, n = 3 + i % 3;
        g.fillStyle = i % 3 ? '#b9b3a6' : '#2a4678'; g.strokeStyle = 'rgba(20,12,8,0.6)'; g.lineWidth = 1;
        g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.12 - Math.cos(a) * d * 0.16); g.scale(1, 0.42); g.rotate(a + Math.min(k, 0.6) * 3);
        g.beginPath(); for (let j = 0; j < n; j++) { const b = (j + ((i * 5 + j * 3) % 4) * 0.12) * 2 * Math.PI / n, q = r * (0.75 + ((i * 3 + j * 5) % 5) * 0.12); g[j ? 'lineTo' : 'moveTo'](Math.cos(b) * q, Math.sin(b) * q); }
        g.closePath(); g.fill(); g.stroke(); g.restore();
      }
      if (k < 1.5) { g.globalAlpha = 0.5 * (1 - k / 1.5); g.fillStyle = '#9cc4ff'; g.beginPath(); g.ellipse(x, y, 20 + k * 70, 6 + k * 14, 0, 0, 7); g.fill(); }
    }
    g.restore();
  };
  // to the bench, with Zé well clear of the swing (the tongue and the mallet both come round a long way)
  async function toBench() {
    const p = G.player, ze = G.npc('ze');
    if (ze && Math.hypot(ze.x - BENCH_AT[0], ze.y - BENCH_AT[1]) < 250) { if (window.FAST) [ze.x, ze.y] = ZE_AT; else await ze.walkTo(...ZE_AT); }
    if (window.FAST) [p.x, p.y] = BENCH_AT; else await p.walkTo(...BENCH_AT);
    p.dir = 'w'; if (ze) ze.dir = 'w';
    if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(['alan_strike_table', 'alan_mallet_up', 'alan_mallet_down'].map(k => 'spr:' + k));
  }
  // the hammer bounces off it: the sea won't break for iron, and the water comes up for the blow
  S.hammerTile = async function () {
    if (F().ze_saved) return say('alan_fail_use');
    if (!F().tile_held) return say(F().ze_in_cabin ? 'narr_look_hammer' : 'alan_fail_use');
    if (F().hammer_tried) return say('alan_hammer');
    const p = G.player;
    await G.busy(async () => {
      if (!F().cabin_water) await S.cabinShut();
      S.putAway(); await toBench();
      p.pose = 'reach'; await T(420); strike = { at: TILE_AT, t0: performance.now() }; sfx('stone_clack', 0.4); await T(260); // the tile down on the bench
      sfx('hammer_lift', 0.5); mallet = true; p.crossFade(0.1); p.pose = 'malletUp'; await T(620);
      for (let i = 0; i < 2; i++) {
        if (i) { p.crossFade(0.12); p.pose = 'malletUp'; await T(520); }
        p.crossFade(0.04); p.pose = 'malletDown'; await T(70); sfx('hammer_bounce'); strike.hop = performance.now(); S.quake(0.25); await T(430);
      }
      p.crossFade(0.1); p.pose = 'reach'; mallet = false; await T(300); p.pose = null;
      await say('alan_hammer');
      p.dir = 'w'; await T(200); p.pose = 'reach'; await T(400); strike = null; p.pose = null; // back in the pocket
      F().hammer_tried = true;
      await S.cabinRise();
    });
  };
  S.breakTile = async function () {
    if (F().ze_saved) return S.done();
    if (!F().tile_held) return say('narr_look_bunktile');
    const p = G.player, ze = G.npc('ze');
    if (!F().cabin_water) await S.cabinShut();
    S.putAway(); await toBench();
    p.pose = 'reach'; await T(450); strike = { at: TILE_AT, t0: performance.now() }; sfx('stone_clack', 0.4); await T(250); p.pose = null;
    await joke('alan_ask_tongue');
    // it knows: the water comes for the bench
    sfx('water_rise_4', 0.9); S.rumble(2.6); const surge = S.waterTo('cabin', 0.56, 2400);
    await say('ze_justdo'); p.dir = 'w'; await surge;
    await S.swing('strikeTable');
    sfx('tile_shatter'); Sound.cue('bell_motif'); strike.broken = true; strike.t0 = performance.now(); S.quake(1.4);
    G.takeItem('bunktile'); F().tile_held = false; F().ze_saved = true; S.putAway();
    S.soak(1);
    await T(700); p.crossFade(0.08); p.pose = null;
    // and all of it goes, down through the boards; the hatch falls open on the evening
    sfx('water_drain'); const gone = S.waterTo('cabin', 0, 3600); await T(1500);
    sfx('hatch_slam', 0.55); S.quake(0.5); await slide(S.shutK, 0, 300, k => { S.shutK = k; });
    await gone; await T(700);
    await G.showStill('cais', async () => {
      clock('18:25'); if (ze) ze.set = 'calm'; // (out of his crouch behind the painting)
      await G.say('narr_turn', { offscreen: true });
    }, { hold: 2500, zoom: [1.0, 1.06] });
    G.refreshNpcs();
    Sound.cue(null, { xf: 3 }); // then only the boat: water and timber
    await T(1600); // the two of them, soaked, and alive
    await say('ze_alive'); await T(500);
    await say('alan_turned', 'ze_knew', 'alan_two_sentences');
    await S.romance();
    if (S.flingBeat) await S.flingBeat(3, true);
    // back from the dark at arm's length, facing each other: what he gives, he gives to Alan
    if (ze) { ze.x = 680; ze.y = 640; ze.dir = 'e'; p.x = 842; p.y = 642; p.dir = 'w'; }
    if (S.flingBeat) await G.fade(false);
    // a moment with his mother's photograph on the bulkhead (in both content modes)
    if (ze) {
      const fixed = ze.def.fixedDir; ze.def.fixedDir = true; ze.dir = 'e';
      await G.wait(window.FAST ? 20 : 1600);
      ze.pose = 'ze'; await say('ze_photo'); ze.pose = null; // (his arms folded: an open hand would land on Alan, between him and her picture)
      await G.wait(window.FAST ? 20 : 700);
      ze.def.fixedDir = fixed; ze.dir = p.x > ze.x ? 'e' : 'w';
    }
    ze.pose = 'give';
    await say('ze_knife'); give('knife'); ze.pose = 'ze_talk'; await T(260); ze.pose = null; // (the hand empty, then down)
    await say('alan_pessoa_mention');
    await say('ze_sardine'); ze.pose = 'toss'; await T(620); give('sardine'); await T(420); ze.pose = null;
    strike = null;
    await say('alan_sardine', 'ze_river', 'ze_river_sea', 'alan_river_2');
  };
  // Zé and Alan: one quick, fierce moment in the lantern light, then back to the night's business
  // Zé out of his sweater ('un') or back into it ('dr'), one movement each (js/story/zeruns.js), its sounds on its frames;
  // the sweater he drops stays on the boards (S.zeHeap, drawn by the cabin) when he moves on
  S.zeRun = async function (ze, k) {
    const R = S.ZE_RUNS, T = ms => G.wait(window.FAST ? 20 : Math.max(0, ms)), now = () => performance.now(), fr = ze.c.frames, set = ze.set && fr.sets && fr.sets[ze.set], Fz = set && set.poses ? set : fr, id = 'zr_' + k;
    if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(R[k].map(f => 'spr:' + f));
    Fz.poses = Object.assign({}, Fz.poses, { [id]: { frames: R[k], fps: R.fps } });
    const heap = new Image(); if (k === 'un') heap.src = 'art/sprites/ze_heap.webp';
    ze.pose = id; const t0 = now();
    for (const [s, v, n] of R.snd[k]) { await T(t0 + n * 1000 / R.fps - now()); sfx(s, v); }
    await T(t0 + R[k].length * 1000 / R.fps - now());
    if (k === 'un') { const H = R.heap, q = ze.height() / H.h; S.zeHeap = { im: heap, x: ze.x + H.dx * q, y: ze.y + H.dy * q, w: H.w * q, h: H.hh * q }; }
  };
  S.romance = async function () {
    if (F().ze_romance) return;
    F().ze_romance = true;
    const ze = G.npc('ze'), p = G.player, E = window.Engine;
    const T = ms => G.wait(window.FAST ? 20 : ms);
    const zeArt = E.ensure && !window.FAST ? E.ensure(S.ZE_RUNS.un.concat('ze_bare').map(k => 'spr:' + k)) : null;
    S.romanceArt();
    await G.busy(async () => {
      if (ze) { ze.pose = null; await p.walkTo(ze.x + 120, ze.y); p.dir = 'w'; ze.dir = 'e'; }
      // wet to the bone, both of them: the jumper comes off over his head because of that, and Alan can't look anywhere else
      if (ze) {
        await zeArt;
        await S.zeRun(ze, 'un'); // the braces first, or it can't come off
        ze.pose = 'ze_bare';
      }
      await say('ze_wet_1'); await T(700);
      await say('alan_wet_1', 'ze_wet_2', 'alan_wet_2'); await T(300);
      await say('ze_wet_3', 'alan_wet_3');
      // Alan is tempted and not convinced (he says nothing of anybody else down here), Zé leaves him the ladder, and Alan chooses
      await say('ze_rom_admire', 'ze_wet_4');
      await say('alan_rom_tempted');
      if (ze) { const zx = ze.x; for (let i = 0; i < 5 && !window.FAST; i++) { ze.x -= 6; await T(60); } ze.x = window.FAST ? zx - 30 : ze.x; }
      await say('ze_rom_ladder');
      await T(1400); S.dryOff(); // (the wet goes out of their clothes while the narrator talks, before the paintings that follow)
      await G.say('narr_rom_ladder', { offscreen: true });
      if (ze && E.ensure && !window.FAST && !S.discreet()) E.ensure(S.ZE_RUNS.em.map(k => 'spr:' + k)); // (the embrace, fetched while they talk)
      if (ze) { await p.walkTo(ze.x + S.ZE_RUNS.dist * ze.height() / 720, ze.y); p.dir = 'w'; } // Alan closes the gap himself
      await say('ze_rom_take'); // and from there Zé is in charge
      await say('alan_rom_1', 'ze_rom_2');
      const home = p.x;
      if (!S.discreet()) { // Discreet: straight from the build-up to the afterwards
      // Zé takes hold of him, the kiss, forehead to forehead: one movement with both men in every frame, on Zé's place (js/story/embrace.js)
      if (ze) {
        if (E.ensure && !window.FAST) await E.ensure(S.ZE_RUNS.em.map(k => 'spr:' + k));
        const run = S.zeRun(ze, 'em'); await T(75); p.visible = false; await run; // (Alan goes once he is in the frames)
        ze.pose = S.ZE_RUNS.em[S.ZE_RUNS.em.length - 1]; await T(1500);
      }
      await G.showStill('still_ze_kiss', () => G.say('narr_rom_1', { offscreen: true }), { zoom: [1.02, 1.16], pan: [[0.5, 0.5], [0.46, 0.38]], keep: true });
      F().quay_heard = true; // (and so does everybody on the quay: their lines afterwards)
      // their clothes on the cabin floor, and what we hear meanwhile: Zé's thanks for saving his life. Hard slaps, each its own sound
      await G.showStill('still_ze_clothes', async () => {
        const off = async (...ids) => { for (const id of ids) await G.say(id, { offscreen: true }); };
        // each slap cuts to another painting, on the slap itself: what it did to everything else
        const slap = (snd, cut, pan, after, ms, vol) => { G.stillTo('still_ze_cut_' + cut, { cross: true, rate: 1000, dur: 16, zoom: [1.12, 1.03], pan: [pan, [0.5, 0.5]] }); sfx(snd, 1, 1); T(ms).then(() => sfx(after, vol, 1)); return T(110); }; // (then the sound of what we see)
        await T(900);
        await off('ze_slap_1', 'alan_slap_1', 'ze_slap_2', 'alan_slap_2', 'ze_slap_3'); await T(350);
        await off('alan_slap_3', 'ze_slap_4', 'ze_slap_daddy'); await T(400);
        await slap('cabin_smack_a', 'lantern', [0.56, 0.48], 'cabin_cut_lantern', 180, 0.6); await off('alan_slap_4', 'ze_slap_5'); await T(150);
        await slap('cabin_smack_b', 'table', [0.45, 0.45], 'cabin_cut_tins', 380, 0.6); await off('alan_slap_5', 'ze_slap_6'); await T(200);
        await slap('cabin_smack_c', 'rings', [0.62, 0.45], 'cabin_cut_boat', 160, 0.8); sfx('v_alan_ow', 0.8, 1); await T(1300);
        await slap('cabin_smack_d', 'women', [0.42, 0.42], 'cabin_cut_women', 900, 0.9); sfx('v_alan_ouch', 0.8, 1); await T(4300);
        await off('alan_slap_6', 'ze_slap_7'); await T(700);
        await off('alan_slap_7'); await T(650);
        await slap('cabin_smack_e', 'gulls', [0.4, 0.42], 'cabin_cut_gulls', 140, 0.75); sfx('v_alan_howl', 0.85, 1); await T(3000);
        await off('alan_slap_sir'); await T(900);
        // and then Alan turns round and looks: a picture for every line, all from the same side of the cabin (Alan left, Zé right)
        const shot = (name, z0, z1, a, b, dur = 9) => G.stillTo('still_ze_' + name, { cross: true, rate: 1000, dur, zoom: [z0, z1], pan: [a, b] });
        const said = async (id, wait) => { await T(250); await off(id); await T(wait); };
        shot('big', 1, 1.07, [0.48, 0.45], [0.48, 0.4]); await said('alan_big_1', 150);
        shot('proud', 1, 1.05, [0.5, 0.45], [0.5, 0.4]); await said('ze_big_1', 250);
        shot('mean', 1, 1.04, [0.45, 0.5], [0.42, 0.48]); await said('alan_big_2', 150);
        shot('look', 1, 1.06, [0.5, 0.45], [0.45, 0.45], 12); await said('ze_big_2', 250);
        shot('yes', 1, 1.05, [0.4, 0.4], [0.35, 0.35]); await said('alan_big_3', 250);
        // "Good man" on his face, and the hand finds the rope on "hold on"
        shot('proud', 1.06, 1.1, [0.5, 0.4], [0.5, 0.38]); await T(200);
        { const line = off('ze_big_3'); await Promise.race([T(1650), line]); shot('hold', 1.02, 1.12, [0.45, 0.5], [0.42, 0.5]); await line; } await T(1100);
      }, { cross: true, dur: 52, zoom: [1.0, 1.16], pan: [[0.5, 0.5], [0.5, 0.58]], keep: true });
      // afterwards, in the bunk: Alan finished, Zé with a cigarette and very pleased with himself
      await G.fade(true); await T(600);
      await G.showStill('still_ze_bunk', async () => {
        await G.fade(false); sfx('v_alan_groan', 0.45); await T(1600);
        await G.say('narr_rom_2', { offscreen: true });
      }, { zoom: [1.0, 1.1], pan: [[0.55, 0.52], [0.43, 0.42]], keep: true });
      await G.fade(true); G.endStill();
      } else { await G.fade(true); if (ze) ze.visible = false; await T(900); }
      if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(S.ZE_RUNS.dr.map(k => 'spr:' + k));
      // apart again, putting themselves back together: Alan as after the bath (js/story/dressing.js), Zé a little behind him
      const D = S.dressing('w');
      p.visible = true; p.x = home + 60; p.dir = 'w'; p.pairWho = p.pairNpc = p.pairKey = null; if (!S.discreet()) await D.soreLoad(); await D.stand();
      if (ze) { ze.visible = true; ze.pose = 'ze_dr00'; ze.x = home - 230; S.zeHeap = null; }  // (across the clothes on the floor from him, his sweater in his hand again)
      await T(500); await G.fade(false);
      if (!S.discreet()) { // the slaps, felt: the first thing. His hand goes to it, and stays
        if (ze) ze.dir = 'e'; sfx('cloth_shirt', 0.2); await D.sore(); await say('alan_rom_sore', 'alan_sore_rough');
        const reb = T(500).then(() => D.soreRub()); await say('ze_sore_red'); await reb; await T(200); await D.soreOff();
      }
      await say('alan_rom_2');
      await Promise.all([D.jeans(true), T(1700).then(() => say('ze_rom_3'))]);
      await say('alan_rom_3');
      if (!S.discreet()) { await T(350); await say('ze_rom_bench'); }
      // his sweater while Alan does the T-shirt and the jacket: over the head, down, braces up
      const his = ze ? T(450).then(() => S.zeRun(ze, 'dr')) : null;
      await D.teeOn(); await D.jacket(); await his; D.done();
      if (ze) ze.pose = null;
      await say('gag_ze', 'gag_alan_ze');
    });
  };
  S.ch4End = async function () {
    if (F().ch4_done) return;
    F().ch4_done = true;
    G.setClock(null);
    Sound.cue({ id: 'main_theme', vol: 'low' }, { sticky: true });
    await G.showStill('shop_night', () => G.say('narr_ch4_end', { offscreen: true }), { zoom: [1.0, 1.12], pan: [[0.45, 0.55], [0.4, 0.55]] });
    await S.chapter(5, 'narr_ch5_card');
    await G.goRoom('shop', 'map', { pos: [880, 600, 'w'] });
  };
})();
