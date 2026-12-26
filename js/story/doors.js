// The Drowned Bell — doors that open.
// A closed door in a room's painting swings on its own hinges when somebody goes through it: the leaf is the
// painted one, cut from the background in thin strips and turned in perspective; behind it is a small picture of
// what lies there (art/layers/door_*.webp, scripts/door_views.py). The painting itself never changes, and nothing
// is drawn while a door is shut.
// S.DOORS[room] lists them. All coordinates are scene px.
//   hinge, free   [x, top, bottom] of the leaf's two upright edges
//   top           (arched doors) the leaf's top edge as painted, [[x, y], ...]
//   clip          what can be seen through the doorway (the furniture in front of it left out)
//   swing         1 away from us, -1 into the room; open: how far (radians)
//   to            the rooms it leads to; at: the way from the room to the doorway; inside: where they stand in it
//   twin          (double doors) the other leaf's hinge, free and top
//   jamb          (a door in a side wall) the near edge: whoever walks out past it is hidden by the wall
(function () {
  const S = window.S, { G, F, sfx } = S, E = window.Engine, ROOMS = S.ROOMS;
  const FOCAL = 1370;
  const fast = () => !!window.FAST, g0 = E.g;
  const T = ms => G.wait(fast() ? 20 : ms);

  S.DOORS = {
    shop: [{ id: 'street', to: ['street', 'map'], hinge: [1222, 21, 508], free: [1038, 21, 508], swing: 1, open: 1.35, vp: [640, 300],
      // over the counter: the answering machine, the telephone and the counter's far edge
      clip: [[1038, 21], [1222, 21], [1222, 411], [1128, 394], [1128, 362], [1118, 349], [1100, 343], [1078, 344], [1062, 353], [1060, 381], [1038, 378]],
      view: () => F().ch >= 5 ? 'door_street_night' : 'door_street',
      // round the end of the counter (out of the frame) and along behind it to the door
      at: [[905, 722], [965, 748], [1370, 752]], jump: [1360, 600], after: [[1140, 524]], inside: [1132, 510], quick: true }],
    police: [{ id: 'corridor', to: ['map'], hinge: [178, 95, 518], free: [91, 63, 549], swing: -1, open: 1.45, vp: [762, 310], side: true,
      clip: [[91, 63], [178, 95], [178, 518], [91, 549]], view: () => 'door_corridor',
      jamb: 91, at: [[225, 560], [134, 536]], inside: [-60, 528] }],
    street: [
      { id: 'shop', to: ['shop'], hinge: [266, 332, 549], free: [206, 330, 553], swing: 1, open: 1.3, vp: [640, 330],
        clip: [[206, 330], [266, 332], [266, 549], [206, 553]], view: () => S.streetNight() ? 'door_shop_night' : 'door_shop', at: [[238, 586]], inside: [237, 556] },
      { id: 'tavern', to: ['tavern'], hinge: [1120, 323, 548], free: [1033, 331, 543], swing: 1, open: 1.3, vp: [640, 330],
        clip: [[1033, 331], [1120, 323], [1120, 548], [1033, 543]], view: () => S.streetNight() ? 'door_tavern_night' : 'door_tavern', at: [[1078, 600]], inside: [1077, 549] },
    ],
    ferreira: [{ id: 'baixa', to: ['map'], hinge: [1216, 175, 573], free: [1070, 175, 573], swing: 1, open: 1.3, vp: [640, 320],
      clip: [[1070, 175], [1216, 175], [1216, 573], [1070, 573]], view: () => 'door_baixa', at: [[1140, 622]], inside: [1143, 580] }],
    se_museum: [{ id: 'reserve', to: ['se_store'], hinge: [1037, 229, 470], free: [953, 242, 474], swing: 1, open: 1.3, vp: [600, 380],
      clip: [[953, 242], [1037, 229], [1037, 452], [1016, 452], [1016, 440], [953, 437]], view: () => 'door_reserve' }],
    se_store: [{ id: 'museum', to: ['se_museum'], hinge: [63, 145, 452], free: [131, 145, 445], swing: 1, open: 1.3, vp: [640, 330],
      top: [[63, 145], [70, 139], [82, 136], [97, 141], [110, 151], [121, 167], [128, 190], [131, 226]],
      clip: [[63, 145], [70, 139], [82, 136], [97, 141], [110, 151], [121, 167], [128, 190], [131, 226], [131, 445], [63, 452]],
      view: () => 'door_museum', at: [[212, 580], [160, 505], [112, 455]], inside: [97, 446] }],
    // the cloister's way into the museum: an open arch, no leaf; the floor in front of it, between the slab and the tomb
    se_cloister: [{ id: 'arch', to: ['se_museum'], arch: true, hinge: [1236, 212, 478], free: [1168, 212, 480], swing: 1, open: 1, vp: [640, 330],
      clip: [[1168, 480], [1168, 300], [1172, 262], [1184, 230], [1200, 212], [1216, 228], [1230, 262], [1236, 300], [1236, 446], [1204, 446], [1180, 462], [1178, 486]],
      at: [[1096, 634], [1112, 540], [1146, 492]], inside: [1200, 478], far: [634, 293, 478, 205] }],
    // Prof. Bastos's building (js/story/graca.js): the street door, one leaf of the two; the same from the hall; the two flats
    bastos_out: [{ id: 'bstreet', to: ['bastos_stair'], hinge: [226, 278, 514], free: [305, 279, 513], swing: 1, open: 1.3, vp: [640, 380],
      clip: [[226, 278], [305, 279], [305, 513], [226, 514]], view: () => 'door_bstair', at: [[268, 575], [267, 540]], inside: [266, 514] }],
    bastos_stair: [{ id: 'bstreet', to: ['bastos_out'], hinge: [261, 232, 540], free: [167, 220, 561], swing: -1, open: 1.4, vp: [1100, 345], side: true,
      clip: [[167, 220], [261, 232], [261, 540], [167, 561]], view: () => 'door_graca', jamb: 167, at: [[262, 606], [206, 578]], inside: [84, 552] }],
    bastos_landing: [
      { id: 'bastos', to: ['bastos'], hinge: [683, 164, 444], free: [557, 165, 443], swing: 1, open: 1.3, vp: [640, 380],
        clip: [[557, 165], [683, 164], [682, 444], [557, 443]], view: () => 'door_bastos', at: [[622, 476]], inside: [621, 446] },
      { id: 'ofelia', to: [], hinge: [1000, 160, 449], free: [861, 161, 449], swing: 1, open: 1.3, vp: [640, 380],
        clip: [[861, 161], [1000, 160], [999, 449], [861, 449]], view: () => 'door_ofelia', inside: [912, 441] }],
  };
  const VIEWS = { shop: ['door_street', 'door_street_night'], police: ['door_corridor'], street: ['door_shop', 'door_tavern', 'door_shop_night', 'door_tavern_night'], ferreira: ['door_baixa'], se_museum: ['door_reserve'], se_store: ['door_museum'], boat: ['door_below'],
    bastos_out: ['door_bstair'], bastos_stair: ['door_graca'], bastos_landing: ['door_bastos', 'door_ofelia'] };
  // listed as layers that never show, so the pictures load with their room
  for (const r in VIEWS) { const R = ROOMS[r]; if (R) { R.layers = (R.layers || []).slice(); for (const img of VIEWS[r]) R.layers.push({ img, x: 0, y: 0, k: 0.5, when: () => false }); } }

  // doors of rooms that bring their own (js/story/outside.js; their views are in the rooms' layers), and doors here that also
  // lead to one of those rooms: [room, door, the other room]
  Object.assign(S.DOORS, S.MORE_DOORS || {});
  for (const [r, id, to] of S.DOOR_FROM || []) S.DOORS[r].find(d => d.id === id).to.push(to);

  // ---------------------------------------------------------------- the leaf
  const lerp = (a, b, k) => a + (b - a) * k, ease = k => k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
  // where the point u of the way from the hinge (0) to the free edge (1) is, the door open by a: [x, top, bottom]
  function edge(d, u, a) {
    const [hx, ht, hb] = d.hinge, [fx, ft, fb] = d.free, [vx, vy] = d.vp;
    const Z0 = FOCAL / (hb - ht), X0 = (hx - vx) * Z0 / FOCAL; // (the door's height at its hinge is the unit)
    const dir = fx > hx ? 1 : -1, L = d.side ? Z0 - FOCAL / (fb - ft) : Math.abs(fx - hx) * Z0 / FOCAL;
    const at = (w, t) => {
      const X = d.side ? X0 - dir * w * L * Math.sin(t) : X0 + dir * w * L * Math.cos(t);
      const Z = d.side ? Z0 - w * L * Math.cos(t) : Z0 + d.swing * w * L * Math.sin(t);
      const s = FOCAL / Z; return [vx + X * s, vy + (ht - vy) / (hb - ht) * s, vy + (hb - vy) / (hb - ht) * s];
    };
    const p = at(u, a);
    if (a < d.open) { // shut, it lies exactly on the painted one
      const q = at(u, 0), k = 1 - a / d.open;
      const w = d.side ? (q[0] - hx) / (at(1, 0)[0] - hx || 1) : u;
      const real = [lerp(hx, fx, w), lerp(ht, ft, w), lerp(hb, fb, w)];
      for (let i = 0; i < 3; i++) p[i] += (real[i] - q[i]) * k;
    }
    return p;
  }
  const topAt = (d, x) => { for (let i = 1; i < d.top.length; i++) { const [x0, y0] = d.top[i - 1], [x1, y1] = d.top[i]; if (x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0)); } return d.top[d.top.length - 1][1]; };
  const trace = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  function leaf(g, im, d, a) {
    const k = im.width / 1280, N = 44, E1 = [], E0 = [];
    for (let i = 0; i <= N; i++) { E1.push(edge(d, i / N, a)); E0.push(edge(d, i / N, 0)); }
    if (d.top) for (let i = 0; i <= N; i++) { // an arched leaf: its top as painted, carried round
      const t = topAt(d, E0[i][0]), h = E0[i][2] - E0[i][1], r = (t - E0[i][1]) / h;
      E1[i] = [E1[i][0], E1[i][1] + r * (E1[i][2] - E1[i][1]), E1[i][2]]; E0[i] = [E0[i][0], t, E0[i][2]];
    }
    const order = [...Array(N).keys()]; if (d.swing > 0) order.reverse(); // far strips first
    for (const i of order) {
      const s0 = E0[i], s1 = E0[i + 1], p0 = E1[i], p1 = E1[i + 1];
      const sx = Math.min(s0[0], s1[0]), sw = Math.max(0.5, Math.abs(s1[0] - s0[0])), st = (s0[1] + s1[1]) / 2, sh = (s0[2] + s1[2]) / 2 - st;
      const x = Math.min(p0[0], p1[0]), w = Math.abs(p1[0] - p0[0]) + 0.6, t = (p0[1] + p1[1]) / 2, h = (p0[2] + p1[2]) / 2 - t;
      g.drawImage(im, sx * k, st * k, sw * k, sh * k, x, t, w, h);
    }
    // turned from the light, and the thickness of its edge
    const o = a / d.open;
    trace(g, E1.map(p => [p[0], p[1]]).concat(E1.slice().reverse().map(p => [p[0], p[2]])));
    g.fillStyle = `rgba(6,5,4,${(0.42 * o).toFixed(3)})`; g.fill();
    const f = E1[N], n = E1[N - 1], th = 5 * Math.sin(a) * (f[0] >= n[0] ? 1 : -1);
    if (o > 0.05) { g.fillStyle = `rgba(28,18,11,${Math.min(1, o * 3).toFixed(2)})`; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] + th, f[1] + 1); g.lineTo(f[0] + th, f[2] - 1); g.lineTo(f[0], f[2]); g.closePath(); g.fill(); }
  }
  function drawDoor(g, d) {
    if (d.arch || (!d.k && !d.who)) return;
    const im = S.doorSkin && S.doorSkin(E.room.id) || G.bgImage(), a = d.open * ease(d.k || 0); // (doorSkin: a painting with what is written on its door, js/story/outside.js)
    if (!im) return;
    const xs = d.clip.map(p => p[0]), ys = d.clip.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0;
    const full = d.hinge[2] > Math.max(...ys) ? Math.max(d.hinge[2], d.free[2]) : Math.max(...ys);
    g.save(); trace(g, d.clip); g.clip();
    const v = E.IMG['lay:' + d.view()];
    if (v) g.drawImage(v, x0, y0, w, full - y0); else { g.fillStyle = '#0b0a09'; g.fillRect(x0, y0, w, full - y0); }
    const sh = g.createLinearGradient(x0, 0, x0 + w, 0); // the reveal's shade at both sides
    sh.addColorStop(0, 'rgba(0,0,0,0.5)'); sh.addColorStop(0.16, 'rgba(0,0,0,0.06)'); sh.addColorStop(0.84, 'rgba(0,0,0,0.06)'); sh.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = sh; g.fillRect(x0, y0, w, full - y0);
    if (d.swing > 0) leaves(g, im, d, a);
    g.restore();
    if (d.swing < 0) leaf(g, im, d, a); // into the room: it swings clear of the frame
  }
  const leaves = (g, im, d, a) => { leaf(g, im, d, a); if (d.twin) leaf(g, im, Object.assign({}, d, d.twin), a); }; // (twin: the other leaf of a double door)
  // whoever is in the doorway: painted on the scene itself, over the room's painting (which parallax keeps on a canvas of
  // its own), moved as the doorway's own depth moves, cut to the opening, and with a leaf that opens away again over them
  const PXW = window.Parallax;
  const atDepth = (g, x, y) => { if (PXW && PXW.active && E.room.depth) { const [sx, sy] = PXW.at(0, 0, x, y), [ox, oy] = PXW.unzoom(sx, sy); g.translate(ox, oy); } };
  const drawWho = a => { a.visible = true; try { Object.getPrototypeOf(a).draw.call(a); } finally { a.visible = false; } };
  function drawInDoor(g, d) {
    if (!d.who) return;
    g.save(); atDepth(g, d.inside[0], d.inside[1]); trace(g, d.clip); g.clip(); drawWho(d.who);
    const im = !d.arch && G.bgImage(); if (d.swing > 0 && im) leaves(g, im, d, d.open * ease(d.k || 0));
    g.restore();
  }
  const hookOver = (r, fn) => { const R = ROOMS[r], was = R.anim; R.anim = function (g, t) { if (was) was.call(R, g, t); fn(g, t); }; };
  for (const r in S.DOORS) if (ROOMS[r]) hookOver(r, g => S.DOORS[r].forEach(d => drawInDoor(g, d)));
  // each room's doors, drawn straight onto its painting
  const hook = (r, fn) => { const R = ROOMS[r], was = R.animBack; R.animBack = function (g, t) { if (was) was.call(R, g, t); fn(g, t); }; };
  for (const r in S.DOORS) if (ROOMS[r]) hook(r, g => S.DOORS[r].forEach(d => drawDoor(g, d)));

  // open or shut one over ms
  function swing(d, to, ms) {
    if (d.stop) d.stop();
    const from = d.k || 0, t0 = performance.now();
    if (fast() || !(ms > 0)) { d.k = to; return Promise.resolve(); }
    return new Promise(res => {
      let on = true; d.stop = () => { on = false; d.stop = null; res(); };
      const step = () => { if (!on) return; const k = Math.min(1, (performance.now() - t0) / ms); d.k = lerp(from, to, k); if (k < 1) requestAnimationFrame(step); else d.stop(); };
      step();
    });
  }
  const find = (room, to) => (S.DOORS[room] || []).find(d => !to || d.to.includes(to) || d.id === to);
  S.swingDoor = swing;
  const soundOf = d => (ROOMS[d.to[0]] && ROOMS[d.to[0]].door) || (E.room && E.room.door) || 'door';
  // a figure going out past the near side of a side-wall door is hidden by the wall
  const walled = (a, d) => { a.draw = function () { E.g.save(); E.g.beginPath(); E.g.rect(d.jamb, -50, 1400, 900); E.g.clip(); try { Object.getPrototypeOf(this).draw.call(this); } finally { E.g.restore(); } }; };

  // (an arch further off than the room's own floor: whoever goes to it gets smaller on the way, far: [y, height there, y at the arch, height there])
  const smaller = (a, d) => {
    if (!d.far) return () => {};
    const [y0, h0, y1, h1] = d.far, was = a.h; let on = true;
    const step = () => { if (!on) return; const u = Math.max(0, Math.min(1, (y0 - a.y) / (y0 - y1))); a.h = u > 0 ? h0 + (h1 - h0) * u : was; requestAnimationFrame(step); };
    step(); return () => { on = false; a.h = was; };
  };
  // Somebody leaves by a door of the room they're in: up to it, through it, and it closes behind them. They end out of
  // sight (visible false). cut(): true once the player has asked to skip the rest of it. keep: the door stays open (somebody
  // is coming after them); sound: null, no sound (it is open already).
  S.leaveBy = async function (a, to, opts) {
    opts = opts || {};
    const d = find(E.room.id, to), cut = opts.cut || (() => false); if (!d || !d.at || !a) return false;
    const go = async (x, y) => { if (cut()) return; const w = a.walkTo(x, y); if (opts.hurry) a.hurry = true; await w; };
    if (fast()) { a.visible = false; return true; }
    let back = null; const full = smaller(a, d);
    try {
      const way = d.at.slice(), last = d.after ? null : way.pop();
      for (const [x, y] of way) await go(x, y);
      if (d.jump && !cut()) { [a.x, a.y] = d.jump; }
      const near = d.after ? d.after.slice() : [last];
      if (!cut()) { if (opts.sound !== null && !d.arch) sfx(opts.sound || soundOf(d)); if (d.k !== 1 && !d.arch) {
        swing(d, 1, 480); const hold = !d.jump && d.jamb == null && a.F && a.F.backWalk && !a.F.back && !a.pose ? a.F.backWalk[0] : null;
        if (hold) { a.dir = 'n'; a.pose = hold; } if (!d.jump) await T(260); if (hold && a.pose === hold) a.pose = null; // (his back to us as it opens, too)
      } }
      if (d.jamb != null) walled(a, d);
      for (const [x, y] of near) await go(x, y);
      if (d.jamb != null) await go(...d.inside);
      else if (!cut()) { if (a.F && a.F.backWalk) a.dir = a.faceWalk = 'n'; await go(...d.inside); if (!opts.keep && a.dir === 'n' && a.F && a.F.backWalk && !a.F.back) back = a.pose = a.F.backWalk[0]; a.visible = false; d.who = a; }
      if (opts.keep) { if (!cut() && d.jamb == null) await a.fade(0, 0.22); } // (the door open behind them: they go on into the dark)
      else if (!cut()) await swing(d, 0, 420);
    } finally { full(); a.visible = false; if (opts.keep) { a.alpha = 1; a.alphaTo = null; } d.who = null; a.faceWalk = null; delete a.draw; if (back && a.pose === back) a.pose = null; if (cut()) { if (d.stop) d.stop(); } }
    return true;
  };
  // ...and somebody comes in by one, as far as the last point of `way`
  S.comeInBy = async function (a, to, way, opts) {
    opts = opts || {};
    const d = find(E.room.id, to); if (!d || !d.at || !a) return false;
    if (fast()) { a.visible = true; if (way && way.length) [a.x, a.y] = way[way.length - 1]; return true; }
    [a.x, a.y] = d.inside; const full = smaller(a, d);
    try {
      if (d.jamb != null) { walled(a, d); a.dir = 'e'; } else { d.who = a; a.visible = false; if (a.F && a.F.frontWalk) a.dir = 's'; }
      if (!d.arch) { sfx(opts.sound || soundOf(d)); await swing(d, 1, 460); } else if (d.jamb == null) { d.who = a; const [x, y] = d.at[d.at.length - 1]; if (a.F && a.F.frontWalk) a.faceWalk = 's'; await a.walkTo((d.inside[0] + x) / 2, (d.inside[1] + y) / 2); }
      d.who = null; a.visible = true;
      const near = d.after ? d.after.slice() : [d.at[d.at.length - 1]];
      if (d.jamb == null && !d.after && a.F && a.F.frontWalk) a.faceWalk = 's';
      for (const [x, y] of near.reverse()) await a.walkTo(x, y);
      a.faceWalk = null;
      if (d.jamb != null) await a.walkTo(...d.at[d.at.length - 2]);
      delete a.draw;
      const shut = swing(d, 0, 460);
      if (d.jump) { await a.walkTo(...d.jump); [a.x, a.y] = d.at[d.at.length - 1]; for (const p of d.at.slice(0, -1).reverse()) await a.walkTo(...p); }
      for (const p of way || []) await a.walkTo(...p);
      await shut;
    } finally { full(); d.who = null; a.visible = true; a.faceWalk = null; delete a.draw; }
    return true;
  };

  // ---------------------------------------------------------------- the hatch of the Maria Fé
  // two leaves in the sloped lid, hinged at the sides, folding back onto the housing; down there, the cabin's lamp
  const H = { L: [[470, 419], [447, 505]], R: [[667, 418], [673, 505]], M: [[573, 419], [567, 505]], k: 0, who: null };
  const inHatch = g => { g.beginPath(); g.moveTo(-100, -200); g.lineTo(1400, -200); g.lineTo(1400, 505); g.lineTo(-100, 505); g.closePath(); g.clip(); }; // the front board hides what's below its edge
  function hatchLeaf(g, im, side, a) {
    const [h0, h1] = H[side], [m0, m1] = H.M, k = im.width / 1280, N = 26, c = Math.cos(a), up = Math.sin(a) * 0.62; // (its free edge rises as it turns)
    const at = (u, v, open) => { const hx = lerp(h0[0], h1[0], v), hy = lerp(h0[1], h1[1], v), fx = lerp(m0[0], m1[0], v), fy = lerp(m0[1], m1[1], v), w = Math.abs(fx - hx); return open ? [hx + (fx - hx) * u * c, hy + (fy - hy) * u * c - w * u * up] : [hx + (fx - hx) * u, hy + (fy - hy) * u]; };
    const order = [...Array(N).keys()];
    for (const i of order) {
      const u0 = i / N, u1 = (i + 1) / N, s0 = at((u0 + u1) / 2, 0), s1 = at((u0 + u1) / 2, 1), p0 = at(u0, 0, true), p1 = at(u1, 0, true), q0 = at(u0, 1, true);
      const sw = Math.max(1, Math.abs(m0[0] - h0[0]) / N);
      // each strip sheared along the lid's own slope
      const sx = s0[0] - sw / 2, dx = Math.min(p0[0], p1[0]), dw = Math.abs(p1[0] - p0[0]) + 0.8, sl = (s1[0] - s0[0]) / (s1[1] - s0[1]), dl = (q0[0] - p0[0]) / (q0[1] - p0[1]);
      const R = 8; for (let r = 0; r < R; r++) { // (eight short rows: straight copies, stepped along the slope)
        const v0 = r / R, sy = lerp(s0[1], s1[1], v0), sh = (s1[1] - s0[1]) / R, dy = lerp(p0[1], q0[1], v0), dh = (q0[1] - p0[1]) / R;
        g.drawImage(im, (sx + sl * (sy - s0[1])) * k, sy * k, sw * k, sh * k, dx + dl * (dy - p0[1]), dy, dw, dh + 0.7);
      }
    }
    const A = at(0, 0, true), B = at(1, 0, true), C = at(1, 1, true), D = at(0, 1, true);
    trace(g, [A, B, C, D]); g.fillStyle = `rgba(8,6,4,${(0.5 * Math.min(1, a)).toFixed(3)})`; g.fill();
    if (a > 0.1) { g.strokeStyle = 'rgba(20,13,8,0.95)'; g.lineWidth = 4; g.beginPath(); g.moveTo(...B); g.lineTo(...C); g.stroke(); }
  }
  if (ROOMS.boat) hook('boat', g => {
    if (!H.k && !H.who) return;
    const im = G.bgImage(); if (!im) return;
    const a = 2.0 * ease(H.k);
    g.save(); trace(g, [H.L[0], H.R[0], H.R[1], H.L[1]]); g.clip();
    const v = E.IMG['lay:door_below']; if (v) g.drawImage(v, 440, 415, 240, 95); else { g.fillStyle = '#0a0705'; g.fillRect(440, 415, 240, 95); }
    g.restore();
    hatchLeaf(g, im, 'L', a); hatchLeaf(g, im, 'R', a);
  });
  if (ROOMS.boat) hookOver('boat', g => { if (!H.who) return; g.save(); atDepth(g, 568, 505); inHatch(g); try { drawWho(H.who); } finally { g.restore(); } });
  const slide = (ms, fn) => { const t0 = performance.now(); return new Promise(res => { const st = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(st); else res(); }; st(); }); };
  S.hatch = (to, ms) => swing(H, to, ms == null ? 460 : ms);
  // down the ladder: over the front board, then out of sight behind it a rung at a time
  S.downHatch = async function (a, opts) {
    opts = opts || {};
    if (fast()) { a.visible = false; return; }
    const cut = opts.cut || (() => false), h0 = a.h;
    if (!cut()) await a.walkTo(568, 612);
    if (cut()) { a.visible = false; return; }
    if (!H.k) { sfx('hatch_slam', 0.5); await S.hatch(1); }
    const y0 = a.y, h = a.h || E.scaleAt(a.y); a.h = h;
    if (a.F && a.F.backWalk) a.dir = 'n';
    await slide(260, k => { a.y = lerp(y0, 505, k); });
    a.visible = false; H.who = a;
    for (let r = 0; r < 4; r++) { const y = a.y; sfx('ladder_creak', 0.25); await slide(230, k => { a.y = y + h * 0.27 * ease(k); }); }
    H.who = null; a.y = y0; a.h = h0; // (hidden: visible stays false)
    if (!opts.leaveOpen) { sfx('hatch_slam', 0.6); await S.hatch(0, 380); }
  };
  S.upHatch = async function (a, x, y) {
    if (fast()) { a.visible = true; a.x = x; a.y = y; return; }
    const h0 = a.h, h = a.h || E.scaleAt(y); a.h = h; a.x = 568; a.y = 505 + h * 0.9; a.visible = false; H.who = a;
    await S.hatch(1, 260);
    await slide(520, k => { a.y = 505 + h * 0.9 * (1 - ease(k)); });
    H.who = null; a.visible = true;
    await slide(260, k => { a.x = lerp(568, x, k); a.y = lerp(505, y, k); }); a.h = h0;
    S.hatch(0, 520);
  };

  // ---------------------------------------------------------------- Alan, from room to room
  // Every way out through a painted door: he goes through it before the screen fades, and where he comes in the door
  // is still closing behind him. A double-click goes straight there, as on any exit.
  const goRoom = E.goRoom;
  const dark = () => { const f = document.getElementById('fade'); return !!(f && f.classList.contains('on')); };
  async function through(id, entry, opts) {
    opts = opts || {};
    const from = E.room, p = E.player;
    const live = from && !opts.instant && !fast() && !E.still && !dark();
    const out = live && p.visible && !p.pairKey ? (from.id === 'boat' && id === 'cabin' ? H : find(from.id, id)) : null;
    // a room that stages its own ways out (js/story/graca.js: two of them through a door, or up a flight of stairs)
    const staged = live && p.visible && !p.pairKey && from.wayOut ? from.wayOut(id) : null;
    const back = !opts.instant && !fast() && !opts.pos ? (from && from.id === 'cabin' && id === 'boat' ? H : from && find(id, from.id)) : null;
    if (staged || out && (out === H || out.at)) {
      let skip = !!E.exitNow; const was = E.exitWalk, canvas = g0.canvas, dbl = () => { skip = true; p.stop(); };
      E.busy++; E.exitWalk = true; canvas.addEventListener('dblclick', dbl);
      try { if (staged) await staged(() => skip); else if (out === H) await S.downHatch(p, { cut: () => skip, leaveOpen: true }); else await S.leaveBy(p, id, { cut: () => skip, hurry: out.quick, sound: opts.sound }); }
      finally { canvas.removeEventListener('dblclick', dbl); E.exitWalk = was; E.busy--; }
      if (out) opts = Object.assign({}, opts, { sound: null });
    }
    // out of a room whose way out isn't painted, into a street where its door closes behind him: that is heard
    if (back && back !== H && !out && !staged && opts.sound === undefined && !from.door && !ROOMS[id].door) opts = Object.assign({}, opts, { sound: 'door' });
    if (back) {
      back.k = 1; if (back.stop) back.stop();
      const iv = setInterval(() => { if (E.room && E.room.id === id && !dark()) { clearInterval(iv); setTimeout(() => { if (back === H) S.hatch(0, 520); else swing(back, 0, 520); }, 320); } }, 40);
      setTimeout(() => clearInterval(iv), 30000);
    }
    try { return await goRoom(id, entry, opts); }
    finally { for (const d of (from && S.DOORS[from.id] || []).concat(from && from.id === 'boat' ? [H] : [])) if (d !== back) { d.k = 0; d.who = null; } }
  }
  E.goRoom = G.goRoom = through;
})();
