// Chapter III — The Weeping Stone: convent (day), Sé bell tower, antiques.
(function () {
  const { G, F, say, ROOMS, posed, joke, give, sfx } = window.S;

  // ================================================================ CONVENT (day)
  const CONVENT_WALK = [[230, 560], [1050, 560], [1280, 640], [1280, 716], [0, 716], [0, 640]];
  S.CONVENT_WALK = CONVENT_WALK;
  // Father Tomás's sweep: one even stroke out and back (scripts/tomas_sweep.py, from his own paintings). Out of it by the run
  // nearest to where the broom is.
  {
    const SW = Array.from({ length: 44 }, (_, i) => 'tomas_sweep_' + String(i).padStart(2, '0')), ib = {}, fps = {};
    for (const k of SW) window.SPRITES[k] = { w: 460, hh: 672, h: 720, ax: 140, fy: 650, top: 12 };
    const run = (n, l) => Array.from({ length: l }, (_, i) => 'tomas_lu_to_sweep_stop_' + n + '0' + (i + 1));
    SW.forEach((k, i) => { const q = k + '>tomas'; ib[q] = (i > 10 && i < 32 ? run('a', 4) : []).concat(run('b', 5)); fps[q] = 16; });
    (S.CAST_RUNS = S.CAST_RUNS || []).push({ run: 'tomas_sweep_even', char: 'tomas', wire: { loops: { sweep: { frames: SW, fps: 20 } }, inbetween: ib, ibFps: fps } });
  }
  ROOMS.convent = {
    quietTo: ['convent_night'], // the sound between rooms (engine/rooms.js passSound)
    name: 'Convento do Carmo', bg: 'convent', music: () => F().dawn ? 'main_theme' : 'carmo_day', ambience: 'convent', floor: 'stone', skyMask: 'convent_sky',
    fog: () => F().dawn ? 0 : 0.22, fogRGB: '220,214,226', // the tenth morning: the fog is gone
    walk: CONVENT_WALK, scale: [560, 230, 716, 360],
    light: () => F().dawn ? { ambient: 'rgb(255,238,210)', base: 0.95, rim: 'rgba(255,214,140,0.32)', rimSide: 1 } : { ambient: 'rgb(218,212,224)', base: 0.9, rim: 'rgba(255,240,220,0.18)', rimSide: 1 },
    lights: [
      { x: 780, y: 120, rgb: '255,242,225', power: 0.3, reach: 1400, rim: 0.4, shadow: 0.45, floor: [780, 470], height: 900 },
      { x: 1158, y: 440, rgb: '255,150,90', kind: 'candle', seed: 3, glow: 60, ga: 0.25, power: 0.18, reach: 360, shadow: false },
    ],
    entries: { default: [70, 670, 'e'], map: [70, 670, 'e'] },
    layers: [{ img: 'cipher_wheel', x: 0, y: 0, when: () => false }, { img: 'cipher_ring', x: 0, y: 0, when: () => false }, /* the cipher's stone, openCipher */ { img: 'convent_stone_salt', x: 14, y: 88, k: 0.5, when: () => !F().stone_washed }, { img: 'convent_stone', x: 14, y: 88, k: 0.5, when: () => F().stone_washed }],
    animBack(g, t) {
      FX.masked(g, G.mask(), m => {
        if (F().dawn) { // a clear sky after nine days: blue above, gold towards the horizon, a few thin clouds
          const s = m.createLinearGradient(0, 0, 0, 470); s.addColorStop(0, 'rgba(112,158,208,0.9)'); s.addColorStop(0.45, 'rgba(196,206,206,0.88)'); s.addColorStop(1, 'rgba(255,214,146,0.92)');
          m.fillStyle = s; m.fillRect(0, 0, 1280, 720);
        }
        FX.drawClouds(m, S.dayClouds, t, 9, -20, F().dawn ? 0.22 : 0.9);
        FX.birds(m, t, { y0: 40, y1: 220, n: 4, period: 17, color: 'rgba(60,55,70,0.75)', size: 8 });
      });
      [[1133, 433], [1144, 433], [1155, 433], [1169, 433]].forEach(([x, y], i) => FX.flame(g, t, x, y, 6, i * 1.7, '255,170,90')); // the votive candles
      g.save(); g.beginPath(); g.ellipse(277, 448, 40, 6, 0, 0, 7); g.clip(); FX.water(g, t * 0.4, 237, 442, 80, 12, '220,230,240'); g.restore(); // the holy-water font
      if (!F().dawn) FX.trickles(g, t * 0.6, [70, 420, 150, 90], 3, '205,210,220', 0.22); // the weeping stone weeps
    },
    anim(g, t) {
      FX.shaft(g, [[720, 0], [815, 0], [900, 560], [680, 560]], '255,245,230', 0.06, 0.45); FX.leaves(g, t, 600, 690, 23);
      if (F().dawn) { // the first sun in nine days, through the west window and along the nave
        FX.shaft(g, [[700, 60], [850, 60], [1010, 716], [560, 716]], '255,214,130', 0.16, 0.3); FX.motes(g, t, 600, 200, 380, 460, 26, '255,226,160');
        g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,196,104,0.34)'; g.fillRect(0, 0, 1280, 720); g.restore();
      } else FX.wisps(g, t, 778, 470, { n: 3, rise: 50, spread: 40, rgb: '235,232,242', a: 0.05, size: 38, speed: 0.04 }); // mist at the far west door
    },
    npcs: [
      { id: 'tomas', x: 640, y: 590, dir: 'e', fixedDir: true, at: [800, 600], face: 'w', /* (he never turns, or his broom changes hands: Alan comes round to him) */ loop: 'sweep', name: 'Father Tomás', look: 'narr_look_tomas', talk: () => S.talkTomas(),
        items: { file55: () => S.tomasOnce('1955', 'alan_ask_tomas_1955', 'tomas_notyet'), ledger: () => S.tomasOnce('stone', 'tomas_stone'), brotherhood_charter: () => S.tomasCharter(), tongue: 'tomas_item_tongue', any: 'alan_fail_07' } },
      { id: 'ines', x: 1000, y: 652, dir: 'w', name: 'Inês', look: 'narr_look_ines', when: () => !!F().dawn }, // the tenth morning: she came up with him
    ],
    ambient: [
      { id: 'npc_nun', name: 'A nun', frames: ['npc_nun', 'npc_nun_b'], talkFrames: ['npc_nun_talk', 'npc_nun'], at: [1200, 624], face: 'w', talk: () => S.chat('chat_nun', ['nun_talk_1', 'alan_nun_1'], ['nun_talk_2'])(), /* he comes round to where she looks: she never turns */  x: 1112, y: 548, h: 214, dir: 'w', look: 'alan_npc_nun', idleHold: [7, 14], variantHold: [4, 7] },
    ],
    hotspots: [
      { name: 'Ruined arches', rect: [320, 0, 330, 500], look: 'narr_look_arches' },
      { name: 'Great window', rect: [700, 80, 170, 400], look: 'narr_look_convent' },
      { name: 'Side chapel', rect: [1118, 298, 80, 225], look: 'narr_look_chapel' },
      { name: 'Holy-water stoup', rect: [222, 436, 112, 110], at: [330, 600], face: 'w', look: 'narr_look_stoup', use: 'alan_stoup_hand',
        items: { glass: async () => {
          if (F().glassHoly) return S.done();
          F().glassHoly = true; G.renderInv(); sfx('pour', 0.6);
          await joke('alan_holy_glass');
          const tm = G.npc('tomas'); if (tm && Math.abs(tm.x - G.player.x) < 600) await say('tomas_once');
        }, any: 'alan_fail_05' } },
      { name: 'Weeping stone', rect: [40, 125, 175, 355], at: [255, 620], face: 'w',
        look: () => { F().saw_stone = true; return say(F().stone_washed ? 'narr_stone_washed' : 'narr_look_stone'); },
        use: () => F().stone_washed ? (F().stone_read ? S.openCipher() : say('alan_stone_nomag')) : say('alan_scrape'),
        items: {
          glass: async () => {
            if (!F().glassHoly) return say('alan_stone_crusted');
            if (S.needBells()) return say('alan_stone_wait');
            if (F().stone_washed) return S.done();
            G.takeItem('glass'); F().glassUsed = true; F().glassHoly = false;
            sfx('salt_fizz'); await G.wait(window.FAST ? 20 : 1200);
            F().stone_washed = true; await say('narr_stone_washed');
          },
          magnifier: async () => { if (!F().stone_washed) return say('alan_stone_crusted'); F().stone_read = true; await say('alan_stone_mag'); },
          ledger: async () => {
            if (!F().stone_washed) return say('alan_stone_crusted');
            if (!F().stone_read) return say('alan_stone_nomag');
            if (F().decoded) return say('alan_look_ledger_decoded');
            await S.openCipher();
          },
          any: 'alan_fail_03',
        } },
      { name: 'Iron grate', rect: [790, 588, 450, 108], at: [760, 650], face: 'e', look: 'narr_look_grate', use: async () => {
        await say('alan_grate');
        if (G.npc('tomas')) await say('tomas_grate'); // (he faces the grate as he sweeps)
      } },
      { name: 'Way out', rect: [0, 590, 60, 126], at: [30, 672], exit: 'carmo_out', entry: 'convent' },
    ],
    async enter() {
      if (F().ch >= 5) return G.goRoom('convent_night', 'map', { instant: true });
      if (!F().carmo_entered) { F().carmo_entered = true; await joke('alan_enter_carmo'); }
    },
  };
  // the Sé's charter opens Tomás up about bells; the stone waits until Alan has heard him
  // (saves from before the Sé chapter never had the charter, so they keep the old rule)
  S.needBells = () => F().ines_plan && !F().heard_bells;
  S.tomasCharter = async function () {
    if (F().charter_shown) return S.done();
    F().charter_shown = true;
    await say('tomas_charter'); await joke('alan_charter');
  };
  S.tomasBells = async function () {
    await say('tomas_baptism', 'tomas_reverse'); S.lore && S.lore('reverse');
    await say('tomas_godparents'); S.lore && S.lore('godparents'); await say('tomas_fog_called');
    // tomas_novena is an optional follow-up now; tomas_renounce plays when the rite is decoded
    F().heard_bells = true; S.loreOrder && S.loreOrder();
  };
  S.tomasGodparent = async function () {
    S.lore && S.lore('reverse'); // (from Bastos's tapes)
    await say('tomas_godparents'); S.lore && S.lore('godparents'); await say('tomas_fog_called');
    F().heard_bells = true; S.loreOrder && S.loreOrder();
  };
  // asked by showing him something or in words: the same answer isn't given twice
  S.tomasOnce = (k, ...lines) => { const f = 'tomas_said_' + k; if (F()[f]) return S.done(); F()[f] = true; return say(...lines); };
  S.talkTomas = async function () {
    if (!F().tomas_met) { F().tomas_met = true; await say('tomas_hello'); } // the first time only
    if (S.gossip) await S.gossip('tomas');
    await G.dialog([
      // with the charter in his pocket Alan can just ask; the charter comes out first
      { line: 'alan_ask_tomas_bells', once: true, when: () => (F().charter_shown || G.has('brotherhood_charter')) && !F().heard_bells && !F().bastos_lessons,
        run: async () => { if (!F().charter_shown) await S.tomasCharter(); await S.tomasBells(); } },
      // Bastos's tapes have told him about the baptism in the sea (js/story/bastos.js): he asks the rest
      { line: 'alan_ask_tomas_godparent', once: true, when: () => (F().charter_shown || G.has('brotherhood_charter')) && !F().heard_bells && F().bastos_lessons,
        run: async () => { if (!F().charter_shown) await S.tomasCharter(); await S.tomasGodparent(); } },
      { label: 'And the nine days?', once: true, when: () => F().heard_bells, run: async () => { await say('tomas_novena'); await joke('alan_novena'); } },
      { line: 'alan_ask_carmo', once: true, run: () => say('tomas_carmo') },
      { line: 'alan_ask_founders', once: true, run: async () => { await say('tomas_founders'); await joke('alan_twice'); } },
      { line: 'alan_ask_stone', once: true, when: () => !F().tomas_said_stone, run: () => S.tomasOnce('stone', 'tomas_stone') },
      { line: 'alan_ninth', once: true, run: () => say('tomas_iknow') },
      { line: 'alan_ask_tomas_1955', once: true, when: () => (G.has('file55') || F().knows_1955_boy) && !F().tomas_said_1955, run: () => S.tomasOnce('1955', 'tomas_notyet') },
      { label: 'Goodbye.', bye: true, run: () => say('tomas_bye') },
    ]);
  };

  // ---------------------------------------------------------------- the cipher wheel
  // shift 7, from Amália's fado
  // the stone's round relief with its two rings of letters: the outer one turns, a letter at a time, over the inner one
  // (art: scripts/cipher_wheel.py). A drag turns it too. Returns { to(k) }
  function stoneWheel(box, turn) {
    const { ABC } = S.cipher, N = 760, C = N / 2, A = Math.PI * 2 / 26;
    let c = box.querySelector('canvas'); if (!c) { c = document.createElement('canvas'); c.width = c.height = N; box.prepend(c); }
    const g = c.getContext('2d'), E = window.Engine, pic = k => E.IMG['lay:' + k], names = ['cipher_wheel', 'cipher_ring'];
    let at = 0, want = 0, raf = 0, drag = null;
    const letter = (ch, a, r, size, gold) => { // cut into the stone: its shadowed edge above, its lit edge below, wherever the ring has turned it
      const x = C + Math.sin(a) * r, y = C - Math.cos(a) * r, put = (dx, dy, f) => { g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.fillStyle = f; g.fillText(ch, 0, 0); g.restore(); };
      g.font = `700 ${size}px 'Cinzel', serif`; put(1.4, 1.8, 'rgba(255,238,200,0.42)'); put(-1, -1.4, 'rgba(10,6,2,0.75)'); put(0, 0, gold ? '#f0c878' : '#2c2114');
    };
    const draw = () => {
      raf = 0; if (!c.isConnected) return;
      at += (want - at) * 0.24; if (Math.abs(want - at) < 0.002 || window.FAST) at = want;
      g.clearRect(0, 0, N, N); g.textAlign = 'center'; g.textBaseline = 'middle';
      const [a, b] = names.map(pic); if (a) g.drawImage(a, 0, 0, N, N);
      if (b) { g.save(); g.translate(C, C); g.rotate(at * A); g.drawImage(b, -C, -C, N, N); g.restore(); }
      const l = g.createLinearGradient(N * 0.2, N * 0.1, N * 0.8, N * 0.95); l.addColorStop(0, 'rgba(255,240,205,0.20)'); l.addColorStop(0.5, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,0.42)');
      g.save(); g.beginPath(); g.arc(C, C, C * 0.992, 0, 7); g.clip(); g.fillStyle = l; g.fillRect(0, 0, N, N); g.restore();
      for (let i = 0; i < 26; i++) { letter(ABC[i], i * A, C * 0.662, 40, i === 0); letter(ABC[i], (i + at) * A, C * 0.882, 47, false); }
      if (at !== want) raf = requestAnimationFrame(draw);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    Promise.resolve(E.ensure && E.ensure(names.map(n => 'lay:' + n))).then(go, go);
    if (document.fonts && document.fonts.load) document.fonts.load("700 40px 'Cinzel'").then(go, () => {});
    const ang = e => { const r = c.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); };
    c.onpointerdown = e => { drag = ang(e); c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (drag == null) return; let d = ang(e) - drag; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > A * 0.75) { const s = Math.sign(d); drag += s * A; turn(s); } };
    c.onpointerup = c.onpointercancel = () => { drag = null; };
    go();
    return { to(k) { want = k; go(); } };
  }
  S.openCipher = function () {
    const { ABC, shift, PLAIN } = S.cipher;
    const CIPHER = shift(PLAIN, 7);
    if (!G.has('ledger')) return say('alan_stone_mag');
    if (F().decoded) return say('alan_look_ledger_decoded');
    return new Promise(resolve => {
      const m = document.getElementById('cipher');
      let k = 0, turned = 0;
      const step = s => { k = (k + 26 + s) % 26; turned += s; sfx('stone_notch', 0.7, 0.9 + Math.random() * 0.2); upd(); };
      const wheel = stoneWheel(m.querySelector('.wheel'), step);
      const upd = () => {
        wheel.to(turned);
        m.querySelector('.outer').textContent = shift(ABC, (26 - k) % 26); // the outer ring turns, the inner stands still
        m.querySelector('.inner').textContent = ABC;
        m.querySelector('.ct').textContent = CIPHER;
        m.querySelector('.pt').textContent = shift(CIPHER, -k);
        m.querySelector('.shift').textContent = '';
      };
      upd();
      m.querySelector('.left').onclick = () => step(-1);
      m.querySelector('.right').onclick = () => step(1);
      const close = async ok => {
        G.showModal('cipher', false);
        if (ok === null) return resolve();
        if (!ok) { await say('alan_cipher_wrong'); return resolve(); }
        F().decoded = true; F().decoded_v6 = true;
        await S.decodeScene();
        resolve();
      };
      m.querySelector('.done').onclick = () => close(k === 7);
      m.querySelector('.cancel').onclick = () => close(null);
      G.showModal('cipher', true);
    });
  };
  S.decodeScene = async function () {
    Sound.cue('bell_motif'); // the cipher gives, 1755 comes back: the bell's motif
    sfx('page');
    await G.say('narr_decode_1', { offscreen: true });
    await posed('read', () => say('alan_decode_1'));
    await G.showStill('still_1755', () => say('narr_1755'), { sepia: true, grain: true, zoom: [1.02, 1.14], pan: [[0.45, 0.5], [0.55, 0.48]] });
    await posed('read', async () => {
      await say('alan_rite_1');
      await G.say('narr_rite_2', { offscreen: true });
    });
    // Tomás answers the rite where it's read (building on Bastos's tape), then Joaquim's page and Alan's "He ran" sit together
    const tm = G.npc('tomas');
    if (tm) tm.engaged++;
    await say('tomas_renounce', 'tomas_order');
    if (tm) tm.engaged--;
    await posed('read', async () => {
      await say('alan_page3_read');
      await G.say('narr_page3', { offscreen: true });
    });
    await say('alan_page3', ...(S.knowsChiado() ? ['alan_surname'] : [])); // (that one of them sells antiques he only knows from the advertisement)
    // the midpoint: Tomás offers him the way out his grandfather took
    if (tm) tm.engaged++;
    await say('tomas_go_home', S.knowsChiado() ? 'alan_choice' : 'alan_choice_find'); // (he can only name the Chiado if he has read the advertisement)
    if (tm) tm.engaged--;
    F().chose_chiado = true;
    Sound.cue(null);
  };

  // ================================================================ SÉ BELL TOWER
  const BELLS = [
    { id: 'ferreira', name: 'Great bell', rect: [277, 30, 256, 290], at: [235, 650], face: 'e', text: 'FERREIRA · MDCXI', line: 'alan_bell_ferreira' },
    { id: 'bastos', name: 'Second bell', rect: [533, 90, 192, 260], at: [752, 645], face: 'w', text: 'BASTOS · MDCXLVIII', line: 'alan_bell_bastos' },
    { id: 'coutinho', name: 'Third bell', rect: [778, 150, 130, 215], at: [946, 635], face: 'w', text: 'COUTINHO · MDCCII', line: 'alan_bell_coutinho' },
    { id: 'sanches', name: 'Small bell', rect: [981, 190, 108, 155], at: [940, 635], face: 'e', text: 'SANCHES · MDCCXXXIX', line: 'alan_bell_sanches', joke: true },
  ];
  ROOMS.se_tower = {
    door: 'stairs', // the sound between rooms (engine/rooms.js passSound)
    name: 'Sé de Lisboa · bell tower', bg: 'se_tower', music: 'se_bell_tower', ambience: 'tower', floor: 'wood',
    // Abílio's stool with his cap and thermos (legs traced one by one, floor shows between them)
    occluders: [{ y: 672, polys: [
      // the cap; the thermos; the seat (each along its own edge: no wall between them)
      [[1105, 520], [1111, 515], [1118, 509], [1130, 506], [1145, 506], [1159, 514], [1159, 545], [1119, 545], [1119, 535], [1112, 526]],
      [[1165, 465], [1184, 465], [1187, 482], [1190, 494], [1190, 546], [1160, 546], [1160, 494], [1163, 482]],
      [[1097, 545], [1228, 547], [1228, 566], [1098, 566]],
      [[1098, 566], [1113, 566], [1113, 676], [1086, 676]], [[1160, 566], [1180, 566], [1183, 676], [1164, 676]],
      [[1212, 566], [1228, 566], [1241, 665], [1222, 668]], [[1105, 618], [1215, 618], [1215, 631], [1105, 631]],
    ] }],
    // in front of the two big bells (their ropes reach the floor at y 612 and 599), and not into Abílio's stool
    walk: [[164, 616], [775, 616], [795, 592], [1280, 592], [1280, 634], [1078, 634], [1078, 682], [1280, 682], [1280, 716], [0, 716], [0, 650]],
    scale: [592, 330, 716, 402],
    light: { ambient: 'rgb(200,195,185)', base: 0.78, rim: 'rgba(235,230,215,0.2)', rimSide: 1 },
    lights: [
      { x: 590, y: 260, rgb: '230,232,235', power: 0.28, reach: 1100, rim: 0.5, shadow: 0.5, floor: [590, 560], height: 700 },
      { x: 1080, y: 300, rgb: '230,232,235', power: 0.2, reach: 800, rim: 0.4, floor: [1080, 580], height: 700, shadow: false }, // window glow: no hard shadow
    ],
    entries: { default: [150, 670, 'e'], map: [150, 670, 'e'], se_cloister: [150, 670, 'e'] },
    layers: [
      { img: 'bell1', x: 0, y: 0, swing: t => 0.25 * Math.sin(t * 0.5), pivot: [405, 20], cut: true },
    ].filter(() => false),
    anim(g, t) {
      for (const [x0, y0, w] of [[290, 280, 240], [565, 280, 160], [790, 290, 110]]) FX.shaft(g, [[x0 + w * 0.3, 80], [x0 + w * 0.55, 80], [x0 + w * 0.6 + 120, 600], [x0 + w * 0.2 + 120, 600]], '230,232,236', 0.05, 0.35);
      FX.motes(g, t, 250, 100, 900, 480, 40, '240,235,220');
      FX.birds(g, t + 7, { y0: 60, y1: 110, n: 1, period: 13, color: 'rgba(80,80,85,0.8)', size: 9, x0: 300, x1: 1100 });
      FX.feather(g, t, 1140, 215, 31, 380); // now and then a feather from the pigeons
    },
    animBack(g, t) {
      const im = G.bgImage();
      [[1124, 162, 48, 50, 2.1], [1100, 176, 24, 36, 2.7], [828, 50, 60, 50, 2.4]].forEach(([x, y, w, h, p]) => FX.breathe(g, im, [x, y, w, h], t, 0.025, p)); // the pigeons
      FX.sway(g, im, [848, 372, 18, 222], t * 0.5, 1.0, 0.6); // the third bell's rope, hanging free
    },
    npcs: [
      { id: 'abilio', x: 1060, y: 640, dir: 'w', name: 'Senhor Abílio', look: 'narr_look_abilio', talk: () => S.talkAbilio(),
        items: { notebook: () => S.writeAbilio(), sanches_fragment: 'abilio_item_fragment', any: 'alan_fail_abilio_item' } },
    ],
    hotspots: [
      { name: 'Bell ropes', rect: [380, 300, 330, 300], look: 'narr_look_ropes', use: 'alan_rope' },
      { name: 'Louvres', rect: [560, 160, 600, 240], look: 'narr_look_louvres' },
      // the bells last, so they win over the louvres and ropes behind them
      ...BELLS.map(b => ({ name: b.name, rect: b.rect, at: b.at, face: 'n', look: 'narr_look_bell_tower', use: 'alan_rope',
        items: { magnifier: async () => {
          await S.showBellMark(b.text, b.id);
          F()['bell_' + b.id] = true;
          await posed('write', () => b.joke ? joke(b.line) : say(b.line));
          if (BELLS.every(x => F()['bell_' + x.id]) && !F().founder_order) await S.orderKnown();
        }, any: 'alan_fail_09' } })),
      { name: 'Stairs down', rect: [0, 160, 260, 460], at: [80, 680], exit: 'se_cloister', entry: 'se_tower' },
    ],
    async enter() {
      if (!F().se_entered) { F().se_entered = true; await joke('alan_climb'); sfx('pigeons'); await say('abilio_hello'); }
    },
  };
  // the order is known once all four bells are read and Abílio has explained the founders' blood
  // (saves from before the Sé chapter keep the old rule: the bells alone)
  S.orderKnown = async function () {
    if (F().founder_order) return;
    if (F().ines_plan && !F().heard_blood) return say('alan_order_wait');
    F().founder_order = true; await say('alan_order'); S.loreOrder && S.loreOrder();
  };
  let mishear = 0;
  S.talkAbilio = async function () {
    if (F().abilio_writing) return S.writeAbilio();
    const lines = [['alan_abilio_founders', 'abilio_borders'], ['alan_abilio_joaquim', 'abilio_joints'], ['alan_abilio_bells', 'abilio_smells']];
    const [a, b] = lines[mishear++ % lines.length];
    sfx('hearing_aid', 0.5); await say(a, b);
  };
  S.writeAbilio = async function () {
    const ab = G.npc('abilio'), p = G.player;
    if (!F().abilio_writing) { F().abilio_writing = true; await joke('alan_write_abilio'); }
    if (S.gossip) await S.gossip('abilio');
    // Alan writes each question (the notebook out the whole time), holds it out, and Abílio reads it
    const T = ms => G.wait(window.FAST ? 20 : ms);
    const read = async ms => { p.pose = 'reach'; await T(450); ab.pose = 'read'; await T(ms + 800); ab.pose = null; await T(650); p.pose = 'write'; }; // (he takes the notebook, reads, gives it back)
    p.pose = 'write';
    try { await G.dialog([
      // 'YOURS HAS FOUR FAMILIES' needs him to know Alan is a Sanches: the Joaquim note comes first
      { line: 'alan_w_blood', once: true, when: () => !F().heard_blood && F().abilio_joaquim, run: async () => {
        await read(700);
        // every answer has its question on the page (abilio_tongue is an optional follow-up)
        await say('abilio_blood'); p.pose = 'write'; await say('alan_w_drowned'); await read(600);
        await say('abilio_drowned'); S.lore && S.lore('blood'); p.pose = 'write'; await say('alan_w_four'); await read(600);
        await say('abilio_order');
        F().heard_blood = true;
        if (BELLS.every(x => F()['bell_' + x.id])) await S.orderKnown();
      } },
      { label: 'Write: "And the tongue?"', once: true, when: () => F().heard_blood, run: async () => { await read(700); await say('abilio_tongue'); } },
      // the sketch from Lacerda's case: the drowned bell's tongue, and its twin in the Sé reserve
      { line: 'alan_w_sketch', once: true, when: () => F().tongue_sketched && !F().knows_twin && !!F().abilio_joaquim, run: () => S.abilioSketch(read) }, // he names Joaquim: not to a stranger
      { line: 'alan_w_joaquim', once: true, run: async () => { await read(700); await say('abilio_joaquim', 'gag_abilio_1', 'gag_alan_abilio', 'gag_abilio_2'); F().abilio_joaquim = true; } },
      { line: 'alan_w_1955', once: true, when: () => !!F().abilio_joaquim, run: async () => { await read(700); await say('abilio_1955'); } },
      { line: 'alan_w_backward', once: true, when: () => F().decoded || (F().sea || []).includes('renounce'), run: async () => { await read(700); await say('abilio_backward_2'); } },
      { line: 'alan_w_order', when: () => !BELLS.every(x => F()['bell_' + x.id]), run: async () => { await read(600); ab.pose = 'point'; await say('abilio_eyes'); ab.pose = null; } },
      { label: 'Goodbye.', bye: true, run: async () => { p.pose = null; await say('abilio_bye'); } },
    ]); } finally { p.pose = null; }
  };

  S.abilioSketch = async function (read) {
    const ab = G.npc('abilio');
    await read(900);
    await say('abilio_sketch');
    if (ab) ab.pose = 'point';
    await say('abilio_twin'); if (ab) { ab.pose = null; await G.wait(window.FAST ? 20 : 450); }
    await say('abilio_twin_where');
    F().knows_twin = true; S.lore && S.lore('twin');
    G.player.pose = 'write'; await say('alan_twin_plan');
  };

  // ================================================================ ANTIGUIDADES LACERDA
  // Saints, charts and salvage. Two sorts of clock: the grandfather clock, going (twenty to five; its pendulum is a layer),
  // and the four tagged ones on the wall shelf (F, B and C stopped at their owners' deaths, J.C. waiting): painted at the
  // times on their tags, and nothing moves on them.
  let lifted = false; // the velvet bare for a moment, while Alan swaps the tongues
  ROOMS.antiques = {
    door: 'shop_bell_small', // the sound between rooms (engine/rooms.js passSound)
    name: 'Antiguidades Lacerda', bg: 'antiques', music: 'antiques_shop', ambience: 'clocks', floor: 'wood',
    walk: [[0, 650], [460, 555], [1280, 555], [1280, 716], [0, 716]],
    scale: [555, 330, 716, 410],
    light: { ambient: 'rgb(205,172,128)', base: 0.8, rim: 'rgba(255,200,120,0.18)', rimSide: -1 },
    lights: [
      { x: 730, y: 150, rgb: '255,210,140', glow: 0, ga: 0, power: 0.38, // the shop's lamplight from above (no lamp is painted, so no glow)
        reach: 900, floor: [730, 530], height: 600 },
      { x: 765, y: 375, rgb: '120,255,180', kind: 'pulse', seed: 1, glow: 50, ga: 0.08, power: 0.08, reach: 300, shadow: false, when: () => !F().has_tongue },
    ],
    occluders: [{ y: 640, base: [[0, 632], [437, 548]], polys: [ // the counter is painted at an angle: its foot runs from (0,632) to (437,548)
      [[0, 362], [70, 356], [436, 356], [447, 366], [443, 382], [437, 384], [437, 545], [428, 551], [0, 636]],
      [[138, 341], [172, 334], [234, 333], [234, 360], [172, 368], [138, 362]], // the box, and the photograph
      [[380, 327], [411, 329], [408, 373], [374, 370]],
    ] }],
    layers: [
      { img: 'antiques_pendulum', x: 545, y: 285, k: 0.5, pivot: [571.2, 294], swing: t => 2.2 * Math.sin(t * Math.PI) },
      // (the tongue on the velvet is in the painting; after the swap, its identical twin)
      { img: 'antiques_case', x: 670, y: 300, k: 0.5, when: () => F().grabbed || lifted }, // lifted without a swap: bare velvet, until he notices
    ],
    entries: { default: [640, 690, 'n'], map: [640, 690, 'n'] },
    anim(g, t) { FX.motes(g, t, 560, 80, 380, 420, 24, '255,220,170'); },
    animBack(g, t) {
      const im = G.bgImage();
      S.clockSeconds(g, t, [[572, 233, 22]]); // the grandfather clock's second hand
      FX.sway(g, im, [1138, 345, 64, 175], t * 0.6, 0.8, 0); // the red curtain below its tie-back
      FX.sway(g, im, [743, 174, 18, 40], t * 0.7, 0.5, 1.2); // the bell's rope
    },
    npcs: [
      { id: 'lacerda', x: 250, y: 545, h: 348, dir: 'e', at: [540, 615], name: 'Senhor Lacerda', init: a => { if (F().lac_away) a.visible = false; }, /* (a save made while he is in the back) */ look: 'narr_look_lacerda', talk: () => S.talkLacerda(),
        items: { ledger: () => say('lacerda_charming'), tongue: () => say('lacerda_putback'), twin: () => say('lacerda_hands'), any: 'alan_fail_lacerda_item' } },
    ],
    hotspots: [
      // what the story doesn't need: Lacerda tells a true piece of Lisbon's history about it (S.lacerdaTells)
      { name: 'View of Lisbon in tiles', rect: [0, 0, 130, 250], at: [545, 605], look: () => S.lacerdaTells('tiles') },
      { name: 'Painting of a palace', rect: [188, 119, 98, 74], at: [545, 605], look: () => S.lacerdaTells('wood') },
      { name: 'Painting of a river', rect: [186, 6, 128, 104], at: [545, 605], look: () => S.lacerdaTells('river') },
      { name: 'Sea chart', rect: [330, 22, 106, 104], at: [545, 605], look: () => S.lacerdaTells('map') },
      { name: 'Old books', rect: [896, 44, 104, 54], at: [990, 600], look: () => S.lacerdaTells('bertrand') },
      { name: 'Porcelain jug', rect: [899, 158, 32, 56], at: [990, 600], look: () => S.lacerdaTells('china') },
      { name: 'Bronze rhinoceros', rect: [1052, 172, 42, 42], at: [990, 600], look: () => S.lacerdaTells('rhino') },
      { name: 'Model of a house frame', rect: [900, 222, 68, 52], at: [990, 600], look: () => S.lacerdaTells('cage') },
      { name: 'Statue of a saint', rect: [968, 278, 49, 68], at: [990, 600], look: () => S.lacerdaTells('vincent') },
      { name: 'Tagged clocks', rect: [330, 138, 158, 88], at: [545, 605], face: 'w', look: async () => {
        await say('narr_look_tagged');
        await S.showClocks();
        F().saw_jc_clock = true;
        await say('alan_jc');
      } },
      { name: 'Photograph', rect: [368, 322, 50, 54], at: [520, 600], face: 'w', look: async () => {
        await say('narr_look_afonso', 'alan_look_afonso');
        F().saw_afonso = true;
      } },
      { name: 'Grandfather clock', rect: [520, 138, 104, 390], look: 'narr_look_clocks' },
      { name: "Ship's bell", rect: [724, 96, 84, 122], look: 'narr_look_antiques' },
      { name: 'Curios', rect: [884, 34, 224, 312], look: 'narr_look_antiques' },
      { name: 'Music box', rect: [964, 380, 64, 64], at: [990, 600], face: 'n',
        look: async () => { await say('narr_look_musicbox'); F().saw_box = true; } }, // the recognition plays when Alan asks Lacerda about it
      { name: 'Display case', rect: [655, 285, 215, 240], at: [655, 605], face: 'e', // beside it: his hand comes down on the tongue
        look: () => { F().case_known = true; return F().has_tongue ? say('narr_look_case_twin') : (F().saw_case ? (F().tongue_sketched ? joke('alan_look_case') : S.sketchTongue()) : (F().saw_case = true, say('narr_look_case').then(() => S.sketchTongue()))); },
        use: () => S.lacerdaHere() ? say('lacerda_hands') : say(F().case_open ? 'alan_noswap' : 'alan_case_locked'),
        take: () => S.lacerdaHere() ? say('lacerda_hands') : F().case_open ? S.grabTongue() : say('alan_case_locked'),
        items: {
          vkey: async () => {
            if (S.lacerdaHere()) return say('lacerda_hands');
            if (F().case_open) return S.done();
            F().case_open = true;
            sfx('case_open');
            await say('alan_case_open');
          },
          magnifier: () => F().tongue_sketched ? joke('alan_look_case') : S.sketchTongue(),
          notebook: () => F().tongue_sketched ? joke('alan_look_case') : S.sketchTongue(),
          // the twin from the Sé reserve: same pour, same marks, same weight
          twin: async () => {
            if (S.lacerdaHere()) return say('lacerda_hands');
            if (!F().case_open) return say('alan_case_locked');
            G.takeItem('twin'); give('tongue'); F().has_tongue = true; F().swapped = true; F().twin_swapped = true; F().grabbed = false;
            // the real one lifted off the velvet, the twin laid where it was
            const p = G.player; p.dir = 'e'; p.pose = 'reach'; lifted = true;
            await G.wait(window.FAST ? 20 : 650); lifted = false; await G.wait(window.FAST ? 20 : 250); p.pose = null;
            await say('alan_swap_twin');
          },
          any: 'alan_fail_lacerda_item',
        } },
      { name: 'Leave the shop', rect: [0, 690, 1280, 30], at: [640, 712], exit: 'antiques_out', entry: 'antiques' },
      // (the middle of that strip sits under the inventory bar: the bottom corners are the way out too)
      { name: 'Leave the shop', rect: [0, 650, 300, 70], at: [170, 700], exit: 'antiques_out', entry: 'antiques' },
      { name: 'Leave the shop', rect: [980, 650, 300, 70], at: [1110, 705], exit: 'antiques_out', entry: 'antiques' },
    ],
    // three actions while Lacerda is in the back room
    async onAction(t, verb) {
      if (!F().lac_away || verb === 'look' || verb === 'talk') return;
      F().lac_actions = (F().lac_actions || 0) + 1;
      if (F().lac_actions >= 3 || F().swapped) await S.lacerdaReturns();
    },
    leave() {
      if (F().lac_away && !F().swapped) {
        F().lac_away = false;
        F().lac_actions = 0;
        F().case_open = false;
        if (F().grabbed) { G.takeItem('tongue'); F().grabbed = false; F().has_tongue = false; }
      }
    },
    async enter() {
      // the first sight of him: the cream suit Celeste described
      if (!F().lac_suit_seen && S.lacerdaHere()) { // he greets him, and Alan looks at the suit
        F().lac_suit_seen = true; if (!F().lac_greeted) { F().lac_greeted = true; await say('lacerda_hello_2'); } await say('alan_suit_recognise', 'lacerda_weather');
      }
    },
  };
  // Each fact is told once, and only while he is in the room; after that (or without him) the narrator speaks for the shop.
  const TELLS = {
    tiles: ['lacerda_hist_tiles'],
    river: ['lacerda_hist_river', 'alan_hist_river', 'lacerda_hist_river_2'],
    map: ['lacerda_hist_map', 'alan_hist_map'],
    wood: ['lacerda_hist_wood', 'alan_hist_wood'],
    china: ['lacerda_hist_china'],
    vincent: ['lacerda_hist_vincent', 'alan_hist_vincent'],
    bertrand: ['lacerda_hist_bertrand', 'alan_hist_bertrand'],
    rhino: ['lacerda_hist_rhino', 'alan_hist_rhino'],
    cage: ['lacerda_hist_cage'],
  };
  S.lacerdaTells = async function (k) {
    const told = F().lac_tells || (F().lac_tells = []);
    if (!S.lacerdaHere() || told.includes(k)) return say('narr_look_antiques');
    told.push(k);
    await G.wait(window.FAST ? 20 : 500); // a moment's look at the thing, then he turns to the voice
    const p = G.player, l = G.npc('lacerda');
    p.dir = l.x > p.x ? 'e' : 'w'; l.dir = p.x > l.x ? 'e' : 'w';
    // (these hang round his head: his words go to the box at the bottom)
    if (['tiles', 'river', 'map', 'wood'].includes(k)) for (const id of TELLS[k]) await G.say(id, { low: id.startsWith('lacerda') }); else await say(...TELLS[k]);
  };
  S.lacerdaHere = () => { const l = G.npc('lacerda'); return l && l.visible; };
  // Alan can't touch it, so he draws it: the notebook page Abílio will read
  S.sketchTongue = async function () {
    if (F().tongue_sketched) return joke('alan_look_case');
    const p = G.player; p.dir = 'n';
    await S.posed('write', () => say('alan_sketch_tongue'));
    F().tongue_sketched = true; S.lore && S.lore('case');
  };
  S.grabTongue = async function () {
    // taking it without a swap: he'll notice the velvet
    G.npc('lacerda'); F().grabbed = true; give('tongue');
    await say('alan_noswap');
  };
  S.talkLacerda = async function () {
    // they have never met: he knows of Alan only as the last Sineiro (said once, as Alan comes in; a save from before that hears it at the first talk)
    if (!F().lac_greeted) { F().lac_greeted = true; await say('lacerda_hello_2'); }
    await G.dialog([
      { line: 'alan_lac_clocks', once: true, run: async () => {
        await say('lacerda_clocks');
        await joke('alan_collect');
        await say('lacerda_charming'); // (the tagged clocks he has to look at himself)
      } },
      { line: 'alan_lac_case', once: true, run: async () => { await say('lacerda_case', 'lacerda_velvet'); F().case_known = true; } },
      { line: 'alan_lac_joaquim', once: true, run: () => say('lacerda_joaquim_day') },
      { line: 'alan_lac_fog', once: true, run: () => say('lacerda_fog') },
      { line: 'alan_lac_family', once: true, run: () => say('lacerda_family') },
      { line: 'alan_lac_box', when: () => F().saw_box && !F().has_tongue, bye: true, run: () => S.lacerdaLeaves() },
      { label: 'Goodbye.', bye: true, run: () => say('lacerda_bye') },
    ]);
  };
  // behind the counter he stands a little taller than the floor there would have him (348 px): on his way out and back in
  // he comes to the other size with the ground he covers, not in one step
  const counterH = (a, into) => {
    if (window.FAST) return; const E = window.Engine, K = 220;
    const iv = setInterval(() => {
      const u = Math.max(0, Math.min(1, (a.x - 250) / K)), own = E.scaleAt(a.y); a.h = 348 + (own - 348) * u;
      if (!a.walking || !into && u >= 1) { clearInterval(iv); if (!into && u >= 1) a.h = null; }
    }, 16);
  };
  S.lacerdaLeaves = async function () {
    // Alan knows the box: it's on the shelf behind his grandfather in Amália's photograph
    if (!F().box_recognised) { F().box_recognised = true; await say('alan_recognise'); await say('lacerda_trinket'); }
    await say('lacerda_box');
    const lac = G.npc('lacerda'); counterH(lac, false);
    await lac.walkTo(470, 565); await lac.walkTo(1190, 565); lac.h = null;
    lac.visible = false; F().lac_away = true; F().lac_actions = 0;
  };
  S.lacerdaReturns = async function () {
    const lac = G.npc('lacerda');
    F().lac_away = false;
    lac.visible = true; lac.x = 1190; lac.y = 575; lac.h = null;
    if (F().grabbed && !F().swapped) await lac.walkTo(990, 600); else await lac.walkTo(1112, 574); // to the shelf, with the key
    lac.dir = 'w';
    if (F().grabbed && !F().swapped) {
      await say('lacerda_putback');
      G.takeItem('tongue'); F().grabbed = false; F().has_tongue = false; F().case_open = false;
      await lac.walkTo(470, 565); counterH(lac, true); await lac.walkTo(250, 545); lac.h = 348; lac.dir = 'e'; // back behind the counter, the size he stands there at
      return;
    }
    await say('lacerda_back_box');
    lac.pose = 'wind'; await G.wait(window.FAST ? 0 : 700); // he bends to the box on the shelf and winds it there
    S.musicBox = sfx('music_box');
    await G.wait(window.FAST ? 20 : 4500);
    lac.pose = null;
    if (F().swapped) {
      F().case_open = false;
      await say('lacerda_pale');
      await G.player.walkTo(640, 712);
      await joke('alan_slip');
      if (S.musicBox) { S.musicBox.stop(1.5); S.musicBox = null; }
      await G.goRoom('antiques_out', 'antiques'); // (out on the pavement, and the door shut behind him)
    } else {
      F().case_open = false;
      await say('lacerda_another');
      await lac.walkTo(470, 565); counterH(lac, true); await lac.walkTo(250, 545); lac.h = 348; lac.dir = 'e'; // back behind the counter, the size he stands there at
    }
  };

  // the chapter closes in the shop: the tongue on the counter, the salt pages
  S.ch3End = async function () {
    if (F().ch3_done) return;
    F().ch3_done = true;
    if (F().twin_swapped) await say('ines_vandal2', 'gag_alan_vandal2', 'ines_promise', 'gag_alan_promise');
    else { await say('ines_vandal'); await joke('alan_vandal'); }
    await say('ines_salt_pages', 'alan_pull');
    G.takeItem('ledger'); F().ledger_with_ines = true;
    const ines = G.npc('ines');
    if (ines && !window.FAST && Math.hypot(ines.x - 610, ines.y - 590) > 40) await ines.walkTo(610, 590); // (at the newspaper she'd stand in Duarte's way)
    if (ines) { ines.pose = 'steam'; F().steaming = true; sfx('kettle_boil', 0.5); }
    await say('ines_steam');
    // twenty minutes with the kettle: Duarte drops by with Amália's message, plays her song,
    // and takes Alan upstairs (saves from before the flirt was a puzzle just get the message)
    await say('ines_twenty'); F().pages_steaming = true;
    await G.wait(window.FAST ? 20 : 3000);
    if (F().flirted_guitar && !F().visit_guitar && G.hasArt('bg:bedroom')) await S.visitGuitar();
    else F().amalia_box = true;
    await S.ch3Close();
  };
  // (the visit saves the game as it goes: Continue after the page was closed there, or while the card was up, picks the ending
  // up from that save. main.js calls it from the shop's and the antique shop's resume)
  S.ch3Resume = async function () {
    const f = F();
    if (f.ch === 4) return S.ch3Close(true);
    if (G.has('ledger')) G.takeItem('ledger'); f.ledger_with_ines = f.steaming = f.pages_steaming = f.amalia_box = true;
    const ines = G.npc('ines'); if (ines) ines.pose = 'steam';
    await G.wait(window.FAST ? 20 : 900);
    if (f.flirted_guitar && !f.visit_guitar && G.hasArt('bg:bedroom')) await S.visitGuitar();
    else if (f.lyrics_on_stool && !f.lyrics_taken) await S.takeLyrics();
    else await S.sinoTalk();
    await S.ch3Close();
  };
  S.ch3Close = async function (carded) {
    if (!carded) {
    // a quarter past five, in the Chiado…
    await G.fade(true);
    await G.goRoom('antiques', null, { instant: true, noEnter: true, noSave: true });
    G.player.visible = false;
    const lac = G.npc('lacerda'); lac.visible = true; lac.h = null; lac.x = 520; lac.y = 600; lac.dir = 'e';
    await G.fade(false);
    await lac.walkTo(700, 600); lac.dir = 'e';
    await G.say('narr_ch3_lacerda2', { offscreen: true }); // the chapter only ends after the swap (the old brass-weight line is retired)
    await G.fade(true);
    F().steaming = false;
    await S.chapter(4, 'narr_ch4_card');
    } else { await G.fade(true); F().steaming = false; }
    await G.goRoom('shop', null, { instant: true, noEnter: true, pos: [440, 606, 'e'] });
    G.player.visible = true;
    // back from the café: if Duarte stayed upstairs, he's downstairs now, charming Inês
    if (F().duarte_scene && !F().duarte_ines && S.duarteInes) await S.duarteInes();
    else await G.fade(false);
    await S.ch4Start();
  };
})();
