// After Alan has flirted with them, Officer Teixeira and Duarte the guitarist each
// come calling at the shop. Inês is behind the counter, so they say it sideways;
// Alan, scarlet, invents a reason to take them upstairs to his room.
(function () {
  const { G, F, say, ROOMS, sfx, give } = window.S;
  const T = ms => G.wait(window.FAST ? 20 : ms);

  // side-on strides for walking in (until painted, the standing frame glides)
  const strides = k => window.SPRITES[k + '_walk1'] ? [k + '_walk1', k + '_walk2'] : [k + '_visit'];
  S.CHARS.cop_visit = { scale: 1.0, speed: 0.8, frames: { idle: ['cop_visit'], talk: ['cop_visit_talk', 'cop_visit'], walk: strides('cop'), poses: { key: 'cop_visit_key' } } };
  S.LINE_POSE.teixeira_key_first = ['npc_phone', 'key']; // Ferreira's key, held out
  // after the paintings: the officer cuffed on the bed, Duarte on the floor with his guitar (small looping idles)
  S.CHARS.cop_bed = { scale: 1.0, idleHold: [1.6, 2.6], variantHold: [0.9, 1.6], frames: { idle: ['cop_side1', 'cop_side2', 'cop_side3', 'cop_side4'], talk: ['cop_side2', 'cop_side1'] } };
  // the bed pose (approved; ?copbed=old for the old one on the floor): Teixeira up on the bed against the pillows, legs along the mattress,
  // the jacket bunched between his legs, his wrist cuffed up by his head to the headboard (Canva; three small idle moves
  // by Gemini: a glance at the cuff, a tug on the chain, a hand on the jacket). The room painting is the usual one.
  const COP_BED_NEW = !/[?&]copbed=old\b/.test(location.search);
  if (COP_BED_NEW) {
    S.CHARS.cop_bed = { scale: 1.0, idleHold: [1.4, 2.4], variantHold: [0.8, 1.4], anim: { sway: 0.3, nod: 0.6, rig: 'flat' },
      frames: { idle: ['cop_bed1', 'cop_bed2', 'cop_bed1', 'cop_bed3', 'cop_bed1', 'cop_bed4'], talk: ['cop_bed1', 'cop_bed2'] } };
  }
  S.CHARS.guitar_floor = { scale: 1.0, idleHold: [1.2, 2], variantHold: [0.8, 1.4], frames: { idle: ['guitar_floor1', 'guitar_floor3', 'guitar_floor2', 'guitar_floor4'], talk: ['guitar_floor2', 'guitar_floor4'] } };
  S.CHARS.guitar_visit = { scale: 1.0, speed: 0.75, frames: { idle: ['guitar_visit'], talk: ['guitar_visit_talk'], walk: strides('guitar') } };

  // who is calling today (only while a visit is playing)
  let visitor = null;
  const visitorDefs = (x, y, dir) => [
    { id: 'npc_phone', ch: 'cop_visit', x, y, dir, name: 'Officer Teixeira', when: () => visitor === 'cop', look: 'alan_npc_phone' },
    { id: 'npc_guitar', ch: 'guitar_visit', x, y, dir, name: 'Duarte', when: () => visitor === 'guitar', look: 'alan_npc_guitar' },
  ];
  ROOMS.shop.npcs = (ROOMS.shop.npcs || []).concat(visitorDefs(866, 684, 'w')); // on the rug, clear of the counter

  // ---------------------------------------------------------------- Alan's room, upstairs
  ROOMS.bedroom = {
    name: "Alan's room", bg: 'bedroom',
    // afterwards: the bed wrecked and the visitor's clothes all over the floor
    bgs: ['bedroom_after_cop', 'bedroom_after_guitar'],
    bgFn: () => visitor === 'cop_bed' ? 'bedroom_after_cop' : visitor === 'guitar_floor' ? 'bedroom_after_guitar' : 'bedroom', noSave: true, music: { id: 'alan_theme', vol: 'quiet' }, ambience: 'shop', floor: 'wood',
    walk: [[330, 500], [860, 500], [1010, 716], [120, 716]], // between the bookshelf and the bed
    // Alan and his visitor are shown as painted here: no room light, rims or cast shadows over them
    get unlit() { return visitor ? /^(pair_|cop_|guitar_|duarte_|alan)/ : /^pair_guitar_/; },
    scale: [490, 400, 716, 500],
    light: { ambient: 'rgb(205,180,150)', base: 0.8, rim: 'rgba(255,210,160,0.25)', rimSide: 1 },
    lights: [{ x: 780, y: 268, rgb: '255,200,130', kind: 'gas', seed: 5, glow: 90, ga: 0.3, power: 0.55, reach: 800, floor: [780, 480], height: 260 }],
    backKey: () => (S.duarteFloor || []).filter(o => !o.hide.includes(G.player.pose)).map(o => o.k).join() + '/' + (visitor === 'cop' ? (S.copFloor || []).map(o => o.k).join() : ''), // what lies on the floor: a change shows in the same picture as the figures' own
    animBack(g, t) {
      S.windowFog(g, t, [492, 55, 194, 257], '190,196,210', 0.14); // the fog past the window (the glass itself)
      for (const o of S.duarteFloor || []) if (!o.hide.includes(G.player.pose)) {
        const u = o.from == null ? 1 : Math.max(0, Math.min(1, (t - o.from) / o.ease));
        if (u) { g.save(); g.globalAlpha *= u; g.drawImage(o.im, o.x, o.y, o.w, o.h); g.restore(); }
      } // his guitar, their clothes, where they were put down
      if (visitor === 'cop') for (const o of S.copFloor || []) g.drawImage(o.im, o.x, o.y, o.w, o.h); // what comes off stays on the floor (Teixeira's visit)
      FX.trickles(g, t, [493, 57, 193, 255], 6, '200,205,220', 0.3); // rain on the window
      FX.twinkle(g, t, [[514, 270], [530, 272], [557, 262], [569, 289], [616, 280], [642, 262], [641, 217], [674, 204]], '255,210,140'); // the town's windows, now and then one going out
    },
    anim(g, t) { FX.motes(g, t, 690, 170, 200, 260, 14, '255,215,160'); FX.moth(g, t, 782, 262, 34, 16, 5); }, // dust in the lamp light, a moth round it
    entries: { default: [700, 640, 'w'] },
    npcs: visitorDefs(440, 640, 'e').concat([
      COP_BED_NEW ? { id: 'npc_phone', ch: 'cop_bed', x: 950, y: 400, h: 193.2, dir: 'e', fixedDir: true, name: 'Officer Teixeira', when: () => visitor === 'cop_bed' }
        : { id: 'npc_phone', ch: 'cop_bed', x: 1080, y: 786, h: 540, dir: 'w', fixedDir: true, name: 'Officer Teixeira', when: () => visitor === 'cop_bed' },
      { id: 'npc_guitar', ch: 'guitar_floor', x: 975, y: 706, h: 360, dir: 'w', fixedDir: true, name: 'Duarte', when: () => visitor === 'guitar_floor' },
    ]),
    hotspots: [],
    // the footboard, bar by bar, in front of whoever lies on the bed (Duarte's visit)
    occluders: [{ y: 687, when: () => visitor === 'guitar', polys: [
      [[1050, 397], [1056, 387], [1064, 384], [1071, 387], [1076, 397], [1073, 409], [1072, 418], [1076, 418], [1076, 446], [1071, 450], [1071, 588], [1073, 592], [1073, 655], [1070, 686], [1052, 686], [1050, 655], [1050, 592], [1053, 588], [1053, 450], [1049, 446], [1049, 418], [1053, 409]], // the post and its knob
      [[1074, 427], [1105, 425], [1130, 416], [1150, 402], [1170, 386], [1195, 375], [1222, 372], [1250, 376], [1280, 384], [1280, 394], [1250, 386], [1222, 382], [1198, 385], [1176, 396], [1156, 412], [1134, 426], [1108, 435], [1074, 437]], // the top rail
      [[1121, 430], [1131, 430], [1130, 596], [1123, 596]], [[1225, 436], [1231, 436], [1231, 596], [1225, 596]], // the straight bars
      [[1192, 384], [1198, 386], [1180, 410], [1172, 440], [1173, 596], [1167, 596], [1166, 440], [1174, 408]],
      [[1072, 594], [1280, 594], [1280, 605], [1072, 605]], // the bottom rail
    ] }],
    // the bed pose's contact shadow on the bedding (not with ?copbed=old)
    layers: [{ img: 'cop_bed_shadow', x: 834, y: 227, when: () => COP_BED_NEW && visitor === 'cop_bed' }],
  };

  // the officer's own handcuffs: from his wrist to a ring locked round the footboard post
  const CUFF_AT = { cop_side1: [70, 67], cop_side2: [70, 67], cop_side3: [62, 65], cop_side4: [70, 70], // wrist band, sprite px
    cop_bed1: [68, 98], cop_bed2: [68, 98], cop_bed3: [68, 96], cop_bed4: [68, 98] };
  const POST = COP_BED_NEW ? { x: 872, y: 246, half: 7 } : { x: 1062, y: 412, half: 7 }; // (the new pose: the headboard's top rail, behind his head)
  ROOMS.bedroom.animFg = function (g) {
    const a = visitor === 'cop_bed' && G.npc('npc_phone');
    if (!a || !a.visible) return;
    const key = a.cur || a.frameKey(), A = a.place(key, a.lastFlip), pt = CUFF_AT[key];
    if (!A || !pt) return;
    const s = A.w / A.sp.w;
    const wx = a.x + A.x + (A.flipped ? A.sp.w - pt[0] : pt[0]) * s, wy = a.y + A.y + pt[1] * s;
    const rx = 10, ry = 4, ex = POST.x + rx - 1, ey = POST.y + 1;
    g.save(); g.lineCap = 'round';
    // chain: small links, sagging slightly
    const n = Math.max(3, Math.round(Math.hypot(ex - wx, ey - wy) / 5));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = wx + (ex - wx) * t, y = wy + (ey - wy) * t + Math.sin(t * Math.PI) * 2;
      g.save(); g.translate(x, y); g.rotate(Math.atan2(ey - wy, ex - wx) + (i % 2 ? Math.PI / 2 : 0));
      g.beginPath(); g.ellipse(0, 0, 3.4, 1.9, 0, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(45,42,38,0.85)'; g.lineWidth = 2.2; g.stroke();
      g.strokeStyle = 'rgb(100,94,84)'; g.lineWidth = 1.2; g.stroke(); g.restore();
    }
    const ring = (from, to) => {
      g.beginPath(); g.ellipse(POST.x, POST.y, rx, ry, 0, from, to);
      g.strokeStyle = 'rgba(40,37,33,0.85)'; g.lineWidth = 4.4; g.stroke();
      g.strokeStyle = 'rgb(96,90,80)'; g.lineWidth = 2.8; g.stroke();
      g.save(); g.translate(0, -0.8); g.strokeStyle = 'rgba(200,185,160,0.35)'; g.lineWidth = 0.8; g.stroke(); g.restore();
    };
    // back of the ring only where it shows either side of the post, then the front over it
    g.save(); g.beginPath(); g.rect(0, 0, POST.x - POST.half, 720); g.rect(POST.x + POST.half, 0, 1280, 720); g.clip();
    ring(Math.PI, Math.PI * 2); g.restore();
    ring(0, Math.PI);
    g.restore();
  };

  const SHELF = 150; // the front of the bookshelf, where the officer's back meets it
  // where the officer's torso starts in each frame (sprite px at chest height); the cuffs frame sets the mark
  const TORSO = { shelf: 65, jacket: 61, neck: 28, tshirt: 73, buttons: 108, shelf2: 61, belt: 22, belt2: 57, trousers: 29, cuffs: 66 };
  // the two of them as one painted pair, standing on Alan's feet (as with Zé). The first painting takes
  // over from the two figures: both step to where it has them, then it dissolves in (S.pairIn)
  let pairV = null;
// one movement of Duarte's visit (js/story/duarteruns.js), its sounds on its frames; Duarte's feet stay where they are, and
  // what a movement leaves on the floor stays there (S.duarteFloor, drawn by the room; not while a movement's own frames show it)
  S.duarteRun = async function (k, to) {
    const R = S.DUARTE_RUNS, E = window.Engine, p = G.player, T = ms => G.wait(window.FAST ? 0 : Math.max(0, ms)), now = () => performance.now();
    const H = R.heap[k], D = (to || H) && S.pairPartnerAt(p.pose || p.pairKey), m = window.SPRITES[to], id = 'dr_' + k, s0 = p.height() / 720;
    if (E.ensure && !window.FAST) await E.ensure(R[k].concat(to || [], H ? H.k : []).map(f => 'spr:' + f));
    const im = H && E.IMG && E.IMG['spr:' + H.k];
    const F = S.CHARS.alan.frames, set = p.set && F.sets && F.sets[p.set], O = set && set.poses ? set : F;
    O.poses = Object.assign({}, O.poses, { [id]: { frames: R[k], fps: R.fps } });
    const len = R[k].length * 1000 / R.fps;
    p.cur = null; p.pose = id; // (a straight cut: the first frame is the painting it starts from)
     if (m) { p.x = D.x - (m.px - m.ax) * s0; p.pairKey = to; }
    const t0 = now();
    for (const [snd, v, n] of R.snd[k]) { await T(t0 + n * 1000 / R.fps - now()); sfx(snd, v); }
    await T(t0 + len - now());
    if (im) (S.duarteFloor = (S.duarteFloor || []).filter(o => k !== 't5' || o.k !== 'duarte_heap_4')).push({ k: H.k, im, hide: { t2: ['dr_t2'], t4: ['dr_t5'], t5: [] }[k], x: D.x + H.dx * s0, y: D.y + H.dy * s0, w: H.w * s0, h: H.h * s0 });
    if (to) { p.cur = null; p.pose = to; }
  };
    async function pair(pose, ms, wall, torso) {
    if (!window.SPRITES[pose]) return; // a frame that was never painted is simply skipped
    const p = G.player;
    let x = p.x;
    if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(['spr:' + pose]); // (its size sets where he stands: not in yet, the two of them stayed in the middle of the room)
    if (wall != null) { // the left figure's back against the wall, lined up on his torso rather than a raised arm
      const A = p.place(pose, false);
      if (A) x = wall - A.x + (torso == null ? 0 : (TORSO.cuffs - torso) * A.w / A.sp.w);
    }
    if (pairV && pairV.visible) {
      const v = pairV; pairV = null;
      if (wall != null) { // he backs up to the shelf as Alan crosses to him
        const x0 = p.x; p.x = x; const o = S.pairPartnerAt(pose); p.x = x0;
        await Promise.all([v.walkTo(o.x, o.y), p.walkTo(x, p.y)]); v.x = o.x; v.y = o.y;
      }
      await S.pairIn(v, pose);
    } else await S.pairStep(pose, x);
    await T(ms);
  }
  // a move made while the lines are spoken (not in a pause between them): the lines start, and `at` (a share of the
  // first line's length) into them the move begins; both have to finish before the scene goes on
  const lineSecs = id => { const L = window.LIPSYNC || {}; for (const s in L) if (L[s][id]) return L[s][id][0]; return 2.5; };
  async function along(lines, at, move) {
    const go = T(lineSecs(lines[0]) * 1000 * at).then(move);
    await Promise.all([say(...lines), go]);
  }
  async function upstairs(who, at, vx, vy) {
    await G.fade(true);
    await G.goRoom('bedroom', null, { instant: true, noEnter: true, noSave: true, pos: at });
    const v = G.npc(who === 'cop' ? 'npc_phone' : 'npc_guitar'); if (v) { v.dir = 'e'; if (vx != null) v.x = vx; if (vy != null) v.y = vy; }
    // the paintings of the scene, asked for while the screen is black
    if (window.Engine.want && !window.FAST) Object.keys(window.SPRITES).filter(k => (who === 'cop' ? /^pair_cop_|^cop_heap_/ : /^pair_duarte_|^duarte_dn_|^alan_dn_/).test(k)).forEach(k => window.Engine.want('spr:' + k, true));
    G.player.dir = 'w';
    await G.fade(false);
    return v;
  }
  // Teixeira's visit: one movement between two paintings, both men in every frame (js/story/copruns.js), then painting `to` (null: the
  // movement's last frame stays). heaps: the clothes on the floor from here on
  const copFloor = (...ks) => { const E = window.Engine, H = S.COP_RUNS.heaps; S.copFloor = ks.map(k => ({ k, im: E.IMG && E.IMG['spr:' + k], x: H[k][0], y: H[k][1], w: H[k][2], h: H[k][3] })).filter(o => o.im); };
  const copWant = (...ks) => { const E = window.Engine, R = S.COP_RUNS; if (E.want && !window.FAST) ks.flatMap(k => R[k] || [k]).reverse().forEach(f => E.want('spr:' + f, true)); }; // (each goes to the front of the queue: last first)
  const COP_LATE = ['cop_heap_tee', 'sa', 'open', 'sb', 'bare', 'cop_heap_shirt', 'sc', 'tug', 'form', 'eyes', 'drop', 'cov', 'jeans', 'cop_heap_uniform', 'cop_heap_trousers', 'cop_heap_jeans', 'cop_heap_boots', 'trunks', 'up', 'cuffs'];
  // The two of them close up, waist up, without a second painting: the room behind, soft, and the player drawn again at the painting's own
  // sharpness over it, so lips, blinks and breath go on. It is put up as a full-screen painting already on its way out (stills.js) that
  // never fades: a line said over a painting would move nobody's lips. (cx, cy: the middle of the frame, in the room.)
  const closeUp = (cx, cy, K = 2.2) => {
    const E = window.Engine, p = G.player, bg = E.IMG && E.IMG['bg:' + E.curBg()]; if (window.FAST || !bg) return;
    const w = E.W / K, h = E.H / K, x0 = Math.max(0, Math.min(E.W - w, cx - w / 2)), y0 = Math.max(0, cy - h / 2), c = document.createElement('canvas'); c.width = 640; c.height = 360;
    c.getContext('2d').drawImage(bg, x0 * bg.width / E.W, y0 * bg.height / E.H, w * bg.width / E.W, h * bg.height / E.H, 0, 0, 640, 360); // (half size: softly out of focus)
    let fig = null;
    E.still = { name: E.curBg(), t: 0, alpha: 1, target: 0, rate: 1e-9, dur: 14, zoom: [1, 1], pan: [[0.5, 0.5], [0.5, 0.5]], vignette: 0.35, over: g => {
      const r = E.RS, f = p.fig; g.save(); g.setTransform(r, 0, 0, r, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, E.W, E.H);
      g.scale(K, K); g.translate(-x0, -y0); E.RS = 2; p.fig = fig; try { p.draw(); if (p.overlay) p.overlay(g, p, E.time); } finally { E.RS = r; fig = p.fig; p.fig = f; }
      g.restore(); if (E.room.grade) { g.fillStyle = E.room.grade; g.fillRect(-9, -9, 9999, 9999); }
    } };
  };
  const wide = () => { if (window.Engine.still && window.Engine.still.rate === 1e-9) window.Engine.still = null; };
  // every movement in the scene's order, fetched from the moment he says yes in the shop; a phone, short of memory, takes two and the
  // rest as they come (copWant in the scene)
  const copAhead = () => { const m = q => window.matchMedia && matchMedia(q).matches; copWant(...['cap', 'arm'].concat(m('(pointer: coarse)') || (navigator.deviceMemory || 8) <= 4 || S.COP_PAINTED ? [] : ['jac', 'tee', 'tee2', 'but', 'cop_heap_drop', ...COP_LATE])); };
  S.copRun = async function (k, to, at, heaps, snd) {
    const R = S.COP_RUNS, L = R[k], fps = R.fps[k], E = window.Engine, p = G.player, T = ms => G.wait(window.FAST ? 0 : Math.max(0, ms)), now = () => performance.now();
    if (E.ensure && !window.FAST) await E.ensure(L.concat(to || [], heaps || []).map(f => 'spr:' + f));
    if (heaps && L.length === 1) copFloor(...heaps); // a single held picture: the clothes lie there from its first moment
    const film = window.SPRITES[L[0]].cut, F = S.CHARS.alan.frames, set = p.set && F.sets && F.sets[p.set], O = set && set.poses ? set : F, id = 'ck_' + k, t0 = now();
    if (pairV) { const v = pairV; pairV = null; p.pairWho = v.id; p.pairNpc = v; p.dir = 'e'; v.visible = false; } // the two standing figures are the film's first frame
    if (film) { // a straight cut: the first frame is the painting it starts from
      O.poses = Object.assign({}, O.poses, { [id]: { frames: L, fps } });
      if (R.x[k]) p.x = R.x[k];
      p.cur = null; p.pose = id;
      for (const [n, id2, v] of snd || []) { await T(t0 + n * 1000 / fps - now()); sfx(id2, v); }
      await T(t0 + L.length * 1000 / fps - now());
    } else {
      p.x = 396; p.y = 645;
      for (let i = 0; i < L.length; i++) { p.crossFade(0.7 / fps); p.pose = L[i]; await T(t0 + (i + 1) * 1000 / fps - now()); }
    }
    if (heaps) copFloor(...heaps);
    p.pairKey = to || L[L.length - 1];
    if (!to) { p.pose = p.pairKey; return; }
    if (film) p.cur = null; else p.crossFade(0.12); // (a film's last frame is the painting: cut, or the old frame shows once at the new place)
    p.pose = to; if (at) [p.x, p.y] = at;
  };
  // the second half, from the bookshelf painting to the handcuffs (the movements inside the held pictures: js/story/copmoves.js)
  const copSecond = S.copSecond = async () => {
    const p = G.player, E = window.Engine, R = S.COP_RUNS;
    // a change of eyes: the same picture with him looking elsewhere, a straight cut
    const look = k => { if (window.FAST || !(E.IMG && E.IMG['spr:' + k])) return; p.cur = null; p.pose = p.pairKey = k; };
    const cues = async l => { const t0 = performance.now(); for (const [ms, f, v] of l) { await T(t0 + ms - performance.now()); if (typeof f === 'function') f(); else sfx(f, v); } }; // [ms, sound, volume] or [ms, what happens]
    if (E.ensure && !window.FAST) await E.ensure(['cop_heap_tee', ...R.sa, 'pair_ck_open_000'].map(k => 'spr:' + k));
    p.x = 396; p.y = 645; p.dir = 'e'; p.cur = null; p.pose = p.pairKey = R.sa[0]; copFloor('cop_heap_tee'); // back in the room as the painting left them: his fists in the shirt
    S.copLife(true);
    try {
      await T(300); await G.fade(false); await T(400);
      await S.copRun('sa', 'pair_ck_open_000', null, null, [[14, 'cloth_shirt', 0.35], [22, 'v_cop_whimper', 0.35]]); // pulls it open, a step back, a hand on the officer's chest
      await T(600);
      await S.copRun('sb', 'pair_ck_bare_000', null, ['cop_heap_shirt', 'cop_heap_tee'], [[26, 'cloth_shirt', 0.35], [44, 'cloth_jacket', 0.25], [80, 'cloth_jacket_2', 0.3]]); // the shirt off his shoulders, to the floor
      await T(400);
      await Promise.all([S.copRun('sc', 'pair_ck_tug_000', null, null, [[28, 'belt_buckle', 0.3]]), T(2800).then(() => say('alan_room_cop_7'))]); // by the duty belt, closer
      if (E.ensure && !window.FAST) await E.ensure(R.eyes.map(k => 'spr:' + k));
      // close, their hands below the picture: "Equipment.", and Alan at the belt, short pulls and a long one that takes the officer along
      closeUp(312, 222, 2.9); await say('phone_room_7'); await T(200);
      S.copMark('belt');
      await cues([[120, 'belt_buckle', 0.5], [560, 'belt_buckle_3', 0.4], [760, () => look('pair_ck_tug_001')], [1080, 'cloth_jacket_2', 0.35], [1420, 'cloth_jacket_3', 0.3], [1980, 'belt_snap', 0.55], [2180, 'v_cop_gasp', 0.35],
        [2380, () => look('pair_ck_tug_000')], [2620, 'cloth_sweater', 0.45], [3050, () => {}]]);
      await S.copRun('form'); S.copMark('form'); wide();
      await Promise.all([say('alan_room_cop_8'), cues([[1300, () => look('pair_ck_form_001')], [1500, 'belt_buckle_2', 0.25], [2350, () => look('pair_ck_form_000')], [3950, 'belt_buckle', 0.18]])]); // the belt in Alan's hand; he looks down at himself
      closeUp(335, 262); await say('phone_room_8'); // "Is there a form?"
      // he finds that he is standing there in his shorts: the raised hands come down past the edge of the picture and cross in front of him
      if (E.ensure && !window.FAST) await E.ensure(R.drop.concat(R.cov, R.jeans).map(k => 'spr:' + k));
      look('pair_ck_form_001'); await T(260); sfx('cloth_shirt', 0.25); await S.copRun('drop'); S.copMark('cover'); wide(); await S.copRun('cov');
      sfx('v_cop_whimper', 0.3); await T(620); look('pair_ck_jeans_000'); await T(320); // a glance at Alan, and away
      await along(['phone_room_9', 'alan_room_cop_9'], 0.12, async () => { // Alan's own come down as he asks if it is legal: one leg out, a hop to stay up
        sfx('cloth_sweater', 0.4); await S.copRun('jeans'); await T(90); S.copMark('hop'); await cues([[470, 'step_wood', 0.45], [560, 'cloth_jacket_2', 0.25], [1500, () => look('pair_ck_jeans_006')], [2500, () => look('pair_ck_jeans_005')]]);
      });
      // the rest comes off below the picture; his own handcuffs only on "I don't think I can"
      closeUp(335, 244); await along(['alan_cuff_1'], 0.25, () => cues([[0, 'cloth_shirt', 0.3], [300, () => look('pair_ck_jeans_006')], [700, 'cloth_jacket_2', 0.3], [1500, () => look('pair_ck_jeans_005')]]));
      if (E.ensure && !window.FAST) await E.ensure(R.cuffs.concat(R.up).map(k => 'spr:' + k));
      await S.copRun('trunks', null, null, ['cop_heap_uniform', 'cop_heap_trousers', 'cop_heap_jeans', 'cop_heap_tee', 'cop_heap_boots']); wide(); await T(900);
      // close: the handcuffs going round on his finger, slower, until they hang; his hands go up again; the click
      S.copMark('spin'); { const r = S.copRun('up'); closeUp(335, 244); await r; }
      await cues([[0, 'keys_ring', 0.3], [900, 'key_jingle', 0.22], [1750, 'key_jingle', 0.14], [2650, 'handcuff_click', 0.35], [3050, () => {}]]);
      await say('phone_cuff_1');
      hardArt(); wide(); await say('alan_cuff_2'); // dangling them in front of his face
    } catch (e) { S.copLife(false); throw e; }
  };
  // the hard way, in paintings: from "Wrists." to the officer cuffed to the headboard with the key in the band of his cap (Alan
  // finds it there: alan_key_1). The user's own choice, order and words; the handcuffs close on the picture where they go on
  const HARD = ['wall', 'floor', 'serve', 'salute', 'train', 'cuffs', 'key', 'cap', 'wrist', 'bed', 'push', 'dare'].map(n => 'still_cop_' + n);
  const hardArt = () => { const E = window.Engine; if (E.want && !window.FAST) HARD.flatMap(E.stillKeys).reverse().forEach(k => E.want(k, true)); };
  S.COP_PAINTED = !/[?&]teixeira=old\b/.test(location.search); // (?teixeira=old: the scene as it was, sprites to the handcuffs and then twelve paintings)
  const copHard = async () => {
    const E = window.Engine; hardArt();
    await G.fade(true);
    if (E.ensure && !window.FAST) await E.ensure(E.stillKeys(HARD[0]));
    const off = async (...ids) => { for (const id of ids) { await G.say(id, { offscreen: true }); await T(180); } };
    const shot = async (name, z0, z1, a, b, dur = 11) => { if (E.ensure && !window.FAST) await E.ensure(E.stillKeys('still_cop_' + name)); G.stillTo('still_cop_' + name, { cross: true, rate: 1000, dur, zoom: [z0, z1], pan: [a, b] }); await T(350); };
    await G.showStill(HARD[0], async () => {
      await G.fade(false); await T(300);
      await off('phone_hard_1', 'alan_hard_1'); await T(250);
      await shot('floor', 1, 1.06, [0.45, 0.5], [0.44, 0.42]); sfx('floor_creak', 0.35); sfx('v_cop_gasp', 0.3); await T(500); await off('phone_hard_2'); await T(350);
      await shot('serve', 1, 1.06, [0.5, 0.45], [0.46, 0.4]); sfx('key_jingle', 0.3); await T(300); await off('alan_hard_2'); await T(300);
      await shot('salute', 1, 1.06, [0.5, 0.5], [0.52, 0.42]); await off('phone_hard_3', 'alan_hard_3'); await T(400);
      await shot('train', 1, 1.05, [0.5, 0.45], [0.5, 0.4], 15); sfx('v_alan_mmm', 0.35); await T(700); await off('alan_hard_4', 'phone_hard_4'); await T(300);
      await shot('cuffs', 1, 1.07, [0.5, 0.45], [0.55, 0.42]); sfx('keys_ring', 0.35); await T(350); await off('alan_hard_5'); await T(350);
      await shot('key', 1, 1.05, [0.48, 0.5], [0.45, 0.5], 13); sfx('key_jingle', 0.3); await T(250); await off('alan_hard_6', 'phone_hard_5'); await T(250);
      await shot('cap', 1, 1.06, [0.45, 0.42], [0.42, 0.36], 14); sfx('cloth_shirt', 0.3); await T(200); await off('alan_hard_7', 'phone_hard_6', 'alan_hard_8'); await T(150);
      await shot('wrist', 1, 1.07, [0.5, 0.5], [0.45, 0.45]); sfx('handcuff_click', 0.8); await T(700); await off('phone_hard_7', 'alan_hard_9'); await T(350);
      await shot('bed', 1, 1.12, [0.55, 0.5], [0.42, 0.42], 17); sfx('bed_creak', 0.35); await T(700); await off('alan_hard_10', 'phone_hard_8'); await T(250);
      await shot('push', 1, 1.06, [0.5, 0.4], [0.5, 0.3]); await T(450); await off('alan_hard_11'); await T(500);
      await shot('dare', 1, 1.07, [0.55, 0.45], [0.6, 0.4], 12); await T(250); await off('phone_hard_9'); await T(200); sfx('v_alan_chuckle', 0.4); await T(1500);
    }, { zoom: [1, 1.05], pan: [[0.5, 0.45], [0.45, 0.42]], dur: 11, keep: true });
  };
  // only the second half, for ?scene=visitcop2
  S.copSecondOnly = () => G.busy(async () => {
    await G.fade(true); visitor = 'cop'; G.refreshNpcs(); const v = G.npc('npc_phone'); if (v) v.visible = false;
    await copSecond(); await copHard();
    await G.fade(true); G.endStill(); S.copFloor = null; S.copLife(false); visitor = null; G.player.pose = null; G.player.pairKey = null; G.refreshNpcs(); await G.fade(false);
  });
  // the Discreet path: straight up the stairs in the dark, so the afterwards picks up from there
  async function upstairsDark(who) {
    await G.fade(true);
    await G.goRoom('bedroom', null, { instant: true, noEnter: true, noSave: true, pos: [660, 645, 'w'] });
    return G.npc(who === 'cop' ? 'npc_phone' : 'npc_guitar');
  }
  // the threshold choice: [label, value] pairs
  async function choose(opts) {
    let pick = null;
    await G.dialog(opts.map(([label, v]) => ({ label, bye: true, run: () => { pick = v; } })));
    return pick;
  }
  async function downstairs(back) {
    await G.fade(true);
    visitor = null; G.player.pose = null;
    await G.goRoom('shop', null, { instant: true, noEnter: true, pos: [760, 612, 'w'] });
    await G.fade(false);
    // Ines has opinions about the afternoon
    if (back && G.npc('ines')) { await say(back[0]); G.player.pose = 'fluster'; await say(back[1]); G.player.pose = null; }
    G.autosave();
  }
  // after the painting: the visitor stays where the painting left him; Alan pulls
  // his clothes back on (black briefs -> jeans -> t-shirt -> jacket) and goes down
  // after the painting: the visitor stays where the painting left him while Alan pulls
  // his clothes back on (black briefs -> jeans -> t-shirt -> jacket) and goes down.
  // beats: [dressing stage, ...lines], played in order; coda: the last word, alone in the room
  async function afterwards(state, beats, coda, after) {
    const p = G.player, ready = ['cop_bed', 'guitar_floor'].includes(state) && window.SPRITES[state === 'cop_bed' ? 'cop_side1' : 'guitar_floor1'];
    visitor = ready ? state : (state === 'cop_bed' ? 'cop' : 'guitar');
    G.refreshNpcs(true);
    const D = S.dressing('e');
    p.x = state === 'cop_bed' ? 640 : 608; p.y = 650; await D.stand(); p.pairWho = p.pairNpc = p.pairKey = null; pairV = null;
    if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(Object.keys(window.SPRITES).filter(k => (state === 'cop_bed' ? /^cop_(bed|side)\d?/ : /^guitar_floor/).test(k)).map(k => 'spr:' + k));
    await T(500); await G.fade(false); await T(900); // let the painting finish fading first
    if (state === 'guitar_floor' && S.duarteSong) await S.duarteSong(); // he plays Alan his song, all of it
    for (const [stage, ...lines] of beats) {
      if (typeof stage === 'function') { await stage(); continue; }
      // he dresses while the other one talks ('jeans', 'tee' or 'jacket', from early in the line), and looks up to say his own
      if (!stage) await say(...lines); else if (lines.length) await along(lines, 0.12, () => D[stage]()); else await D[stage]();
    }
    await T(300); D.done();
    p.dir = 'w'; await along2(p, [[500, 700], [110, 712], [-110, 718]]); // out past the bookshelf and out of the room...
    p.visible = false; sfx('stairs', 0.6);  // ...then down the stairs
    if (coda) { await T(500); await say(coda); } // whoever is left behind gets the last word
    if (S.flingBeat) await S.flingBeat(state === 'cop_bed' ? 1 : 2, true); // alone on the stairs
    await downstairs(state === 'cop_bed' ? ['ines_back_cop', 'alan_back_cop'] : ['ines_back_guitar', 'alan_back_guitar']);
    if (after) await after();
  }

  // a line at a time, Alan's pose changing with it (null: his own talking animation)
  async function beats(...list) {
    const p = G.player;
    for (const [pose, line] of list) { p.pose = pose; await say(line); }
    p.pose = null;
  }
  // the floor round the shop counter, for whoever comes in from the street or goes out to it: the counter's front corner meets
  // the floor just below the frame (1112, 745), so the way in and out is along the bottom edge, the shoes cut off by the frame
  // (S.DOORS.shop in js/story/doors.js has the way)
  const comeIn = (v, x, y) => S.comeInBy(v, 'street', [[x, y]], { sound: 'door' }); // the door opens, and round the counter
  const goOut = async (v, ...via) => { for (const q of via) await v.walkTo(...q); return S.leaveBy(v, 'street', { sound: 'door' }); }; // out by the door behind the counter
  const along2 = (a, pts) => { const w = a.walkTo(...pts[0]); a.path.push(...pts.slice(1)); return w; }; // one walk through all the points, no stop between
  async function arrive(who) {
    await G.player.walkTo(716, who === 'cop' ? 646 : 618); // in from the street, out of the doorway (level with the officer, so they stand face to face)
    if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(Object.keys(window.SPRITES).filter(k => (who === 'cop' ? /^cop_(walk[68]_|visit)/ : /^guitar_(walk6_|visit)/).test(k)).map(k => 'spr:' + k));
    { const i = G.npc('ines'); if (i && !window.FAST && Math.hypot(i.x - 610, i.y - 590) > 12) { i.pose = null; await i.walkTo(610, 590); i.dir = 'e'; } } // from her work to her own place, clear of Alan
    visitor = who; G.refreshNpcs(); // (only now: before the door opens nobody is standing on the rug)
    G.player.dir = 'e';
    // in from the door side, a few steps across the front of the counter to the rug
    const v = G.npc(who === 'cop' ? 'npc_phone' : 'npc_guitar');
    if (v && !window.FAST) { const [x, y] = [v.x, v.y]; await comeIn(v, x, y); v.dir = 'w'; }
  }

  // in bed afterwards, cuffed to the headboard, while Alan dresses (also the ?scene=copbed preview)
  const copAfter = () => afterwards('cop_bed', [
    ['jeans', 'phone_key_1'], [null, 'alan_key_1'],           // Alan is dressing from the first word; the key turns up in his hat
    [null, 'teixeira_shift', 'alan_persuasive'], // (phone_key_2/3, alan_key_2/3 no longer play)
    ['tee', 'teixeira_keep'],                     // ...and the key stays in Alan's pocket
    ['jacket', 'ines_cuff'], [null, 'alan_cuff_5'],     // the station is asking after its officer
    [null, 'alan_after_1', 'teixeira_ten'],          // "Ten minutes. Don't go anywhere, Officer." / "Then I'm calling for backup."
  ], 'phone_after_2', async () => { if (S.inesKey) await S.inesKey(); await S.teixeiraKey(); });
  S.copAfter = () => G.busy(copAfter);

  S.visitCop = async function () {
    F().visit_cop = true;
    const p = G.player;
    Sound.cue('alan_theme', { sticky: true }); // Teixeira's visit, upstairs and down
    await G.busy(async () => {
      await arrive('cop');
      // in front of Ines: a polite yard apart, both scarlet
      // the key first (Rui's 'way' turns out to be him), then the bookcases
      await beats(['fluster', 'phone_visit_1'], ['alan_idle2', 'ines_visit_cop'], [null, 'teixeira_key_first']);
      if (!G.has('fkey')) give('fkey');
      await beats(['fluster', 'phone_visit_2b']);
      if (await choose([['Show him the oak monographs.', 'yes'], ['Just the key, Officer.', 'no']]) !== 'yes') {
        // the key at the door, and a rain check
        await say('teixeira_doorkey'); p.pose = 'wink'; await say('alan_raincheck'); p.pose = null;
        if (!G.has('fkey')) give('fkey'); // (he handed it over as he came in)
        const tv = G.npc('npc_phone'); if (tv && !window.FAST) await goOut(tv);
        visitor = null; G.refreshNpcs(); G.autosave();
        return;
      }
      F().teixeira_scene = true;
      if (!S.discreet()) copAhead();
      await beats([null, 'alan_visit_cop']); p.dir = 'w'; await T(200); // to Inês, before he's too flustered to turn
      await beats(['fluster', 'ines_visit_after']);
      const disc = S.discreet(); // Discreet: straight from the arrival to the afterwards
      const v = disc ? await upstairsDark('cop') : await upstairs('cop', [660, 645, 'w'], 229.4, 641); // he backs up to the bookshelf: where the paintings have him
      if (!disc) { await say('phone_room_1');
      // Alan takes the lead: against the bookshelf, the shirt, the neck
      // the officer backed against the room's own bookshelf, Alan very much in charge
      pairV = v; // Alan crosses to him; nobody jumps (pair, above)
      // a breath, a gasp, a groan as each frame lands (sound only, no caption), never over the breather's own line
      const VOX = { neck: 'v_cop_moan', shelf: 'v_cop_gasp', jacket: 'v_alan_mmm', tshirt: 'v_cop_whimper', buttons: 'v_alan_groan',
        belt2: 'v_alan_mmm', trousers: 'v_cop_whimper', cuffs_a: 'v_alan_chuckle', cuffs_b: 'v_cop_gasp' };
      const voice = id => (window.LINES[id] || [])[0]; // who says a line: 'alan' or 'phone' (Teixeira)
      const shelf = (k, ms, over) => {
        const vx = VOX[k], mine = vx && over && voice(over) === (vx.startsWith('v_alan') ? 'alan' : 'phone');
        if (vx && !mine && window.SPRITES['pair_cop_' + k]) { sfx(vx, over ? 0.4 : 0.55); if (!over) ms = Math.max(ms, 1300); }
        return pair('pair_cop_' + k, ms, SHELF, TORSO[k]);
      };
      // each move made inside the line that goes with it (along, above): nobody stops to let the other speak
      S.copFloor = null; copWant('cap', 'arm');
      await along(['alan_room_cop_1'], 0.06, async () => { // he crosses as he says it, puts the cap on him, and into his neck
        sfx('cloth_jacket', 0.3); await p.walkTo(333.96, 645); copWant('jac');
        await S.copRun('cap', 'pair_cop_neck', null, null, [[24, 'cloth_shirt', 0.25], [44, 'cloth_jacket', 0.25], [50, 'v_cop_moan', 0.35]]);
      });
      if (S.COP_PAINTED) { // his "Senhor...", and from there the user's paintings (js/story/zenight.js)
        const E = window.Engine, art = E.ensure && !window.FAST ? E.ensure(E.stillKeys(S.COP_NIGHT[0])) : null;
        await say('phone_room_2'); await art;
        await G.showStill(S.COP_NIGHT[0], S.copNight, Object.assign({ keep: true, dur: 8 }, S.nightCam(0)));
      } else {
      await say('phone_room_2', 'alan_room_cop_2'); // "Alan. It's Alan.", into his neck
      await along(['alan_room_cop_5'], 0, () => S.copRun('arm', 'pair_cop_shelf', [325.59, 645], null, [[30, 'cloth_shirt', 0.25], [62, 'v_cop_gasp', 0.35]])); // his wrists above his head on "Hands where I can see them"
      await T(250); copWant('cop_heap_tee');
      await along(['phone_room_5'], 0.12, () => S.copRun('jac', null, null, null, [[22, 'cloth_jacket', 0.3], [42, 'cloth_jacket_2', 0.3]])); // wrists still up, the jacket off as he squeaks
      copWant('tee', 'tee2');
      await along(['phone_room_6'], 0.86, () => S.copRun('tee', null, null, null, [[6, 'cloth_jacket_2', 0.25], [17, 'v_cop_whimper', 0.35]])); // wrists up, he asks if it is allowed; the jacket drops, Alan steps back
      copWant('but', 'cop_heap_drop');
      await along(['alan_room_cop_6'], 0.5, () => S.copRun('tee2', null, null, null, [[2, 'cloth_shirt', 0.35], [30, 'cloth_sweater', 0.3]])); // "Arrest me.": the T-shirt off
      closeUp(290, 262); await say('teixeira_yes'); // close, to the bare chest: he says yes, clearly
      if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(['spr:cop_heap_drop'].concat(S.COP_RUNS.but.map(k => 'spr:' + k)));
      await along(['alan_room_cop_4', 'phone_room_4'], 0.1, () => { sfx('cloth_shirt', 0.35); copFloor('cop_heap_drop'); const r = S.copRun('but', 'pair_cop_buttons', [270.3, 635]); wide(); return r; }); // "Too many buttons", undoing them
      // the bookshelf, close up: his shirt open, the books going over
      sfx('cloth_shirt', 0.35); sfx('v_cop_moan', 0.5);
      await G.showStill('still_cop_shelf', () => G.say('narr_room_cop', { offscreen: true }), { zoom: [1.02, 1.14], pan: [[0.5, 0.45], [0.47, 0.38]], keep: true });
      await G.fade(true); G.endStill();
      copWant(...COP_LATE);
      await copSecond();
      await copHard();
      }
      }
      await G.fade(true); G.endStill(); S.copFloor = null; S.copLife(false);
      await copAfter();
    });
    Sound.cue(null);
  };

  S.visitGuitar = async function () {
    F().visit_guitar = true;
    await G.busy(async () => {
      await arrive('guitar');
      await beats(['swoon', 'guitar_visit_1'], ['fluster', 'ines_visit_guitar'], ['swoon', 'guitar_visit_2']);
      // always: Amália's message (the box was hers)
      await say('duarte_business', 'duarte_message'); F().amalia_box = true;
      if (await choose([['Show him the piano.', 'yes'], ['Another time, Duarte.', 'no']]) !== 'yes') {
      // declined: he plays her song on his stool, shrugs, and leaves the words behind
      const gv = G.npc('npc_guitar');
      // the opening bars of Amália's fado, the guitarra alone (the synth tune if the recording is missing)
      // his melody on the stool, under the empty-tavern tune (his own song is only ever for Alan's room)
      Sound.cue('tavern_night', { sticky: true });
      const L = ((S.CHARS.npc_guitar || {}).frames || {}).loops, play = ['npc_guitar', 'npc_guitar_b'].filter(k => window.SPRITES[k]);
      if (gv && L && L.play) { S.CHARS.guitar_visit.frames.poses = { play: { frames: L.play.frames, fps: L.play.fps, loop: 0 } }; play.splice(0, 2, 'play'); }
      let pi = 0; const iv = gv && play.length ? setInterval(() => { gv.pose = play[pi++ % play.length]; }, window.FAST ? 20 : 900) : null;
      try { await T(window.FAST ? 20 : 6000); await G.say('narr_melody', { offscreen: true }); await T(window.FAST ? 20 : 3000); }
      finally { if (iv) clearInterval(iv); if (gv) gv.pose = null; }
      Sound.cue(null);
      F().lyrics_on_stool = true; // both sheets on the seat, as he stands up from it
      await say('duarte_shrug', 'duarte_lyrics_stool', 'duarte_sino_stool');
      if (gv && !window.FAST) await goOut(gv);
      visitor = null; G.refreshNpcs(); G.autosave();
      await T(500);
      await G.player.walkTo(...STOOL_AT); G.player.dir = 'e'; await T(200);
      await S.takeLyrics();
      return;
      }
      F().duarte_scene = true;
      Sound.cue('alan_theme', { sticky: true }); // upstairs: Alan's theme, until Duarte picks up the guitar
      // Alan scarlet; Duarte perfectly at ease
      await beats([null, 'alan_visit_guitar']); // (Inês said her piece about discussing things when Teixeira called)
      await say('ines_drowning'); await say('alan_schedule'); // the river keeps a timetable
      const disc = S.discreet(); // Discreet: straight from the arrival to the afterwards
      // where the scene stands is worked out backwards from the fall: BED is the spot that lands Alan's hips on the mattress and his boots on
      // the floor, and from the push to the landing the movement itself covers the ground, so nobody is slid across the boards
      const BED = { x: 686.9, y: 618.6 }, PU = window.SPRITES.pair_duarte_push, BK = window.SPRITES.pair_duarte_book, k0 = PU ? 456.9 / PU.h : 1;
      const from = S.DUARTE_NEW && PU && BK ? { x: BED.x + (PU.px - PU.ax) * k0, y: BED.y + (BK.pfy - BK.fy) * k0 } : null;
      const v = disc || S.DUARTE_SONG ? await upstairsDark('guitar') : from ? await upstairs('guitar', [from.x + 220, from.y, 'w'], from.x, from.y) : await upstairs('guitar', [660, 645, 'w']);
      if (!disc && S.DUARTE_SONG) { F().flauta_sung = true; await S.flauta(); } // his song over the paintings instead of the conversation (duartesong.js)
      else if (!disc && S.DUARTE_NEW) {
      // approved 2026-10-21 (?duarte=old for the first): no race and no horseplay. Duarte browses, sets the terms (no second acts; Alan has a
      // bell to stop, so neither of them is free for one), turns a chord lesson into an excuse, and they take their
      // time: kisses, jackets, shirts, then the bed (two paintings)
      pairV = v;
      // each painting holds while they talk; from one to the next they move, both men in every frame (S.duarteRun, js/story/duarteruns.js)
      const d = async (k, ms, ...lines) => { await pair('pair_duarte_' + k, ms); if (lines.length) await say(...lines); };
      const next = k => { if (window.Engine.want && !window.FAST) S.DUARTE_RUNS[k].forEach(f => window.Engine.want('spr:' + f, true)); }; // (the next movement, fetched while they talk)
      const go = async (run, to, ms, after, ...lines) => { await S.duarteRun(run, 'pair_duarte_' + to); if (after) next(after); await T(ms); if (lines.length) await say(...lines); };
      S.duarteFloor = [];
      next('t1'); await d('book', 400, 'guitar_r1', 'alan_r1');
      await go('t1', 'terms', 250, 't2', 'guitar_r2', 'alan_r2', 'guitar_r3');       // the book handed back
      await go('t2', 'lesson', 250, 't3', 'guitar_r4', 'alan_r4', 'guitar_r5');      // the guitar put down, his hand taken
      await go('t3', 'kiss', 1300, 't4');                                            // the first kiss, slow, no lines
      await go('t4', 'jackets', 300, 't5', 'guitar_r6', 'guitar_room_13', 'alan_room_guitar_15'); // his coat, Alan's leather; Duarte's buttons
      await go('t5', 'shirts', 300, 't6', 'guitar_room_11', 'alan_room_guitar_11');  // a longer kiss, then the shirts
      next('t7');
      if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(S.DUARTE_RUNS.t7.concat('duarte_bed_shade').map(k => 'spr:' + k));
      await S.duarteRun('t6', 'pair_duarte_push');                                    // a push in the chest,
      next('t8');
      const im = window.Engine.IMG && window.Engine.IMG['spr:duarte_bed_shade'];
      if (im) S.duarteFloor.push({ k: 'shade', im, hide: [], x: 871, y: 337, w: 287, h: 168, from: window.Engine.time + 1.7, ease: 0.6 }); // the dent he makes: his shadow on the blanket, as he lands
      await S.duarteRun('t7');                                            // and Alan goes over backwards on to his own bed, Duarte strolling after him
      const p = G.player, HOLD = 'pair_dr8_end';
      if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(['spr:' + HOLD]);
      window.Engine.wantFaces({ pairKey: HOLD }, 'guitar');
      await S.duarteRun('t8');                                            // hands in his pockets, he leans down to him
      p.cur = null; p.pairWho = 'guitar'; p.pose = HOLD;
      await T(250);
      await say('guitar_room_9');                                                     // "Relax. I know exactly how to play your instrument."
      sfx('v_alan_sigh', 0.45); await T(900);
      await G.fade(true); S.duarteFloor = null;
      await G.showStill('../review/stills/still_duarte_bed_kiss', async () => { await G.fade(false); sfx('bed_creak', 0.3); await T(3200); },
        { zoom: [1.0, 1.1], pan: [[0.5, 0.45], [0.48, 0.4]], keep: true });
      sfx('v_duarte_laugh', 0.4);
      await G.showStill('../review/stills/still_duarte_bed_laugh', () => G.say('narr_room_guitar_r', { offscreen: true }),
        { cross: true, zoom: [1.02, 1.12], pan: [[0.54, 0.5], [0.45, 0.42]], keep: true });
      } else if (!disc) { await say('guitar_room_1', 'alan_room_guitar_1');
      // the same energy from both sides: shirts off together, and a race for the bed
      pairV = v; // Duarte on the left, Alan on the right: Alan steps into the painting, Duarte stays put
      const VOX = { jackets: 'v_duarte_hum', j2: 'v_alan_mmm', u1: 'v_duarte_laugh', s2: 'v_alan_chuckle', d1: 'v_duarte_hum', d2: 'v_duarte_groan',
        h1: 'v_duarte_laugh', underwear: 'v_alan_groan', p1: 'v_duarte_groan', };
      const g = async (k, ...lines) => {
        const vox = VOX[k] && window.SPRITES['pair_guitar_' + k]; if (vox) sfx(VOX[k], 0.55);
        await pair('pair_guitar_' + k, vox ? 1200 : 450); if (lines.length) await say(...lines);
      };
      await g('j0', 'guitar_room_5', 'alan_room_guitar_4');               // lapels: "Shall we tune up?"
      sfx('cloth_jacket', 0.4);
      await g('jackets', 'guitar_room_10', 'alan_room_guitar_9');         // peeling the leather off
      await g('j1', 'alan_room_guitar_10');                               // the suit jacket next
      await g('j2', 'guitar_room_11', 'alan_room_guitar_11');             // his hand on Alan's stomach
      await g('u1', 'alan_room_guitar_12');                               // Duarte's shirt coming off
      await g('u2', 'guitar_room_12', 'alan_room_guitar_13');             // the last sleeve
      sfx('cloth_shirt', 0.4); await g('shirtfly', 'alan_room_guitar_5'); // "Encore!"
      await g('s1', 'guitar_room_4');                                     // "First belt off wins"
      await g('s2', 'alan_room_guitar_14');                               // the whip
      await g('undress2', 'alan_room_guitar_3');                          // "Best of three. Trousers."
      await g('d1', 'guitar_room_13', 'alan_room_guitar_15');             // buttons, slowly / not slowly
      await g('d2', 'guitar_room_8', 'alan_room_guitar_8');               // the double bass
      sfx('cloth_sweater', 0.4);
      await g('hop', 'guitar_room_14', 'alan_room_guitar_16');            // never fallen over...
      await g('h1', 'guitar_room_15');                                    // ...on purpose
      await g('h2');
      await g('lasso', 'guitar_room_6', 'alan_room_guitar_6', 'guitar_room_2');
      await g('l1', 'alan_room_guitar_7');                                // "Hop on. Express service."
      await g('l2');
      await g('underwear', 'guitar_room_7');                              // "Giddy up, bookseller!"
      await g('p1', 'alan_room_guitar_17', 'guitar_room_16');             // hold on to something
      await say('guitar_room_9');
      sfx('v_alan_sigh', 0.5);
      await G.showStill('still_guitar_bed', () => G.say('narr_room_guitar', { offscreen: true }), { zoom: [1.0, 1.12], pan: [[0.55, 0.5], [0.5, 0.45]], keep: true });
      }
      await G.fade(true); G.endStill();
      if (!disc && S.DUARTE_SONG) { // his song was the scene: from the last painting straight to the stairs (user, 2026-12-26), the coffee called after him
        G.player.visible = false; await T(500); sfx('stairs', 0.6); await T(700);
        await G.say('guitar_after_1', { offscreen: true });
        if (S.flingBeat) await S.flingBeat(2, true);
        G.player.visible = true;
        await downstairs(['ines_back_guitar', 'alan_back_guitar']);
        return;
      }
      await afterwards('guitar_floor', [
        ['jeans', S.DUARTE_NEW ? 'guitar_room_3r' : 'guitar_room_3'], [null, S.DUARTE_NEW ? 'alan_room_guitar_2r' : 'alan_room_guitar_2'], ['teeOn'], ['jacket'],
      ], 'guitar_after_1');
    });
    Sound.cue(null);
  };

  // back with the coffee Duarte asked for, Alan finds him downstairs being charming to Inês.
  // A flicker of jealousy; Duarte, who never stays for a scene he didn't start, strolls out.
  S.duarteInes = async function () {
    if (!F().duarte_scene || F().duarte_ines) return;
    F().duarte_ines = true;
    await G.busy(async () => {
    const p = G.player, ines = G.npc('ines');
    visitor = 'guitar'; G.refreshNpcs(true);
    const d = G.npc('npc_guitar');
    if (d) { d.x = 745; d.y = 622; d.dir = 'w'; }
    if (ines) { ines.pose = null; ines.dir = 'e'; }
    p.x = 970; p.y = 712; p.dir = 'w'; p.pose = window.SPRITES.alan_coffees ? 'coffees' : null; // just in from the street door
    await G.fade(false);
    const face = (k, f) => async () => { if (ines && ines.c.frames.poses && ines.c.frames.poses[k]) ines.pose = k; await f(); if (ines) ines.pose = null; };
    await say('guitar_ines_1');
    await face('amused', () => say('ines_duarte_1'))();
    await say('guitar_ines_2');
    await face('teasing', () => say('ines_duarte_2'))();
    sfx('door', 0.3); // he has been standing in the doorway long enough
    const cups = p.pose; p.pose = null; if (cups) p.set = 'coffees'; await p.walkTo(930, 684); p.dir = 'w'; p.set = null; p.pose = cups;
    await say('alan_duarte_ines_1');
    if (d) d.dir = 'e'; // his thanks are for the bookseller
    await say('guitar_ines_3');
    // on his way out, to Alan's face: his own song written out, and Amália's (which the talk with Inês afterwards needs)
    if (!G.has('sino_sheet')) {
      if (d) { await d.walkTo(738, 690); d.dir = 'e'; }
      p.pose = null;
      await say('duarte_lyrics', 'alan_lyrics', 'duarte_lyrics2'); if (!G.has('lyrics_sheet')) give('lyrics_sheet');
      await say('duarte_sino_1', 'alan_sino_why', 'duarte_sino_2'); give('sino_sheet');
    }
    if (d && !window.FAST) { await goOut(d, [780, 702]); }
    visitor = null; G.refreshNpcs();
    await G.wait(window.FAST ? 20 : 900);
    await face('amused', () => say('ines_duarte_3'))();
    p.pose = null;
    await say('alan_duarte_ines_2');
    await face('fond', () => say('ines_duarte_4'))();
    await say('alan_duarte_ines_3');
    await face('laugh', () => say('ines_duarte_5'))();
    await T(500); await S.sinoTalk(); // Duarte gone, the other sheet
    });
  };

  // an hour later: Alan left the handcuff key on the counter with everything else in his pockets.
  // Inês found it, went upstairs and let the officer go, and now she has a word with him.
  // She doesn't judge; he insists it was a prank on a friend.
  S.inesKey = async function () {
    F().ines_key = true;
    const p = G.player, ines = G.npc('ines');
    await G.fade(true);
    // the hour he took over his cigarettes, painted: fog, azulejos, a match cupped in his hands
    if (G.hasArt('still:still_cigarettes')) {
      await G.showStill('still_cigarettes', async () => { await G.fade(false); await G.say('narr_key_later', { offscreen: true }); },
        { zoom: [1.02, 1.1], pan: [[0.45, 0.5], [0.6, 0.42]], keep: true });
      await G.fade(true); G.endStill();
    } else await G.say('narr_key_later', { offscreen: true });
    p.x = 760; p.y = 612; p.dir = 'w'; p.pose = null;
    // (she may have been off at one of her jobs: then her first line came from off the picture, her lips still, and she
    // stood behind him for the rest) in her own place, a yard from him, looking at him, her faces in before she needs them
    if (ines) { ines.stop && ines.stop(); ines.pose = null; ines.set = null; ines.x = 596; ines.y = 606; ines.dir = 'e'; }
    if (window.Engine.ensure && !window.FAST) await Promise.race([window.Engine.ensure(['deadpan', 'eyeroll', 'sympathetic', 'worried', 'write'].map(k => 'ines_' + k).filter(k => window.SPRITES[k]).map(k => 'spr:' + k)), T(2500)]);
    await G.fade(false);
    const face = (k, f) => async () => {
      const P = ines && ines.c.frames.poses;
      if (P && !P[k] && window.SPRITES['ines_' + k]) P[k] = 'ines_' + k;
      if (P && P[k]) ines.pose = k; await f(); if (ines) ines.pose = null;
    };
    const fluster = async k => { p.pose = 'fluster'; await say(k); p.pose = null; };
    await G.busy(async () => {
      if (ines) { ines.stop && ines.walking && ines.stop(); ines.x = 596; ines.y = 606; ines.dir = 'e'; }
      await face('deadpan', () => say('ines_key_1'))();
      await fluster('alan_key_deny_1');
      await face('eyeroll', () => say('ines_key_2'))();
      await fluster('alan_key_deny_2');
      await face('sympathetic', () => say('ines_key_3'))();
      await face('worried', () => say('ines_key_4'))();
      await T(700);
      p.dir = 'w'; await say('alan_key_deny_3'); // (facing her: not meeting her eye is in the voice)
      await face('write', () => say('ines_key_5'))();
      sfx('stairs', 0.5); await T(600);
    });
    G.autosave();
  };

  // ---------------------------------------------------------------- "Rima para Livreiro"
  // The accept path only: afterwards, on the floor of Alan's room, Duarte plays him the song he
  // wrote about him. Diegetic: the score stops, nothing ducks it, it plays in full, and he plays
  // along to it (his frames step with the recording's loudness, the warp sways him with it) and
  // sings it (his mouth from js/songcues.js). The rhymes for "livreiro" stay in Portuguese, glossed.
  // Captions in English, a line at a time, timed from the recording (docs/MUSIC.md).
  S.RIMA_LYRICS = [
    [15.7, "In the shop where the door has a bell"],
    [19.4, "lives a boy who hides himself in paper;"],
    [22.8, "he tidies the novels, but he runs from his fate,"],
    [26.3, "and keeps his heart in a penny book of ballads."],
    [30.9, ''],
    [31.7, "Oh, my handsome bookseller, you said there was no rhyme;"],
    [37.8, "I found “cheiro”, scent; I found “inteiro”, whole, up there on the stairs."],
    [44.9, "I found “primeiro”, first, and “verdadeiro”, true, between the dust and the coffee;"],
    [51.9, "I'm back on Tuesday and on Friday, and the rest is a matter of faith."],
    [59.8, "He's thirty-seven years old and he asks for andante,"],
    [64.4, "he makes every kiss into one more joke;"],
    [68.1, "he always leaves a minute too soon,"],
    [71.6, "for fear of being left alone on the quay."],
    [75.5, "I carry twelve strings, and I never needed them all"],
    [79.2, "until the bookseller set me tuning;"],
    [82.9, "down below, Inês turns the radio right up,"],
    [86.6, "and the bell of the bed begins to ring."],
    [90.8, ''],
    [92.1, "They say there's a drowned bell in the river"],
    [98.4, "that rings for those who don't know how to stay;"],
    [104.8, ''],
    [106.4, "don't run away, bookseller, for the Tejo is cold,"],
    [113.2, "and I have a rhyme that is only for you."],
    [120.0, ''],
    [137.0, "Oh, my handsome bookseller, don't say now that there isn't one;"],
    [144.6, "the rhyme was “inteiro”, whole, and whole I'm staying here."],
    [151.2, "Close the shop up slowly, leave the bell unrung,"],
    [157.8, "for I didn't come to buy a book:"],
    [162.4, "I came to teach you how to stay."],
    [166.6, ''],
    [168.1, "A rhyme for bookseller? There always is one."],
    [172.6, "You only have to keep looking."],
    [175.8, ''],
  ];
  S.duarteSong = async function () {
    const d = G.npc('npc_guitar');
    Sound.cue(null); // the love scene's music gives way; after the song, the room's own, quietly
    const song = Sound.playSong(Sound.trackUrl('rima_para_livreiro'), 1.5); // up front, where the voices sit
    G.card('A Rhyme for a Bookseller', '“Rima para Livreiro”  ·  Duarte', 4200); // (not awaited: the guitar has started)
    // his playing: the floor frames advance with the music, faster as it swells, held in the quiet bars
    const frames = [2, 4, 2, 4, 2, 3, 2, 4, 2, 4, 2, 1].map(n => 'guitar_floor' + n).filter(k => window.SPRITES[k]);
    let ph = 0, fi = 0;
    if (d) { d.perform = 1; if (window.SONG_CUES) d.sings = { el: song.el, cues: SONG_CUES.rima_para_livreiro }; }
    const iv = d && frames.length ? setInterval(() => {
      const lv = Sound.songLevel();
      ph += 0.04 + lv * 0.5;
      if (ph >= (/3$/.test(frames[fi]) ? 5 : 1.8)) { ph = 0; fi = (fi + 1) % frames.length; d.pose = frames[fi]; }
    }, window.FAST ? 20 : 120) : null;
    try { await G.lyrics(song, S.RIMA_LYRICS, 'guitar'); }
    finally { if (iv) clearInterval(iv); if (d) { d.perform = 0; d.sings = null; d.pose = null; } }
    await T(900);
  };

  S.ITEMS.lyrics_sheet = { name: "Duarte's own song, written out", look: () => S.readLyrics() };
  S.ITEMS.sino_sheet = { name: "'O Sino Afogado', every verse", look: () => S.readSino() };
  // Duarte gone, Alan reads Amália's song to Inês over the kettle: what the verses say against what they already know
  // (the ledger decoded, the founders' order, the song heard). Said once, while she is there to say it to
  S.sinoTalk = async function (stool) {
    const f = F(), ines = G.npc('ines'), p = G.player;
    if (f.sino_talk || !f.heard_song || !f.decoded || !f.founder_order || !ines || !ines.visible) return;
    f.sino_talk = true;
    if (!window.FAST && Math.abs(ines.x - p.x) < 130) { const x = ines.x > p.x + 20 && p.x < 700 ? p.x + 170 : p.x - 170; await ines.walkTo(...window.Engine.clampToPoly(x, 610, G.room.walk)); } // (out from behind him)
    p.dir = ines.x < p.x ? 'w' : 'e';
    if (stool) await say('alan_rima_bed', 'ines_rima_bed');
    if (!window.FAST) await S.readSino();
    await say('alan_sino_1', 'ines_sino_1', 'alan_sino_2', 'ines_sino_2', 'alan_sino_3', 'ines_sino_3', 'alan_sino_4', 'ines_sino_4');
    G.autosave();
  };
  S.teixeiraKey = async function () {
    await G.fade(true);
    visitor = 'cop'; G.refreshNpcs();
    const v = G.npc('npc_phone'); if (v) { v.x = 300; v.y = 640; v.dir = 'e'; }
    G.player.dir = 'w';
    await G.fade(false);
    await say('teixeira_bye'); if (!G.has('fkey')) give('fkey'); // he gave Alan the Ferreira key when he arrived: now he just slips out
    G.player.dir = 'w'; await say('alan_teixeira_sorry'); // (B8)
    if (v && !window.FAST) await goOut(v);
    visitor = null; G.refreshNpcs(); G.autosave();
  };
  S.setVisitor = v => { visitor = v; G.refreshNpcs(true); }; // for testing

  // A14: the officer's own frames in the shop are shown as painted (no grey rim from the window light);
  // in a pair frame the speech bubble goes over the pair, not into the narrator's box
  if (!ROOMS.shop.unlit) ROOMS.shop.unlit = /^cop_/;
  G.pairSpeaker = k => /^pair_cop_/.test(k) ? 'phone' : /^pair_guitar_/.test(k) ? 'guitar' : null;

  // the rolling gag: everyone who saw Alan with the officer or Duarte has something to say about it,
  // and Alan denies everything. One remark per conversation, each said once, in order.
  const GOSSIP = {
    ines: [['ines_gossip_1', 'alan_deny_ines_1', 'teixeira_scene'], ['ines_gossip_2', 'alan_deny_ines_2', 'duarte_scene'], ['ines_gossip_3', 'alan_deny_ines_3', 'duarte_ines'], // the stairs-rent remark waits for Duarte's visit to the shop
      ['ines_gossip_4', 'alan_deny_ines_4', 'vasco_thursday']],
    celeste: [['celeste_gossip_1', 'alan_deny_celeste_1', 'teixeira_scene']], // the policeman at two (her Duarte remark is retired)
    amalia: [['amalia_gossip_1', 'alan_deny_amalia_1', 'duarte_scene'], ['amalia_gossip_2', 'alan_deny_amalia_2']],
    rui: [['rui_gossip_1b', 'alan_deny_rui_1', 'teixeira_scene'], ['rui_gossip_2', 'alan_deny_rui_2', 'teixeira_scene']],
    // Chapter III: the Sé's bell-ringer has noticed the curator (Tomás's "coming to Mass" is retired: they met this morning)
    abilio: [['abilio_gossip_1b', 'alan_deny_abilio_1', 'vasco_thursday']],
  };
  S.gossip = async function (who) {
    const said = F().gossip || (F().gossip = {});
    const next = (GOSSIP[who] || []).find(([line, , needs]) => !said[line] && (needs ? F()[needs] : F().teixeira_scene || F().duarte_scene));
    if (!next) return;
    said[next[0]] = true;
    await say(next[0]);
    G.player.pose = 'fluster'; await say(next[1]); G.player.pose = null;
  };

  // declined, Duarte leaves both songs on the stool he played on, and Alan picks them up (an old save may have left them there).
  // The stool is there from the moment he gets up until the chapter ends; the two sheets lie on its seat until they are taken
  const STOOL_SEAT = [858, 473], STOOL_AT = [764, 668]; // where he played (866, 684)
  const sheetHere = () => F().lyrics_on_stool && !G.has('lyrics_sheet') && !F().lyrics_taken;
  const stoolHere = () => F().lyrics_on_stool && (F().ch === 3 || sheetHere());
  ROOMS.shop.hotspots.push({ name: 'The two songs', rect: [STOOL_SEAT[0] - 52, STOOL_SEAT[1] - 24, 104, 62], at: STOOL_AT, face: 'e', when: sheetHere, look: () => S.takeLyrics(), take: () => S.takeLyrics() });
  S.takeLyrics = async () => {
    F().lyrics_taken = true; give('lyrics_sheet'); if (!G.has('sino_sheet')) give('sino_sheet');
    const talked = F().sino_talk; await S.sinoTalk(true);
    if (talked === F().sino_talk && !window.FAST) await S.readSino(); // (nobody to read it to)
  };
  const sheets = g => { // lying flat on the round seat, his on top, hers showing under it
    if (!sheetHere()) return;
    for (const [dx, dy, r, c, id] of [[9, -2, 0.35, '#d6dbdc', 'sino_sheet'], [-5, 1, -0.2, '#e6dcc2', 'lyrics_sheet']]) {
      g.save(); g.translate(STOOL_SEAT[0] + dx, STOOL_SEAT[1] + dy); g.transform(1, 0, -0.35, 0.3, 0, 0); g.rotate(r);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-18, -20, 42, 52);
      const ic = window.FX.icon(id); if (ic) { g.filter = 'brightness(0.86)'; g.drawImage(ic, -30, -31, 62, 62); g.filter = 'none'; g.restore(); continue; } // the painted sheets, as in the bag
      g.fillStyle = c; g.fillRect(-20, -26, 42, 54);
      g.strokeStyle = 'rgba(50,50,100,0.5)'; g.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) { const y = -19 + i * 8; g.beginPath(); g.moveTo(-15, y); g.lineTo(i % 3 === 2 ? 4 : 15, y); g.stroke(); }
      g.restore();
    }
  };
  ROOMS.shop.layers = (ROOMS.shop.layers || []).concat({ img: 'shop_stool', x: 783, y: 457.5, k: 0.5, when: stoolHere, over: sheets });
  // whoever passes behind it goes behind the seat and the legs
  ROOMS.shop.occluders = (ROOMS.shop.occluders || []).concat({ y: 639, when: stoolHere, draw: sheets, polys: [
    [[812, 474], [822, 465], [842, 462], [872, 462], [894, 465], [903, 474], [902, 484], [890, 490], [870, 493], [846, 493], [824, 490], [813, 484]],
    [[832, 492], [846, 492], [848, 638], [834, 638]], [[815, 488], [826, 490], [811, 621], [800, 621]], [[880, 491], [891, 489], [914, 624], [902, 626]] ] });

  // a visit happens the next time Alan walks in from the street with Inês minding the shop
  const prevEnter = ROOMS.shop.enter;
  ROOMS.shop.enter = async function (entry) {
    if (prevEnter) await prevEnter.call(this, entry);
    if (entry !== 'street' || F().ch >= 5 || !G.npc('ines') || !G.hasArt('bg:bedroom')) return;
    // Teixeira brings the Ferreira key round in Chapter II, once the drawer is open;
    // Duarte comes at the end of Chapter III, while Inês steams the ledger (S.ch3End)
    if (F().ch === 2 && F().drawer_open && F().flirted_cop && !F().visit_cop) return S.visitCop();
  };
})();
