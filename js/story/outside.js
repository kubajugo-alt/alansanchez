// The Drowned Bell — the outsides: the Judiciária, the washhouse, the Carmo, the Sé, Lacerda's shop and Ferreira's seen from the
// street, each at its own hours (docs/proposals/new_rooms.md, section 2).
// A pin on the map always leads out here, and every way out of the rooms inside does too: only the outside has the way back
// to the map. The first time in each light (F().out_<place>_<state>) he arrives at the far edge, and what is said on arriving
// is said then; after that he is put down by the door. Nothing out here is ever needed. The paintings are art/bg/*_out*.jpg; what is laid over them, scripts/outside_layers.py.
(function () {
  const S = window.S, { G, F, say, ROOMS, joke } = S, E = window.Engine;
  const T = ms => G.wait(window.FAST ? 20 : ms);

  // ---------------------------------------------------------------- where a pin leads
  const ch = () => F().ch || 1;
  S.OUT = { // the room inside -> its outside, and the state it would be seen in now
    police: ['police_out', () => ch() >= 2 ? 2 : 1],
    lavadouro: ['lavadouro_out', () => ch() >= 4 ? 'dusk' : 'day'],
    convent: ['carmo_out', () => ch() >= 5 ? 'night' : 'day'],
    se_museum: ['se_out', () => F().thursday ? 'morning' : ch() >= 3 ? 'late' : 'noon'],
    antiques: ['antiques_out', () => 'day'],
    ferreira: ['ferreira_out', () => 'day'],
  };
  const state = id => S.OUT[id][1](), flag = id => 'out_' + id + '_' + state(id);
  S.outFor = id => S.OUT[id] ? S.OUT[id][0] : null;
  // where he stands when he comes: from the map, at the far edge the first time and near the door after that; from inside, at the door
  const arrive = (id, far, near, door, rooms) => {
    const e = { default: near, get map() { return F()[flag(id)] ? near : far; } };
    for (const r of rooms || [id]) Object.defineProperty(e, r, { enumerable: true, get: typeof door === 'function' ? door : () => door });
    return e;
  };
  for (const m of S.PINS) {
    if (!S.OUT[m.id]) continue;
    const h = ROOMS.map.hotspots.find(o => o.name === m.text && o.exit); if (!h) continue;
    const inner = h.exit;
    h.exit = () => S.outFor(m.id) || (typeof inner === 'function' ? inner() : inner);
    h.look = () => G.goRoom(h.exit(), 'map');
  }
  // seen: true the first time in this light
  const seen = id => { const k = flag(id), first = !F()[k]; F()[k] = true; return first; };
  const toMap = (rect, at, o) => Object.assign({ name: 'Back to the map', rect, at, exit: 'map' }, o);

  // ---------------------------------------------------------------- shared effects
  // a lamp's reflection on wet stones: a soft column of light that never lies quite still
  const wet = (g, t, x, y, w, h, rgb, a) => {
    for (let i = 0; i < 7; i++) {
      const p = i / 7, yy = y + h * p, k = Math.sin(Math.PI * (0.12 + 0.88 * p)) * (0.7 + 0.3 * Math.sin(t * (0.9 + i * 0.13) + i * 2.4));
      const ww = w * (0.75 + 0.35 * Math.sin(i * 4.1 + 1)), dx = Math.sin(t * 0.7 + i * 1.9) * w * 0.05;
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x + dx, yy); g.scale(1, 0.13 + 0.05 * p);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, ww); gr.addColorStop(0, `rgba(${rgb},${(a * k).toFixed(3)})`); gr.addColorStop(0.5, `rgba(${rgb},${(a * k * 0.38).toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, ww, 0, 7); g.fill(); g.restore();
    }
  };
  // a layer that a door swings over (the room's own layers are drawn after animBack, over an open door)
  const under = (g, n, x, y) => { const im = E.IMG['lay:' + n]; if (im) g.drawImage(im, x, y, im.width / 2, im.height / 2); };
  // Lacerda's gold letters are a layer over the painting: written into a copy of it for as long as his door moves, so they
  // swing with the glass
  let gilt = null;
  S.doorSkin = id => {
    if (id !== 'antiques_out') return null;
    const bg = G.bgImage(), im = E.IMG['lay:out_goldletters']; if (!bg || !im) return null;
    if (!gilt || gilt.bg !== bg) {
      const c = document.createElement('canvas'), k = bg.width / 1280; c.width = bg.width; c.height = bg.height; const g = c.getContext('2d');
      g.drawImage(bg, 0, 0); g.drawImage(im, 632 * k, 366 * k, im.width / 2 * k, im.height / 2 * k); gilt = { bg, c };
    }
    return gilt.c;
  };
  // fog crossing the street in slow banks, thin at both ends of each
  const banks = (g, t, y, h, rgb, a, n, speed) => {
    for (let i = 0; i < n; i++) {
      const L = 1900, x = ((t * speed * (0.7 + (i * 0.37) % 0.6) + i * L / n) % L) - 310, yy = y + ((i * 0.618) % 1 - 0.5) * h, r = 210 + (i * 67) % 120;
      const k = Math.min(1, (x + 310) / 260, (L - 310 - x) / 260) * (0.75 + 0.25 * Math.sin(t * 0.2 + i));
      g.save(); g.translate(x, yy); g.scale(1, 0.3);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${rgb},${(a * k).toFixed(3)})`); gr.addColorStop(0.55, `rgba(${rgb},${(a * k * 0.4).toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
    }
  };

  // ================================================================ THE JUDICIÁRIA
  ROOMS.police_out = {
    name: 'Polícia Judiciária — outside', bg: 'police_out', music: 'map_lisbon', ambience: 'street', acoustic: 'street', floor: 'cobble',
    fog: () => state('police') === 2 ? 0.34 : 0.3, get fogRGB() { return state('police') === 2 ? '176,186,192' : '222,224,222'; },
    get grade() { return state('police') === 2 ? 'rgba(52,70,90,0.17)' : null; }, // Chapter II: greyer, damper
    walk: [[0, 568], [372, 566], [885, 566], [960, 590], [975, 606], [1280, 606], [1280, 712], [0, 712]],
    scale: [556, 205, 705, 345],
    light: () => state('police') === 2 ? { ambient: 'rgb(186,196,204)', base: 0.84 } : { ambient: 'rgb(214,214,212)', base: 0.9 },
    lights: [
      { x: 421, y: 239, rgb: '255,226,176', kind: 'gas', seed: 1, glow: 74, ga: 0.34, power: 0.4, reach: 620, rim: 0.5, floor: [421, 545], height: 420 },
      { x: 837, y: 238, rgb: '255,226,176', kind: 'gas', seed: 4, glow: 74, ga: 0.34, power: 0.4, reach: 620, rim: 0.5, floor: [837, 545], height: 420 },
      { x: 640, y: 60, rgb: '224,228,232', power: 0.2, reach: 1400, rim: 0.3, shadow: 0.3, floor: [640, 440], height: 1200 },
    ],
    entries: arrive('police', [150, 650, 'e'], [540, 606, 'e'], [630, 570, 's']),
    layers: [
      { img: 'out_ticket1', x: 1130, y: 420, k: 0.5 },
      { img: 'out_ticket2', x: 1130, y: 420, k: 0.5, when: () => state('police') === 2 },
      { img: 'out_pjwindow', x: 545, y: 0, k: 0.5 },
      { img: 'door_police_in', x: 0, y: 0, k: 0.5, when: () => false },
    ],
    occluders: [{ y: 590, poly: [[1280, 372], [1240, 380], [1206, 407], [1160, 430], [1125, 463], [1022, 476], [980, 494], [968, 516], [972, 536], [994, 560], [1034, 574], [1086, 594], [1130, 584], [1280, 572]] }],
    animBack(g, t) {
      const im = G.bgImage();
      FX.sway(g, im, [274, 60, 46, 252], t * 0.7, 2.2, 0.4); // the flag, too wet to fly
      FX.trickles(g, t, [553, 0, 154, 72], 5, '255,232,190', 0.3);
      wet(g, t, 421, 585, 44, 80, '255,226,176', 0.07); wet(g, t + 3, 837, 585, 44, 80, '255,226,176', 0.07);
    },
    anim(g, t) {
      // the second I of POLÍCIA, and what runs off the cornices
      FX.drips(g, t, [[579, 560, 150, state('police') === 2 ? 3.1 : 4.6]].concat(state('police') === 2 ? [[752, 566, 122, 5.3], [340, 572, 118, 7.1]] : []), '205,214,220');
      banks(g, t, 470, 150, state('police') === 2 ? '176,186,192' : '226,228,226', 0.13, 6, 13);
    },
    hotspots: [
      { name: 'The door of the Judiciária', rect: [527, 185, 206, 300], at: [630, 568], exit: 'police', entry: 'map' },
      { name: "Rui's car", rect: [968, 374, 312, 222], at: [930, 622], face: 'e', look: () => say(state('police') === 2 ? 'narr_look_ruicar_2' : 'narr_look_ruicar') },
      { name: 'Lettering over the door', rect: [480, 108, 300, 56], at: [630, 600], face: 'n', look: 'narr_look_pjarms' },
      { name: 'Lit window', rect: [545, 0, 170, 80], at: [630, 620], face: 'n', look: 'alan_look_pjwindow' },
      toMap([0, 540, 70, 180], [36, 652]),
    ],
    async enter() { if (seen('police') && state('police') === 1 && !F().metRui) await joke('alan_out_police'); },
  };

  // ================================================================ THE WASHHOUSE
  const dusk = () => state('lavadouro') === 'dusk';
  ROOMS.lavadouro_out = {
    name: 'Lavadouro do Alfama — outside', bg: 'lavadouro_out', bgs: ['lavadouro_out_dusk'], bgFn: () => dusk() ? 'lavadouro_out_dusk' : 'lavadouro_out',
    music: 'alfama_day', ambience: 'street', acoustic: 'street', floor: 'cobble',
    fog: () => dusk() ? 0.26 : 0.32, get fogRGB() { return dusk() ? '150,128,132' : '214,218,216'; },
    walk: [[0, 560], [52, 532], [262, 532], [276, 558], [375, 556], [1140, 556], [1140, 620], [1190, 640], [1280, 645], [1280, 712], [0, 712]],
    scale: [546, 187, 705, 350],
    light: () => dusk() ? { ambient: 'rgb(166,140,140)', base: 0.68 } : { ambient: 'rgb(210,212,208)', base: 0.9 },
    lights: () => dusk() ? [
      { x: 353, y: 205, rgb: '255,196,120', kind: 'gas', seed: 3, glow: 96, ga: 0.42, power: 0.65, reach: 640, rim: 0.6, floor: [353, 540], height: 380 },
      { x: 680, y: 300, rgb: '255,186,110', kind: 'gas', seed: 5, glow: 120, ga: 0.22, power: 0.4, reach: 560, rim: 0.5, shadow: 0.7, floor: [680, 540], height: 420 },
      { x: 888, y: 280, rgb: '255,186,110', kind: 'gas', seed: 7, glow: 120, ga: 0.22, power: 0.4, reach: 560, rim: 0.5, shadow: 0.7, floor: [888, 540], height: 420 },
      { x: 1050, y: 305, rgb: '255,186,110', kind: 'gas', seed: 8, glow: 100, ga: 0.18, power: 0.3, reach: 460, rim: 0.4, shadow: false },
    ] : [
      { x: 880, y: 300, rgb: '232,236,236', power: 0.22, reach: 900, rim: 0.3, shadow: 0.3, floor: [880, 500], height: 900 },
      { x: 200, y: 120, rgb: '225,228,232', power: 0.2, reach: 1200, rim: 0.3, shadow: 0.3, floor: [200, 440], height: 1200 },
    ],
    entries: arrive('lavadouro', [166, 540, 'e'], [230, 566, 'e'], [458, 562, 's']),
    layers: [
      { img: 'out_lavsign', x: 539, y: 332, k: 0.5, when: () => !dusk() }, { img: 'out_lavsign_dusk', x: 539, y: 332, k: 0.5, when: dusk },
      { img: 'door_lav_in', x: 0, y: 0, k: 0.5, when: () => false },
    ],
    occluders: [{ y: 618, poly: [[1140, 494], [1280, 494], [1280, 625], [1165, 618], [1158, 560], [1144, 530]] }],
    animBack(g, t) {
      const im = G.bgImage();
      FX.sway(g, im, [104, 104, 146, 120], t, 1.6, 0.8); // the washing over the steps
      if (dusk()) { wet(g, t, 680, 596, 74, 110, '255,180,100', 0.11); wet(g, t + 2, 888, 596, 74, 110, '255,180,100', 0.11); wet(g, t + 5, 353, 590, 40, 100, '255,196,120', 0.1); }
      else { wet(g, t, 900, 590, 80, 110, '232,236,236', 0.06); wet(g, t + 2, 690, 590, 80, 110, '232,236,236', 0.06); }
    },
    anim(g, t) {
      const rgb = dusk() ? '255,190,120' : '236,240,240', a = dusk() ? 0.075 : 0.085;
      [[655, 300], [705, 330], [862, 290], [912, 320], [1030, 320], [1078, 340]].forEach(([x, y], i) => FX.wisps(g, t + i * 1.37, x, y, { n: 6, rise: 190, spread: 46, rgb, a, size: 30, speed: 0.11 })); // steam, out of the arches and up over the tiles
      FX.wisps(g, t + 4, 180, 330, { n: 5, rise: -170, spread: 60, rgb: dusk() ? '190,160,160' : '228,230,232', a: 0.05, size: 52, speed: 0.045 }); // the fog coming down the steps
      FX.drips(g, t, [[1240, 508, 404, 2.7]], '214,226,230', () => {});
      banks(g, t, 520, 120, dusk() ? '176,146,140' : '222,226,224', 0.1, 5, 11);
    },
    hotspots: [
      { name: 'The washhouse door', rect: [402, 300, 112, 210], at: [458, 560], exit: 'lavadouro', entry: 'map' },
      { name: 'Steam', rect: [606, 190, 520, 236], at: [760, 600], face: 'n', look: () => say(dusk() ? 'narr_look_steam_dusk' : 'narr_look_steam') },
      { name: 'Tin sign', rect: [537, 328, 48, 40], at: [575, 575], face: 'n', look: () => say(dusk() ? 'narr_look_lavsign_dusk' : 'narr_look_lavsign') },
      // the way out is up the steps he came down by (looked at, they still get their joke)
      toMap([20, 230, 252, 300], [166, 538], { face: 'n', look: () => joke('alan_look_lavsteps') }),
    ],
    enter() { seen('lavadouro'); },
  };

  // ================================================================ THE CARMO
  const night = () => state('convent') === 'night';
  S.ruiInSquare = () => ch() >= 5 && !!F().rui_called && !F().won; // Inspector Mendonça, busy not being there
  ROOMS.carmo_out = {
    get name() { return night() ? 'Largo do Carmo — midnight' : 'Largo do Carmo'; }, bg: 'carmo_out', bgs: ['carmo_out_night'], bgFn: () => night() ? 'carmo_out_night' : 'carmo_out',
    music: () => night() ? 'carmo_night' : 'map_lisbon', ambience: () => night() ? 'night' : 'street', acoustic: 'street', floor: 'cobble',
    fog: () => night() ? 0.12 : 0.28, get fogRGB() { return night() ? '96,112,160' : '206,200,218'; },
    get walk() { return S.ruiInSquare() ? [[0, 612], [340, 612], [400, 590], [668, 558], [700, 552], [742, 492], [1088, 492], [1100, 545], [960, 560], [945, 640], [1000, 668], [1280, 668], [1280, 716], [0, 716]] : [[0, 612], [340, 612], [400, 590], [668, 558], [700, 552], [742, 492], [1088, 492], [1124, 550], [1280, 568], [1280, 716], [0, 716]]; },
    scale: [484, 120, 716, 310],
    light: () => night() ? { ambient: 'rgb(110,126,182)', base: 0.6 } : { ambient: 'rgb(206,200,212)', base: 0.88 },
    lights: () => night() ? [
      { x: 572, y: 317, rgb: '255,200,130', kind: 'gas', seed: 3, glow: 84, ga: 0.42, power: 0.55, reach: 560, rim: 0.6, floor: [572, 548], height: 330 },
      { x: 300, y: 20, rgb: '180,200,255', power: 0.34, reach: 1500, rim: 0.55, shadow: 0.55, floor: [420, 470], height: 900 },
      { x: 942, y: 440, rgb: '110,255,150', kind: 'pulse', seed: 0, power: 0.3, reach: 330, rim: 0.6, shadow: 0.5, floor: [942, 478], height: 200 },
    ] : [
      { x: 230, y: 60, rgb: '232,214,220', power: 0.26, reach: 1500, rim: 0.35, shadow: 0.4, floor: [300, 460], height: 1000 },
    ],
    entries: arrive('convent', [150, 668, 'e'], [800, 580, 'e'], () => night() ? [942, 496, 's'] : [922, 496, 's'], ['convent', 'convent_night']),
    layers: [
      { img: 'out_carmogreen', x: 0, y: 0, k: 0.5, when: () => false }, { img: 'out_basin', x: 70, y: 452, k: 0.5, when: night },
      { img: 'out_ruicar_night', x: 960, y: 410, k: 0.5, when: () => S.ruiInSquare() },
      { img: 'door_nave_in', x: 0, y: 0, k: 0.5, when: () => false }, { img: 'door_nave_night_in', x: 0, y: 0, k: 0.5, when: () => false },
    ],
    occluders: [
      { y: 552, poly: [[565, 366], [579, 366], [581, 500], [592, 552], [552, 552], [563, 500]] }, // the lamp post (not its lit head: nobody reaches it, and its glow would be cut)
      { y: 634, when: () => S.ruiInSquare(), poly: [[1280, 417], [1240, 425], [1206, 452], [1160, 475], [1125, 508], [1022, 521], [980, 539], [968, 561], [972, 581], [994, 605], [1034, 619], [1086, 639], [1130, 629], [1280, 617]] },
    ],
    animBack(g, t) {
      if (night()) {
        under(g, 'out_carmogreen', 915, 300);
        g.save(); g.beginPath(); g.ellipse(164, 462.4, 82, 3.2, 0, 0, 7); g.clip(); FX.water(g, t * 0.25, 82, 459, 164, 7, '190,210,255'); g.restore(); // brimming, and hardly moving
        FX.glow(g, 942, 474, 66, '110,255,150', 0.16 + 0.03 * Math.sin(t * 2)); wet(g, t, 942, 494, 38, 62, '110,255,150', 0.1); // green over the threshold and down the steps
        wet(g, t + 1, 572, 578, 46, 110, '255,200,130', 0.1);
      } else wet(g, t, 900, 590, 120, 100, '236,222,232', 0.045);
    },
    anim(g, t) {
      banks(g, t, 540, 130, night() ? '104,122,176' : '222,214,228', night() ? 0.1 : 0.12, 6, 10);
      if (night()) FX.motes(g, t, 900, 380, 90, 110, 7, '130,255,180');
      FX.birds(g, t, night() ? { y0: 40, y1: 150, n: 2, period: 16, color: 'rgba(8,10,22,0.8)', size: 6 } : { y0: 40, y1: 150, n: 3, period: 24, color: 'rgba(80,76,90,0.5)', size: 8 });
    },
    npcs: [
      { id: 'rui', x: 1085, y: 692, dir: 'w', set: 'gate', name: 'Rui', when: () => S.ruiInSquare(), look: 'narr_look_rui',
        talk: () => S.talkRuiGate() },

    ],
    hotspots: [
      { name: 'The great door', get rect() { return night() ? [905, 205, 80, 280] : [862, 205, 122, 280]; }, get at() { return night() ? [942, 494] : [922, 494]; }, exit: () => night() ? 'convent_night' : 'convent', entry: 'map',
        look: () => night() ? say('narr_look_carmodoor_night') : joke('alan_look_carmodoor') },
      { name: 'Fountain', rect: [62, 200, 290, 370], at: [330, 640], face: 'w', look: () => say(night() ? 'narr_look_fountain_night' : 'narr_look_fountain') },
      { name: "The Guard's barracks", rect: [1140, 150, 140, 270], at: [900, 610], face: 'e', look: () => night() ? say('alan_look_barracks_night') : joke('alan_look_barracks') },
      toMap([395, 440, 140, 115], [470, 584], { name: 'The street down to the Chiado' }),
      toMap([0, 580, 50, 140], [30, 668]),
    ],
    async enter() {
      if (night()) G.setClock('00:10');
      if (seen('convent') && night() && S.ruiInSquare()) await say('narr_out_carmo_night');
    },
  };

  // Rui by his car at midnight, busy not being there: what he has on Lacerda, why he stays outside, his mother, dawn.
  // Each thing is asked once (F().rui_sq, kept in the save); Alan can walk away whenever he likes
  S.talkRuiGate = async function () {
    const f = F(), bye = async () => { if (f.rui_sq_bye) return; f.rui_sq_bye = true; await say('rui_nothing', 'alan_rui_gate'); };
    if (!f.rui_sq_hello) { f.rui_sq_hello = true; await say('rui_sq_hello', 'alan_sq_hello'); }
    const left = () => topics.some(t => t.when());
    const asked = new Set(f.rui_sq || (f.rui_sq = []));
    const T = (line, run, when) => ({ line, when: () => !asked.has(line) && (!when || when()), run: async () => { asked.add(line); f.rui_sq.push(line); await run(); }, get bye() { return !left(); } }); // (nothing left to ask: the talk ends by itself)
    const topics = [
      T('alan_sq_ze', () => say('rui_sq_ze')),
      T('alan_sq_lacerda', () => say(f.amalia_box ? 'rui_sq_lacerda_box' : 'rui_sq_lacerda')),
      T('alan_sq_come', () => say('rui_sq_come')),
      T('alan_sq_mother', () => say('rui_sq_mother_1', 'rui_sq_mother_2'), () => f.knows_1955_boy),
      T('alan_sq_dawn', async () => { await say('rui_sq_dawn'); if (!f.gag_rui) { f.gag_rui = true; await say(f.teixeira_scene ? 'gag_rui_b' : 'gag_rui', 'gag_alan_rui'); } }),
    ];
    if (!left()) return S.done();
    await G.dialog([...topics, { label: 'Goodbye.', bye: true, run: bye }]);
    if (!left()) await bye();
  };

  // ================================================================ THE SÉ
  const late = () => state('se_museum') === 'late', morning = () => state('se_museum') === 'morning';
  const tram = { x: null, t: 0, w: 0 }, noTram = () => tram.x == null; // (its rails run in front of the lamp and the railings)
  let inesIn = true; // (the first noon: Inês walks up with him and goes in ahead)
  ROOMS.se_out = {
    name: 'Sé de Lisboa — outside', bg: 'se_out', bgs: ['se_out_late', 'se_out_morning'], bgFn: () => morning() ? 'se_out_morning' : late() ? 'se_out_late' : 'se_out',
    music: 'map_lisbon', ambience: 'street', acoustic: 'street', floor: 'cobble', church: true,
    fog: () => morning() ? 0 : late() ? 0.28 : 0.34, get fogRGB() { return late() ? '178,146,112' : '220,222,218'; },
    walk: [[0, 602], [120, 602], [165, 566], [405, 562], [488, 500], [812, 500], [896, 562], [1105, 566], [1280, 594], [1280, 716], [0, 716]],
    scale: [490, 105, 716, 290],
    light: () => morning() ? { ambient: 'rgb(236,214,184)', base: 0.95 } : late() ? { ambient: 'rgb(188,152,120)', base: 0.72 } : { ambient: 'rgb(212,212,206)', base: 0.9 },
    lights: () => morning() ? [{ x: -200, y: 260, rgb: '255,214,150', power: 0.7, reach: 2400, rim: 0.7, shadow: 0.8, floor: [-200, 560], height: 420 }]
      : late() ? [
        { x: 134, y: 212, rgb: '255,196,110', kind: 'gas', seed: 2, glow: 92, ga: 0.44, power: 0.6, reach: 760, rim: 0.6, floor: [70, 584], height: 380 },
        { x: 640, y: 80, rgb: '255,206,150', power: 0.2, reach: 1400, rim: 0.3, shadow: 0.3, floor: [640, 420], height: 1100 }]
      : [{ x: 640, y: 60, rgb: '228,230,228', power: 0.24, reach: 1400, rim: 0.3, shadow: 0.35, floor: [640, 420], height: 1200 }],
    entries: arrive('se_museum', [210, 668, 'e'], [560, 592, 'e'], [643, 504, 's']),
    layers: [{ img: 'door_se_in', x: 0, y: 0, k: 0.5, when: () => false }],
    occluders: [
      { y: 582, when: noTram, poly: [[50, 300], [68, 300], [70, 510], [76, 584], [38, 584], [46, 510]] },
      { y: 524, when: noTram, poly: [[402, 500], [488, 440], [490, 484], [404, 528]] }, { y: 530, when: noTram, poly: [[811, 440], [898, 500], [896, 532], [809, 484]] },
    ],
    animBack(g, t) {
      if (late()) wet(g, t, 120, 606, 60, 90, '255,190,100', 0.12);
      if (late()) wet(g, t + 2, 640, 584, 110, 110, '255,190,120', 0.05); else if (!morning()) wet(g, t, 640, 584, 120, 110, '232,234,230', 0.05);
      g.save(); g.beginPath(); g.rect(200, 0, 880, 200); g.clip();
      FX.birds(g, t + 6, { y0: 20, y1: 130, n: morning() ? 4 : 2, period: 19, color: morning() ? 'rgba(70,56,48,0.7)' : 'rgba(90,88,84,0.5)', size: 7 }); g.restore();
    },
    anim(g, t) {
      if (!morning()) {
        const rgb = late() ? '196,160,122' : '230,232,228';
        banks(g, t, late() ? 60 : 40, late() ? 90 : 200, rgb, late() ? 0.13 : 0.24, 8, 9); // the towers, in and out of it
        banks(g, t + 30, 540, 120, rgb, 0.1, 5, 12);
      }
      drawSeTram(g, t);
    },
    npcs: [
      { id: 'ines', x: 330, y: 640, dir: 'e', name: 'Inês', when: () => !inesIn, look: 'narr_look_ines', talk: 'narr_look_ines' },
    ],
    hotspots: [
      { name: "The cathedral's door", rect: [576, 300, 134, 188], at: [643, 502], exit: 'se_museum', entry: 'map' },
      { name: 'Towers', rect: [225, 0, 260, 380], at: [420, 620], face: 'n', look: () => say(late() ? 'narr_look_setowers_3' : 'narr_look_setowers') },
      { name: 'Towers', rect: [800, 0, 280, 380], at: [860, 620], face: 'n', look: () => say(late() ? 'narr_look_setowers_3' : 'narr_look_setowers') },
      { name: 'Rose window', rect: [570, 74, 146, 146], at: [643, 620], face: 'n', look: 'alan_look_rosewindow' },
      { name: 'Tram rails', rect: [180, 612, 1100, 70], at: [700, 600], look: 'narr_look_serails' },
      toMap([0, 586, 60, 134], [34, 676]),
    ],
    leave() { inesIn = true; tram.x = null; },
    async enter() {
      const first = seen('se_museum');
      if (first && S.inesAtSe() && !F().se_visited) { inesIn = false; G.refreshNpcs(); inesAhead(); } // (not awaited: he can follow, look round, or beat her to it)
      if (first && late() && F().heist_done) await joke('alan_out_se_3');
    },
  };
  async function inesAhead() {
    const a = G.npc('ines'); if (!a) return;
    // she stops short if he has reached the door before her, or left
    const cut = () => !E.room || E.room.id !== 'se_out' || (E.exitWalk && Math.hypot(E.player.x - 643, E.player.y - 502) < 70);
    await T(500); if (cut()) return;
    a.def.fixedDir = true;
    await a.walkTo(590, 584); if (cut()) return;
    await S.leaveBy(a, 'se_museum', { cut, hurry: true });
    inesIn = true; if (E.room && E.room.id === 'se_out') G.refreshNpcs();
  }
  // the 28, going down past the steps on its own rails (they fall away to the right)
  function drawSeTram(g, t) {
    if (morning()) { g.save(); g.strokeStyle = 'rgba(44,38,38,0.75)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-10, 4); g.lineTo(1290, 67.5); g.stroke(); g.restore(); } // the wire its pole runs along
    if (tram.x == null) return;
    const im = G.image('spr:prop_tram'); if (!im) return;
    tram.x -= 560 * Math.max(0, Math.min(0.1, t - tram.t)); tram.t = t;
    const h = 640, w = tram.w = im.width * h / im.height, cx = tram.x + w / 2, y = 632 + cx * 0.049;
    if (tram.x < -w - 60) { tram.x = null; return; }
    g.save(); g.translate(cx, y); g.rotate(Math.atan(0.049));
    g.save(); g.scale(1, 0.05); const sh = g.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.52); sh.addColorStop(0, 'rgba(30,16,8,0.55)'); sh.addColorStop(1, 'rgba(30,16,8,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, w * 0.52, 0, 7); g.fill(); g.restore();
    g.drawImage(im, -w / 2, -h, w, h); g.restore();
  }
  // Thursday, just before nine (called by S.thursday, js/story/se.js, on the black before the cloister): clear, gold, two
  // coffees, the tram going by behind him. No line; about four seconds. The screen is black again when it is done.
  S.seMorning = async function (coffees) {
    if (window.FAST) return;
    const p = G.player;
    if (E.ensure) await E.ensure(['spr:prop_tram']);
    await G.goRoom('se_out', 'map', { instant: true, noEnter: true, noSave: true, pos: [250, 700, 'e'] });
    seen('se_museum'); coffees(true); if (E.ensure) await E.ensure([...new Set(Object.values(((S.CHARS.alan.frames.sets || {}).coffees) || {}).flat(3))].filter(k => window.SPRITES[k]).map(k => 'spr:' + k));
    tram.x = 1150; tram.t = E.time; Sound.sfx('tram', 0.8);
    await T(150); G.fade(false);
    await p.walkTo(640, 700); for (let i = 0; i < 40 && tram.x != null && tram.x + tram.w > p.x - 40; i++) await T(60); // (he lets it go by, then crosses)
    await p.walkTo(700, 650);
    await G.fade(true); tram.x = null;
  };

  // ================================================================ LACERDA'S SHOP
  ROOMS.antiques_out = {
    name: 'Antiguidades Lacerda — outside', bg: 'antiques_out', music: 'map_lisbon', ambience: 'street', acoustic: 'street', floor: 'cobble',
    fog: 0.24, fogRGB: '150,146,140',
    walk: [[0, 536], [612, 536], [758, 538], [900, 532], [960, 500], [1010, 440], [1095, 440], [1280, 520], [1280, 716], [0, 716]],
    scale: [430, 121, 716, 390],
    light: { ambient: 'rgb(170,158,144)', base: 0.74 },
    lights: [
      { x: 909, y: 120, rgb: '255,200,120', kind: 'gas', seed: 2, glow: 96, ga: 0.4, power: 0.6, reach: 700, rim: 0.6, floor: [909, 520], height: 420 },
      { x: 1048, y: 211, rgb: '255,200,130', kind: 'gas', seed: 6, glow: 40, ga: 0.3, shadow: false },
      { x: 353, y: 300, rgb: '255,190,110', kind: 'steady', glow: 210, ga: 0.12, power: 0.5, reach: 620, rim: 0.5, shadow: 0.6, floor: [353, 500], height: 460 },
      { x: 681, y: 340, rgb: '255,190,110', kind: 'steady', glow: 70, ga: 0.14, power: 0.3, reach: 420, rim: 0.4, shadow: false },
    ],
    entries: arrive('antiques', [1040, 520, 's'], [780, 580, 'w'], [684, 542, 's']),
    layers: [
      { img: 'out_drystones', x: 130, y: 496, k: 0.5 }, { img: 'out_barometer', x: 411, y: 226, k: 0.5 }, { img: 'out_goldletters', x: 0, y: 0, k: 0.5, when: () => false },
      { img: 'door_antiques_in', x: 0, y: 0, k: 0.5, when: () => false },
    ],
    animBack(g, t) {
      under(g, 'out_goldletters', 632, 366);
      // the wet street round the dry stones: the lamps in it, never still
      wet(g, t, 1000, 560, 90, 130, '255,200,120', 0.1); wet(g, t + 3, 880, 650, 130, 60, '255,190,110', 0.07); wet(g, t + 6, 330, 676, 170, 34, '255,190,110', 0.05);
      FX.twinkle(g, t, [[1010, 610], [1100, 640], [940, 668], [1190, 600], [240, 690], [560, 696], [1060, 560]], '255,220,160');
    },
    anim(g, t) {
      FX.passer(g, t, [955, 330, 170, 110], 17, 3); FX.passer(g, t + 9, [955, 330, 170, 110], 23, 8); // people going by at the bend, as shapes
      banks(g, t, 380, 160, '176,172,166', 0.09, 5, 12);
      FX.drips(g, t, [[1230, 600, 60, 4.7], [1130, 540, 40, 6.3]], '230,214,184'); // (nothing drips in front of the shop)
    },
    hotspots: [
      { name: "Lacerda's door", rect: [627, 208, 110, 292], at: [684, 540], exit: 'antiques', entry: 'map', look: 'alan_look_lacdoor',
        locked: () => !!F().has_tongue, lockedLine: () => { G.player.dir = 'n'; return 'alan_lacdoor_shut'; } }, // (the clapper is in Alan's pocket: he doesn't go back in),
      { name: 'Barometer', rect: [416, 230, 40, 40], at: [440, 552], face: 'n', look: 'alan_look_barometer' },
      { name: 'Shop window', rect: [112, 208, 480, 250], at: [440, 552], face: 'n', look: 'alan_look_barometer' },
      { name: 'Shop sign', rect: [100, 130, 700, 72], at: [560, 580], face: 'n', look: 'narr_look_lacsign' },
      toMap([950, 230, 130, 200], [1050, 446], { name: 'Down the street' }),
      toMap([1230, 540, 50, 180], [1256, 640]),
    ],
    async enter() { if (seen('antiques')) { await Promise.all([G.player.walkTo(800, 600), say('narr_out_lacerda')]); } },
  };

  // ================================================================ FERREIRA'S WORKSHOP
  // Down in the Baixa, shut and sealed; the clocks in the window stopped with all the others, at 03:12 (scripts/ferreira_out_clocks.py).
  ROOMS.ferreira_out = {
    name: 'Relojoaria Ferreira — outside', bg: 'ferreira_out', music: 'map_lisbon', ambience: 'street', acoustic: 'street', floor: 'cobble',
    fog: 0.28, fogRGB: '196,200,200',
    walk: [[0, 534], [70, 508], [122, 484], [234, 484], [262, 532], [1280, 532], [1280, 716], [0, 716]],
    scale: [430, 121, 716, 390],
    light: { ambient: 'rgb(188,190,188)', base: 0.8 },
    lights: [
      { x: 131, y: 333, rgb: '255,200,120', kind: 'gas', seed: 3, glow: 80, ga: 0.36, power: 0.5, reach: 620, rim: 0.5, floor: [131, 500], height: 380 },
      { x: 420, y: 40, rgb: '222,228,232', power: 0.22, reach: 1400, rim: 0.3, shadow: 0.35, floor: [420, 460], height: 1100 },
    ],
    entries: arrive('ferreira', [150, 610, 'e'], [630, 578, 'w'], [513, 540, 's']),
    layers: [{ img: 'door_ferreira_in', x: 0, y: 0, k: 0.5, when: () => false }],
    animBack(g, t) {
      wet(g, t, 131, 590, 60, 110, '255,200,120', 0.1); wet(g, t + 4, 300, 640, 120, 60, '255,206,150', 0.05); wet(g, t + 7, 800, 620, 140, 80, '222,226,226', 0.04);
      FX.twinkle(g, t, [[120, 610], [210, 660], [330, 690], [560, 640], [830, 680], [1080, 630]], '255,226,180');
    },
    anim(g, t) {
      FX.passer(g, t, [90, 330, 150, 130], 19, 4); // somebody going by at the end of the street, as a shape
      FX.wisps(g, t, 175, 470, { n: 5, rise: 40, spread: 70, rgb: '214,218,218', a: 0.06, size: 46, speed: 0.06 });
      banks(g, t, 470, 150, '206,210,210', 0.12, 6, 11);
      FX.drips(g, t, [[1040, 534, 390, 3.9], [392, 534, 390, 6.1]], '206,214,218');
    },
    hotspots: [
      { name: "Ferreira's door", rect: [452, 205, 124, 312], at: [513, 540], exit: 'ferreira', entry: 'map', look: 'narr_look_fertape' },
      { name: 'Clocks in the window', rect: [634, 214, 342, 218], at: [800, 562], face: 'n', look: 'narr_look_ferwindow' },
      { name: 'Shop sign', rect: [440, 142, 540, 52], at: [710, 580], face: 'n', look: 'alan_look_fersign' },
      toMap([80, 380, 180, 130], [170, 492], { name: 'Down the street' }),
      toMap([0, 530, 60, 186], [36, 640]),
    ],
    // the first time, the seal: Teixeira's key and the police tape, there at the door
    wayOut: to => to === 'ferreira' && !F().ferreira_open ? async cut => {
      const p = G.player; if (!cut()) await p.walkTo(513, 540); p.dir = 'n';
      S.ferreiraUnseal(); if (!cut()) await say('alan_ferreira_sealed');
      await S.leaveBy(p, 'ferreira', { cut });
    } : null,
    enter() { seen('ferreira'); },
  };

  // ---------------------------------------------------------------- the doors (js/story/doors.js draws and opens them)
  // Double doors: `twin` is the other leaf. Each swings away from us.
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const archL = [[575, 360], [580, 339], [594, 320], [613, 308], [643, 302]], archR = [[643, 302], [672, 308], [690, 320], [703, 339], [709, 360]];
  S.MORE_DOORS = Object.assign(S.MORE_DOORS || {}, {
    police_out: [{ id: 'in', to: ['police'], hinge: [732, 187, 483], free: [630, 187, 483], twin: { hinge: [528, 187, 483], free: [630, 187, 483] }, swing: 1, open: 1.25, vp: [640, 330],
      clip: box(528, 187, 732, 483), view: () => 'door_police_in', at: [[630, 566]], inside: [630, 492] }],
    lavadouro_out: [{ id: 'in', to: ['lavadouro'], hinge: [513, 303, 508], free: [458, 303, 508], twin: { hinge: [402, 303, 508], free: [458, 303, 508] }, swing: 1, open: 1.25, vp: [640, 380],
      clip: box(402, 303, 513, 508), view: () => 'door_lav_in', at: [[458, 556]], inside: [458, 512] }],
    carmo_out: [
      { id: 'day', get to() { return night() ? [] : ['convent']; }, hinge: [982, 312, 482], free: [922, 312, 482], twin: { hinge: [862, 312, 482], free: [922, 312, 482] }, swing: 1, open: 1.2, vp: [640, 400],
        clip: box(862, 312, 982, 482), view: () => 'door_nave_in', at: [[922, 492]], inside: [922, 484] },
      { id: 'night', get to() { return night() ? ['convent_night'] : []; }, hinge: [982, 312, 482], free: [958, 312, 482], swing: 1, open: 1.1, vp: [640, 400], // it stands ajar: pushed a little further
        clip: box(925, 312, 982, 482), view: () => 'door_nave_night_in', at: [[942, 492]], inside: [945, 484] }],
    se_out: [{ id: 'in', to: ['se_museum'], hinge: [709, 302, 484], free: [643, 302, 484], top: archR, twin: { hinge: [575, 302, 484], free: [643, 302, 484], top: archL }, swing: 1, open: 1.25, vp: [640, 420],
      clip: archL.concat(archR.slice(1), [[709, 484], [575, 484]]), view: () => 'door_se_in', at: [[643, 500]], inside: [643, 486] }],
    antiques_out: [{ id: 'in', to: ['antiques'], hinge: [736, 262, 498], free: [627, 262, 498], swing: 1, open: 1.25, vp: [640, 380],
      clip: box(627, 262, 736, 498), view: () => 'door_antiques_in', at: [[684, 538]], inside: [682, 502] }],
    ferreira_out: [{ id: 'in', to: ['ferreira'], hinge: [574, 222, 516], free: [454, 222, 516], swing: 1, open: 1.25, vp: [640, 380],
      clip: box(454, 222, 574, 516), view: () => 'door_ferreira_in', at: [[513, 538]], inside: [513, 519] }],
  });
  // ...and the doors of the station and the workshop, seen from inside, lead out here too
  (S.DOOR_FROM = S.DOOR_FROM || []).push(['police', 'corridor', 'police_out'], ['ferreira', 'baixa', 'ferreira_out']);
})();
