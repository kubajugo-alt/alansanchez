// Teixeira's visit, upstairs, after the bookshelf painting: what moves inside the held pictures (the pulls at the belt, his knees and
// shoulders, Alan's hop, weight from foot to foot) and the handcuffs on Alan's finger. The pictures and films themselves: copruns.js; the
// scene: S.visitCop in visits.js, which marks each moment (S.copMark). A picture bends through the engine's own mesh (Actor.motion), so
// lips, blinks, breath and light go on; with Effects: Light the pictures stay as painted. All lengths in the paintings' own px.
{
  const S = window.S, ss = (a, b, v) => { const q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
  const now = () => performance.now() / 1000, M = {}, at = n => (M[n] == null ? -1 : now() - M[n]);
  S.copMark = n => { M[n] = now(); };
  // a push that comes and goes: from t0, d long; settle: a push that arrives, goes a little past and stays
  const bump = (t, t0, d) => { const u = (t - t0) / d; return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0; };
  const settle = (t, d) => (t < 0 ? 0 : 1 - Math.exp(-4.5 * t / d) * Math.cos(5.5 * t / d));
  const round = (x, y, cx, cy, rx, ry) => { const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; return q < 1 ? (1 - q) ** 2 : 0; };
  const wave = (t, T, f = 0) => Math.sin(2 * Math.PI * t / T + f);
  // for each picture: how much of a point is Alan's (0 = Teixeira), and where the floor and the hips are
  const ALAN = {
    tug: (x, y) => (y < 175 ? ss(262, 285, x) : ss(200, 330, x)),
    form: (x, y) => (y < 175 ? ss(285, 312, x) : y > 360 ? ss(252, 292, x) : ss(240, 350, x)), drop: (x, y) => (y < 175 ? ss(285, 312, x) : ss(240, 350, x)),
    jeans: x => ss(188, 212, x), cov: x => ss(205, 216, x), trunks: x => ss(165, 205, x), up: x => ss(258, 300, x),
    open: (x, y) => ss(215, 300, x), bare: (x, y) => ss(205, 290, x),
  };
  const kind = k => { const m = /^pair_ck_(tug|form|drop|jeans|cov|trunks|up|open|bare)_/.exec(k || ''); return m && m[1]; };
  // the movement of this moment, as [x, y] for a point of the picture
  function moveOf(k) {
    const t = now(), A = ALAN[k], hip = y => ss(700, 330, y), top = y => ss(330, 150, y);
    const sway = wave(t, 5.2) * 2.2 + wave(t, 3.1, 1) * 0.8, his = wave(t, 4.4, 2) * 1.8 + wave(t, 2.7) * 0.7; // weight from foot to foot
    const tb = at('belt'), th = at('hop'), tc = at('cover'), ts = at('spin'), tf = at('form');
    // the belt: right, left, right, one long pull; Teixeira is taken along by each and rocks back
    const r = bump(tb, 0.15, 0.42) + bump(tb, 1.0, 0.4), l = bump(tb, 0.58, 0.42) + bump(tb, 1.4, 0.36), big = bump(tb, 1.86, 0.62), big2 = bump(tb, 2.02, 0.75), back = bump(tb, 2.5, 0.8);
    const strap = bump(tf, 1.5, 0.6), strap2 = bump(tf, 3.9, 0.6);
    // covering himself: shoulders up and in, knees together, held as long as he stands so
    const shy = k === 'cov' || k === 'jeans' || k === 'drop' ? settle(tc, 0.34) : 0;
    // the hop on one leg: down, up, down, and the balance found again
    const up = th > 0.18 && th < 0.5 ? Math.sin(Math.PI * (th - 0.18) / 0.32) : 0, dip = bump(th, 0, 0.24) + bump(th, 0.46, 0.34) * 1.3, went = 7 * ss(0.18, 0.5, th), wob = th > 0.45 ? 5 * Math.exp(-(th - 0.45) * 1.7) * Math.sin((th - 0.45) * 7.5) : 0;
    const spin = ts >= 0 && ts < SPIN ? 1 - ts / SPIN : 0, th0 = turn(Math.max(0, ts)).a;
    return (x, y) => {
      const a = A(x, y), o = 1 - a, h = hip(y), u = top(y); let dx = 0, dy = 0;
      if (k === 'tug') {
        const near = round(x, y, 400, 170, 75, 85), far = round(x, y, 325, 165, 60, 70);
        dx = a * (h * sway + u * (3.5 * (r + l) + 11 * big)) + near * (8 * r - 3 * l + 3 * big) + far * (7.5 * l - 3 * r + 3 * big);
        dy = -near * 6 * r - far * 5 * l - a * u * 2.5 * big;
        dx += o * h * (his + 3.5 * (r + l) + 12.5 * big2 - 5 * back); dy += o * u * 1.2 * big2;
        if (y < 115 && x < 200) dx -= 4.5 * big2 * ss(115, 60, y) * o; // (the head comes after the body)
      } else if (k === 'form' || k === 'drop') {
        dx = a * h * sway + a * u * (4 * strap + 3 * strap2) + o * h * (his * 1.3 + 2.5 * strap); dy = -a * u * 1.2 * strap;
      } else if (k === 'jeans' || k === 'cov') {
        const c = 98, s = Math.max(-1, Math.min(1, (x - c) / 60)); // his own middle
        dx = o * (h * his * 0.8 - s * shy * (3.2 * round(x, y, c, 160, 130, 110) + 4.5 * round(x, y, c, 500, 120, 110)));
        dy = -o * shy * 3.5 * round(x, y, c, 150, 130, 95);
        const leg = round(x, y, 370, 500, 60, 110); // the lifted shin
        dx += a * (went + h * (sway * 0.6 + wob)) + a * leg * (-1.4 * wob + 3 * up); dy += a * (-9 * up + dip * 4 * ss(690, 420, y)) - a * leg * 3 * up;
      } else if (k === 'trunks') { dx = a * h * sway * 1.2 + o * h * his; dy = 0; }
      else if (k === 'up') {
        const hand = round(x, y, 288, 165, 48, 90); // the hand that keeps them turning
        dx = a * h * sway * (1 - hand) + o * h * his * 0.9 + hand * 2.2 * spin * Math.cos(th0 + 0.6); dy = hand * 1.4 * spin * Math.sin(th0 + 0.6);
        if (ts >= 0 && ts < SPIN + 0.6 && x < 175) dx += o * 2.4 * ss(130, 50, y) * Math.cos(th0 - 0.7) * (spin + 0.15); // his head goes with them
      } else { dx = a * h * sway + o * h * his; }
      return [dx, dy];
    };
  }
  // ---- the handcuffs: one cuff round Alan's raised finger, the chain, the other cuff open and flying out as they turn
  const SPIN = 2.7, TURNS = 3.1, END = 2 * Math.PI * 0.36, FX = 286.5; // s; whole turn; where they come to hang; the finger
  // t s after the start: the angle round the finger (0 = to the right, a quarter = towards us) and how far they have dropped (0 level, 1.57 hanging)
  function turn(t) {
    const u = Math.min(1, t / SPIN), w = TURNS * 2.3 / SPIN * (1 - u) ** 1.3; // turns a second
    const late = t - SPIN * 0.86, sway = late > 0 ? 0.42 * Math.exp(-late * 1.1) * Math.sin(late * 7.2) : 0;
    return { a: END - 2 * Math.PI * TURNS * (1 - u) ** 2.3, d: Math.atan(0.16 / (w * w + 1e-4)), sway: sway + 0.03 * Math.sin(now() * 2.1), w };
  }
  function cuffs(g, p) {
    const E = window.Engine, sp = window.SPRITES[p.cur || p.pose], ts = at('spin'), cuff = E.IMG['spr:cop_cuff'], finger = E.IMG['spr:cop_finger'];
    if (ts < 0 || !cuff || kind(p.pose) !== 'up' || !sp) return;
    const q = turn(ts), s = p.height() / sp.h, cd = Math.cos(q.d), sd = Math.sin(q.d), ca = Math.cos(q.a), sa = Math.sin(q.a), TILT = 0.3;
    const mv = window.FAST || !window.Warp ? null : moveOf('up'), off = mv ? mv(FX, 130) : [0, 0];
    g.save(); g.translate(p.x + (off[0] - sp.ax) * s, p.y + (off[1] - sp.fy) * s); g.scale(s, s);
    // out from the finger (R) and across (T), as seen: a point at depth z shows lower the nearer it is
    const pt = (x, y, z) => [x, y + TILT * z], R = pt(ca * cd, sd, sa * cd), T = pt(-sa, 0, ca), side = q.sway * sd;
    const rx = R[0] + side, ry = R[1], slide = ss(0.5, 1.5, q.d), fy = 128 + 13 * slide, r0 = 12.5, ex = FX + rx * (r0 - 3), ey = fy + ry * (r0 - 3);
    const ring = (from, to) => { // the cuff on the finger, a stretch of it
      g.beginPath(); for (let i = 0; i <= 24; i++) { const b = from - 0.03 + (to - from + 0.06) * i / 24, x = ex + r0 * (rx * Math.cos(b) + T[0] * Math.sin(b)), y = ey + r0 * (ry * Math.cos(b) + T[1] * Math.sin(b)); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.lineCap = 'butt'; for (const [w, c] of [[4.4, '#33383c'], [3, '#83888a'], [1.2, '#a4a9ab']]) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    };
    const far = () => { // chain and the open cuff
      const x0 = ex + rx * r0, y0 = ey + ry * r0, len = Math.max(0.12, Math.hypot(rx, ry)), n = 4, L = 13;
      for (let i = 0; i < n; i++) { const c = (i + 0.5) / n * L, wd = i % 2 ? 1 : 2.1; g.save(); g.translate(x0 + rx * c, y0 + ry * c); g.rotate(Math.atan2(ry, rx)); g.beginPath(); g.ellipse(0, 0, Math.max(1.4, 2.5 * len), wd, 0, 0, 7); g.lineWidth = 2; g.strokeStyle = '#33383c'; g.stroke(); g.lineWidth = 1; g.strokeStyle = '#aeb4b7'; g.stroke(); g.restore(); }
      // the painted cuff: its lock at the chain, laid in the plane it turns in, never thinner than its own steel
      const x1 = x0 + rx * L, y1 = y0 + ry * L, k = 0.74; let tx = T[0], ty = T[1]; const det = tx * ry - ty * rx, min = 0.34;
      if (Math.abs(det) < min) { const e = (min - Math.abs(det)) * (det < 0 ? -1 : 1), l2 = rx * rx + ry * ry; if (l2 > 0.2) { tx += e * ry / l2; ty -= e * rx / l2; } }
      g.save(); g.transform(-tx * k, -ty * k, -rx * k, -ry * k, x1, y1); g.imageSmoothingQuality = 'high'; g.drawImage(cuff, -20.5, -47, cuff.width, cuff.height); g.restore();
    };
    const hang = q.d > 0.9, front = sa * cd >= 0 || hang, tip = () => g.drawImage(finger, 276, 112);
    if (front) { ring(Math.PI * 0.6, Math.PI * 1.4); tip(); ring(-Math.PI * 0.6, Math.PI * 0.6); far(); }
    else { far(); ring(-Math.PI * 0.6, Math.PI * 0.6); tip(); ring(Math.PI * 0.6, Math.PI * 1.4); }
    g.restore();
  }
  // on for the second half of the scene, off after it
  S.copLife = on => {
    const p = window.Engine.player; for (const n in M) delete M[n];
    if (!on) { delete p.motion; if (p.overlay === over) p.overlay = null; return; }
    const base = Object.getPrototypeOf(p).motion;
    p.motion = function (h, fx, fy, sp, key, held, grid) {
      const f = base.call(this, h, fx, fy, sp, key, held, grid), k = kind(key); if (!k || window.CALM) return f;
      const s = h / sp.h, mv = moveOf(k);
      return (x, y, i) => { const r = f(x, y, i), m = mv(sp.ax + (x - fx) / s, sp.fy + (y - fy) / s); r[0] += m[0] * s; r[1] += m[1] * s; return r; };
    };
    p.overlay = over;
  };
  const over = (g, p) => cuffs(g, p);
  // their pictures
  const R = S.COP_RUNS, D = window.SPRITES, like = (n, o, c) => Array.from({ length: c }, (_, i) => { const k = 'pair_ck_' + n + '_' + String(i).padStart(3, '0'); D[k] = Object.assign({}, D['pair_ck_' + o + '_000']); return k; });
  R.drop = like('drop', 'form', 4); R.cov = like('cov', 'jeans', 6); R.fps.drop = 20; R.fps.cov = 20; R.x.drop = R.x.cov = 396;
  for (const [n, o] of [['tug_001', 'tug_000'], ['form_001', 'form_000'], ['jeans_006', 'jeans_005']]) D['pair_ck_' + n] = Object.assign({}, D['pair_ck_' + o]);
  R.eyes = ['pair_ck_tug_001', 'pair_ck_form_001', 'pair_ck_jeans_006']; R.cuffs = ['cop_cuff', 'cop_finger'];
  D.cop_cuff = { w: 46, hh: 56, h: 56, ax: 23, fy: 56, top: 0 }; D.cop_finger = { w: 20, hh: 34, h: 34, ax: 10, fy: 34, top: 0 };
}
