// The Drowned Bell v2 — shared story state: cast, items, chapters, map, hints.
// Each chapter file (ch1.js … ch5.js) adds its rooms to S.ROOMS.
(function () {
  const G = window.Game;
  const F = () => G.flags;
  // Alan's deflections in the running gag play in his flustered pose
  const FLUSTER = /^(gag_alan_|alan_lino_1$)/;
  const say = async (...ids) => {
    if (window.Sound && Sound.preloadVoice) ids.forEach(id => Sound.preloadVoice(id)); // decode the whole exchange up front
    for (const id of ids) {
      const p = G.player, fl = FLUSTER.test(id) && p && p.visible && !p.pose;
      if (fl) p.pose = 'fluster';
      // a line can carry its speaker's pose (S.LINE_POSE[id] = [npc id, pose]) while it plays
      const lp = S.LINE_POSE[id], a = lp && G.npc(lp[0]), lpP = a && (a.set ? ((a.c.frames.sets || {})[a.set] || {}).poses : a.c.frames.poses), ap = a && a.visible && !a.pose && lpP && lpP[lp[1]]; // in a set, only the set's own poses
      if (ap) a.pose = lp[1];
      // listeners react to what's said (S.onLine and each of S.listeners return a function that ends the reaction)
      const lr = ap ? null : S.react(id);
      try { await G.says(id); } finally { if (fl) p.pose = null; if (ap && a.pose === lp[1]) a.pose = null; if (lr) lr(); }
    }
  };
  const S = window.S = { G, F, say, ROOMS: {}, LINE_POSE: {} };
  // art fixes waiting for the user's approval (the visual review, Dec 2026): on only with ?fixes in the address;
  // FIXES_ON lists the ones approved, which every player sees
  const FIXES_ON = ['clocks'];
  S.fix = name => FIXES_ON.includes(name) || /[?&]fixes\b/.test(location.search);
  // who Alan is talking to on a line, when it isn't the last to speak to him and he doesn't call them by name
  // (speech.js addressee): an npc id, or false to keep the way he's facing (he can't look at her)
  S.LINE_TO = { alan_key_deny_3: false, alan_bench_2: false, alan_mender1_thanks: 'npc_mender1', alan_visit_guitar: 'ines' };
  // down in the pit every word of Alan's is for Vasco, but for the one he throws to Inês (without this he turned to whoever
  // spoke last before a painting of the two of them, which was Inês, and had his back to Vasco)
  G.lineTo = id => S.LINE_TO[id] !== undefined ? S.LINE_TO[id]
    : F().in_pit && G.room === S.ROOMS.se_cloister && /^(gag_)?alan_/.test(id) && !/^alan_(toss|key_back)/.test(id) ? 'vasco' : undefined;
  // What the choices say: the gist of it, short, so what Alan makes of it is still to come when he opens his mouth (a choice
  // with a label of its own keeps it; without either, the button shows the line in full)
  S.LABELS = {
    // Inês, in the shop and at the Sé
    alan_ask_ines_now: 'What now?', alan_ask_ines_drowned: 'The drownings.', alan_ask_ines_fog: 'The fog.', alan_ask_ines_shop: 'Business.', alan_ask_ines_work: 'Her book.',
    alan_ask_ines_grandpa: 'Grandfather and bells.', alan_ask_ines_fate: 'The Brotherhood, after 1755.', alan_ask_ines_se_now: 'What now?', alan_ask_ines_plan: 'The plan, again.', alan_ask_ines_vasco: 'The curator.',
    // Rui
    alan_ask_murders: 'The drownings.', alan_ask_victims: 'The victims.', alan_ask_list: 'Anything else found?', alan_ask_strange: 'Seen this before?', alan_ask_1955: 'The year 1955.', alan_ask_fog: 'The fog.',
    alan_what_now: 'His mother.', alan_ask_theft: 'The Sé break-in.',
    // Amália, Teixeira, Duarte
    alan_ask_amalia_who: 'Grandfather.', alan_ask_amalia_fog: 'The fog.', alan_ask_amalia_photo: 'The photograph.', alan_ask_amalia_song: 'The fado.', alan_ask_amalia_box: "Lacerda's music box.",
    alan_flirt_cop_1: 'Admire the uniform.', alan_flirt_cop_2: 'Test the fabric.', alan_flirt_cop_3: 'Go for the arm.', alan_flirt_guitar_1: 'Admire the instrument.', alan_flirt_guitar_2: 'Ask about lessons.',
    // Celeste
    alan_ask_celeste_lacerda: 'The Lacerdas.', alan_show_tile: 'Show her the tile.', alan_show_file: 'The report nobody signed.', alan_ask_maria: 'Maria Coutinho.', alan_ask_celeste_mother: 'Mother.', alan_ask_rui: 'Her son.',
    alan_ask_ze_ok: 'Zé.', alan_ask_ze: 'Zé Coutinho.', alan_ask_boat: 'His boat.', alan_ask_wake: 'How to wake him.',
    // Father Tomás
    alan_ask_tomas_bells: 'Bells.', alan_ask_tomas_godparent: 'The godparent.', alan_ask_carmo: 'The missing roof.', alan_ask_founders: 'The family trade.', alan_ask_stone: 'The stone in the wall.', alan_ninth: 'The ninth day.', alan_ask_tomas_1955: 'Grandfather and the boy.',
    // the bells, and what he writes for Abílio
    alan_bell_ferreira: 'Ferreira, 1611', alan_bell_bastos: 'Bastos, 1648', alan_bell_coutinho: 'Coutinho, 1702', alan_bell_sanches: 'Sanches, 1739',
    alan_w_blood: "Write about the founders' blood.", alan_w_sketch: 'Show him the sketch.', alan_w_joaquim: "Write Grandfather's name.", alan_w_1955: 'Write “November 1955”.', alan_w_backward: 'Write about ringing backward.', alan_w_order: 'Ask for the order.',
    // Lacerda
    alan_lac_clocks: 'The clocks.', alan_lac_case: 'The glass case.', alan_lac_joaquim: 'Grandfather.', alan_lac_fog: 'The weather.', alan_lac_family: 'His family.', alan_lac_box: 'The music box.',
    // Zé
    alan_danger: 'Warn him.', alan_show_card: 'Show him the tide table.', alan_ask_ze_tile: 'Anything blue?',
    // Dona Ofélia
    alan_ask_of_name: 'Her name.', alan_ask_of_saturday: 'Saturday.', alan_ask_of_night: 'That night.', alan_ask_of_shoes: 'What she saw.',
    // Vasco: at the pit
    alan_ask_vasco_twin: 'Ask him. Honestly.', alan_ask_pit: 'The pit.', alan_ask_marks: 'The marks.', alan_ask_frags: 'The clay.', alan_vasco_flirt: 'Try a line.', alan_flirt_2: 'Try a line.', alan_flirt_3: 'Try another line.', alan_flirt_4: 'One more line.', alan_shirt_ask: 'His shirt, buttoned wrong.', alan_ask_inscription: 'The mark by his boot.',
    // (the four exchanges that keep him looking at Alan have no label on purpose: there the wrong tone costs a turn, so the
    // player reads what Alan is about to say)
  };
  { const plain = G.dialog; G.dialog = topics => { for (const t of topics) if (t.line && !t.label && S.LABELS[t.line]) t.label = S.LABELS[t.line]; return plain(topics); }; }
  G.sayChoice = id => say(id); // dialogue choices get the same staging as scripted lines
  // everyone present can react to a line: S.onLine (Inês's) plus any hooks pushed onto S.listeners
  S.listeners = [];
  S.react = function (id) {
    const ends = [];
    for (const f of [S.onLine].concat(S.listeners)) {
      if (typeof f !== 'function') continue;
      try { const e = f(id); if (typeof e === 'function') ends.push(e); } catch (e) { /* a broken reaction never stops a line */ }
    }
    return ends.length ? () => ends.forEach(e => { try { e(); } catch (x) { /* ignore */ } }) : null;
  };
  // Content setting: 'full' or 'discreet' (skips the steamy build-ups and their paintings); kept per browser
  const CONTENT_KEY = 'drowned-bell-content';
  S.content = () => { try { return localStorage.getItem(CONTENT_KEY); } catch (e) { return null; } };
  S.setContent = v => { try { localStorage.setItem(CONTENT_KEY, v); } catch (e) { /* private mode: lasts this session */ } S._content = v; };
  // his clothes going back on, stage by stage; 3 is the tee coming down with the jeans belted (alan_dress3 wore them too low)
  S.dressKey = k => { const key = k === 3 ? 'alan_undress2a' : 'alan_dress' + k; return window.SPRITES[key] ? key : null; };
  S.discreet = () => (S.content() || S._content) === 'discreet';

  // ---------------------------------------------------------------- combined sprites (Alan with someone)
  // A pair painting is anchored on Alan's feet (ax, fy, like his solo frames, at his standing height h);
  // px, pfy mark the partner's feet (scripts/pair_anchors.py). Going in, Alan steps to the one spot where
  // the painted partner lands on the partner's own feet, so neither of them moves; coming out, the partner
  // is stood where the painting had them. The hand-over is a 250 ms cross-fade, or (review screen choice,
  // 'pair-transition' = 'gemini') the painted in-between frames once they're approved.
  S.pairMode = () => { try { return localStorage.getItem('pair-transition') || 'xfade'; } catch (e) { return 'xfade'; } };
  const pairScale = (k, y) => { const p = G.player, m = window.SPRITES[k], y0 = p.y; p.y = y; const s = p.height() / m.h; p.y = y0; return s; };
  // where Alan stands for pair k with the partner standing at (x, y)
  S.pairSpot = (k, x, y) => {
    const m = window.SPRITES[k]; let s = pairScale(k, y), ay = y - (m.pfy - m.fy) * s;
    s = pairScale(k, ay); ay = y - (m.pfy - m.fy) * s; // (the scale follows his depth)
    return { x: x - (m.px - m.ax) * s, y: ay };
  };
  // where pair k (drawn now, Alan at p.x, p.y) has the partner standing
  S.pairPartnerAt = k => { const p = G.player, m = window.SPRITES[k], s = p.height() / m.h; return { x: p.x + (m.px - m.ax) * s, y: p.y + (m.pfy - m.fy) * s }; };
  const IB_HOLD = 110;
  async function pairSteps(seq) { const p = G.player; for (const f of seq) { p.crossFade(0.1); p.pose = f; await G.wait(window.FAST ? 0 : IB_HOLD); } }
  // from the pair painting Alan is in now to pair k (at x, if the painting needs him elsewhere): in 'gemini' mode the
  // approved in-between for that change plays first (either way round: it's the moment half way), else one dissolves into the next
  // a Ludo run between two pair paintings, or from the two standing figures into one (approved on the Ludo board): its
  // frames at its own rate, each handing over to the next, Alan's place sliding from where he stood to x
  // (its frames must be in: an unloaded frame would show his standing painting; it waits a moment for them, else false)
  const runReady = async seq => {
    const E = window.Engine, keys = seq.map(f => 'spr:' + f), have = () => keys.every(k => E.IMG && E.IMG[k]);
    if (!have() && E.ensure) await Promise.race([E.ensure(keys), G.wait(window.FAST ? 0 : 900)]);
    return have();
  };
  // a pair painting itself: fetched now if it isn't in (it's no frame of Alan's, so nothing streams it ahead), else the
  // partner would fade out with nothing drawn in their place
  const pairReady = async k => { const E = window.Engine; if (E.ensure && !(E.IMG && E.IMG['spr:' + k])) await E.ensure(['spr:' + k]); };
  // a cut: the picture before it is forgotten, so not even one frame of it is drawn at the new place
  const cutFrom = p => { p.cur = null; p.prev = null; p.fadeT = 0; p.xfNext = 0; };
  async function pairRun(seq, fps, x, cut) {
    const p = G.player, x0 = p.x, dt = 1000 / (fps || 20), t0 = performance.now();
    for (let i = 0; i < seq.length; i++) {
      const late = performance.now() - t0 - i * dt;
      if (cut && fps >= 18 && late > dt && i < seq.length - 1 && !window.FAST) continue; // (a slow machine: pictures left out, the movement keeps its time)
      if (cut) cutFrom(p); else p.crossFade(0.5 / (fps || 20)); p.pose = seq[i];
      if (x != null) p.x = x0 + (x - x0) * (i + 1) / (seq.length + 1);
      await G.wait(window.FAST ? 0 : cut && fps >= 18 ? Math.max(1, dt - Math.max(0, late)) : dt);
    }
  }
  // a painted run of Alan alone, played by the scene picture by picture with straight cuts: true once done, false when a
  // picture is missing (the engine's own runs dissolve instead when one hasn't come in yet, and then two of him show)
  S.cutRun = async function (seq, fps) { if (!seq.length || !await runReady(seq)) return false; await pairRun(seq, fps, null, true); return true; };
  const runOf = (from, k) => { const R = S.CHARS.alan.frames.pairRun || {}, f = R[from + '>' + k], r = R[k + '>' + from]; return f ? f : r ? r.slice().reverse() : null; };
  const runFps = key => (S.CHARS.alan.frames.pairRunFps || {})[key];
  S.pairStep = async function (k, x) {
    // (from the pair painting he is in: a line spoken in between can clear the pose, the pair stays p.pairKey)
    const p = G.player, cur = p.pose && window.SPRITES[p.pose] && window.SPRITES[p.pose].rigid ? p.pose : p.pairKey, from = cur || p.pose, run = runOf(from, k);
    await pairReady(k);
    if (p.pairKey) p.pairKey = k;
    if (run && run.length && await runReady(run)) {
      const cut = (S.CHARS.alan.frames.pairCut || {})[from + '>' + k];
      await pairRun(run, runFps(from + '>' + k) || runFps(k + '>' + from), x, cut); if (cut) cutFrom(p); else p.crossFade(0.05); p.pose = k; if (x != null) p.x = x; return;
    }
    const IB = S.pairMode() === 'gemini' && (S.CHARS.alan.frames.pairIb || {});
    const ib = IB && (IB[from + '>' + k] || IB[k + '>' + from]), seq = (ib && ib.step) || [];
    if (seq.length) { if (x != null) p.x = (p.x + x) / 2; await pairSteps(seq); p.crossFade(0.1); }
    p.pose = k; if (x != null) p.x = x;
  };
  // into pair k with npc: { walk: false } skips the walk (he's already there, or the scene has just cut in)
  S.pairIn = async function (npc, k, opts) {
    opts = opts || {};
    const p = G.player, m = window.SPRITES[k];
    if (!npc || !m) return false;
    const ready = pairReady(k); // (fetched while he walks over)
    const at = S.pairSpot(k, npc.x, npc.y);
    if (opts.walk !== false && Math.hypot(p.x - at.x, p.y - at.y) > 3) {
      await p.walkTo(at.x, at.y);
      if (((S.CHARS.alan.frames.pairCut || {})[k]) && !window.FAST) { const turn = p.dir !== 'e'; p.dir = 'e'; if (!turn) cutFrom(p); await G.wait(turn ? 420 : 220); } // (he comes to a stand first: the run takes over in one frame)
    }
    await ready;
    p.x = at.x; p.y = at.y; p.pairWho = npc.id; p.pairNpc = npc; p.pairKey = k;
    const into = (S.CHARS.alan.frames.pairRunIn || {})[k];
    if (into && into.length && await runReady(into)) { // the two of them stepping together, drawn as one: the partner goes as the first frame comes up
      p.dir = 'e'; const cut = ((S.CHARS.alan.frames.pairCut || {})[k]); // (pairCut: its first frame is the two of them as they stand, so it takes over in one frame)
      if (cut) npc.visible = false; else { p.crossFade(0.05); npc.fade(0, 0.05); }
      await pairRun(into, runFps('in:' + k), null, cut); if (cut) cutFrom(p); else p.crossFade(0.05); p.pose = k;
      npc.visible = false; npc.alpha = 1;
      return true;
    }
    // no run, and pairCut: one frame to the next. A dissolve showed the partner twice, once standing and once in the painting
    if ((S.CHARS.alan.frames.pairCut || {})[k] && !(into && into.length)) { p.dir = 'e'; npc.visible = false; npc.alpha = 1; cutFrom(p); p.pose = k; return true; }
    const ib = S.pairMode() === 'gemini' && (S.CHARS.alan.frames.pairIb || {})[k];
    const seq = (ib && ib.in) || [];
    p.dir = 'e'; p.crossFade(seq.length ? 0.12 : 0.25);
    const gone = npc.fade(0, seq.length ? 0.12 : 0.25);
    if (seq.length) { p.pose = seq[0]; await gone; await pairSteps(seq.slice(1).concat([k])); } else { p.pose = k; await gone; }
    npc.visible = false; npc.alpha = 1;
    return true;
  };
  // out of the pair: Alan keeps his place (and takes pose / faces dir), the partner steps out of the painting
  S.pairOut = async function (npc, opts) {
    opts = opts || {};
    const p = G.player, k = (p.cur && window.SPRITES[p.cur] && window.SPRITES[p.cur].rigid) ? p.cur : p.pairKey || p.pose, m = window.SPRITES[k];
    npc = npc || p.pairNpc; if (npc && window.Engine) window.Engine.lastPartner = npc; p.pairWho = null; p.pairNpc = null;
    const away = (S.CHARS.alan.frames.pairRunIn || {})[k], byRun = !!(m && m.rigid && away && away.length && !opts.kept); if (!byRun) p.pairKey = null; // (a run out: a pair until its last picture, or the pit would settle him, and the partner with him, in the middle of it)
    if (!m || !m.rigid) { if (npc) npc.visible = true; p.pose = opts.pose || null; if (opts.dir) p.dir = opts.dir; return; }
    const outOf = opts.kept ? null : (S.CHARS.alan.frames.pairRunIn || {})[k]; // the way in, played backwards (kept: not after something was handed over, or it would be handed back)
    if (outOf && outOf.length && await runReady(outOf)) {
      const cut = (S.CHARS.alan.frames.pairCut || {})[k];
      await pairRun(outOf.slice().reverse(), runFps('in:' + k), null, cut);
      p.pairKey = null;
      if (npc) { const at = S.pairPartnerAt(outOf[0]); npc.x = at.x; npc.y = at.y; npc.alpha = 1; npc.visible = true; }
      if (cut) cutFrom(p); else p.crossFade(0.05); p.pose = opts.pose || null;
      if (opts.dir) p.dir = opts.dir; else if (npc && Math.abs(npc.x - p.x) > 20) p.dir = npc.x > p.x ? 'e' : 'w';
      return;
    }
    p.pairKey = null;
    if ((S.CHARS.alan.frames.pairCut || {})[k] && !opts.kept && !(outOf && outOf.length)) { // (as in S.pairIn)
      if (npc) { const at = S.pairPartnerAt(k); npc.x = at.x; npc.y = at.y; npc.alpha = 1; cutFrom(npc); npc.visible = true; }
      cutFrom(p); p.pose = opts.pose || null; if (opts.dir) p.dir = opts.dir; else if (npc && Math.abs(npc.x - p.x) > 20) p.dir = npc.x > p.x ? 'e' : 'w';
      return;
    }
    const ib = S.pairMode() === 'gemini' && (S.CHARS.alan.frames.pairIb || {})[k];
    const seq = (ib && ib.out) || [];
    if (seq.length) await pairSteps(seq);
    if (npc) { const at = S.pairPartnerAt(k); npc.x = at.x; npc.y = at.y; npc.alpha = 0; npc.visible = true; }
    p.crossFade(seq.length ? 0.12 : 0.25); p.pose = opts.pose || null;
    if (opts.dir) p.dir = opts.dir; else if (npc && Math.abs(npc.x - p.x) > 20) p.dir = npc.x > p.x ? 'e' : 'w'; // facing the partner, where the painting left them
    if (npc) await npc.fade(1, seq.length ? 0.12 : 0.25);
  };

  // ---------------------------------------------------------------- cast
  // The walks: where the foot carrying the weight is in each walk frame (from the anchor, in his heights;
  // scripts/walk_plant.py). [lead, trail]: lead is that foot from this frame on; a contact frame (heel just down)
  // also gives trail, the foot that carried him up to it. Each frame of the walk lasts exactly as far as that foot
  // travels to the next frame (walkLen), so it stays on its spot of floor: equal steps per frame made it slide
  // and jerk (he looked like he was skipping).
  S.WALK_PLANT = {
    alan_walkA: [0.170, -0.163], alan_walkB: [0.177, -0.159], alan_walk_contact2: [0.170, -0.163],
    alan_walkDown: [0.139], alan_walk_down2: [0.138],
    alan_pass: [-0.009], alan_walk_pass1: [0.022], alan_walk_pass_new: [-0.009],
    alan_walkUp: [-0.136], alan_walk_up1: [-0.101],
    alan_walk_pass1L: [0.061], alan_walk_up1L: [-0.105], alan_walk_pass2L: [-0.002], alan_walk_up2L: [0.004],
    alan_walk_pre1L: [0.102], alan_walk_pre2L: [0.106], alan_walk_contact_farL: [0.176, -0.170], // the low-swing walk
    alan_walk6_p1: [0.190, -0.161], alan_walk6_p3: [0.115], alan_walk6_p5: [0.016], alan_walk6_p7: [-0.081], // the one-sheet set
    alan_walk6_p9: [0.196, -0.176], alan_walk6_p11: [0.112], alan_walk6_p13: [0.024], alan_walk6_p15: [-0.081],
    // the cycles the user built in the review page's cycle editor (scripts/walk_apply_cycle.py)
    alan_walk7_s1: [0.190, -0.161], alan_walk7_s2: [0.115], alan_walk7_s3: [0.016], alan_walk7_s4: [0.174, -0.191], alan_walk7_s5: [0.003],
    ines_walk7_s1: [0.220, -0.167], ines_walk7_s2: [0.140], ines_walk7_s3: [0.044], ines_walk7_s4: [-0.070], ines_walk7_s5: [0.215, -0.160], ines_walk7_s6: [0.036],
    // ines: the one-sheet set (scripts/walk_sheet_cast.py)
    ines_walk6_p1: [0.220, -0.167], ines_walk6_p3: [0.140], ines_walk6_p5: [0.044], ines_walk6_p7: [-0.061],
    ines_walk6_p9: [0.219, -0.155], ines_walk6_p11: [0.131], ines_walk6_p13: [0.044], ines_walk6_p15: [-0.066],
    // vasco: the one-sheet set (scripts/walk_sheet_cast.py)
    vasco_walk6_p1: [0.190, -0.148], vasco_walk6_p3: [0.112], vasco_walk6_p5: [0.028], vasco_walk6_p7: [-0.061],
    vasco_walk6_p9: [0.207, -0.153], vasco_walk6_p11: [0.112], vasco_walk6_p13: [0.030], vasco_walk6_p15: [-0.065],
    // lacerda: the one-sheet set (scripts/walk_sheet_cast.py), widened x1.2 below the chin (scripts/walk_widen.py)
    lacerda_walk6_p1: [0.209, -0.211], lacerda_walk6_p3: [0.109], lacerda_walk6_p5: [0.002], lacerda_walk6_p7: [-0.106],
    lacerda_walk6_p9: [0.207, -0.211], lacerda_walk6_p11: [0.103], lacerda_walk6_p13: [0.002], lacerda_walk6_p15: [-0.109],
    // celeste: the one-sheet set (scripts/walk_sheet_cast.py)
    celeste_walk6_p1: [0.191, -0.171], celeste_walk6_p3: [0.098], celeste_walk6_p5: [0.014], celeste_walk6_p7: [-0.079],
    celeste_walk6_p9: [0.190, -0.171], celeste_walk6_p11: [0.091], celeste_walk6_p13: [0.015], celeste_walk6_p15: [-0.079],
    // ze: the one-sheet set (scripts/walk_sheet_cast.py)
    ze_walk6_p1: [0.163, -0.181], ze_walk6_p3: [0.083], ze_walk6_p5: [0.012], ze_walk6_p7: [-0.094],
    ze_walk6_p9: [0.177, -0.177], ze_walk6_p11: [0.084], ze_walk6_p13: [0.013], ze_walk6_p15: [-0.094],
    // cop_visit: the one-sheet set (scripts/walk_sheet_cast.py)
    cop_walk6_p1: [0.257, -0.098], cop_walk6_p3: [0.165], cop_walk6_p5: [0.079], cop_walk6_p7: [-0.018],
    cop_walk6_p9: [0.263, -0.108], cop_walk6_p11: [0.166], cop_walk6_p13: [0.081], cop_walk6_p15: [-0.017],
    // guitar_visit: the one-sheet set (scripts/walk_sheet_cast.py)
    guitar_walk6_p1: [0.258, -0.097], guitar_walk6_p3: [0.157], guitar_walk6_p5: [0.079], guitar_walk6_p7: [-0.014],
    guitar_walk6_p9: [0.256, -0.103], guitar_walk6_p11: [0.162], guitar_walk6_p13: [0.077], guitar_walk6_p15: [-0.018],
  };
  // Alan's 24-painting walk (the user's sheet, 23 Oct): drawn on the spot, the planted foot travels evenly, 0.66 of his
  // height a cycle (measured from the sheet), so every painting moves him the same distance; heels land on paintings 5 and 17
  S.WALK24 = Array.from({ length: 24 }, (_, i) => 'alan_w24_' + String(i).padStart(2, '0'));
  S.WALK24.forEach((f, i) => { const k = (i + 7) % 12; S.WALK_PLANT[f] = k ? [0.166 - k * 0.0276] : [0.166, -0.166]; });
  // the walk plan's step A (?walk=a and the walk lab): steady movement, even timing, a hard cut, the bob once per step
  S.WALK_A = { lock: 0, blend: 'cut', timing: 'even', bob: 'step' };
  // the same engine fix on the cycles in the game now (?walk=fix): steady movement, each painting held as long as its own
  // planted foot travels (those cycles' steps are uneven), cut half way through, the bob once per step
  S.WALK_FIX = { lock: 0, blend: 'cut', timing: 'foot', bob: 'step' };
  S.walkTiming = F => {
    const W = F.walk, P = S.WALK_PLANT;
    if (!W || !W.every(f => P[f])) { delete F.walkLen; delete F.walkSteps; return; }
    // the stride is the standing foot's travel over the whole cycle, shared evenly between the frames: timing each
    // frame by its own foot travel made contacts flash and passing frames hold, which read as skipping
    const len = W.map((f, i) => { const n = W[(i + 1) % W.length]; return Math.max(0.01, P[f][0] - (P[n].length > 1 ? P[n][1] : P[n][0])); });
    const even = len.reduce((a, b) => a + b, 0) / W.length;
    // with the planted foot locked (actor.js, window.WALK), each frame lasts as far as its own foot travels, so the next
    // frame's foot lands exactly where this one's stood; 'even' shares the stride out equally
    F.walkLen = ((window.WALK && window.WALK.timing) || 'foot') === 'foot' ? len : W.map(() => even);
    F.walkSteps = W.map((f, i) => (P[f].length > 1 ? i : -1)).filter(i => i >= 0); // a footstep as each heel lands
  };
  // Painted frames (js/sprites.js). Sprites face right unless flagged
  // facesLeft; the engine mirrors them. `scale` is relative body height.
  S.CHARS = {
    // Dona Ofélia Quintas, Prof. Bastos's neighbour (js/story/graca.js): she never leaves her doorway
    ofelia: { scale: 0.82, talkRest: [2, 4.5], talkGesture: [1.4, 2.6], frames: {
      idle: ['ofelia_idle'], talk: ['ofelia_talk'], poses: { peek: 'ofelia_peek', refuse: 'ofelia_refuse', listen: 'ofelia_listen', soft: 'ofelia_soft', give: 'ofelia_give' } } },
    alan: { scale: 1, talkRest: [2.5, 5.5], talkGesture: [1.2, 2.2], frames: { // (talkRest: he talks mostly standing, a gesture now and then)
      idle: ['alan_side', 'alan_idle2'], talk: ['alan_talk', 'alan_talk2'],
      // contact, down, passing, up on each foot: the original cycle, on its hand-tuned anchors (even steps)
      walk: ['alan_walkA', 'alan_walkDown', 'alan_pass', 'alan_walkUp', 'alan_walkB', 'alan_walkDown', 'alan_pass', 'alan_walkUp'],
      front: 'alan_front', frontWalk: ['alan_front_walk1', 'alan_front', 'alan_front_walk2', 'alan_front'],
      back: 'alan_back', backWalk: ['alan_back_walk1', 'alan_back', 'alan_back_walk2', 'alan_back'],
      poses: { pair_unbutton: 'pair_unbutton', pair_kiss: 'pair_kiss', pair_brow: 'pair_brow', button: 'alan_dress_final', undress1: 'alan_undress1', undress2: 'alan_undress2', undress3: 'alan_undress3', undress4: 'alan_undress4', jacket: 'alan_jacket', jump: 'alan_jump', undress1b: 'alan_undress1b', uboot: 'alan_undress_boot', ubelt: 'alan_undress_belt', fling: 'alan_fling', jwink: 'alan_jacket_wink', jgrin: 'alan_jacket_grin', hands: 'alan_hands', climb: 'alan_climb', undress2a: 'alan_undress2a', undress2b: 'alan_undress2b', unbutton: 'alan_undress_unbutton', ujeans: 'alan_undress_jeans', tdown: 'alan_trunks_down', tstep: 'alan_trunks_step', jcrouch: 'alan_jump_crouch', jrise: 'alan_jump_rise', jfall: 'alan_jump_fall', wsurface: 'alan_wash_surface', wash4: 'alan_wash4', wash5: 'alan_wash5', wash6: 'alan_wash6', tron: 'alan_trunks_on', drip: 'alan_drip', snap: 'alan_trunks_snap', dboot: 'alan_dress_boot', dfinal: 'alan_dress_final', swim: 'alan_swim', swim2: 'alan_swim2', swimwave: 'alan_swim_wave', wash1: 'alan_wash1', wash2: 'alan_wash2', wash3: 'alan_wash3', flirt: 'alan_flirt', wink: 'alan_wink', swoon: 'alan_swoon', fluster: 'alan_fluster', reach: 'alan_reach', read: 'alan_read', ring: 'alan_ring', pickup: 'alan_pickup', write: 'alan_write',
        drink: 'alan_drink', wring: 'alan_wring', wobble: 'alan_wobble', untie: 'alan_pull', pull: 'alan_pull', phone: 'alan_phone', cut: 'alan_cutpalm',
        ringReady: 'alan_ring_ready', strike: 'alan_strike', strikeLow: 'alan_strike_low', // (his blow with the clapper: S.swing, ch5.js)
        strikeTable: 'alan_strike_table', malletUp: 'alan_mallet_up', malletDown: 'alan_mallet_down' }, // (on the bench in Zé's cabin, ch4.js)
      sets: { lantern: { idle: 'alan_lantern', talk: ['alan_lantern'], walk: ['alan_lwalk1', 'alan_lantern', 'alan_lwalk2', 'alan_lantern'],
        // the lantern is painted only in the side views: with it he keeps to them (no front, back, turn or first-step frames, where it vanished)
        front: null, back: null, frontWalk: null, backWalk: null, walkStart: null, walkStop: null, viewTurn: null, turnLR: null } } } },
    ines: { scale: 0.93, frames: {
      idle: ['ines', 'ines_idle2'], talk: ['ines_talk', 'ines_talk2'], walk: ['ines_walk1', 'ines_walk2'],
      poses: { free: 'ines_free', steam: 'ines_steam', wrists: 'ines_wrists', block: 'ines_block', thrown: 'ines_thrown' },
      sets: {
        freed: { idle: ['ines_wrists'], talk: ['ines_wrists'] }, // (cut loose in the cistern: her book is up in the shop)
        tied: { idle: ['ines_tied', 'ines_tied_struggle'], talk: ['ines_tied_shout', 'ines_tied_struggle'] },
        lantern: { idle: 'ines_lantern', talk: ['ines_lantern_talk', 'ines_lantern'], walk: ['ines_lwalk1', 'ines_lwalk2'],
          front: null, back: null, frontWalk: null, backWalk: null, walkStart: null, walkStop: null, viewTurn: null, turnLR: null }, // (as Alan's: it's in her hand in the side views only)
        // out of the cistern's water, soaked, till the chapter ends (ch5.js S.throwInes); she only stands and floats in it
        wet: { idle: 'ines_wet', talk: ['ines_wet_talk', 'ines_wet'], poses: { float: 'ines_wet_float', climb: 'ines_wet_climb' },
          front: null, back: null, frontWalk: null, backWalk: null, walkStart: null, walkStop: null, viewTurn: null, turnLR: null },
      } } },
    rui: { scale: 0.96, frames: { idle: ['rui', 'rui_idle2', 'rui_idle3'], talk: ['rui_talk', 'rui_talk2'], walk: S.RUI_WALK || ['rui'], // never his coffee and eye-rubbing frames as steps
      front: 'rui_front', // (no cup in the frames below: at the gate he has no coffee)
      sets: { gate: { idle: 'rui_smoke', talk: ['rui_talk3', 'rui_smoke', 'rui_talk4'] }, coffee: { idle: 'rui_coffees', talk: 'rui_coffees' } } } },
    amalia: { scale: 0.9, frames: {
      idle: ['amalia', 'amalia_idle2'], talk: ['amalia_talk', 'amalia_idle2'], poses: { toast: 'amalia_toast' },
      sets: { sing: { idle: 'amalia_sing1', talk: ['amalia_sing1', 'amalia_sing2'] } } } },
    tomas: { scale: 0.95, frames: {
      idle: 'tomas', talk: 'tomas_talk', poses: { kneel: 'tomas_kneel' },
      loops: { sweep: { frames: ['tomas_sweepL', 'tomas_sweep', 'tomas_sweepR', 'tomas_sweep'], fps: 1.7 } } } },
    tomas_night: { scale: 0.95, frames: { idle: 'tomas_night', talk: 'tomas_night_talk2', poses: { kneel: 'tomas_kneel' },
      sets: { empty: { idle: 'tomas_night_empty', talk: ['tomas_night_empty'] }, pray: { idle: 'tomas_kneel', talk: ['tomas_kneel'] } } } }, // after he gives Alan his lantern
    lacerda: { scale: 1.0, frames: {
      idle: ['lacerda', 'lacerda_idle3'], talk: ['lacerda_talk', 'lacerda_talk3', 'lacerda_talk4'], front: 'lacerda_front',
      poses: { wind: 'lacerda_wind', warn: 'lacerda_talk2' }, // talks in the stance he stands in; the squarer finger-wag is a pose of its own
      walk: ['lacerda_walk1', 'lacerda_pass1', 'lacerda_walk2', 'lacerda_pass2'] }, frameStep: 0.17 }, // stride, passing, stride, passing: half a step per frame
    lacerda_robe: { scale: 1.02, frames: {
      idle: ['robe_idle', 'robe_idle2'], talk: ['robe_talk', 'robe_talk2', 'lacerda_robe', 'robe_talk3'], walk: ['robe_walk1', 'robe_pass1'],
      poses: { lunge: 'robe_lunge', terror: 'robe_terror', read: 'robe_read', kneel: 'robe_kneel', realise: 'robe_realise', command: 'robe_command', grab: 'robe_grab', surge: 'robe_surge' },
      sets: { read: { idle: 'robe_kneel', talk: ['robe_kneel'] }, race: { idle: 'robe_command', talk: ['robe_command'] } } } }, // race: the cistern, after the first note
    celeste: { scale: 0.93, frames: {
      idle: ['celeste', 'celeste_idle2'], talk: ['celeste_talk', 'celeste_talk2'], walk: ['celeste_walkA', 'celeste', 'celeste_walkB', 'celeste'],
      poses: { shout: 'celeste_shout' },
      sets: { wring: { idle: 'celeste_wring_full', talk: ['celeste_wring_full'] },
        basket: { idle: 'celeste_basket', talk: ['celeste_basket_talk', 'celeste_basket'] } } } },
    ze: { scale: 1.02, frames: {
      idle: 'ze', talk: ['ze_talk', 'ze_talk2'], walk: ['ze_walkA', 'ze', 'ze_walkB', 'ze'],
      poses: { burst: 'ze_burst', hammer: 'ze_hammer', toss: 'ze_toss', give: 'ze_give', // (the last four: listed so they load with the room)
        shove: 'ze_shove', brace: 'ze_brace', shout: 'ze_shout', // the cabin filling
        ze_suspenders: 'ze_suspenders', ze_bare: 'ze_bare' }, // (the braces come off before the sweater does)
      sets: { calm: { idle: 'ze', talk: ['ze_talk'] }, // once he believes Alan
         panic: { idle: 'ze_brace', talk: ['ze_shout'] }, // shut in with the water rising
         sit: { idle: 'ze_sit', talk: ['ze_sit', 'ze_talk'] } } } },
    abilio: { scale: 0.9, frames: {
      idle: ['abilio_idle2', 'abilio'], talk: ['abilio_shout1', 'abilio_shout2'], poses: { read: 'abilio_read_pad', point: 'abilio_point' } } },
    pessoa: { scale: 1, speed: 2.5, frames: {
      idle: ['pessoa_sleep', 'pessoa_sleep2'], walk: ['pessoa_walk1', 'pessoa_walk2'],
      poses: { sit: 'pessoa_sit', jump: 'pessoa_jump', eat: 'pessoa_eat' } }, idleHold: [2.2, 3.4], variantHold: [1.8, 2.6] },
  };

  // ---------------------------------------------------------------- items
  // what the shared engine asks the story (it reads these when it needs them): the items with a painted icon in
  // art/icons (fx.js), and who refuses an item with a line of their own (engine/input.js)
  window.PAINTED_ICONS = ['notebook', 'sketch', 'bunktile', 'coins', 'key', 'ledger', 'magnifier', 'ginja', 'matches', 'glass', 'holywater', 'coffee', 'file55',
    'fkey', 'bkey', 'bkey2', 'ckey', 'tidecard', 'vkey', 'tongue', 'tongue_wet', 'knife', 'sardine', 'lantern', 'brotherhood_charter', 'reserve_key', 'vasco_card', 'sanches_fragment', 'lyrics_sheet', 'sino_sheet', 'reel'];
  // on the last night the usual jokes don't fit (Inês is tied to a pillar): only the plainer ones
  let lastPlain = null;
  window.FAIL_POOL = verb => {
    if (F().ch < 5 || !['item', 'use'].includes(verb)) return null;
    const left = ['alan_fail_02', 'alan_fail_04', 'alan_fail_05', 'alan_fail_07'].filter(k => k !== lastPlain); return (lastPlain = left[Math.floor(Math.random() * left.length)]);
  };
  window.FAIL_BY_CHAR = { lacerda: 'alan_fail_lacerda_item', ze: 'alan_fail_ze_item', abilio: 'alan_fail_abilio_item', ines: 'alan_fail_ines_item', rui: 'alan_fail_rui_item', ofelia: 'ofelia_prop' };
  S.ITEMS = {
    notebook: { name: 'Notebook', read: async () => { await S.readNotebook(); const h = S.ch5Hint(); if (h) await say(h); },
      look: async () => { await S.readNotebook(); const h = S.ch5Hint(); await S.posed('write', () => say(h || (F().vasco_thursday ? 'alan_two_numbers' : 'alan_look_notebook'))); } },
    sketch: { name: 'Sketch of the tile', look: 'alan_look_sketch' },
    bunktile: { name: 'Blue tile', look: 'alan_look_bunktile', with: { tongue: () => S.breakTile(), sanches_fragment: () => say('alan_fragment_tile') } },
    coins: { name: () => F().coins === 1 ? 'One escudo coin' : `${F().coins || 0} escudo coins`, look: 'alan_look_coins' },
    key: { name: 'Small iron key', look: 'alan_look_key' },
    ledger: { name: () => F().genealogy_read ? "Grandfather's ledger (genealogy)" : F().decoded ? "Grandfather's ledger (decoded)" : "Grandfather's ledger",
      look: () => S.readLedger() },
    magnifier: { name: 'Magnifying glass', look: 'alan_look_magnifier' },
    ginja: { name: () => F().ginja === 2 ? 'Two ginjinhas' : 'A ginjinha', look: () => say(F().ginja === 2 ? 'alan_look_ginja' : 'alan_look_ginja_one') },
    matches: { name: 'Matches', look: 'alan_look_matches' },
    glass: { name: () => F().glassHoly ? 'Glass of holy water' : 'Empty ginjinha glass', icon: () => F().glassHoly ? 'holywater' : 'glass',
      look: () => say(F().glassHoly ? 'alan_look_holywater' : 'alan_look_glass') },
    coffee: { name: "Rui's coffee", look: 'alan_look_coffeecup' },
    file55: { name: 'Case file 55/114', look: () => S.readFile55() },
    fkey: { name: "Key to Ferreira's shop", look: 'alan_look_fkey' },
    tidecard: { name: "Ferreira's tide card", look: () => S.readTideCard() },
    vkey: { name: 'Vitrine key', look: 'alan_look_vkey' },
    bkey: { name: "Spare key: Prof. F. Bastos, Graça", look: 'alan_spare_bastos' },
    bkey2: { name: "Dona Ofélia's key: Prof. Bastos's door", look: 'alan_look_bkey2' },
    reel: { name: "The professor's last reel", look: 'alan_look_reel' },
    tongue: { name: () => F().blood ? 'Bell tongue (blooded)' : 'Bell tongue', icon: () => F().blood ? 'tongue_wet' : 'tongue',
      look: () => say(F().blood ? 'alan_look_tongue_wet' : 'alan_look_tongue') },
    knife: { name: "Zé's knife", look: 'alan_look_knife', with: { tongue: () => G.room && G.room.id === 'cistern' ? S.cutPalm() : say('alan_blood_later') } },
    sardine: { name: 'Sardine', look: 'alan_look_sardine' },
    lantern: { name: "Tomás's lantern", look: 'alan_look_lantern' },
  };

  // Everything carried can be looked at (the tab on its icon, or a right-click): what Alan thinks of it the first time,
  // and always a vague word about what it might be for, never anything he doesn't know yet. The papers open first.
  const USES = {
    notebook: () => S.ch5Hint() ? null : 'alan_use_notebook', sketch: () => F().knows_brotherhood ? 'alan_done_sketch' : 'alan_use_sketch', bunktile: 'alan_use_bunktile', coins: 'alan_use_coins',
    key: () => F().got_ledger ? 'alan_use_key2' : 'alan_use_key', magnifier: 'alan_use_magnifier', ginja: () => F().ginja === 2 ? 'alan_use_ginja' : 'alan_look_ginja_one',
    ledger: () => F().genealogy_read ? 'alan_use_ledger3' : F().decoded ? 'alan_use_ledger2' : F().stone_read ? 'alan_use_ledger' : 'alan_use_ledger0', matches: () => F().visited_ferreira ? 'alan_use_matches' : 'alan_use_matches0',
    glass: () => F().glassHoly ? 'alan_use_holywater' : F().ch >= 3 ? 'alan_use_glass' : 'alan_use_glass0', coffee: 'alan_use_coffee', file55: () => F().knows_1955_boy ? 'alan_done_file55' : 'alan_use_file55', fkey: 'alan_use_fkey',
    tidecard: () => F().ze_believes ? 'alan_done_tidecard' : F().genealogy_read ? 'alan_use_tidecard' : 'alan_use_tidecard0', vkey: () => F().twin_swapped ? 'alan_done_vkey' : 'alan_use_vkey', bkey: 'alan_use_bkey', bkey2: 'alan_use_bkey2', ckey: 'alan_use_ckey', reel: 'alan_use_reel', tongue: () => F().blood ? 'alan_use_tongue_wet' : 'alan_use_tongue',
    knife: () => F().finaleIntro ? 'alan_use_knife' : 'alan_use_knife0', sardine: 'alan_use_sardine', lantern: 'alan_use_lantern', brotherhood_charter: 'alan_use_charter',
    reserve_key: 'alan_toss_wait', vasco_card: 'alan_use_vasco_card', sanches_fragment: () => F().ch >= 5 ? 'alan_done_fragment' : F().genealogy_read ? 'alan_use_fragment' : 'alan_use_fragment0', twin: 'alan_use_twin', lyrics_sheet: 'alan_use_lyrics', sino_sheet: 'alan_use_sino',
  };
  const PAPERS = { ledger: () => S.readLedger(true), file55: () => S.readFile55(true), tidecard: () => S.readTideCard(true), brotherhood_charter: () => S.readCharter(true), lyrics_sheet: () => S.readLyrics(), sino_sheet: () => S.readSino() };
  // what matters to the person it is shown to; once it is out of date, their usual answer
  const shown = (when, id, fail) => () => say(when() ? id : fail);
  S.INES_ITEMS = { brotherhood_charter: 'ines_item_charter', sanches_fragment: 'ines_item_fragment', tidecard: shown(() => !F().ze_believes, 'ines_item_tidecard', 'alan_fail_ines_item'), file55: shown(() => !F().knows_1955_boy, 'ines_item_file55', 'alan_fail_ines_item') };
  S.VASCO_ITEMS = { brotherhood_charter: 'vasco_item_charter', sanches_fragment: 'vasco_item_fragment', notebook: shown(() => F().knows_twin && !G.has('twin') && !F().has_tongue, 'vasco_item_drawing', 'alan_fail_04') }; // (the drawing: the twin is in his reserve)
  S.inspectItems = function () { // (js/story/main.js, once every item is listed)
    for (const id in USES) {
      const it = S.ITEMS[id]; if (!it) continue;
      const look = it.look, use = USES[id]; it.inspect = PAPERS[id] || id === 'notebook' ? 'Read' : 'Look';
      it.look = async () => {
        const hint = typeof use === 'function' ? use() : use, seen = F().looked_at || (F().looked_at = []), k = id + ':' + hint;
        const again = seen.includes(k); if (!again) seen.push(k);
        if (again && PAPERS[id]) await PAPERS[id]();
        else if (id === 'notebook') { await S.readNotebook(); const h = S.ch5Hint(); if (h) await S.posed('write', () => say(h)); else if (!again) await S.posed('write', () => say(F().vasco_thursday ? 'alan_two_numbers' : 'alan_look_notebook')); }
        else if (!again && look && look !== hint) await (typeof look === 'function' ? look() : say(look));
        if (hint && !(hint === 'alan_look_ginja_one' && !again)) await say(hint);
      };
    }
  };

  // ---------------------------------------------------------------- helpers
  S.posed = async function (pose, fn) {
    const p = G.player; p.pose = p.visible ? pose : null;
    try { await fn(); } finally { p.pose = null; }
  };
  // small talk with background characters: one exchange, then a short repeat line
  S.chat = (flag, first, again) => () => F()[flag] ? say(...again) : (F()[flag] = true, say(...first));
  // Alan carries Tomás's lantern in hand from the hand-over until Inês takes it
  S.carry = () => {
    const p = G.player, want = G.has('lantern') && window.SPRITES.alan_lantern ? 'lantern' : null;
    if (p && p.set !== want && (!p.set || p.set === 'lantern')) p.set = want;
  };
  S.tideToday = () => { if (F().tide_today_said) return; F().tide_today_said = true; return say('alan_tide_today'); }; // (the clock, the wall and the card all lead to it: said once)
  // A question answered isn't offered again, in this talk or any later one (topics marked once; per room, kept in the save)
  { const dialog = G.dialog, key = t => (G.room ? G.room.id : '') + ':' + (t.line || t.label);
    G.dialog = topics => {
      const asked = F().asked_topics || (F().asked_topics = []);
      return dialog(topics.map(t => {
        if (!t.once) return t;
        const k = key(t), when = t.when, run = t.run;
        return Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(t),
          when: { value: () => !asked.includes(k) && (!when || when()), enumerable: true },
          run: { value: async () => { if (!asked.includes(k)) asked.push(k); if (run) await run(); }, enumerable: true } });
      }));
    }; }
  S.once = (flag, fn) => async (...a) => { if (F()[flag]) return; F()[flag] = true; await fn(...a); };
  // ★ jokes: Inês scores them when she's in the room, never with the same line twice in a game (the ones used are
  // kept in the save); the cat, the kettle and the counter only in the shop. Out of lines: an eye-roll, no words.
  const SCORES = [
    'ines_score_1', 'ines_score_2', 'ines_score_3', 'ines_score_4', 'ines_score_5', 'ines_score_6', 'ines_score_7', 'ines_score_8',
    'ines_score_9', 'ines_score_10', 'ines_score_11', 'ines_score_12', 'ines_score_13', 'ines_score_14', 'ines_score_15', 'ines_score_16',
    'ines_score_17', 'ines_score_18', 'ines_score_19', 'ines_score_20', 'ines_score_21', 'ines_score_22', 'ines_score_23', 'ines_score_24',
    'ines_score_25', 'ines_score_26', 'ines_score_27', 'ines_score_28', 'ines_score_29', 'ines_score_30', 'ines_score_31', 'ines_score_32',
    'ines_score_33', 'ines_score_34', 'ines_score_35', 'ines_score_36', 'ines_score_37', 'ines_score_38', 'ines_score_39', 'ines_score_40',
  ].filter(k => window.LINES[k]);
  const SHOP_SCORES = new Set(['ines_score_1', 'ines_score_9', 'ines_score_13', 'ines_score_24', 'ines_score_34', 'ines_score_40']); // the cat is only in the shop
  S.joke = async function (id) {
    await say(id);
    const ines = G.npc('ines');
    if (ines && ines.visible && !ines.set && Math.random() < 0.5) {
      const used = F().scores_used || (F().scores_used = []);
      const inShop = G.room && G.room.id === 'shop';
      const left = SCORES.filter(k => !used.includes(k) && (inShop || !SHOP_SCORES.has(k)));
      if (!left.length) { if (!ines.pose && ines.c.frames.poses && ines.c.frames.poses.eyeroll) { ines.pose = 'eyeroll'; await G.wait(window.FAST ? 20 : 1400); ines.pose = null; } return; }
      const k = left[Math.floor(Math.random() * left.length)];
      used.push(k); await say(k);
    }
  };
  S.give = (id, n) => { if (n != null) F()[id] = n; G.giveItem(id); };
  S.spendCoin = (n) => { F().coins = (F().coins || 0) - n; if (F().coins <= 0) G.takeItem('coins'); else G.renderInv(); };
  S.sfx = (...a) => Sound.sfx(...a);

  // chapter cards: title, narrator line, the clock, an autosave
  const CH = {
    1: ['CHAPTER I', 'The Fog', '11:00'], 2: ['CHAPTER II', 'The Unexplained Drawer', '13:30'], 3: ['CHAPTER III', 'The Weeping Stone', '15:30'],
    4: ['CHAPTER IV', "The Founders' Blood", '17:15'], 5: ['CHAPTER V', 'The Drowned Bell', '19:00'],
  };
  S.chapter = async function (n, line) {
    const E = window.Engine; if (E.chapterAhead) E.chapterAhead(n); // the chapter's art starts coming in while the paintings play
    // the paintings that close the chapter before (js/story/transitions.js); the last one stays up under the card
    const kept = n > 1 && S.transition ? await S.transition(n - 1) : false;
    if (E.chapterReady) await E.chapterReady(n, 30000); // and the card waits for it (user, 26 Dec: nothing arrives in the middle of a chapter); normally it is in already
    if (E.fullQuality) E.fullQuality();
    if (kept) G.wait(window.FAST ? 20 : 1100).then(() => G.endStill()); // gone while the card is fully up
    F().ch = n; F().clock = CH[n][2]; if (G.room) G.refreshNpcs(); // the cast changes with the chapter, even mid-room
    Sound.sfx('chapter_toll', 0.35); // a bell somewhere under the city, every chapter
    Sound.cue({ id: 'bell_motif', dur: 12, fade: 3 }, { sticky: true }); // the Bell motif's first 12 s, fading, then the room's music
    await G.card(CH[n][0], `${CH[n][1]}  ·  ${CH[n][2]}`, 3000);
    if (line) await G.say(line, { offscreen: true });
    G.autosave();
  };

  // ---------------------------------------------------------------- map
  // The rule (the user's): a place Alan has unlocked stays open all day, finished or not, until he comes to the quay (Chapter IV).
  // From there it is evening, and one way only: the quay, the boat, then the shop and the tavern, and the Carmo.
  S.dayOpen = () => (F().ch || 1) <= 4 && !F().cais_entered;
  const day = S.dayOpen;
  const carmoOpen = () => F().ch >= 5 ? !!(F().ledger_found && (F().rui_called || !F().ines_plan) && F().amalia_night) : day() && !!F().ch2_done;
  S.PINS = [
    { id: 'street', x: 1060, y: 330, text: 'Alfama · Livraria Sanches', open: () => F().ch >= 5 ? !carmoOpen() : day() }, // Chapter V: once the Carmo is open, nowhere else is
    { id: 'police', x: 560, y: 205, text: 'Polícia Judiciária', open: () => day() && !!F().heard_machine },
    { id: 'lavadouro', x: 1150, y: 415, text: 'Lavadouro do Alfama', open: () => day() && !!F().drawer_open },
    { id: 'ferreira', x: 600, y: 390, text: 'Relojoaria Ferreira · Baixa', open: () => day() && !!F().drawer_open && !!(G.has('fkey') || F().ferreira_open),
      // shown but locked until Teixeira brings the key round
      waiting: () => day() && F().drawer_open && !G.has('fkey') && !F().ferreira_open, waitText: 'Waiting for the key' },
    { id: 'convent', x: 262, y: 318, text: () => F().ch >= 5 ? 'Convento do Carmo · midnight' : 'Convento do Carmo', open: () => carmoOpen() },
    // one place on the map: the museum, through it the cloister and the casting pit, and from there the stair up the tower
    { id: 'se_museum', x: 828, y: 352, text: 'Sé de Lisboa', open: () => day() && !!(F().ines_plan || F().knows_twin || F().decoded) },
    { id: 'antiques', x: 410, y: 440, text: 'Antiguidades Lacerda · Chiado', open: () => day() && !!F().decoded && !!(F().chose_chiado || !F().decoded_v6) && S.knowsChiado() },
    { id: 'bastos', x: 1010, y: 190, text: 'Graça · Prof. Bastos', open: () => day() && !!F().bastos_known, go: () => S.bastosGo() }, // the street, the landing, the flat (js/story/graca.js)
    { id: 'cais', x: 250, y: 585, text: 'Cais do Sodré', open: () => (F().genealogy_read || F().ch3_done) && F().ch === 4 },
  ];

  // the map's "new" marker in Chapter III follows Inês's hints: Lacerda's case first, then Abílio at the Sé
  // where Lacerda's shop is, Alan has from its advertisement in the newspaper (or has been there: older saves)
  S.knowsChiado = () => { const f = F(); return !!(f.read_ad || f.lac_suit_seen || f.lac_greeted || f.tongue_sketched || f.has_tongue || f.ch > 3); };
  S.pinNext = () => {
    const f = F();
    if ((f.ch === 2 || f.ch === 3) && f.bastos_known && !f.bastos_done && !(f.ch === 3 && f.chose_chiado && !f.has_tongue)) return 'bastos'; // Prof. Bastos's flat
    if (f.ch !== 3) return null;
    if (f.chose_chiado && !f.has_tongue) {
      if (!f.tongue_sketched) return S.knowsChiado() ? 'antiques' : null;
      if (!f.knows_twin) return 'se_museum'; // (up the tower, through the museum and the cloister)
    }
    return null;
  };

  // something already done, tried again: three replies in turn (Chapter V, the short one)
  let doneN = 0;
  S.done = () => say(F().ch >= 5 ? 'alan_done_ch5' : 'alan_done_' + (doneN++ % 3 + 1));

  // Chapter V, before the cistern (Inês is gone, and with her the "What now?"): reading the notebook, Alan asks
  // himself what she'd say. Null in the cistern (she hints herself there) and before Chapter V.
  S.ch5Hint = function () {
    const f = F();
    if (f.ch < 5 || f.finaleIntro || f.won) return null;
    if (!f.ledger_found) return 'alan_ch5_hint_cat';
    if (!f.heard_msg3) return 'alan_ch5_hint_machine';
    if (!f.rui_called) return 'alan_ch5_hint_rui';
    if (S.vascoCallDue && S.vascoCallDue()) return 'alan_ch5_hint_vasco';
    if (!f.night_entered && !f.amalia_night) return 'alan_call_amalia_first';
    if (!f.night_entered) return 'alan_ch5_hint_carmo';
    if (!f.confessed) return 'alan_ch5_hint_tomas';
    return 'alan_ch5_hint_grate';
  };

  // ---------------------------------------------------------------- hints (Inês, "What now?")
  S.hint = function () {
    const f = F(), has = G.has;
    if (!f.heard_machine) return 'ines_hint_machine';
    if (!f.got_ledger) return !f.tinTaken ? 'ines_hint_key' : (f.lampOff ? 'ines_hint_desk2' : 'ines_hint_desk');
    if (!f.saw_list && !f.sketched_tile) return 'ines_hint_police';
    if (!f.sketched_tile && f.rui_out && !f.teixeira_wall) return 'ines_hint_guard'; // Teixeira guards the bag: charm him first
    if (!f.sketched_tile) return 'ines_hint_sketch';
    if (!f.knows_brotherhood) return 'ines_hint_show';
    if (f.ines_plan && !f.reserve_raided) {
      if (f.heist_done) return 'ines_hint_register';
      if (!f.se_visited) return 'ines_hint_se';
      if (!f.se_plan_on) return 'ines_hint_exhibits';
      if (!(f.dig_questions >= 3)) return 'ines_hint_dig';
      if (!f.lanyard_taken) return f.in_pit ? 'ines_hint_shirt' : 'ines_hint_lanyard';
      if (!f.key_tossed) return 'ines_hint_toss_2';
      return 'ines_hint_pit';
    }
    if (!f.heard_song) return f.askedSong ? 'ines_hint_song' : 'ines_hint_amalia';
    if (!f.drawer_open) return !f.askedDrawer ? 'ines_hint_1955' : (f.salt_seen ? 'ines_hint_drawer' : 'ines_hint_look');
    if (f.ch === 2 && f.drawer_open && !has('fkey') && !f.ferreira_open && !f.visit_cop) return 'ines_hint_teixeira_2'; // Rui will find a way to get the key to him
    if (!f.met_celeste || !f.tide_known) {
      if (f.visited_ferreira && !f.ferreira_lit) return has('matches') ? 'ines_hint_matches' : 'ines_hint_dark';
      if (!f.met_celeste) return f.visited_ferreira ? 'ines_hint_celeste' : 'ines_hint_threads';
      return f.ferreira_lit ? 'ines_hint_tide' : 'ines_hint_ferreira';
    }
    if (!f.knows_1955_boy) return 'ines_hint_file';
    // the clockmaker's lock: once tried, or once everything else in the chapter is done and the tide card it holds
    // is all that's missing (Ch. II can't end without it, and the convent stays shut till then)
    if (f.ch === 2 && !f.drawer_unlocked && !has('tidecard') && !f.tidecardTaken) return 'ines_hint_clocks';
    if (f.ch === 2 && !f.turnings_deduced) return f.lore_turnings ? 'ines_hint_paper_4' : 'ines_hint_river'; // the tide table on the notebook
    if (f.ch === 2 && f.heist_done && !f.knows_withdrawn && f.turnings_deduced) return 'ines_hint_rui_theft'; // B7: Rui's news about the Sé
    if (f.ch === 2 && S.bastosKeyHere && S.bastosKeyHere() && !f.bastos_done) return S.ofeliaWaits() ? 'ines_hint_ofelia_shop' : f.bastos_known || has('bkey') ? 'ines_hint_bastos' : 'ines_hint_spares'; // Prof. Bastos's flat
    if (!f.decoded && f.ch2_done && S.needBells && S.needBells()) return f.charter_shown ? 'ines_hint_bells2' : 'ines_hint_bells';
    if (!f.decoded) return f.stone_washed ? (f.stone_read ? 'ines_hint_wheel' : 'ines_hint_mag') : (f.ch2_done ? (f.saw_stone ? 'ines_hint_stone' : 'ines_hint_convent') : 'ines_hint_convent');
    // (once Alan has chosen the Chiado, the map marks Lacerda's first: the hint follows the same thread)
    if (!f.founder_order && !(f.chose_chiado && !f.has_tongue)) return 'ines_hint_order';
    if (!f.has_tongue) { // Lacerda's case -> Abílio reads the sketch -> Vasco lends the twin -> the swap
      if (!S.knowsChiado()) return 'ines_hint_ad';
      if (!f.tongue_sketched) return f.case_known ? 'ines_hint_see_case' : 'ines_hint_lacerda_shop'; // she can't know there's a case before anyone has seen the shop
      if (!f.knows_twin) return 'ines_hint_sketch_abilio';
      if (!has('twin')) return 'ines_hint_ask_vasco';
      return has('vkey') ? 'ines_hint_swap' : 'ines_hint_case';
    }
    if (f.ch === 3 && f.bastos_known && !f.bastos_done) return S.ofeliaWaits() ? 'ines_hint_ofelia_shop' : 'ines_hint_bastos'; // Prof. Bastos's flat (js/story/bastos.js)
    return 'ines_hint_ch3_done';
  };
  // The banker's lamp switched off: the painting has it lit, so dim the green
  // shade, put out the bright opal underside, and let the bulb die with a flicker.
  S.lampOut = function (g) {
    const k = S.lampOffAt ? (performance.now() - S.lampOffAt) / 1000 : 9;
    if (k < 0.45 && Math.sin(k * 60) > 0) return FX.glow(g, 171, 351, 50, '255,215,140', 0.25 * (1 - k / 0.45));
    g.save();
    g.beginPath();
    g.moveTo(136, 344); g.lineTo(139, 337); g.lineTo(147, 330); g.lineTo(194, 327); g.lineTo(200, 331); g.lineTo(207, 346); g.lineTo(176, 351); g.lineTo(140, 351);
    g.closePath();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(120,128,118)'; g.fill();
    g.globalCompositeOperation = 'source-over';
    const u = g.createLinearGradient(0, 346, 0, 353); u.addColorStop(0, 'rgba(46,40,28,0.95)'); u.addColorStop(1, 'rgba(30,24,16,0.9)');
    g.fillStyle = u; g.beginPath(); g.moveTo(141, 350); g.lineTo(206, 346.5); g.lineTo(190, 350.5); g.lineTo(177, 353.6); g.lineTo(150, 352.4); g.closePath(); g.fill();
    g.restore();
  };

  // ---------------------------------------------------------------- idle cigarette
  // Twenty seconds without input and Alan lights up (the engine runs it: Game.idleSmoke).
  // Never in a church (the Sé, the Carmo), and never mid-scene, posed or undressed.
  S.CHURCH = new Set(['se_museum', 'se_cloister', 'se_tower', 'se_store', 'convent', 'convent_night']);
  G.idleSmoke = {
    frames: { light: 'alan_smoke_light', inhale: 'alan_smoke_inhale', exhale: 'alan_smoke_exhale', hold: 'alan_smoke_hold' },
    // where the smoke comes from on each frame (sprite px): his mouth, the cigarette's lit tip
    points: {
      alan_smoke_light: { mouth: [127, 108], tip: [154, 117] },
      alan_smoke_inhale: { mouth: [130, 87], tip: [153, 88] },
      alan_smoke_exhale: { mouth: [139, 79], tip: [182, 252] },
      alan_smoke_hold: { mouth: [142, 85], tip: [170, 307] },
    },
    allowed: room => !(S.CHURCH.has(room.id) || room.church || /^se_/.test(room.id)),
  };
})();
