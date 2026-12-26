// The Drowned Bell — the passages under the Carmo (Chapter V, a quarter past midnight): down the grate, the stair, the old
// gallery with its tank, and the iron gate to the cistern (docs/proposals/new_rooms.md, section 3). Alan goes down alone
// with Tomás's lantern; ahead of him Inês and Lacerda can be heard, first only as echo, then plainly.
// The paintings are art/bg/pass_*.jpg; what is laid over them, scripts/outside_layers.py. The voices ahead are recorded
// clean and made distant by scripts/deep_voices.py.
(function () {
  const S = window.S, { G, F, say, ROOMS, joke } = S, E = window.Engine;
  const T = ms => G.wait(window.FAST ? 20 : ms);
  ['pass_stair', 'pass_gallery', 'pass_gate'].forEach(r => S.CHURCH.add(r)); // church ground: no cigarette
  S.inPassages = () => !!(G.room && /^pass_/.test(G.room.id));

  // ---------------------------------------------------------------- overheard
  // An exchange somewhere ahead, while Alan does as he likes: nothing here takes the controls. A line waits until nobody
  // is speaking; if something he does speaks over it, it gives way; walk on into the next room and it stops there, and that
  // room picks them up at a later moment. Alan's own replies are ordinary lines (he has to stand still for them).
  const LABEL = { ines: 'Inês', lacerda: 'Lacerda' };
  let run = 0;
  const free = () => !E.busy && !E.speaking && !E.dialogResolve;
  async function until(ok, on) { while (on() && !ok()) await G.wait(window.FAST ? 5 : 90); return on(); }
  async function far(id, where, on) {
    if (!await until(free, on) || !window.LINES[id]) return;
    const [who, raw] = window.LINES[id], text = raw.replace(/\[[^\]]*\]\s*/g, ''), el = E.narrEl, txt = el.querySelector('.txt');
    el.querySelector('.who').textContent = LABEL[who] + where;
    txt.textContent = text; txt.style.fontStyle = 'normal'; txt.style.color = ((window.SPEAKERS || {})[who] || [])[1] || '#fff';
    el.classList.remove('top'); el.style.display = 'block';
    const mine = () => on() && !E.speaking && txt.textContent === text;
    let dur = null; Sound.playVoice(id, true).then(d => { dur = d || 0; });
    const t0 = performance.now(), ms = Math.max(2500, 800 + text.length * 70);
    while (mine()) {
      await G.wait(window.FAST ? 5 : 80);
      const e = performance.now() - t0;
      if (window.FAST || (dur === 0 ? e > ms : dur != null && e > 400 && !Sound.voicePlaying())) break;
    }
    if (!E.speaking && txt.textContent === text) { el.style.display = 'none'; if (Sound.voiceId && Sound.voiceId() === id) Sound.stopVoice(); }
    await T(320);
  }
  async function overhear(flag, where, steps) {
    if (F()[flag]) return;
    F()[flag] = true;
    const me = ++run, room = E.room.id, on = () => me === run && E.room && E.room.id === room;
    await T(700);
    for (const s of steps) {
      if (!on()) return;
      if (typeof s === 'string') await far(s, where, on);
      else { if (!await until(() => free() && !E.player.walking, on)) return; await s(); }
    }
  }
  const hush = () => { // stop listening: he has moved on, or done something they would hear
    run++;
    if (!E.speaking) { E.narrEl.style.display = 'none'; if (Sound.voiceId && /_deep_/.test(Sound.voiceId() || '')) Sound.stopVoice(); }
  };

  // ---------------------------------------------------------------- shared
  const lantern = { actor: 'alan', off: [0.152, -0.44], offs: { alan_lantern: [0.152, -0.44], alan_lwalk1: [0.15, -0.391], alan_lwalk2: [0.181, -0.42] }, rgb: '255,190,110', kind: 'flame', seed: 11, glow: 84, ga: 0.38, power: 0.55, reach: 560, rim: 0.7, height: 160, when: () => F().has_lantern };
  // what the lantern does to the stone and the wet floor round him: a wide soft pool, and its reflection at his feet
  const lamplight = (g, t) => {
    const p = E.player; if (!p || !p.visible || !F().has_lantern) return;
    const h = p.height(), side = p.lastFlip ? -1 : 1, x = p.x + 0.15 * h * side, y = p.y - 0.44 * h, f = 0.9 + 0.06 * Math.sin(t * 9.7) + 0.04 * Math.sin(t * 23);
    FX.glow(g, x, y, h * 1.35, '255,176,96', 0.13 * f);
    g.save(); g.translate(x, p.y + h * 0.03); g.scale(1, 0.24); FX.glow(g, 0, 0, h * 0.95, '255,186,104', 0.2 * f); g.restore();
  };
  // ...and over him, the flame itself, burning in the glass wherever this frame holds it
  const flameFg = (g, t) => {
    const l = (E.roomLights || []).find(l => l.owner === E.player), p = E.player; if (!l || !p.visible) return;
    const h = p.height(); FX.glow(g, l.x, l.y + h * 0.012, h * 0.075, '255,226,160', 0.75 * l.f); FX.glow(g, l.x, l.y, h * 0.3, '255,184,100', 0.22 * l.f);
  };
  const ellipseWater = (g, pts, fn) => { g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip(); fn(); g.restore(); };

  // ================================================================ THE STAIR
  ROOMS.pass_stair = {
    name: 'Under the Carmo — the stair', bg: 'pass_stair', music: null, ambience: 'cistern_calm', acoustic: 'cistern', floor: 'wet', quiet: true, noSave: true, church: true,
    fog: 0.07, fogRGB: '90,112,122',
    walk: [[60, 546], [330, 542], [620, 520], [960, 500], [1110, 482], [1220, 474], [1250, 530], [1280, 540], [1280, 716], [0, 716]],
    scale: [456, 200, 716, 390],
    light: { ambient: 'rgb(112,132,142)', base: 0.5, flickerShade: 0.2 },
    lights: [
      { x: 190, y: 120, rgb: '150,186,255', power: 0.6, reach: 760, rim: 0.7, shadow: 0.6, floor: [170, 420], height: 520, glow: 0 },
      { x: 150, y: 43, rgb: '190,210,255', kind: 'steady', glow: 60, ga: 0.2 },
      { x: 1180, y: 350, rgb: '96,220,160', kind: 'pulse', seed: 1, glow: 110, ga: 0.07, power: 0.12, reach: 420, shadow: false },
      lantern,
    ],
    entries: { default: [205, 566, 'e'], convent_night: [205, 566, 'e'], pass_gallery: [1130, 500, 'w'] },
    layers: [{ img: 'pass_soot', x: 215, y: 150, k: 0.5 }],
    occluders: [{ y: 524, poly: [[1256, 120], [1290, 120], [1290, 526], [1252, 520]] }],
    animBack(g, t) {
      FX.shaft(g, [[110, 60], [235, 60], [330, 560], [60, 560]], '150,186,255', 0.07 + 0.012 * Math.sin(t * 0.5), 0.3); // the moon, down the stair
      ellipseWater(g, [[0, 556], [900, 506], [905, 524], [0, 590]], () => FX.water(g, t * 0.35, 0, 506, 905, 84, '150,190,220'));
      ellipseWater(g, [[120, 676], [1200, 492], [1205, 508], [160, 706]], () => FX.water(g, t * 0.35 + 9, 120, 492, 1085, 214, '150,200,200'));
      FX.trickles(g, t, [250, 300, 90, 210], 4, '170,200,215', 0.4); FX.trickles(g, t + 4, [690, 90, 60, 380], 5, '170,205,205', 0.4);
      lamplight(g, t);
    },
    anim(g, t) {
      S.carry();
      FX.drips(g, t, [[470, 556, 40, 4.1], [735, 540, 60, 5.6], [1010, 560, 110, 7.3], [360, 660, 0, 6.4]], '170,205,220');
      FX.motes(g, t, 90, 60, 170, 470, 12, '180,205,255');
      FX.wisps(g, t, 1130, 480, { n: 5, rise: 60, spread: 60, rgb: '120,190,160', a: 0.035, size: 46, speed: 0.05 });
    },
    animFg: flameFg,
    hotspots: [
      { name: 'Soot on the wall', rect: [214, 168, 100, 290], at: [300, 566], face: 'n', reach: false, look: async () => { await say('narr_look_soot'); if (!F().saw_soot) { F().saw_soot = true; await say('alan_look_soot'); } } },
      { name: 'The stairs back up', rect: [60, 60, 180, 470], at: [190, 556], face: 'n', reach: false, look: 'alan_pass_back', use: 'alan_pass_back' },
      { name: 'Into the passage', rect: [960, 180, 290, 320], at: [1140, 492], exit: 'pass_gallery', entry: 'pass_stair' },
    ],
    leave: hush,
    async enter() {
      G.setClock('00:15'); // (the square and the nave are ten past; the turning is 00:35)
      if (!F().pass_seen_1) { F().pass_seen_1 = true; await say('narr_pass_stair'); }
      overhear('pass_1', ', far off', ['ines_deep_1', 'lacerda_deep_1', () => say('alan_pass_1')]); // (not awaited: he can walk)
    },
  };

  // ================================================================ THE GALLERY
  // The water in the tank goes the way he goes, and stops when he stops.
  const tank = { flow: 0, ph: 0, dir: 1, x: null, t: 0 };
  function tankTick(t) {
    const p = E.player, dt = Math.max(0, Math.min(0.1, t - tank.t)), dx = tank.x == null ? 0 : p.x - tank.x; tank.t = t; tank.x = p.x;
    const on = p.walking && Math.abs(dx) > 0.05; if (on) tank.dir = dx > 0 ? 1 : -1;
    tank.flow += ((on ? 1 : 0) - tank.flow) * Math.min(1, dt * (on ? 2.2 : 3.4)); tank.ph += dt * tank.flow * tank.dir;
  }
  const TANK = [[112, 468], [152, 412], [1138, 412], [1175, 488]];
  function drawTank(g, t) {
    const f = tank.flow; if (f < 0.02) return;
    ellipseWater(g, TANK, () => {
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let i = 0; i < 46; i++) { // long soft glints, sliding along with him
        const r = (i * 0.61803) % 1, y = 416 + r * 66, L = 34 + ((i * 37) % 50) * (0.5 + r), sp = 95 + 70 * r;
        const x = ((((i * 263.7) + tank.ph * sp) % 1180) + 1180) % 1180 + 50, a = 0.17 * f * (0.45 + 0.55 * Math.sin(t * 1.3 + i * 2.1) ** 2) * (0.5 + r * 0.6);
        const gr = g.createLinearGradient(x, 0, x + L, 0); gr.addColorStop(0, 'rgba(150,225,185,0)'); gr.addColorStop(0.5, `rgba(150,225,185,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(150,225,185,0)');
        g.strokeStyle = gr; g.lineWidth = 0.9 + r * 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y + 1.6 * Math.sin(t * 2 + i), x + L, y); g.stroke();
      }
    });
  }
  ROOMS.pass_gallery = {
    name: 'Under the Carmo — the old gallery', bg: 'pass_gallery', music: { id: 'cistern_deep', vol: 'low' }, ambience: 'cistern_calm', acoustic: 'cistern', floor: 'wet', quiet: true, noSave: true, church: true,
    fog: 0.08, fogRGB: '90,130,110',
    walk: [[0, 442], [60, 412], [146, 412], [104, 486], [640, 494], [1186, 504], [1152, 404], [1210, 402], [1280, 442], [1280, 716], [0, 716]],
    scale: [392, 150, 716, 390],
    light: { ambient: 'rgb(128,150,122)', base: 0.54, flickerShade: 0.2 },
    lights: [
      { x: 1185, y: 290, rgb: '110,240,170', kind: 'pulse', seed: 0, glow: 120, ga: 0.13, power: 0.35, reach: 640, rim: 0.6, shadow: 0.5, floor: [1190, 400], height: 320 },
      { x: 1246, y: 292, rgb: '255,150,70', kind: 'torch', seed: 3, glow: 84, ga: 0.3, power: 0.45, reach: 560, rim: 0.6, floor: [1240, 420], height: 300 },
      lantern,
    ],
    entries: { default: [84, 470, 'e'], pass_stair: [84, 470, 'e'], pass_gate: [1190, 470, 'w'] },
    layers: [{ img: 'pass_prints', x: 60, y: 395, k: 0.5 }, { img: 'pass_knees', x: 575, y: 466, k: 0.5 }],
    animBack(g, t) {
      tankTick(t); drawTank(g, t);
      FX.ripple(g, G.bgImage(), [1206, 420, 64, 74], t, 1.2 * (0.3 + 0.7 * tank.flow), 0.4);
      lamplight(g, t);
    },
    anim(g, t) {
      S.carry();
      FX.drips(g, t, [[420, 452, 90, 4.9], [860, 446, 110, 6.7], [980, 470, 60, 8.1]], '160,220,190');
      FX.wisps(g, t, 1200, 398, { n: 6, rise: 90, spread: 50, rgb: '120,220,165', a: 0.045, size: 42, speed: 0.06 });
      FX.motes(g, t, 960, 230, 300, 200, 9, '140,230,180');
    },
    animFg: flameFg,
    hotspots: [
      { name: 'The bell in the rock', rect: [535, 150, 244, 216], at: [656, 512], face: 'n', reach: false, look: async () => { await say('narr_look_wallbell'); if (!F().saw_wallbell) { F().saw_wallbell = true; await say('alan_look_wallbell'); } } },
      { name: 'Worn stone', rect: [585, 468, 160, 24], at: [656, 512], face: 'n', reach: false, look: 'narr_look_wallbell' },
      { name: 'Footprints', rect: [230, 520, 860, 60], at: [640, 590], reach: false, look: 'narr_look_prints' },
      { name: 'The tank', rect: [120, 412, 1050, 72], at: [420, 510], face: 'n', reach: false, look: 'alan_look_gutter' },
      { name: 'Back to the stair', rect: [30, 200, 96, 215], at: [78, 418], exit: 'pass_stair', entry: 'pass_gallery' },
      { name: 'On, towards the light', rect: [1146, 204, 104, 196], at: [1188, 408], exit: 'pass_gate', entry: 'pass_gallery' },
    ],
    leave() { hush(); tank.x = null; tank.flow = 0; },
    async enter() {
      G.setClock('00:20');
      if (!F().pass_seen_2) { // the narrator speaks while he walks the first few steps beside it, and it stops with him
        F().pass_seen_2 = true;
        await Promise.all([G.player.walkTo(330, 545), say('narr_pass_gallery')]);
      }
      overhear('pass_2', ', a long way in', ['ines_deep_2', 'lacerda_deep_2', 'ines_deep_3', 'lacerda_deep_3', 'ines_deep_4', 'lacerda_deep_4', () => joke('alan_pass_2')]);
    },
  };

  // ================================================================ THE GATE
  // Painted wide open; here it is rusted half open. A layer takes the painted one away (pass_gate_clean) and its two leaves
  // hang in the arch, drawn from one picture of a leaf: the left never moves again, the right swings once its hinge is oiled.
  const AJAR = 0.52, OPEN = 1.78, LEAF = { w: 102, top: 102, bot: 448, vx: 640, vy: 310 };
  const gate = { a: AJAR, iv: 0 };
  const gateAngle = () => F().gate_oiled && !gate.moving ? OPEN : gate.a;
  function drawLeaf(g, hinge, dir, a) {
    const im = E.IMG['lay:pass_gate_leaf']; if (!im) return;
    const N = 40, H = LEAF.bot - LEAF.top, Z0 = 1370 / H, k = im.width / LEAF.w;
    const at = u => { // u of the way from hinge to free edge, turned a towards us
      const X = (hinge - LEAF.vx) / H + dir * u * LEAF.w / H * Math.cos(a), Z = Z0 - u * LEAF.w / H * Math.sin(a), s = 1370 / Z;
      return [LEAF.vx + X * s, LEAF.vy + (LEAF.top - LEAF.vy) / H * s, LEAF.vy + (LEAF.bot - LEAF.vy) / H * s];
    };
    for (let i = 0; i < N; i++) {
      const p = at(i / N), q = at((i + 1) / N), x = Math.min(p[0], q[0]), w = Math.abs(q[0] - p[0]) + 0.5;
      g.drawImage(im, i / N * LEAF.w * k, 0, LEAF.w * k / N, im.height, x, (p[1] + q[1]) / 2, w, (p[2] + q[2]) / 2 - (p[1] + q[1]) / 2);
    }
    if (a > 0.05) { const f = at(1), th = 4.5 * Math.sin(a) * -dir; g.fillStyle = 'rgba(44,30,20,1)'; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] + th * -1, f[1] + 1); g.lineTo(f[0] + th * -1, f[2] - 1); g.lineTo(f[0], f[2]); g.closePath(); g.fill(); } // the thickness of the iron
    // where it stands, a little shade on the floor
    const f = at(1), h = at(0); g.save(); g.strokeStyle = 'rgba(4,8,6,0.4)'; g.lineWidth = 5; g.filter = 'none'; g.lineCap = 'round'; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(h[0], h[2] + 1); g.lineTo(f[0], f[2] + 1); g.stroke(); g.restore();
  }
  const swingGate = () => new Promise(res => {
    if (window.FAST) return res();
    const t0 = performance.now(), ms = 2300; gate.moving = true;
    const step = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); gate.a = AJAR + (OPEN - AJAR) * e; if (k < 1 && E.room.id === 'pass_gate') requestAnimationFrame(step); else { gate.moving = false; res(); } };
    step();
  });
  // oil on the hinge: it opens without a sound, which makes no difference at all
  async function oilGate() {
    if (F().gate_oiled) return throughGate();
    hush();
    await G.player.walkTo(806, 500); G.player.dir = 'e';
    await say('alan_gate_oil');
    await T(500); F().gate_oiled = true; await swingGate(); await T(250);
    return throughGate();
  }
  async function throughGate() {
    hush();
    await G.player.walkTo(850, 470);
    await say('lacerda_deep_7', { offscreen: true, label: 'Lacerda' });
    G.player.walkTo(858, 452);
    await G.goRoom('cistern', 'convent');
  }
  ROOMS.pass_gate = {
    name: 'Under the Carmo — the gate', bg: 'pass_gate', music: 'cistern_deep', ambience: 'cistern', acoustic: 'cistern', floor: 'wet', quiet: true, noSave: true, church: true,
    fog: 0.07, fogRGB: '90,140,120',
    walk: [[0, 510], [50, 506], [54, 428], [205, 428], [216, 468], [398, 462], [650, 462], [722, 456], [880, 456], [890, 492], [1090, 516], [1192, 490], [1280, 494], [1280, 716], [0, 716]],
    scale: [442, 222, 716, 390],
    light: { ambient: 'rgb(140,156,126)', base: 0.56, flickerShade: 0.26 },
    lights: [
      { x: 790, y: 282, rgb: '110,240,170', kind: 'pulse', seed: 1, power: 0.4, reach: 720, rim: 0.6, shadow: 0.5, floor: [800, 430], height: 340 },
      { x: 857, y: 285, rgb: '255,160,80', kind: 'torch', seed: 5, power: 0.45, reach: 700, rim: 0.6, floor: [852, 430], height: 320 },
      lantern,
    ],
    entries: { default: [130, 470, 'e'], pass_gallery: [130, 470, 'e'] },
    layers: [{ img: 'pass_gate_clean', x: 0, y: 0, k: 0.5, when: () => false }, { img: 'pass_gate_leaf', x: 0, y: 0, k: 0.5, when: () => false }],
    animBack(g, t) {
      const clean = E.IMG['lay:pass_gate_clean']; if (clean) g.drawImage(clean, 850, 40, clean.width / 2, clean.height / 2); // (here, not as a layer: layers go over the leaves)
      g.save(); g.beginPath(); g.rect(724, 350, 192, 74); g.clip(); FX.water(g, t * 0.7, 724, 352, 192, 72, '130,240,180'); g.restore(); // the cistern, moving
      FX.glow(g, 790, 282, 130, '110,240,170', 0.1 + 0.02 * Math.sin(t * 2)); FX.glow(g, 857, 285, 62, '255,160,80', 0.24 + 0.05 * Math.sin(t * 8.3) * Math.sin(t * 3.1)); // (their glow stays behind him in the arch: a light's own is laid over the figures)
      // its light on the walls and the floor, coming and going as the water does
      for (let i = 0; i < 5; i++) { const p = t * (0.35 + i * 0.05) + i * 1.9; FX.glow(g, 600 + i * 95 + 26 * Math.sin(p), 150 + 60 * Math.cos(p * 0.8 + i), 74, i % 2 ? '120,235,170' : '235,190,110', 0.035 + 0.02 * Math.sin(p * 2.1)); }
      g.save(); g.translate(840, 492); g.scale(1, 0.32); FX.glow(g, 0, 0, 190, '255,186,104', 0.09 + 0.02 * Math.sin(t * 7)); g.restore();
      drawLeaf(g, 717, 1, 0.03); drawLeaf(g, 922, -1, gateAngle());
      lamplight(g, t);
    },
    anim(g, t) {
      S.carry();
      FX.drips(g, t, [[330, 560, 60, 5.2], [560, 520, 80, 7.4], [1120, 560, 110, 6.1]], '170,225,195');
      FX.wisps(g, t, 810, 440, { n: 6, rise: 110, spread: 60, rgb: '130,225,170', a: 0.04, size: 44, speed: 0.06 });
    },
    animFg: flameFg,
    hotspots: [
      { name: 'Iron gate', rect: [716, 96, 208, 352], at: [806, 500], face: 'e', look: 'narr_look_ironbars',
        use: () => { if (F().gate_oiled || F().gate_tried) return oilGate(); F().gate_tried = true; return say('alan_gate_hinge'); },
        items: { lantern: () => oilGate() } },
      { name: 'Rusted hinge', rect: [912, 380, 30, 46], at: [806, 500], face: 'e', look: 'narr_look_ironbars', when: () => !F().gate_oiled,
        use: () => { if (F().gate_tried) return oilGate(); F().gate_tried = true; return say('alan_gate_hinge'); }, items: { lantern: () => oilGate() } },
      { name: 'Back to the gallery', rect: [40, 190, 175, 235], at: [130, 436], exit: 'pass_gallery', entry: 'pass_gate' },
    ],
    leave: hush,
    enter() {
      G.setClock('00:25');
      gate.a = AJAR; gate.moving = false;
      overhear('pass_3', '', ['ines_deep_5', 'lacerda_deep_5', () => joke('alan_pass_3'), 'ines_deep_6', 'lacerda_deep_6', () => say('alan_pass_4')]);
    },
  };

  // ---------------------------------------------------------------- the notebook, down here
  const hint = S.ch5Hint;
  S.ch5Hint = () => S.inPassages() ? (G.room.id === 'pass_gate' ? 'alan_hint_gate' : 'alan_hint_passage') : hint();
})();
