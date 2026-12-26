// The Drowned Bell — Prof. Bastos's building in Graça (Chapter II), and his neighbour Dona Ofélia Quintas.
// Three rooms before the flat (js/story/bastos.js): the street (bastos_out), the staircase (bastos_stair) and the top
// landing (bastos_landing). Ferreira's spare opens the street door; the new lock upstairs only opens with Dona Ofélia's
// key, and she gives it to whoever stops acting. docs/STORY.md II.3b.
// Flags: bstreet_open, bshell_seen, bphoto_seen, ofelia_met, ofelia_won, bastos_entered (bastos.js), ofelia_after;
// of_tried (the wrong answers already given), of_again and of_critic (each said once).
(function () {
  const S = window.S, { G, F, say, joke, sfx, ROOMS } = S, E = window.Engine;
  const fast = () => !!window.FAST, T = ms => G.wait(fast() ? 0 : ms);
  const lerp = (a, b, k) => a + (b - a) * k, clamp = k => Math.max(0, Math.min(1, k));
  // the flat's door is his to open: she gave him the key, or he has been in already (older saves)
  const opened = () => !!(F().ofelia_won || F().bastos_entered || F().bastos_done);
  const met = () => !!(F().ofelia_met || opened());
  const late = () => F().ch >= 3; // he comes back in Chapter III or IV: the afternoon is further on

  // ---------------------------------------------------------------- where the map's pin leads
  // always the street: up the stairs from there, and down them again to leave
  S.bastosGo = () => 'bastos_out';
  // Dona Ofélia met, her key not earned yet (Inês's hint in the shop, js/story/core.js)
  S.ofeliaWaits = () => !!F().ofelia_met && !opened();

  // ---------------------------------------------------------------- Inês beside him
  // She keeps a step to one side of where he is going, a little behind him, and stays on the floor. Off while a scene or
  // a way through a door has them both.
  let along = false, due = 0;
  const RAIL = {}; // rooms where one side is hers whatever happens (she never stands between him and Dona Ofélia)
  const roomWalk = () => G.room.walk;
  function beside(x, y, now) {
    const h = E.scaleAt(y), gap = h * 0.52, sd = (RAIL[G.room.id] && RAIL[G.room.id](x)) || (now < x ? -1 : 1);
    const at = s => E.clampToPoly(x + s * gap, y - (y > 500 ? 8 : 0), roomWalk());
    let a = at(sd); if (Math.abs(a[0] - x) <= gap * 0.7) a = at(-sd);
    return G.room.id === 'bastos_landing' && a[1] < 540 && a[0] > 480 && a[0] < 730 ? E.clampToPoly(478, 512, roomWalk()) : a; // (never before Bastos's door)
  }
  function tagAlong() {
    const i = along && G.npc('ines'), p = G.player; if (!i || !i.visible || !p.visible || i.engaged || i.pose) return;
    const last = p.path && p.path.length ? p.path[p.path.length - 1] : p.target ? [p.target.x, p.target.y] : [p.x, p.y];
    const [x, y] = beside(last[0], last[1], i.x), d = Math.hypot(x - i.x, (y - i.y) * 2), now = performance.now();
    if (i.walking) { const [gx, gy] = i._to || [i.x, i.y]; if (Math.hypot(gx - x, gy - y) > 60) { i._to = [x, y]; i.walkTo(x, y); } if (p.hurry) i.hurry = true; return; }
    if (p.walking && due > now + 1e6) due = 0; // (he moves on, and she with him)
    if (d < (p.walking ? 40 : 70)) { if (due < now + 1e6) due = 0; return; }
    if (!due) { due = now + 380; return; } // (a moment after him)
    if (now < due) return;
    due = 0; i._to = [x, y]; i.walkTo(x, y);
  }
  const nearHim = sd => a => { const p = G.player, [x, y] = E.clampToPoly(p.x + sd * E.scaleAt(p.y) * 0.52, p.y - 8, roomWalk()); a.x = x; a.y = y; a.dir = p.dir === 'w' ? 'w' : 'e'; };
  const look = (a, b) => { if (a && b && a.visible && b.visible && Math.abs(a.x - b.x) > 12) a.dir = b.x > a.x ? 'e' : 'w'; };
  // the lessons heard and the last tape not found: when he leaves, she stays with the shelves (ines_tape_stay through the door)
  const staying = () => !!(F().bastos_lessons && !F().bastos_reel_found && !F().bastos_done);
  const ines = hint => ({ id: 'ines', x: 640, y: 640, dir: 'e', name: 'Inês', look: 'narr_look_ines', when: () => F().ch !== 4 && !staying(), /* (she's in the shop then, ringing Rui) */ talk: () => say(hint()), items: { ...S.INES_ITEMS, any: 'alan_fail_ines_item' } });

  // both of them through a door: him first, then her, and it stays open behind them as the picture fades
  async function bothThrough(to, cut, wait) {
    const p = G.player, i = G.npc('ines'); along = false;
    const w = i && i.visible && wait && !cut() ? i.walkTo(...wait) : null;
    await S.leaveBy(p, to, { cut, keep: true });
    if (!i || cut()) return;
    if (w) await Promise.race([w, T(900)]);
    await S.leaveBy(i, to, { cut, keep: true, sound: null });
  }

  // light from a window, soft at both sides (many thin beams, each a little narrower than the last)
  function beam(g, [a, b, c, d], rgb, k) {
    const N = 14; for (let i = 0; i < N; i++) { const u = i / N * 0.5; FX.shaft(g, [[lerp(a[0], b[0], u), lerp(a[1], b[1], u)], [lerp(b[0], a[0], u), lerp(b[1], a[1], u)], [lerp(c[0], d[0], u), lerp(c[1], d[1], u)], [lerp(d[0], c[0], u), lerp(d[1], c[1], u)]], rgb, k / N * 1.5); }
  }

  // ---------------------------------------------------------------- stairs
  // A figure on a flight: along the painted steps, its size following its height on them (depth no floor line gives).
  // way: [[x, y], ...]; size(y): its height there
  async function climb(a, way, size, opts) {
    opts = opts || {};
    const [x, y] = way[way.length - 1];
    if (fast()) { a.x = x; a.y = y; return; }
    a._size = size; a.h = size(a.y); if (opts.dir) a.faceWalk = opts.dir;
    const w = a.walkTo(...way[0]); a.path = way.slice(1).map(q => q.slice()); if (opts.hurry) a.hurry = true;
    await w;
    if (!opts.keep && Math.hypot(a.x - x, a.y - y) < 4) { a._size = null; a.h = null; a.faceWalk = null; }
  }
  const onSteps = () => { for (const a of [G.player, G.npc('ines')]) if (a && a._size) a.h = a._size(a.y); };
  const offSteps = () => { for (const a of [G.player, G.npc('ines')]) if (a) { a._size = null; a.h = null; delete a.draw; a.faceWalk = null; } };

  // ================================================================ GRAÇA · THE STREET
  let turning = false; // the spare's first time in the lock
  const STREET_DOOR = [268, 575];
  const goIn = () => { if (!F().bstreet_open) { turning = G.has('bkey'); F().bstreet_open = true; } return 'bastos_stair'; };
  ROOMS.bastos_out = {
    name: "Graça · Prof. Bastos's street", bg: 'bastos_out', music: 'alfama_day', ambience: 'street', floor: 'cobble',
    fog: 0.16, fogRGB: '226,228,230',
    walk: [[60, 574], [455, 570], [905, 564], [1250, 557], [1250, 708], [20, 708]],
    scale: [572, 212, 705, 340],
    get grade() { return late() ? 'rgba(66,44,22,0.2)' : null; },
    light: { ambient: 'rgb(210,214,218)', base: 0.86, rim: 'rgba(235,240,245,0.2)', rimSide: 1 },
    lights: [
      { x: 900, y: -60, rgb: '232,237,244', power: 0.3, reach: 1500, rim: 0.35, shadow: 0.35, floor: [900, 470], height: 900 },
      { x: 970, y: 235, rgb: '255,214,150', glow: 46, ga: 0.22, power: 0.06, reach: 320, rim: 0.12, shadow: false, floor: [970, 560], height: 330 },
    ],
    entries: { default: [760, 640, 'w'], get map() { return F().bstreet_open ? [400, 600, 'w'] : [760, 640, 'w']; }, /* by the door, once it is open */ bastos_stair: [300, 590, 'e'] },
    anim(g, t) { tagAlong(); FX.wisps(g, t, 1010, 470, { n: 4, rise: 12, spread: 60, rgb: '232,234,236', a: 0.12, size: 22, speed: 0.12 }); },
    npcs: [Object.assign(ines(() => F().bstreet_open ? S.graceHint() : 'ines_hint_bstreet'), { init: nearHim(1) })],
    hotspots: [
      { name: 'The house', rect: [40, 0, 780, 270], at: [560, 620], face: 'n', look: 'narr_look_bhouse' },
      { name: 'Street door', rect: [222, 276, 165, 240], at: STREET_DOOR, face: 'n', exit: goIn, look: 'narr_look_bhouse',
        items: { bkey: () => G.goRoom(goIn(), 'bastos_out') } },
      { name: 'Bell-plate', rect: [418, 328, 42, 70], at: [520, 588], face: 'n', look: 'narr_look_bbells', use: async () => { sfx('shop_bell_small', 0.16); await G.wait(window.FAST ? 20 : 900); await say('alan_ring_bbell'); } },
      { name: 'The view', rect: [830, 330, 450, 200], at: [1010, 590], face: 'n', look: () => joke('alan_look_bview') },
      { name: 'Back to the city', rect: [1200, 520, 80, 200], at: [1235, 650], face: 'e', exit: 'map' },
    ],
    wayOut: to => to === 'bastos_stair' ? async cut => {
      if (turning) { // Ferreira's spare, an old lock, two turns
        turning = false; along = false; G.player.dir = 'n'; sfx('key_jingle', 0.6); await T(700); sfx('door_locked', 0.35); await T(420); sfx('door_locked', 0.35); await T(360);
        await say('alan_bstreet_door'); along = true;
      }
      await bothThrough(to, cut, [350, 592]);
    } : null,
    async enter(entry) {
      along = !fast(); due = 0;
      if (!F().out_bastos) { F().out_bastos = true; const i = G.npc('ines'); look(G.player, i); await joke('alan_out_graca'); }
    },
    resume() { along = !fast(); },
    leave() { along = false; offSteps(); },
  };

  // ================================================================ THE STAIRCASE
  const DOWN_FROM = 480; let arriving = null; // (their walk in from a flight of stairs)
  const FLIGHT = [[1074, 588], [1073, 555], [1068, 480], [1062, 400], [1054, 278]];
  const flightSize = y => y > 556 ? lerp(238, 292, clamp((y - 556) / 50)) : lerp(160, 238, clamp((y - 278) / 278)); // (1.80 m on each step)
  ROOMS.bastos_stair = {
    name: "Graça · the stairs", bg: 'bastos_stair_b', music: 'se_exhibition', ambience: null, floor: 'stone', acoustic: 'convent',
    walk: [[300, 538], [840, 534], [866, 572], [1200, 572], [1262, 650], [1262, 708], [20, 708], [20, 622], [150, 582]],
    scale: [532, 215, 700, 400],
    light: { ambient: 'rgb(196,196,190)', base: 0.8, rim: 'rgba(225,235,245,0.2)', rimSide: 1 },
    lights: [
      { x: 1040, y: 10, rgb: '222,232,244', power: 0.34, reach: 1300, rim: 0.4, shadow: 0.45, floor: [1040, 430], height: 640 },
      { x: 160, y: 150, rgb: '232,236,238', power: 0.26, reach: 900, rim: 0.3, shadow: 0.4, floor: [160, 520], height: 560 },
    ],
    entries: { default: [262, 612, 'e'], bastos_out: [262, 612, 'e'], get bastos_landing() { return fast() ? [1070, 612, 'w'] : [1078, DOWN_FROM, 's']; } },
    layers: [ // Prof. Bastos's drawings on the letter boxes, and the umbrella stand in the corner by the door
      { img: 'graca_boxes_b', x: 440, y: 334, k: 0.5 }, { img: 'graca_umbrella', x: 320, y: 431, k: 0.5, when: () => !((S.DOORS && S.DOORS.bastos_stair[0].k || 0) > 0.7) } /* (behind the open leaf) */,
    ],
    occluders: [ // the newel and the rail in front of the flight
      { y: 566, poly: [[884, 562], [884, 538], [893, 536], [894, 432], [892, 412], [900, 404], [909, 412], [910, 428], [936, 200], [940, 176], [948, 176], [949, 200], [946, 300], [936, 400], [928, 480], [920, 540], [920, 562]] },
    ],
    anim(g, t) {
      tagAlong(); onSteps();
      beam(g, [[990, 0], [1085, 0], [1170, 440], [900, 440]], '226,234,244', 0.07); FX.motes(g, t, 860, 40, 320, 420, 16, '236,238,240');
      FX.motes(g, t + 9, 90, 150, 260, 380, 10, '236,236,230');
    },
    npcs: [Object.assign(ines(() => S.graceHint()), { init: i => {
      const p = G.player; arriving = null;
      if (p.y !== DOWN_FROM) return nearHim(p.x > 640 ? -1 : 1)(i);
      // the last of the way down, begun as the picture comes up
      const down = FLIGHT.slice(0, 2).reverse(); i.visible = false; p.h = flightSize(p.y); p.dir = 's';
      arriving = (async () => {
        const a = climb(p, down.concat([[1000, 632]]), flightSize, { dir: 's' });
        await T(1000); [i.x, i.y, i.dir] = [1078, 452, 's']; i.h = flightSize(i.y); i.alpha = 0; i.visible = true; i.fade(1, 0.3);
        await Promise.all([a, climb(i, down.concat([[1120, 622]]), flightSize, { dir: 's' })]); offSteps(); p.dir = 'w'; i.dir = 'w';
      })();
    } })],
    hotspots: [
      { name: 'Letter boxes', rect: [434, 314, 236, 60], at: [552, 580], face: 'n', look: () => S.letterBoxes(), reach: false },
      { name: 'Umbrella stand', rect: [326, 430, 56, 116], at: [400, 566], face: 'w', look: 'narr_look_bumbrella' },
      { name: 'Stairs up', rect: [886, 0, 394, 566], at: [1070, 612], face: 'n', exit: 'bastos_landing', look: 'alan_look_bstairs' },
      { name: 'Street door', rect: [36, 60, 260, 530], at: [246, 606], face: 'w', exit: 'bastos_out' },
    ],
    wayOut: to => to === 'bastos_out' ? cut => bothThrough(to, cut, [330, 590]) : to === 'bastos_landing' ? async cut => {
      const p = G.player, i = G.npc('ines'); along = false;
      const up = climb(p, FLIGHT, flightSize, { keep: true, dir: 'n' });
      if (i && !cut()) (async () => { await i.walkTo(1010, 622); await T(250); if (G.room.id === 'bastos_stair') await climb(i, FLIGHT.map(([x, y]) => [x - 6, y]), flightSize, { keep: true, dir: 'n' }); })();
      while (!cut() && p.walking && p.y > 318) await T(60); // he goes on climbing as the picture fades
      if (!p.walking && !cut()) await up;
    } : null,
    async enter() { due = 0; await arriving; arriving = null; along = !fast(); },
    resume() { along = !fast(); },
    leave() { along = false; offSteps(); },
  };
  // both of them go and look, one on each side, so nobody stands in front of it
  async function lookAt(him, her, swap) {
    if (fast()) return; along = false;
    const p = G.player, i = G.npc('ines'); if (swap && i && i.x > p.x) [him, her] = [her, him]; // (no crossing in front of each other)
    const w = i && i.walkTo(...her);
    await p.walkTo(...him); await w; if (i) look(i, p); p.dir = 'n'; along = true; due = performance.now() + 1e9; // (she stays by it until he goes)
  }
  S.letterBoxes = async function () {
    await lookAt([752, 568], [356, 566], true);
    if (F().bshell_seen) return say('alan_look_bboxes');
    F().bshell_seen = true; await say('narr_look_bboxes'); await say('ines_look_bboxes');
  };

  // ================================================================ THE TOP LANDING
  const CLIMB_UP = [[215, 610], [300, 556], [352, 506], [404, 482]];
  const landSize = y => lerp(236, 288, clamp((610 - y) / 128));
  // the first visits: up the last steps behind the banister; once the flat is theirs to open they are simply there
  const UP = () => fast() || opened() ? [540, 560, 'e'] : [262, 582, 'e'];
  let stairs = false, cue = 0, show = 0; // on the last steps; her door ajar, then the open painting coming up over it
  const HER = [912, 441], HIM = [762, 500], HERS = [640, 494];
  const open = () => met() && !cue;
  const theirDoor = () => (S.DOORS && S.DOORS.bastos_landing || []).find(d => d.id === 'ofelia');
  // the tape over the professor's door: two strips stuck to the frame; as the door opens their left ends come away and
  // hang, and they are stuck back once it is shut
  function strip(g, im, R, L, hang, t) {
    const D = Math.hypot(L[0] - R[0], L[1] - R[1]), a0 = Math.atan2(L[1] - R[1], L[0] - R[0]); let a1 = Math.PI / 2 + 0.05; let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const a = a0 + da * hang, len = lerp(D, Math.min(D, 440 - R[1]), hang), N = 14, W = 6.5, x = R[0], y = R[1];
    g.save(); g.translate(x, y); g.rotate(a);
    for (let k = 0; k < N; k++) {
      const u = k / N, w = Math.sin(u * 5 + t * 1.3) * hang * 3.2 * u + Math.sin(u * Math.PI) * 1.2 * (1 - hang), w1 = Math.sin((u + 1 / N) * 5 + t * 1.3) * hang * 3.2 * (u + 1 / N) + Math.sin((u + 1 / N) * Math.PI) * 1.2 * (1 - hang), sx = im.width / N;
      g.save(); g.transform(1, (w1 - w) / (len / N), 0, 1, len * u, w); // (its shadow on the wood, then the tape)
      g.globalAlpha = 0.3; g.fillStyle = '#0c0704'; g.fillRect(0, -W / 2 + 2.5, len / N + 0.4, W + 0.6); g.globalAlpha = 0.95;
      g.drawImage(im, k * sx, 0, sx, im.height, 0, -W / 2, len / N + 0.5, W); g.restore();
    }
    g.fillStyle = 'rgba(196,186,160,0.55)'; for (const q of hang > 0.02 ? [0] : [0, len - 9]) g.fillRect(q - 1, -W / 2 - 1.5, 10, W + 3); // what holds the ends
    g.restore();
  }
  function overDoors(g, t) {
    const o = E.IMG['bg:bastos_landing_open'];
    if (cue && show > 0 && o) { const k = o.width / 1280; g.save(); g.globalAlpha = clamp(show); g.drawImage(o, 830 * k, 130 * k, 205 * k, 350 * k, 830, 130, 205, 350); g.restore(); }
    const im = E.IMG['lay:graca_tape'], d = (S.DOORS.bastos_landing || [])[0]; if (!im) return;
    const hang = d ? clamp((d.k || 0) * 1.6) : 0, h = hang * hang * (3 - 2 * hang);
    strip(g, im, [700, 336], [540, 204], h, t); strip(g, im, [702, 206], [539, 338], h, t + 2);
  }
  ROOMS.bastos_landing = {
    name: 'Graça · the top landing', bg: 'bastos_landing', bgs: ['bastos_landing_open'], bgFn: () => open() ? 'bastos_landing_open' : 'bastos_landing',
    music: 'se_exhibition', ambience: 'shop', floor: 'wood',
    walk: [[400, 474], [530, 458], [850, 462], [1012, 482], [1060, 486], [1165, 486], [1262, 552], [1262, 640], [20, 640], [20, 582], [240, 580], [372, 512]],
    scale: [455, 250, 640, 478],
    light: { ambient: 'rgb(206,202,190)', base: 0.84, rim: 'rgba(235,240,245,0.22)', rimSide: -1 },
    lights: [
      { x: 125, y: 45, rgb: '230,236,244', power: 0.34, reach: 1250, rim: 0.4, shadow: 0.45, floor: [300, 430], height: 620 },
      { x: 884, y: 278, rgb: '255,196,120', power: 0.3, reach: 420, rim: 0.3, shadow: 0.25, floor: [912, 445], height: 190, when: open },
    ],
    entries: { default: [540, 560, 'e'], get bastos_stair() { return UP(); }, bastos: [618, 486, 's'] },
    layers: [ // the theatre photograph between the two doors; over it all, what moves on the doors
      { img: 'graca_photo', x: 716, y: 186, k: 0.47, over: overDoors },
      { img: 'graca_tape', x: 0, y: 0, k: 0.5, when: () => false },
    ],
    occluders: [
      { y: 474, poly: [[1062, 300], [1100, 268], [1140, 256], [1168, 300], [1150, 400], [1140, 470], [1094, 470], [1084, 400]] }, // the plant
      { y: 900, when: () => stairs, polys: [ // the banister, while somebody comes up behind it
        [[0, 331], [318, 321], [330, 313], [354, 316], [354, 332], [318, 335], [0, 347]], [[337, 325], [351, 325], [350, 502], [338, 505]], [[330, 335], [338, 340], [98, 556], [84, 552]],
        ...[24, 58, 91, 126, 158, 191, 222, 246, 271, 289, 300, 312, 326].map(x => { const y = x < 236 ? lerp(550, 562, x / 236) : lerp(562, 507, (x - 236) / 118); return [[x - 4, 336], [x + 4, 336], [x + 4, y], [x - 4, y]]; }),
      ] },
    ],
    animBack() { const d = theirDoor(); if (d && !met() && !cue && (d.k || 0) < 0.3) d.k = 0.3; else if (d && open() && d.k) d.k = 0; }, // a hand's width, until she shows herself
    anim(g, t) { tagAlong(); onSteps(); beam(g, [[40, 70], [170, 100], [520, 470], [250, 540]], '232,238,246', 0.08); FX.motes(g, t, 120, 90, 480, 400, 22, '240,240,236'); },
    npcs: [
      Object.assign(ines(() => S.graceHint()), { init: i => {
        const p = G.player; arriving = null; cue = 0; show = 0;
        if (p.x !== 262) return nearHim(-1)(i);
        stairs = true; [p, i].forEach(behindEdge); p.h = landSize(p.y); i.visible = false;
        arriving = (async () => {
          const a = climb(p, CLIMB_UP.slice(1), landSize, { dir: 'e' }).then(() => { delete p.draw; return p.walkTo(...(met() ? [560, 540] : [622, 480])); });
          await T(1000); [i.x, i.y, i.dir] = [240, 596, 'e']; i.h = landSize(i.y); i.alpha = 0; i.visible = true; i.fade(1, 0.25);
          await climb(i, CLIMB_UP.slice(1), landSize, { dir: 'e' }); delete i.draw; await i.walkTo(met() ? 430 : 476, 512); await a; stairs = false;
        })();
      } }),
      { id: 'ofelia', x: HER[0], y: HER[1], dir: 'w', fixedDir: true, name: 'Dona Ofélia', at: HIM, look: 'narr_look_ofelia', talk: () => S.talkOfelia(),
        init: a => { a.visible = open(); },
        items: { bkey: () => say('ofelia_spare'), any: 'ofelia_prop' } },
    ],
    hotspots: [
      { name: "Prof. Bastos's door", rect: [530, 135, 178, 312], at: [622, 480], face: 'n', exit: 'bastos', entry: 'bastos_landing', look: 'narr_look_bdoor',
        locked: () => !opened(), lockedLine: () => { G.player.dir = 'n'; return 'alan_bdoor_shut'; },
        items: { bkey: 'alan_bdoor_spare', bkey2: () => G.goRoom('bastos', 'bastos_landing') } },
      { name: 'Framed photograph', rect: [720, 188, 88, 72], at: [674, 484], face: 'n', look: () => S.theatrePhoto(), reach: false },
      { name: 'Stairs down', rect: [0, 318, 480, 240], at: [412, 492], face: 'w', exit: () => {
        if (F().bastos_done && G.has('bkey2')) G.takeItem('bkey2'); // the flat is done with
        return 'bastos_stair';
      }, look: 'alan_look_bstairs' },
    ],
    wayOut: to => to === 'bastos' ? cut => bothThrough(to, cut, [540, 500]) : to === 'bastos_stair' ? async cut => {
      const p = G.player, i = G.npc('ines'); along = false; stairs = true; [p, i].forEach(behindEdge);
      const way = CLIMB_UP.slice(0, 3).reverse();
      climb(p, way, landSize, { keep: true, dir: 'w' });
      if (i && !cut()) (async () => { await T(500); await i.walkTo(440, 500); if (G.room.id === 'bastos_landing') await climb(i, [[404, 482]].concat(way), landSize, { keep: true, dir: 'w' }); })();
      while (!cut() && p.walking && p.x > 285) await T(60);
    } : null,
    async enter(entry) {
      due = 0; along = false; await arriving; arriving = null;
      if (entry === 'bastos' && staying() && !F().ines_stays) { F().ines_stays = true; await G.say('ines_tape_stay', { offscreen: true }); }
      if (!met()) await S.meetOfelia();
      if (F().bastos_done && !F().ofelia_after) await S.ofeliaAfter();
      along = !fast();
    },
    async resume() { if (!met()) await S.meetOfelia(); along = !fast(); },
    leave() {
      along = false; stairs = false; cue = 0; show = 0; offSteps();
    },
  };
  RAIL.bastos_landing = x => x < 500 ? 1 : -1; // (Dona Ofélia is on his right; at the head of the stairs she lets him go first)
  // on the steps the floor's edge hides the legs
  function behindEdge(a) {
    if (!a || fast()) return;
    a.draw = function () { const g = E.g; g.save(); g.beginPath(); [[-60, -100], [700, -100], [700, 470], [480, 452], [392, 486], [354, 507], [236, 565], [-60, 553]].forEach(([x, y], n) => n ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip(); try { Object.getPrototypeOf(this).draw.call(this); } finally { g.restore(); } };
  }

  S.theatrePhoto = async function () {
    await lookAt([674, 484], [540, 490]); F().bphoto_seen = true; await say('narr_look_bphoto');
  };
  // what Inês says when he asks her, in the house
  S.graceHint = function () {
    const f = F();
    if (opened()) return S.bastosHint();
    if (!f.ofelia_met) return 'ines_hint_bastos';
    if (!f.bshell_seen) return 'ines_hint_bboxes';
    return f.bphoto_seen ? 'ines_hint_ofelia' : 'ines_hint_bphoto';
  };

  // ---------------------------------------------------------------- Dona Ofélia
  const LP = (pose, ...ids) => ids.forEach(id => { S.LINE_POSE[id] = ['ofelia', pose]; });
  LP('peek', 'ofelia_cue', 'ofelia_again'); LP('refuse', 'ofelia_key', 'ofelia_spare', 'ofelia_prop', 'ofelia_police', 'ofelia_family');
  LP('soft', 'ofelia_shell_1', 'ofelia_truth', 'ofelia_saturday_2', 'ofelia_boys', 'ofelia_boys_2', 'ofelia_after_1', 'ofelia_after_2');
  LP('listen', 'ofelia_saturday_1');
  for (const id of ['alan_of_line', 'alan_of_police', 'alan_of_family', 'alan_of_shell', 'alan_of_truth', 'alan_ask_of_name', 'alan_of_pessoa', 'alan_ask_of_saturday', 'alan_ask_of_night', 'alan_ask_of_shoes', 'alan_of_boys', 'alan_of_after']) S.LINE_TO[id] = 'ofelia';
  S.LINE_TO.alan_of_critic = 'ines';
  // she listens with her eyes shut while he says something that matters
  S.listeners.push(id => {
    const a = G.npc('ofelia'); if (!a || !a.visible || a.pose || !['alan_of_shell', 'alan_of_truth', 'alan_of_boys', 'alan_of_police', 'alan_of_family', 'ines_of_thesis'].includes(id)) return;
    a.crossFade(0.25); a.pose = 'listen'; return () => { if (a.pose === 'listen') { a.crossFade(0.25); a.pose = null; } };
  });
  const turnTo = who => { const i = G.npc('ines'), t = typeof who === 'string' ? G.npc(who) : who; look(i, t || G.player); };

  // the first time: he is at the tape, and the voice comes from the next doorway
  S.meetOfelia = async function () {
    const p = G.player, i = G.npc('ines'), o = G.npc('ofelia'), d = theirDoor();
    if (!fast()) { p.dir = 'n'; if (i) i.dir = 'e'; await T(650); }
    cue = 1; show = 0; F().ofelia_met = true;
    if (o && !fast() && d) {
      const had = d.k; d.who = o; o.dir = 'w'; o.pose = o.c.frames.poses.peek ? 'peek' : null; sfx('door', 0.35); d.k = had;
      await S.swingDoor(d, 1, 900); // it opens the rest of the way, with her in it
      await new Promise(res => { const t0 = performance.now(), st = () => { show = (performance.now() - t0) / 320; if (show < 1) requestAnimationFrame(st); else res(); }; st(); }); // (the painted leaf comes up under the turned one)
      d.who = null;
    }
    if (o) o.visible = true;
    cue = 0; show = 0; if (d) d.k = 0;
    await say('ofelia_cue'); if (o) o.pose = null;
    if (!fast()) { await Promise.all([p.walkTo(...HIM, 'e'), i ? i.walkTo(...HERS, 'e') : null]); p.dir = 'e'; }
    await say('alan_of_line', 'ofelia_hello', 'ines_of_key', 'ofelia_key');
  };

  S.talkOfelia = async function () {
    if (opened()) return S.askOfelia();
    const i = G.npc('ines'); along = false;
    if (i && !fast()) { i.walkTo(...HERS).then(() => turnTo('ofelia')); }
    const tried = F().of_tried || (F().of_tried = []);
    // an answer already refused: she says so once, and after that he doesn't offer it again
    const wrong = (key, label, ...lines) => ({ label, when: () => !(F().of_again && tried.includes(key)), run: async () => {
      if (tried.includes(key)) { F().of_again = true; return say('ofelia_again'); }
      tried.push(key); await say(...lines);
      if (key !== 'ines' && !F().of_critic) { F().of_critic = true; await say('alan_of_critic', 'ines_of_critic'); }
    } });
    try {
      await G.dialog([
        wrong('police', "Say you're from the police.", 'alan_of_police', 'ofelia_police'),
        wrong('family', "Say you're family.", 'alan_of_family', 'ofelia_family'),
        wrong('ines', 'Let Inês explain.', 'ines_of_thesis', 'ofelia_thesis'),
        { label: 'Ask about the shell on her letter box.', when: () => !!(F().bshell_seen && F().bphoto_seen), run: () => S.ofeliaGives(), bye: true },
        { label: 'Leave it for now.', bye: true },
      ]);
    } finally { along = !fast(); due = 0; }
  };
  S.ofeliaGives = async function () {
    const p = G.player, o = G.npc('ofelia');
    await say('alan_of_shell', 'ofelia_shell_1', 'ines_of_hear', 'ofelia_shell_2');
    await T(700);
    await say('alan_of_truth'); await T(500); await say('ofelia_truth');
    // the key held out: he takes it, and leaves her Ferreira's
    const spare = G.has('bkey');
    if (o) { o.crossFade(0.3); o.pose = 'give'; }
    await say(spare ? 'ofelia_give' : 'ofelia_give_short');
    F().ofelia_won = true;
    if (!fast()) { await p.walkTo(...HIM, 'e'); p.dir = 'e'; p.pose = 'reach'; await T(520); }
    if (spare) G.takeItem('bkey'); G.giveItem('bkey2');
    await T(320); p.pose = null; if (o) { o.crossFade(0.3); o.pose = null; }
    await say('ofelia_shelf');
  };
  // afterwards, for whoever stays to talk: each thing once
  S.askOfelia = async function () {
    const rose = () => !!(F().bastos_box_seen && staying()) && !(F().asked_topics || []).includes('bastos_landing:The rose on the empty box.');
    const f = F(), asked = id => (f.asked_topics || []).includes('bastos_landing:' + id), left = () => ['alan_ask_of_name', 'alan_ask_of_saturday', 'alan_ask_of_night', 'alan_ask_of_shoes', 'You worked in the Parque Mayer.'].some(id => !asked(id)) || rose();
    if (!left()) { if (f.of_bye) return say('narr_look_ofelia'); f.of_bye = true; return say('ofelia_bye'); }
    let bye = false;
    await G.dialog([
      { line: 'alan_ask_of_name', once: true, run: async () => { await say('ofelia_name'); await joke('alan_of_pessoa'); } },
      { line: 'alan_ask_of_saturday', once: true, run: () => say('ofelia_saturday_1', 'ofelia_saturday_2') },
      { line: 'alan_ask_of_night', once: true, when: () => asked('alan_ask_of_saturday'), run: () => say('ofelia_night') },
      { line: 'alan_ask_of_shoes', once: true, when: () => asked('alan_ask_of_night'), run: () => say('ofelia_shoes') },
      { label: 'You worked in the Parque Mayer.', once: true, run: () => say('ofelia_boys', 'alan_of_boys', 'ofelia_boys_2') },
      { label: 'The rose on the empty box.', once: true, when: () => !!(F().bastos_box_seen && staying()), run: () => say('ofelia_rose') },
      { label: 'Leave it there.', bye: true, run: () => { bye = true; } },
    ].map(t => t.bye ? t : Object.defineProperty(t, 'bye', { get: () => !left(), enumerable: true })));
    if (!bye && !left() && !f.of_bye) { f.of_bye = true; await say('ofelia_bye'); }
  };
  // coming out after the last tape
  S.ofeliaAfter = async function () {
    F().ofelia_after = true; const p = G.player, i = G.npc('ines');
    if (!fast()) { await T(400); if (i) i.walkTo(...HERS); }
    await say('ofelia_after_1');
    if (!fast()) { await p.walkTo(...HIM, 'e'); p.dir = 'e'; turnTo('ofelia'); await T(300); }
    await say('alan_of_after', 'ofelia_after_2');
  };
})();
