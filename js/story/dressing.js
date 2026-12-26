// Getting dressed after the love scenes (Teixeira, Duarte, Zé), as one movement in three parts: jeans and boots, T-shirt,
// jacket. The frames are the bath's (bathruns.js); between the parts he stands and can raise his head to talk
// (alan_bt_up_*: the same man's raised head on each body; the mouths and blink of the last of each are in faces.js). Used as
//   const D = S.dressing('e' | 'w');   // which side of him the other one is
//   await D.stand(); ... await D.jeans(); ... await D.tee(); ... await D.jacket(); D.done();
(function () {
  const S = window.S = window.S || {}, UP = {"t":["alan_bt_up_t0","alan_bt_up_t1","alan_bt_up_t2","alan_bt_up_t3","alan_bt_up_t4","alan_bt_up_t5","alan_bt_up_t6","alan_bt_up_t7","alan_bt_up_t8"],"j":["alan_bt_up_j0","alan_bt_up_j1","alan_bt_up_j2","alan_bt_up_j3","alan_bt_up_j4","alan_bt_up_j5","alan_bt_up_j6","alan_bt_up_j7","alan_bt_up_j8"],"s":["alan_bt_up_s0","alan_bt_up_s1","alan_bt_up_s2","alan_bt_up_s3","alan_bt_up_s4","alan_bt_up_s5","alan_bt_up_s6","alan_bt_up_s7","alan_bt_up_s8"]};
  Object.assign(window.SPRITES, {"alan_bt_up_t0":{"w":338,"hh":550,"h":540,"ax":262.0,"fy":541.0,"top":1.0,"waist":false,"cut":true},"alan_bt_up_t1":{"w":338,"hh":552,"h":540,"ax":262.0,"fy":543.0,"top":3.0,"waist":false,"cut":true},"alan_bt_up_t2":{"w":338,"hh":552,"h":540,"ax":262.0,"fy":543.0,"top":3.0,"waist":false,"cut":true},"alan_bt_up_t3":{"w":338,"hh":551,"h":540,"ax":262.0,"fy":542.0,"top":2.0,"waist":false,"cut":true},"alan_bt_up_t4":{"w":338,"hh":551,"h":540,"ax":262.0,"fy":542.0,"top":2.0,"waist":false,"cut":true},"alan_bt_up_t5":{"w":338,"hh":550,"h":540,"ax":262.0,"fy":541.0,"top":1.0,"waist":false,"cut":true},"alan_bt_up_t6":{"w":338,"hh":549,"h":540,"ax":262.0,"fy":540.0,"top":0,"waist":false,"cut":true},"alan_bt_up_t7":{"w":338,"hh":549,"h":540,"ax":262.0,"fy":540.0,"top":0,"waist":false,"cut":true},"alan_bt_up_t8":{"w":338,"hh":549,"h":540,"ax":262.0,"fy":540.0,"top":0,"waist":false,"cut":true},"alan_bt_up_j0":{"w":331,"hh":553,"h":540,"ax":250.0,"fy":545.0,"top":5.0,"waist":false,"cut":true},"alan_bt_up_j1":{"w":331,"hh":553,"h":540,"ax":250.0,"fy":545.0,"top":5.0,"waist":false,"cut":true},"alan_bt_up_j2":{"w":331,"hh":553,"h":540,"ax":250.0,"fy":545.0,"top":5.0,"waist":false,"cut":true},"alan_bt_up_j3":{"w":331,"hh":552,"h":540,"ax":250.0,"fy":544.0,"top":4.0,"waist":false,"cut":true},"alan_bt_up_j4":{"w":331,"hh":552,"h":540,"ax":250.0,"fy":544.0,"top":4.0,"waist":false,"cut":true},"alan_bt_up_j5":{"w":331,"hh":552,"h":540,"ax":250.0,"fy":544.0,"top":4.0,"waist":false,"cut":true},"alan_bt_up_j6":{"w":331,"hh":552,"h":540,"ax":250.0,"fy":544.0,"top":4.0,"waist":false,"cut":true},"alan_bt_up_j7":{"w":331,"hh":552,"h":540,"ax":250.0,"fy":544.0,"top":4.0,"waist":false,"cut":true},"alan_bt_up_j8":{"w":331,"hh":552,"h":540,"ax":250.0,"fy":544.0,"top":4.0,"waist":false,"cut":true},"alan_bt_up_s0":{"w":356,"hh":547,"h":540,"ax":245.0,"fy":540.0,"top":0,"waist":false,"cut":true},"alan_bt_up_s1":{"w":356,"hh":549,"h":540,"ax":245.0,"fy":542.0,"top":2.0,"waist":false,"cut":true},"alan_bt_up_s2":{"w":356,"hh":550,"h":540,"ax":245.0,"fy":543.0,"top":3.0,"waist":false,"cut":true},"alan_bt_up_s3":{"w":356,"hh":550,"h":540,"ax":245.0,"fy":543.0,"top":3.0,"waist":false,"cut":true},"alan_bt_up_s4":{"w":356,"hh":549,"h":540,"ax":245.0,"fy":542.0,"top":2.0,"waist":false,"cut":true},"alan_bt_up_s5":{"w":356,"hh":549,"h":540,"ax":245.0,"fy":542.0,"top":2.0,"waist":false,"cut":true},"alan_bt_up_s6":{"w":356,"hh":548,"h":540,"ax":245.0,"fy":541.0,"top":1.0,"waist":false,"cut":true},"alan_bt_up_s7":{"w":356,"hh":548,"h":540,"ax":245.0,"fy":541.0,"top":1.0,"waist":false,"cut":true},"alan_bt_up_s8":{"w":356,"hh":548,"h":540,"ax":245.0,"fy":541.0,"top":1.0,"waist":false,"cut":true}});
  // Zé's cabin, before he dresses: his hand goes to what hurts, two rubs, and he stands there with it, red in the face
  // (one film, cut into 51 pictures at 18 a second; the last has mouths of its own in faces.js)
  const SORE = Array.from({ length: 51 }, (_, i) => 'alan_sore' + String(i).padStart(2, '0'));
  for (const k of SORE) window.SPRITES[k] = { w: 428, hh: 549, h: 540, ax: 322, fy: 541, top: 1, waist: false, cut: true };
  S.dressing = function (side) {
    const { G, sfx } = S, p = G.player, F = p.F, B = S.BATH_RUNS, T = ms => G.wait(window.FAST ? 20 : Math.max(0, ms)), now = () => performance.now();
    const dn = k => UP[k].slice().reverse(), R = {
      up_t: [UP.t, 17], jeans: [dn('t').concat(B.dress.slice(14)), 18], up_j: [UP.j, 17], dn_j: [dn('j'), 17],
      tee: [B.coat.slice(0, 34), 17], up_s: [UP.s, 17], dn_s: [dn('s'), 17], jacket: [B.coat.slice(34), 17], settle: [B.settle, 16],
      stand_t: [[UP.t[8]], 1], sore: [SORE, 18], sore_rub: [SORE.slice(28).reverse().concat(SORE.slice(29)), 20], sore_off: [SORE.slice().reverse().concat(UP.t[8]), 30],
    };
    F.poses = Object.assign({}, F.poses); for (const k in R) F.poses['dr_' + k] = { frames: R[k][0], fps: R[k][1] };
    const need = (...ks) => window.Engine.ensure && !window.FAST ? window.Engine.ensure([].concat(...ks.map(k => R[k][0])).map(k => 'spr:' + k)) : Promise.resolve();
    // the frames look to his right hand, our left: turned round when the other one is on the other side
    const away = side === 'e' ? 'w' : 'e';
    const run = async (k, snd) => {
      await need(k); const [fr, fps] = R[k], t0 = now(); p.pose = 'dr_' + k;
      for (const [id, v, n] of snd || []) { await T(t0 + n * 1000 / fps - now()); sfx(id, v); }
      await T(t0 + fr.length * 1000 / fps - now());
    };
    const step = 'step_' + ((G.room && G.room.floor) || (window.Engine.room && window.Engine.room.floor) || 'stone'); // the floor he stands on
    let raised = false; const up = async k => { await run('up_' + k); raised = true; }, down = async k => { if (raised) await run('dn_' + k); raised = false; };
    return {
      stand: async () => { await need('stand_t', 'jeans'); p.dir = away; p.pose = 'dr_stand_t'; p.cur = p.prev = null; need('up_j', 'dn_j', 'tee'); },
      sore: () => run('sore'), soreRub: () => run('sore_rub'), soreOff: () => run('sore_off'), soreLoad: () => need('sore'),
      // (straight on: he doesn't look up before the next part)
      jeans: async on => { await run('jeans', [['cloth_sweater', 0.35, 21], ['cloth_sweater', 0.25, 33], [step, 0.3, 67], [step, 0.35, 81], ['belt_buckle', 0.4, 86]]); need('up_s', 'dn_s', 'jacket', 'settle'); if (on !== true) await up('j'); },
      tee: async on => { await down('j'); await run('tee', [['cloth_shirt', 0.45, 24]]); if (on !== true) await up('s'); },
      teeOn() { return this.tee(true); },
      jacket: async () => { await down('s'); await run('jacket', [['cloth_jacket', 0.3, 8], ['cloth_jacket', 0.45, 22]]); await T(120); p.dir = side; p.cur = p.prev = null; await run('settle'); p.idleIdx = 0; p.idleT = 5; p.pose = null; p.crossFade(0.05); }, // (into his plain stance, not an idle variant)
      done: () => { p.pose = null; for (const k in p.F.poses) if (k.startsWith('dr_')) delete p.F.poses[k]; },
    };
  };
})();
