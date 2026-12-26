// Chapter I, the Sé: the museum ("Lisboa e o Mar, 1700–1755"), the cloister dig and
// the treasury reserve. Inês has seen the tile's seal on a sealed case in the reserve;
// the curator, Dr. Vasco Teles, wears its key round his neck. Alan keeps him busy in
// the Sanches casting pit while Inês borrows the Brotherhood's charter and register.
(function () {
  const { G, F, say, ROOMS, posed, joke, give, sfx } = window.S;
  const T = ms => G.wait(window.FAST ? 20 : ms);

  S.CHARS.vasco = { scale: 1.0, frames: {
    idle: ['vasco', 'vasco_idle2', 'vasco_idle3'], talk: ['vasco_talk', 'vasco_talk2', 'vasco_talk3'], walk: ['vasco_walk1', 'vasco_pass1', 'vasco_walk2', 'vasco_pass2'],
    poses: { kneel: 'vasco_kneel', climb: 'vasco_climb', trowel: 'vasco_trowel', coffee: 'vasco_coffee',
      fluster: 'vasco_fluster', laugh: 'vasco_laugh', sheepish: 'vasco_idle3', find: 'vasco_find', give: 'vasco_give',
      kneeltalk: 'vasco_kneel_talk', sit: 'vasco_sit' }, front: 'vasco_front', back: 'vasco_back' } };
  S.CHARS.vasco.seatedFrames = /^vasco_(kneel|kneel_talk|kneel_down|kneel_look|kneel_lookup|sit|act_trowel_[ab]|act_brush_[ab])$/; // these sway from the knees / the seat
  if (window.SPRITES.vasco_pass1) S.CHARS.vasco.frameStep = 0.085; else S.CHARS.vasco.frames.walk = ['vasco_walk1', 'vasco_walk2'];
  // the walk on both legs, in the order the user set on the Walk Cycle Bench (19 Oct): passN plays twice
  const VW = ['vasco_walk_upN', 'vasco_walk_passN', 'vasco_walk_far', 'vasco_walk_passF', 'vasco_walk2', 'vasco_pass1', 'vasco_walk_passN'];
  if (VW.every(k => window.SPRITES[k])) S.CHARS.vasco.frames.walk = VW;
  // his full range: every frame below is optional, only painted ones are used (as in ines.js)
  {
    const has = k => !!window.SPRITES[k], VF = S.CHARS.vasco.frames, VP = VF.poses;
    const more = (key, list) => { for (const k of list) if (has(k) && !VF[key].includes(k)) VF[key].push(k); };
    more('idle', ['vasco_idle4']); more('talk', ['vasco_talk4', 'vasco_talk_count']);
    const walk4 = (a, b, c, d) => [a, b, c, d].every(has) ? [a, b, c, d] : null;
    const fw = walk4('vasco_front_walk1', 'vasco_front', 'vasco_front_walk2', 'vasco_front'), bw = walk4('vasco_back_walk1', 'vasco_back', 'vasco_back_walk2', 'vasco_back');
    if (fw && bw) { VF.frontWalk = fw; VF.backWalk = bw; }
    for (const k of ['delight', 'tender', 'deflate', 'worried', 'scandalised', 'amused', 'stern', 'hopeful']) if (has('vasco_' + k)) VP[k] = 'vasco_' + k;
    // whatever he holds stays in his hand while he talks: the trowel (Thursday), the coffee, the clapper; kneeling, he talks kneeling
    VF.sets = VF.sets || {};
    const held = (k, idle, talk) => { if (has(idle) && has(talk)) VF.sets[k] = { idle: [idle], talk: [talk, idle] }; };
    held('trowel', 'vasco_trowel', 'vasco_trowel_talk'); held('coffee', 'vasco_coffee', 'vasco_coffee_talk');
    held('clapper', 'vasco_clapper_hold', 'vasco_clapper_talk'); held('kneel', 'vasco_kneel', 'vasco_kneel_talk');
    // the story's moments (se.js below), and pointing while he talks
    for (const k of ['crouch', 'kneel_look', 'kneel_lookup', 'stepback', 'callup', 'keys', 'back_unlock', 'back_read', 'clapper_lift',
      'clapper_give', 'coffee_sip', 'stand_up', 'hand_out']) if (has('vasco_' + k)) VP[k] = 'vasco_' + k;
    if (has('vasco_talk_point')) VP.point = 'vasco_talk_point';
    // kneeling down and getting up are one painted run, from whatever he is standing in to whatever he does on his knees
    const DOWN = [1, 2, 3, 4, 5, 6, 7].map(i => 'a0' + i).concat([1, 2, 3, 4, 5, 6].map(i => 'b0' + i)).map(i => 'vasco_lu_vasco_kneel_down_run_' + i);
    if (DOWN.every(has)) {
      VF.inbetween = VF.inbetween || {}; VF.ibFps = VF.ibFps || {};
      for (const a of ['', '_idle2', '_idle3', '_talk', '_talk2', '_talk3', '_talk4', '_talk_count', '_talk_point', '_fluster', '_delight', '_tender', '_deflate', '_worried', '_scandalised', '_amused', '_stern', '_hopeful', '_laugh', '_find'].map(k => 'vasco' + k))
        for (const b of ['vasco_kneel_down', 'vasco_kneel', 'vasco_kneel_talk', 'vasco_kneel_look', 'vasco_kneel_lookup', 'vasco_act_trowel_a', 'vasco_act_trowel_b', 'vasco_act_brush_a', 'vasco_act_brush_b'])
          if (has(a) && has(b)) { VF.inbetween[a + '>' + b] = DOWN; VF.ibFps[a + '>' + b] = 20; }
    }
  }
  // his tells: the collar when he's flattered, the hand over the mouth when he's nervous
  const VPOSE = { fluster: ['vasco_lanyard', 'vasco_much_1', 'vasco_much_2', 'vasco_much_4', 'vasco_flustered', 'vasco_kiss'],
    laugh: ['vasco_much_3', 'vasco_much_5', 'vasco_stall'],
    sheepish: ['vasco_hello', 'vasco_little_2', 'vasco_cameo', 'vasco_thursday_then'],
    find: ['vasco_busy', 'vasco_coins', 'vasco_fragment'], give: ['vasco_card'], // (vasco_tag, vasco_store_loan: their own frames, in the scene)
    // the painted moods, where they exist (they override the stand-ins above)
    delight: ['vasco_pit', 'vasco_bottom', 'vasco_layers', 'vasco_marks'],
    tender: ['vasco_quiet', 'vasco_sleep', 'vasco_dirt', 'vasco_collar'],
    deflate: ['vasco_little_1', 'vasco_little_3', 'vasco_little_4', 'vasco_little_5'],
    worried: ['vasco_fall'],
    scandalised: ['vasco_much_3'],
    amused: ['vasco_flirt_2', 'vasco_flirt_4', 'vasco_closed', 'vasco_loan'],
    hopeful: ['vasco_cameo', 'vasco_thursday_then', 'vasco_thursday_truth', 'vasco_thu_down', 'vasco_after_2'] };
  // the twin and the reserve (Chapter III), and Thursday's debt
  Object.assign(VPOSE, { deflate: VPOSE.deflate.concat(['vasco_hook', 'vasco_thu_pause', 'vasco_not_here']),
    tender: VPOSE.tender.concat(['vasco_forgive', 'vasco_thu_catalogue', 'vasco_love_1', 'vasco_love_2']),
    worried: VPOSE.worried.concat(['vasco_what']), laugh: VPOSE.laugh.concat(['vasco_love_tie', 'vasco_after_1']) });
  // the heist (Chapter I): the shirt, the stall
  Object.assign(VPOSE, { fluster: VPOSE.fluster.concat(['vasco_shirt_1', 'vasco_shirt_3', 'vasco_lookup']),
    laugh: VPOSE.laugh.concat(['vasco_warm_1', 'vasco_warm_4']), delight: VPOSE.delight.concat(['vasco_warm_2']),
    tender: VPOSE.tender.concat(['vasco_warm_3', 'vasco_collar_2']), sheepish: VPOSE.sheepish.concat(['vasco_why', 'vasco_rescue']),
    deflate: VPOSE.deflate.concat(['vasco_cool_1', 'vasco_cool_3', 'vasco_sus_3', 'vasco_hook_2']), amused: VPOSE.amused.concat(['vasco_hook_3', 'vasco_liar']) });
  // stepping back, and looking up at the arcade (the pit game), where those are painted (they override the moods above)
  Object.assign(VPOSE, { stepback: ['vasco_little_3', 'vasco_cool_1', 'vasco_cool_3', 'vasco_not_here'], callup: ['vasco_sus_3'] });
  for (const k of ['stepback', 'callup']) for (const other of Object.keys(VPOSE)) if (other !== k) VPOSE[other] = VPOSE[other].filter(id => !VPOSE[k].includes(id) || !window.SPRITES['vasco_' + k]);
  // (his painted laugh has a hand over the mouth: whatever he says laughing, he says in the open one, so the lips can move)
  VPOSE.amused = VPOSE.amused.concat(VPOSE.laugh); VPOSE.laugh = [];
  for (const [pose, ids] of Object.entries(VPOSE)) if (S.CHARS.vasco.frames.poses[pose]) ids.forEach(id => { S.LINE_POSE[id] = ['vasco', pose]; });
  // his face answers Alan's lines while he's in the scene (the mood each one gets; others, now and then, a smile)
  const VREACT = { alan_vasco_hello: 'amused', alan_relation: 'laugh', alan_romantic: 'tender', alan_vasco_flirt: 'fluster', alan_flirt_2: 'amused', alan_flirt_3: 'fluster', alan_flirt_4: 'amused', alan_bottom: 'scandalised',
    alan_close: 'fluster', alan_thursday: 'delight',
    alan_fine: 'worried', alan_cameo: 'delight', alan_romans: 'tender', alan_wait: 'hopeful', alan_documents: 'amused', alan_pit_ladder: 'fluster',
    alan_ask_pit: 'delight', alan_ask_marks: 'delight', alan_ask_frags: 'delight', alan_layers: 'laugh', alan_toss_ines: 'worried', alan_shirt_ask: 'fluster', alan_coins_2: 'delight', alan_why_dig: 'tender', alan_quiet_2: 'laugh', alan_collar_3: 'tender',
    alan_ask_vasco_twin: 'worried', alan_vasco_sorry: 'deflate', alan_vasco_clapper: 'worried', alan_owe_one: 'tender', gag_alan_withhold: 'stern',
    alan_thu_truth: 'worried', alan_thu_return: 'delight', alan_thu_owe: 'hopeful', alan_love_1: 'tender',
    alan_vasco_sorry_2: 'deflate', alan_withhold_2: 'tender', alan_vcall_2: 'worried', alan_vcall_4: 'tender' };
  const ASIDE = /^alan_(stall_rule|toss_ines|collar_2|pit_slip)$/; // (said to himself or to Inês, or with his hands on Vasco's collar)
  const vreact = function (id) {
    if (!/^(alan_|gag_alan_)/.test(id) || ASIDE.test(id)) return null;
    const a = G.npc('vasco'), P = S.CHARS.vasco.frames.poses;
    if (!a || !a.visible || a.set || a.walking || (a.pose && !String(a.pose).startsWith('act_')) || a.talking || !G.player || !G.player.visible) return null; // (a job in the pit gives way)
    let k = VREACT[id] || (/_much$/.test(id) ? 'scandalised' : /_little$/.test(id) ? 'deflate' : null);
    if (!k && Math.random() < 0.4) k = ['amused', 'tender', 'amused', 'delight'][Math.floor(Math.random() * 4)];
    if (!k || !P[k]) return null;
    a.pose = k;
    return () => { if (a.pose === k) a.pose = null; };
  };
  (S.listeners || (S.listeners = [])).push(vreact);
  S.CHARS.alan.frames.poses.coffees = 'alan_coffees'; // Thursday morning: two coffees
  S.CHARS.alan.frames.sets = Object.assign({ coffees: { idle: 'alan_coffees', talk: ['alan_coffees'] } }, S.CHARS.alan.frames.sets); // + walk, once approved
  // the heist: Alan's underarm toss (wind-up, release), Inês's catch, Vasco reading with his head down
  if (window.SPRITES.alan_throw1) S.CHARS.alan.frames.poses.throw1 = 'alan_throw1';
  if (window.SPRITES.alan_throw2) S.CHARS.alan.frames.poses.throw2 = 'alan_throw2';
  if (window.SPRITES.ines_catch) S.CHARS.ines.frames.poses.catch = 'ines_catch';
  if (window.SPRITES.vasco_kneel_down) S.CHARS.vasco.frames.poses.kneeldown = 'vasco_kneel_down';
  // Alan and Vasco painted together (Alan left, Vasco right): played as Alan's pose with Vasco hidden.
  // The painting stands on Alan's feet; Vasco's painted feet land where Vasco stood (S.pairIn / S.pairOut)
  ['catch', 'shirt', 'collar', 'thumb', 'kneel', 'kiss', 'card', 'fragment', 'coffee', 'ladder', 'clapper', 'shelf', 'tie', 'after'].forEach(k => { S.CHARS.alan.frames.poses['pair_vasco_' + k] = 'pair_vasco_' + k; });
  // (a cut: under a fade to black, or a scene that has just placed the two of them)
  S.vpair = function (k) {
    const key = 'pair_vasco_' + k, p = G.player, v = G.npc('vasco');
    if (!window.SPRITES[key] || !v || !v.visible) return null;
    const keep = { pd: p.dir, vp: v.pose }, at = S.pairSpot(key, v.x, v.y);
    p.x = at.x; p.y = at.y; p.dir = 'e'; p.pose = key; p.pairWho = v.id; v.visible = false; window.Engine.want && window.Engine.want('spr:' + key, true);
    return () => {
      const o = S.pairPartnerAt(key);
      v.x = o.x;
      v.y = o.y;
      p.pose = null;
      p.pairWho = null;
      p.dir = Math.abs(v.x - p.x) > 20 ? (v.x > p.x ? 'e' : 'w') : keep.pd; // facing him
      v.visible = true;
      v.pose = keep.vp;
    };
  };
  // Alan steps into the pair (Vasco keeps his place), and out again where the painting left them
  // (opts.out: S.pairOut's own, {kept, pose})
  S.withPair = async function (k, fn, opts) {
    const key = 'pair_vasco_' + k, v = G.npc('vasco'), keep = { pd: G.player.dir, vp: v && v.pose };
    if (!window.SPRITES[key] || !v || !v.visible || !await S.pairIn(v, key, opts)) return fn();
    try { await fn(); } finally { await S.pairOut(v, opts && opts.out); v.pose = keep.vp; } // (out facing him, where the painting left him)
  };
  // The pit: the slip, the fall, the catch and the turn, the hands at the shirt and at the collar (handoff 161). Each is a film of
  // the two of them, from one painting to the next (art/review/pit_fall), cut into pictures as they stand in the pit (the
  // rim's edge is already in them: pitStage leaves them be). Out of the shirt and the collar goes the same way back; out of
  // the catch he finds his feet and turns to Vasco. _nk: the same pictures with the key off its cord.
  const VRUN = (name, n, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => 'alan_lu_vasco_' + name + '_a' + String(from + i).padStart(2, '0')).filter(k => window.SPRITES[k]);
  const FILM = n => Object.keys(window.SPRITES).filter(k => k.startsWith('alan_lu_vasco_' + n + '_f')).sort();
  const nk = seq => seq.map(k => { const q = k.replace(/_f(\d+)$/, '_nk_f$1'); return window.SPRITES[q] ? q : k; });
  const AF = S.CHARS.alan.frames; AF.pairRunIn = AF.pairRunIn || {}; AF.pairRunFps = AF.pairRunFps || {}; AF.pairCut = AF.pairCut || {};
  AF.pairCut.pair_vasco_card = 1; // (the card: they already stand where it is passed, so neither of them fades)
  const RUNS = { // [in, out (S.pairOut plays it backwards)]
    shirt: [FILM('shirt'), nk(FILM('shirt'))], collar: [nk(FILM('collar')), FILM('collar')],
    catch: [FILM('slip').concat(FILM('fall'), FILM('land')), FILM('turn').reverse()] };
  // (in the frames table only while they play: whatever stands there is loaded in every room Alan is in)
  const runPair = (k, out) => { const key = 'pair_vasco_' + k, r = RUNS[k][out ? 1 : 0]; if (r.length) { AF.pairRunIn[key] = r; AF.pairRunFps['in:' + key] = k === 'catch' ? 30 : 18; AF.pairCut[key] = 1; } };
  // the two of them in their plain standing, as in the films' first and last pictures: ms > 0 waits until they are, and nothing dissolves
  const plain = async ms => {
    const two = [G.player, G.npc('vasco')].filter(Boolean), base = a => [].concat([].concat(a.c.frames.idle)[0])[0];
    for (const a of two) { if (a.idleIdx) a.crossFade(0.3); a.idleIdx = 0; a.idleT = 4; }
    if (window.FAST || !ms) return;
    await T(ms);
    for (let i = 0; i < 80 && two.some(a => a.visible && (a.cur !== base(a) || (a.prev && a.fadeT > 0))); i++) await T(33);
  };
  const runDone = k => { delete AF.pairRunIn['pair_vasco_' + k]; };
  // one of the two at his buttons: Alan comes to where he stands in the film's first and last pictures, and is left there
  const FILM_X = 76;
  const pitPair = async (k, fn) => {
    const p = G.player, v = G.npc('vasco'), films = runLoad([k]); if (films) await Promise.race([films, T(4000)]);
    if (v && !window.FAST) { if (Math.abs(p.x - v.x + FILM_X) > 3) await p.walkTo(v.x - FILM_X, PIT_RIM); p.dir = 'e'; v.dir = 'w'; }
    runPair(k); await plain(240);
    await S.withPair(k, fn, { walk: false });
    if (v) p.x = v.x - FILM_X;
    runDone(k); await plain(240);
  };
  const runLoad = ks => window.Engine.ensure && !window.FAST ? window.Engine.ensure([].concat(...ks.map(k => [...new Set(RUNS[k][0].concat(RUNS[k][1], 'pair_vasco_' + k))])).map(k => 'spr:' + k)) : null;
  // The kiss in the reserve (handoff 160): his hand comes up to Alan's cheek and rests there, he steps in, foreheads
  // together (pair_vasco_brow: they talk in it); then the lean into the kiss
  const BROW = VRUN('brow_in', 14), LEAN = VRUN('lean', 6);
  if (BROW.length === 14 && LEAN.length) {
    AF.pairRunIn.pair_vasco_brow = BROW.slice(0, 7).concat(Array(9).fill(BROW[7]), BROW.slice(8), [BROW[13]]);
    AF.pairRunFps['in:pair_vasco_brow'] = 12; AF.pairCut.pair_vasco_brow = 1;
    (AF.pairRun = AF.pairRun || {})['pair_vasco_brow>pair_vasco_kiss'] = LEAN; AF.pairRunFps['pair_vasco_brow>pair_vasco_kiss'] = 10; AF.pairCut['pair_vasco_brow>pair_vasco_kiss'] = 1;
  }
  // While the reserve key is in Alan's pocket the cord hangs round Vasco's neck with an empty clip: the same paintings of
  // him with the key taken off (art/sprites/<frame>_nk.webp), put in their place by the room, and taken out again.
  const NK = ['vasco', 'vasco_act_brush_a', 'vasco_act_brush_b', 'vasco_act_trowel_a', 'vasco_act_trowel_b', 'vasco_amused', 'vasco_callup', 'vasco_crouch', 'vasco_deflate', 'vasco_delight', 'vasco_find', 'vasco_fluster', 'vasco_front', 'vasco_give', 'vasco_idle2', 'vasco_idle3', 'vasco_kneel', 'vasco_kneel_down', 'vasco_kneel_look', 'vasco_kneel_lookup', 'vasco_kneel_talk', 'vasco_laugh', 'vasco_lu_vasco_kneel_down_run_a01', 'vasco_lu_vasco_kneel_down_run_a02', 'vasco_lu_vasco_kneel_down_run_a03', 'vasco_lu_vasco_kneel_down_run_a04', 'vasco_lu_vasco_kneel_down_run_a05', 'vasco_lu_vasco_kneel_down_run_a06', 'vasco_lu_vasco_kneel_down_run_a07', 'vasco_lu_vasco_kneel_down_run_b01', 'vasco_lu_vasco_kneel_down_run_b02', 'vasco_lu_vasco_kneel_down_run_b03', 'vasco_lu_vasco_kneel_down_run_b04', 'vasco_lu_vasco_kneel_down_run_b05', 'vasco_lu_vasco_kneel_down_run_b06', 'vasco_pass1', 'vasco_pass2', 'vasco_scandalised', 'vasco_stern', 'vasco_talk', 'vasco_talk2', 'vasco_talk3', 'vasco_talk4', 'vasco_talk_count', 'vasco_talk_point', 'vasco_tender', 'vasco_trowel', 'vasco_trowel_talk', 'vasco_walk1', 'vasco_walk2', 'vasco_walk_far', 'vasco_walk_passF', 'vasco_walk_passN', 'vasco_walk_preF', 'vasco_walk_upN', 'vasco_worried'], NKI = {};
  S.keyOff = () => F().key_off != null ? !!F().key_off : !!(F().lanyard_taken && !F().key_returned); // (key_off: in the save; a save from before it goes by the other two)
  const keyWarm = () => { for (const n of NK) { const c = NKI[n] || (NKI[n] = {}); if (!c.im) { c.im = new Image(); c.im.src = 'art/sprites/' + n + '_nk.webp'; } } };
  try { const f = JSON.parse(window.Engine.newestSave() || '{}').flags || {}; if (f.key_off) keyWarm(); } catch (e) { /* no storage */ } // (Continue in the middle of it: they are there in time)
  const keyTick = () => {
    const E = window.Engine, off = S.keyOff();
    if (off || F().in_pit) keyWarm();
    for (const n in NKI) {
      const c = NKI[n], k = 'spr:' + n, im = E.IMG[k]; if (!im) continue;
      if (off && im !== c.im && c.im.complete && c.im.naturalWidth) { c.base = im; E.IMG[k] = c.im; }
      else if (!off && im === c.im) E.IMG[k] = c.base;
    }
    if (!off && !F().in_pit) for (const n in NKI) delete NKI[n]; // (both of them out, the key back: their memory is free again)
  };
  // the two of them sitting on the ladder / kneeling in the pit sway from the seat, not the feet
  if (!S.CHARS.alan.seatedFrames) S.CHARS.alan.seatedFrames = /^pair_vasco_(ladder|kneel|after)$/; // (after: on the store floor)
  S.CHARS.alan.frames.poses.pair_vasco_shirtless = 'pair_vasco_shirtless'; // the two of them, shirts off (not yet placed in a scene)
  if (window.SPRITES.ines_plaque) S.CHARS.ines.frames.poses.plaque = 'ines_plaque';

  // Inês is at the Sé from the plan until she has the register; the shop is empty meanwhile
  const inesAtSe = () => F().ines_plan && !F().heist_done && F().ch === 1;
  S.inesAtSe = inesAtSe;
  // Vasco keeps digging all of Chapter I; in Chapter III he's back in the cloister once, hoping
  // (and, once Abílio has told Alan about the twin, he's there to be asked for it)
  const vascoHere = () => F().ch <= 1 || (F().ch === 3 && (F().vasco_thursday || F().knows_twin)) || F().thursday;

  // Alan's notebook: lore entries collect as they're learned (the page itself is in docs.js)
  S.lore = function (key) {
    const L = F().lore || (F().lore = []);
    if (L.includes(key)) return;
    L.push(key); G.toast('Notebook updated'); sfx('page');
  };
  S.loreOrder = () => { if (F().founder_order && F().heard_bells) S.lore('order'); };

  // ---------------------------------------------------------------- the exhibits
  // all six are part of the plan: Inês sends him out to the cloister once they have looked at every one
  const EXHIBITS = {
    panorama: { need: true, lines: ['ines_panorama', 'alan_panorama'] },
    gold: { need: true, lines: ['ines_gold', 'alan_gold'] },
    exvoto: { need: true, lines: ['ines_exvoto', 'alan_exvoto'] },
    alminhas: { need: true, lines: ['ines_nograve', 'ines_saudade', 'alan_saudade'] },
    htm: { need: true, lines: ['ines_htm', 'alan_htm'] },
    engraving: { need: true, lines: ['ines_1755', 'alan_1755'] },
  };
  S.exhibit = async function (id) {
    const ex = EXHIBITS[id], seen = F().se_seen || (F().se_seen = {});
    const ines = G.npc('ines');
    // without Inês to explain, Alan only has his half of it (and where his half answers hers, a version that quotes her)
    const SOLO = { alan_gold: 'alan_gold_solo', alan_saudade: 'alan_saudade_solo' };
    const lines = ines && ines.visible ? ex.lines : ex.lines.filter(l => l.startsWith('alan_')).map(l => SOLO[l] || l);
    // Alan goes up to the exhibit, and she comes over to it too rather than lecturing him from across the room
    const spot = (G.room.hotspots || []).find(h => h.at && /S\.exhibit\('(\w+)'\)/.exec(String(h.look)) && RegExp.$1 === id), p = G.player;
    if (spot && p.visible && !window.FAST && Math.hypot(spot.at[0] - p.x, spot.at[1] - p.y) > 90) { await p.walkTo(spot.at[0], spot.at[1]); p.dir = spot.face || p.dir; }
    if (ines && ines.visible && !ines.pose && !window.FAST && (Math.abs(ines.x - p.x) > 260 || Math.abs(ines.x - p.x) < 120)) { const sd = ines.x < p.x ? -1 : 1; await ines.walkTo(p.x + sd * 150, Math.max(620, Math.min(700, p.y + 4))); }
    if (ines && ines.visible) { ines.dir = ines.x < G.player.x ? 'e' : 'w'; if (window.SPRITES.ines_plaque) ines.pose = 'plaque'; }
    try { await say(...lines); } finally { if (ines) ines.pose = null; }
    if (ex.need && !seen[id]) { seen[id] = true; F().se_exhibits = Object.keys(EXHIBITS).filter(k => EXHIBITS[k].need && seen[k]).length; }
    // the last of them: she sends him out to the cloister
    if (F().se_exhibits >= NEED_EX && !F().se_plan_on && ines && ines.visible) await S.inesGo();
  };
  const NEED_EX = Object.values(EXHIBITS).filter(e => e.need).length;

  // on arrival Inês lays out the whole plan: the reserve, why the exhibits, how they get the key
  const PLAN = ['ines_plan_se_1', 'ines_plan_se_2', 'ines_plan_se_3'];
  S.inesPlan = async function () { F().se_plan_heard = true; await say(...PLAN); await joke('alan_plan_se'); };
  S.inesGo = async function () { F().se_plan_on = true; await say('ines_go'); await joke('alan_go'); };
  S.talkInesSe = async function () {
    if (!F().se_plan_heard) return S.inesPlan();
    if (F().se_exhibits >= NEED_EX && !F().se_plan_on) return S.inesGo();
    await G.dialog([
      { line: 'alan_ask_ines_se_now', run: () => say(S.hint()) },
      { line: 'alan_ask_ines_plan', once: true, run: () => say(...PLAN) },
      { line: 'alan_ask_ines_vasco', once: true, run: () => say('ines_vasco') },
      { label: 'Goodbye.', bye: true, run: () => say('ines_bye_se2') }, // she came with him: no minding the shop here
    ]);
  };

  // ================================================================ THE MUSEUM
  ROOMS.se_museum = {
    name: 'Sé de Lisboa · museum', bg: 'se_museum', music: 'se_exhibition', ambience: 'museum', acoustic: 'convent', floor: 'stone',
    // in front of the guard's chair and off the foot of the left stanchion
    walk: [[0, 680], [66, 676], [70, 648], [440, 608], [800, 610], [1000, 603], [1015, 616], [1160, 616], [1175, 602], [1280, 610], [1280, 716], [0, 716]],
    occluders: [{ y: 670, polys: [[[24, 500], [46, 500], [48, 516], [41, 524], [41, 648], [62, 660], [63, 672], [4, 672], [6, 660], [29, 648], [29, 524], [22, 516]]] }], // the left stanchion, knob to foot
    scale: [600, 300, 716, 365],
    light: { ambient: 'rgb(214,208,200)', base: 0.86, rim: 'rgba(255,236,205,0.16)', rimSide: 1 },
    lights: [
      { x: 600, y: 200, rgb: '236,238,242', power: 0.26, reach: 1100, rim: 0.4, shadow: 0.45, floor: [600, 560], height: 800 },
      { x: 1210, y: 300, rgb: '255,246,225', power: 0.3, reach: 900, rim: 0.6, shadow: 0.4, floor: [1150, 600], height: 500 }, // daylight from the cloister
      { x: 840, y: 410, rgb: '255,214,150', kind: 'steady', glow: 60, ga: 0.2, power: 0.14, reach: 380, shadow: false }, // the desk lamp
    ],
    entries: { default: [90, 680, 'e'], map: [90, 680, 'e'], se_cloister: [1180, 650, 'w'] },
    anim(g, t) { FX.motes(g, t, 300, 140, 700, 400, 26, '240,234,222'); FX.shaft(g, [[574, 70], [630, 70], [700, 640], [520, 640]], '240,236,226', 0.04, 0.3); }, // and light from the lancet window
    animBack(g, t) { if (F().ch >= 5) { FX.dapple(g, t, [1172, 440, 108, 150], 8, 0.1); FX.sway(g, G.bgImage(), [1185, 383, 95, 47], t, 0.6, 0, true); } }, // the cloister garden through the arch: leaf shadows, the bushes stirring
    layers: [{ img: 'museum_arch_fog', x: 1160, y: 85, k: 0.5, when: () => F().ch < 5 }], // the cloister in the fog, as it is when he walks into it
    npcs: [
      { id: 'ines', x: 520, y: 640, dir: 'e', name: 'Inês', when: () => inesAtSe() && !F().se_plan_on, look: 'narr_look_ines', talk: () => S.talkInesSe(),
        items: { ...S.INES_ITEMS, any: 'alan_fail_ines_item' } },
    ],
    ambient: [
      { id: 'npc_guard', name: 'Museum guard', frames: ['npc_guard', 'npc_guard_b'], x: 1090, y: 605, h: 230, look: 'alan_npc_guard', idleHold: [6, 12], variantHold: [3, 6] },
    ],
    hotspots: [
      { name: 'Panorama of Lisbon, 1700', rect: [0, 118, 332, 254], at: [220, 650], face: 'n', look: () => S.exhibit('panorama') },
      { name: 'Gold of the fleets', rect: [15, 395, 385, 150], at: [260, 650], face: 'n', look: () => S.exhibit('gold') },
      { name: "Sailors' ex-votos", rect: [376, 108, 178, 254], at: [470, 640], face: 'n', look: () => S.exhibit('exvoto') },
      { name: 'Alminhas panel', rect: [666, 128, 94, 256], at: [710, 630], face: 'n', look: () => S.exhibit('alminhas') },
      { name: 'História Trágico-Marítima', rect: [546, 364, 142, 84], at: [610, 630], face: 'n', look: () => S.exhibit('htm') },
      { name: 'Engraving: 1 November 1755', rect: [766, 204, 134, 172], at: [830, 630], face: 'n', look: () => S.exhibit('engraving') },
      { name: "Curator's desk", rect: [716, 440, 344, 150], at: [880, 630], face: 'n', look: 'narr_look_vasco_desk', use: 'alan_fail_04' },
      { name: 'Treasury reserve', rect: [944, 140, 96, 300], at: [1000, 620], face: 'n', look: 'narr_look_reserve', use: 'alan_reserve_locked',
        items: { reserve_key: 'alan_lanyard_far', any: 'alan_reserve_locked' } },
      { name: 'Cloister', rect: [1150, 90, 130, 500], at: [1200, 640], exit: 'se_cloister', entry: 'se_museum' },
      { name: 'Way out', rect: [0, 620, 50, 96], at: [30, 690], exit: 'se_out', entry: 'se_museum' },
    ],
    async enter() {
      if (inesAtSe() && !F().se_visited) { F().se_visited = true; await say('ines_se_hello'); await S.inesPlan(); }
    },
  };

  // ================================================================ THE CLOISTER AND THE PIT
  const PIT = [800, 632]; // the pit's near edge, by the ladder
  // Standing IN the pit: feet on the line of its near rim (y = PIT_RIM), sized for the pit floor,
  // and sunk so the rim cuts them at the hips (the engine clips a sunk figure at its feet line).
  // Whoever is placed inside the opening is staged that way, whoever steps out is restored.
  const PIT_RIM = 606, PIT_X = [622, 952], PIT_H = 262, PIT_SINK = 0.42, PIT_LADDER = 812;
  const PIT_WALK = [[626, 604], [948, 604], [948, 607.5], [626, 607.5]];
  const FLOOR_WALK = [[0, 600], [220, 568], [540, 560], [556, 624], [1064, 618], [1150, 604], [1280, 612], [1280, 716], [0, 716]];
  const inPit = a => a.x >= PIT_X[0] && a.x <= PIT_X[1] && a.y > 560 && a.y < 609;
  const pitStage = a => {
    if (!a || a._climb) return; // (S.climbOut stages him itself as he comes over the rim)
    // a film of the two of them: drawn as it is, on the rim's line, nothing cut (the hair of a sink: no shadow on the floor above)
    if (/^alan_lu_vasco_(slip|fall|land|turn|shirt|collar)_/.test(a.pose || a.cur || '')) { a._pit = true; a._pitT = 0; a.sink = 1e-6; a.h = PIT_H; a.clipY = 720; return; }
    // kneeling or sitting, they'd vanish behind the rim: the camera cheats them up a little so heads and shoulders show
    if (inPit(a)) { a._pit = true; const now = performance.now(), dt = Math.min(0.1, (now - (a._pitT || now)) / 1000), first = !a._pitT || now - a._pitT > 400; a._pitT = now;
      // (down and up with the knees: by the painting he is in, all through the run that takes him there)
      const kr = /kneel_down_run_([ab])(\d+)/.exec(a.cur || ''), low = kr ? Math.min(1, (+kr[2] + (kr[1] === 'b' ? 7 : 0)) / 9) : /kneel|ladder|crouch|act_(trowel|brush)/.test(a.cur || '') ? 1 : 0;
      const to = PIT_SINK - 0.12 * low;
      a.sink = first || window.FAST ? to : a.sink + (to - a.sink) * Math.min(1, dt * 9); a.h = PIT_H; a.clipY = PIT_RIM;
      // a pair painting stands him a little higher (Vasco's feet set it): the rim still cuts them where it is, and once
      // they're apart he settles back to it
      const m = window.SPRITES[a.cur]; if (!a.walking && !(m && m.rigid) && !a.pairKey && a.y < PIT_RIM) a.y = PIT_RIM - a.y < 0.4 ? PIT_RIM : a.y + (PIT_RIM - a.y) * Math.min(1, dt * 14);
    } else if (a._pit) { a._pit = false; a.sink = 0; a.h = null; a.clipY = null; }
  };
  S.PIT_RIM = PIT_RIM;
  // Alan climbs out over the near rim, facing us (no ladder: the user, 23 Oct): three Canva paintings and the Ludo runs
  // between them (frames.climbOut, in once all of it is approved on the Ludo board). While he's in the pit each frame
  // stands on the rim line, sunk to his hands (its meta.rim), so his hands rest on the stone; kneeling on the lip, he comes
  // forward onto the floor at his own size. False (and nothing shown) when it isn't in the game or its frames aren't in.
  // (Vasco the same at his ladder: his runs in js/story/cast.js, his three paintings; from, to: a part of the way only)
  S.CHARS.vasco.climbSeq = () => { const F = S.CHARS.vasco.frames; return F.climbA && F.climbB && F.climbC ? ['vasco_climb_k1', ...F.climbA, 'vasco_climb_k2', ...F.climbB, 'vasco_climb_k3', ...F.climbC, 'vasco_front'] : []; };
  S.climbOut = async function (p, X0) {
    // (his arms spread in the air and his knee on nothing: those of the run between the second and third paintings stay out)
    const seq = (p.c.climbSeq ? p.c.climbSeq() : p.c.frames.climbOut || []).filter(k => window.SPRITES[k] && !/^alan_lu_climb_out_b0[1-4]$/.test(k)), E = window.Engine;
    if (!seq.length || window.FAST) return false;
    if (E.ensure) await Promise.race([E.ensure(seq.map(k => 'spr:' + k)), G.wait(1500)]);
    if (!seq.every(k => E.IMG['spr:' + k])) return false;
    const X = X0 || PIT[0] - 30, FLOOR = PIT[1] + 10, HF = E.scaleAt(FLOOR) * (p.c.scale || 1);
    const n = seq.length;
    p._climb = true; p.x = X; let down = false;
    try {
      // round to face us, and down on bent knees behind the rim, to where his hands go onto the stone (handoff 161)
      const F0 = p.c.frames.front, fr = Array.isArray(F0) ? F0[0] : F0, r0 = window.SPRITES[seq[0]].rim;
      if (fr && r0 > 0 && p.sink > 0 && E.IMG['spr:' + fr]) {
        const s0 = p.sink, [dx, s1] = p === G.player ? [7.8, 0.661] : [5, 0.689]; // (his head ends where the first climbing picture has it)
        p.y = PIT_RIM; p.h = PIT_H; if (p === G.player) p.crossFade(0.08); else { p.cur = p.prev = null; p.fadeT = 0; } p.pose = fr; await G.wait(200); // (Alan has a painted turn, Vasco a cut)
        const N = 12; for (let i = 1; i <= N; i++) { const u = i / N, e = u * u * (3 - 2 * u); p.sink = s0 + (s1 - s0) * e; p.x = X + dx * e; await G.wait(33); }
        p.cur = p.prev = null; p.fadeT = 0; p.x = X; down = true; // (then a straight cut: no two heads)
      }
      p.dir = 's';
      // his weight comes up over his hands with the rim in front of his legs (CLIMB: where his head is), his knee onto
      // the stone, and only then his boot over it, onto the floor in front; from there he stands up
      const CLIMB = p === G.player ? { b05: 469, b06: 451 } : { b01: 490, b02: 474, b03: 465, b04: 456, b05: 448, b06: 440, b07: 431 };
      const out = seq.findIndex((k, i) => i > 0 && /_out_b\d+$/.test(k) && !CLIMB[k.slice(-3)]), k3 = out > 0 ? out : seq.findIndex(k => !(window.SPRITES[k].rim > 0)), BOOT = FLOOR + 4;
      for (let i = 0; i < n; i++) {
        const k = seq[i], m = window.SPRITES[k], key = /^(alan|vasco)_(climb_k|front$)/.test(k), hd = /_out_b/.test(k) && CLIMB[k.slice(-3)];
        if (i < k3) { p.y = PIT_RIM; p.h = PIT_H; p.sink = hd ? (hd - PIT_RIM) / PIT_H + m.fy / m.h : m.rim; }
        else { const u = (i - k3) / Math.max(1, n - 1 - k3); p.sink = 0; p.y = BOOT + (FLOOR - BOOT) * u; p.h = PIT_H + (HF - PIT_H) * u; }
        p.cur = p.prev = null; p.fadeT = 0; p.xfNext = 0; p.pose = k; // (one picture, then the next: never two of him)
        if (i === 0 && window.Sound) Sound.sfx('step_stone', 0.3);
        await G.wait(key ? (/k3$/.test(k) ? 120 : 220) : 58);
      }
    } finally { p._climb = false; p._pit = false; p.sink = 0; p.h = null; p.clipY = null; p.pose = null; p.x = X; p.y = FLOOR; }
    return true;
  };
  // the heist: Alan's theme from the moment he meets Vasco, Vasco's from the shirt buttons on; Thursday is Vasco's
  S.cloisterMusic = () => F().thursday ? 'vasco_theme' : F().ines_plan && F().met_vasco && !F().heist_done ? (F().lanyard_taken ? 'vasco_theme' : 'alan_theme') : 'se_cloister';
  ROOMS.se_cloister = {
    name: 'Sé de Lisboa · cloister', bg: 'se_cloister', depth: 'se_cloister_depth', bgs: ['se_cloister_morning'], bgFn: () => F().thursday ? 'se_cloister_morning' : 'se_cloister', music: () => S.cloisterMusic(), ambience: 'cloister', acoustic: 'convent', floor: 'stone',
    // round the open pit, never into it; once Alan is down in it, along its floor
    get walk() { return F().in_pit ? PIT_WALK : FLOOR_WALK; },
    scale: [565, 250, 716, 345],
    // the chain is down once he may go up
    layers: [{ img: 'se_stair_open', x: 25, y: 384, k: 0.5, when: () => F().ch >= 3 && !!F().decoded && !F().thursday }, { img: 'se_stair_open_morning', x: 25, y: 384, k: 0.5, when: () => !!F().thursday }],
    light: { ambient: 'rgb(222,220,214)', base: 0.9, rim: 'rgba(255,245,225,0.18)', rimSide: -1 },
    lights: [
      { x: 660, y: 250, rgb: '238,240,244', power: 0.34, reach: 1400, rim: 0.5, shadow: 0.5, floor: [660, 520], height: 700 }, // daylight from the garth
    ],
    entries: { default: [1096, 634, 'w'], se_museum: [1096, 634, 'w'], se_tower: [140, 640, 'e'] },
    anim(g, t) {
      pitStage(G.player); pitStage(G.npc('vasco')); keyTick(); FX.leaves(g, t, 600, 690, 11);
      const vd = G.npc('vasco'); if (vd && vd._pit) FX.motes(g, t, 610, 515, 380, 90, 12, '235,215,180'); // dust in the pit while he digs
      for (const r of [[375, 230, 125, 150], [580, 230, 150, 150], [800, 230, 150, 150]]) S.windowFog(g, t, r, '235,236,236', 0.07); // mist in the far arcade
      // the find tray's glass lid catches the light while Vasco looks into it (the heist)
      const gl = S.glassGlint && (performance.now() - S.glassGlint) / 1000;
      if (gl > 0 && gl < 4) FX.glow(g, 905, 400, 26, '255,248,225', 0.55 * Math.sin(Math.PI * gl / 4));
      S.inesWander();
    },
    leave() { for (const a of [G.player, G.npc('vasco')]) if (a && (a._pit || a.h === PIT_H)) { a._pit = false; a.sink = 0; a.h = null; a.clipY = null; } },
    async enter() {
      if (F().in_pit && !inPit(G.player)) { G.player.x = 782; G.player.y = PIT_RIM; G.player.dir = 'e'; } // (a save made after walking out of the pit by the door, when that was possible)
      if (F().ch === 3 && F().vasco_thursday && !F().vasco_cameo) await S.cloisterCh3();
      if (inesAtSe() && F().se_plan_on && !F().key_tossed) S.inesArrive(); // (not awaited: Alan is free to move)
    },
    animFg(g) { S.drawKeyFlight(g); },
    animBack(g, t) {
      g.save(); g.beginPath(); g.rect(375, 80, 125, 140); g.rect(580, 70, 150, 150); g.rect(800, 70, 150, 130); g.clip();
      FX.birds(g, t + 2, { y0: 90, y1: 170, n: 3, period: 19, color: 'rgba(70,70,75,0.55)', size: 7, x0: 360, x1: 960 }); g.restore(); // birds over the garth
      FX.sway(g, G.bgImage(), [626, 100, 44, 120], t * 0.6, 1.2, 0, true); FX.sway(g, G.bgImage(), [688, 125, 36, 97], t * 0.6, 1.0, 0.8, true); // the cypresses
    },
    npcs: [
      { id: 'vasco', x: 1110, y: 640, dir: 'w', name: 'Dr. Vasco Teles', when: vascoHere, look: () => say(S.keyOff() ? 'narr_look_vasco_nokey' : 'narr_look_vasco'), talk: () => S.talkVasco(),
        items: { ...S.VASCO_ITEMS, any: 'alan_fail_04' },
        // in the pit: all of Chapter I (digging; vasco.js), and in Chapter III until he climbs out with the fragment
        init: a => { if (F().ch <= 1 || F().in_pit || (F().ch === 3 && F().vasco_thursday && !F().vasco_cameo)) { a.x = 870; a.y = PIT_RIM; } } },
      { id: 'ines', x: 430, y: 600, dir: 'e', name: 'Inês', when: () => inesAtSe() && F().se_plan_on && !F().key_tossed, look: 'narr_look_ines', talk: () => say(S.hint()),
        items: { reserve_key: 'alan_toss_wait', ...S.INES_ITEMS, any: 'alan_fail_ines_item' } },
    ],
    ambient: [
      { id: 'npc_volunteer', name: 'Dig volunteer', frames: ['npc_volunteer', 'npc_volunteer_b'], x: 700, y: 462, h: 120, look: 'alan_npc_volunteer', idleHold: [1.2, 2], variantHold: [1, 1.8] },
    ],
    hotspots: [
      { name: 'Casting pit', rect: [550, 505, 512, 108], at: PIT, face: 'n',
        look: () => { F().saw_pit = true; return say('narr_look_pit'); },
        // a plain click looks first (the questions for Vasco need it), then it's the ladder: no 'use' until he has looked
        get use() { return F().in_pit ? () => say('alan_fail_04') : F().saw_pit ? () => say('alan_pit_ladder') : null; } },
      { name: 'Founder marks', rect: [612, 516, 150, 70], at: [690, 628], face: 'n', look: () => { F().saw_marks = true; return say('narr_look_pitmarks'); } },
      { name: 'Mould fragments', rect: [812, 384, 140, 72], at: [880, 626], face: 'n', look: () => { F().saw_frags = true; return say('narr_look_frags'); } },
      { name: () => F().ch >= 3 && F().decoded ? 'Stair to the bell tower' : 'Chained stair', rect: [25, 150, 190, 420], at: [130, 610], face: 'n',
        look: () => say(F().ch >= 3 && F().decoded ? 'narr_look_stair_open' : 'narr_look_stair'), use: async () => {
          if (!(F().ch >= 3 && F().decoded)) return say('alan_stair_chained');
          if (F().vasco_thursday && !F().stair_beat) { F().stair_beat = true; G.player.dir = 'w'; await say('alan_stair'); }
          await G.goRoom('se_tower', 'se_cloister');
        } },
      // (not from the bottom of the pit: he climbs out first, with Vasco)
      { name: 'Museum', rect: [1130, 200, 130, 330], entry: 'se_cloister', get at() { return F().in_pit ? null : [1096, 634]; }, get exit() { return F().in_pit ? null : 'se_museum'; },
        get use() { return F().in_pit ? () => say('alan_fail_04') : null; } },
    ],
  };

  // ---------------------------------------------------------------- Vasco
  // his idle remarks (B10): a shuffled deck of twenty, dealt without repeats until it runs out
  S.vascoIdle = function () {
    const f = F();
    // out of the pit (Chapter III on): none of the digging remarks
    const pool = f.ch >= 3 ? [5, 7, 9, 11, 13, 15, 17, 18, 20] : Array.from({ length: 20 }, (_, i) => i + 1);
    let deck = (f.vasco_idle_deck || []).filter(n => pool.includes(n));
    if (!deck.length) {
      deck = pool.slice();
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      if (deck[0] === f.vasco_idle_last && deck.length > 1) deck.push(deck.shift()); // no repeat across a reshuffle
    }
    const n = deck.shift(); f.vasco_idle_deck = deck; f.vasco_idle_last = n;
    return say('vasco_idle_' + n);
  };
  S.talkVasco = async function () {
    // Chapter III: Alan comes to ask for the twin, honestly this time
    if (F().ch === 3 && F().knows_twin && !F().twin_lent) {
      if (F().vasco_thursday && !F().vasco_cameo) await S.cloisterCh3();
      return G.dialog([
        { line: 'alan_ask_vasco_twin', bye: true, run: () => S.vascoTwin() },
        { label: 'Goodbye.', bye: true },
      ]);
    }
    if (F().heist_done) {
      if (F().ch === 3 && F().vasco_thursday && !F().vasco_cameo) return S.cloisterCh3();
      return S.vascoIdle();
    }
    if (!F().met_vasco) { F().met_vasco = true; Sound.refreshMusic(); await say('vasco_hello', 'alan_vasco_hello'); }
    if (F().in_pit) return S.pitTalk();
    const asked = F().dig_asked || (F().dig_asked = {});
    // each question asked counts; the third ends the conversation (he has to show Alan the bottom)
    const ask = (id, flag, lines) => ({ line: id, once: true, when: () => F().se_plan_on && F()[flag] && !asked[id], run: async () => {
      await say(...lines); asked[id] = true; F().dig_questions = Object.keys(asked).length;
    }, get bye() { return F().dig_questions >= 3; } });
    await G.dialog([
      ask('alan_ask_pit', 'saw_pit', ['vasco_pit']),
      ask('alan_ask_marks', 'saw_marks', ['vasco_marks', 'alan_relation']),
      ask('alan_ask_frags', 'saw_frags', ['vasco_blood', 'alan_romantic']),
      ...flirts(['alan_vasco_flirt', 'alan_flirt_3']),
      { label: 'Goodbye.', bye: true },
    ]);
    if (F().dig_questions >= 3 && !F().in_pit) await S.intoPit();
  };

  // Alan's lines, one at a time and never the same one twice, each with its own answer (two at the rim, the rest down in the pit)
  const FLIRT = { alan_vasco_flirt: 'vasco_flirt_1', alan_flirt_2: 'vasco_flirt_2', alan_flirt_3: 'vasco_flirt_3', alan_flirt_4: 'vasco_flirt_4' };
  const flirts = ids => { const used = F().vflirts || (F().vflirts = []); return ids.map(id => ({ line: id,
    when: () => ids.find(k => !used.includes(k)) === id, run: () => { used.push(id); return say(FLIRT[id]); } })); };

  // down the ladder: Alan slips, Vasco catches him
  S.intoPit = async function () {
    if (F().in_pit) return;
    const p = G.player, v = G.npc('vasco');
    S.vascoHeld = true; // (no job for him from here: he is waiting for Alan)
    const films = runLoad(['catch']); // (in before he gets there)
    await say('vasco_bottom'); await joke('alan_bottom');
    // Vasco goes down the ladder first and waits at the bottom (unless he's down there already, digging)
    if (v && (v._pit || inPit(v))) {
      v.pose = null; if (v.idleIdx) v.crossFade(0.1); v.idleIdx = 0; v.idleT = 20;
      if (Math.abs(v.x - 870) > 14 || window.FAST) await v.walkTo(870, PIT_RIM);
      else while (Math.abs(v.x - 870) > 0.5) { v.x += Math.max(-1.2, Math.min(1.2, 870 - v.x)); await T(33); } // (a hand's breadth: he shifts over, his feet are out of sight)
      v.x = 870; v.dir = 'w';
    }
    else if (v) {
      await v.walkTo(PIT_LADDER, 626); v.x = PIT_LADDER; v.y = PIT_RIM;
      if (window.SPRITES.vasco_climb) { v.pose = 'climb'; sfx('ladder_creak', 0.4); await T(500); v.pose = null; }
      await v.walkTo(870, PIT_RIM); v.dir = 'w';
    }
    // Alan at the head of the ladder: he slips, and lands in the pit in Vasco's arms
    const x0 = v ? v.x - 88 : PIT_LADDER - 30;
    await p.walkTo(x0, 628); if (films) await Promise.race([films, T(6000)]);
    p.dir = 'w'; // (his back to the pit)
    if (v) { v.pose = null; v.dir = 'w'; }
    // Inês calls across to him from her side, he looks up at her and answers, and in the middle of the answer his heel goes.
    // (Not there to say it: she is still on her way out of the museum. Then he slips without the two lines.)
    const i = G.npc('ines'), her = i && i.visible && !S.inesComing && i.x < x0 - 60 ? i : null;
    if (her) {
      S.inesWanderOn = false; if (her.walking) await Promise.race([her.walkTo(her.x, her.y), T(300)]);
      her.pose = null; her.dir = 'e';
    }
    p.pose = null; await plain(200); for (const q of [p, v]) if (q) q.idleT = 20; // (the slip starts from this standing: no shifting about meanwhile)
    if (her) {
      await say('ines_pit_ladder');
      const line = say('alan_pit_slip'); // (not waited for: "whoa!", 1.76 s in, is said going over)
      for (let n = 0; !window.FAST && n < 60 && !Sound.voicePlaying(); n++) await T(33);
      await Promise.race([line, T(1480)]); await plain(0);
    }
    F().in_pit = true; p.x = x0; p.y = PIT_RIM; p.h = PIT_H; p.dir = 'e'; // (the film has him on the rim still; it starts in the same breath)
    runPair('catch');
    // the boot over the stone, pebbles into the pit, and the ladder as he goes past it
    for (const [ms, name, vol, rate] of [[60, 'stone_notch', 0.4, 0.75], [260, 'stone_clack', 0.12, 1.7], [420, 'stone_clack', 0.08, 2], [900, 'stone_notch', 0.25, 0.85], [1080, 'stone_clack', 0.1, 1.8], [1450, 'ladder_creak', 0.5], [2270, 'cloth_jacket', 0.5], [2270, 'step_stone', 0.3, 0.6]]) T(ms).then(() => sfx(name, vol, rate));
    await S.withPair('catch', async () => { runPair('catch', true); await say('vasco_close'); await plain(0); }, { walk: false }); // (a fall: straight into his arms)
    if (v) p.x = v.x - FILM_X;
    runDone('catch'); runLoad(['shirt']); await plain(240);
    S.vascoHeld = false;
    await say('alan_close');
    if (her) { her._wNext = performance.now() + 2500; S.inesWanderOn = true; }
  };

  // in the pit: the shirt (and, quietly, the key), the inscription (and the throw), then the long conversation
  S.pitTalk = async function () {
    if (F().key_tossed) return S.pitGame();
    await G.dialog([
      { line: 'alan_shirt_ask', when: () => !F().lanyard_taken, bye: true, run: () => S.fixShirt() },
      { line: 'alan_ask_inscription', when: () => F().lanyard_taken && G.has('reserve_key'), bye: true, run: () => S.inscription() },
      ...flirts(['alan_flirt_2', 'alan_flirt_4', 'alan_vasco_flirt', 'alan_flirt_3']),
      { label: 'Goodbye.', bye: true },
    ]);
  };
  // Vasco has buttoned his shirt one hole off: Alan does it up for him, and unclips the key on the way
  S.fixShirt = async function () {
    if (F().lanyard_taken) return;
    if (!F().in_pit) return say('alan_lanyard_far');
    const p = G.player, v = G.npc('vasco');
    await say('vasco_shirt_1', 'alan_shirt_1');
    if (v) v.dir = 'w';
    // close: Alan's hands at his collar (the shirt frame), Vasco looking at his face
    Sound.cue('vasco_theme', { xf: 4 }); // the shirt buttons: Alan's theme gives way to Vasco's
    await pitPair('shirt', async () => {
      await say('vasco_shirt_2', 'alan_shirt_2');
      sfx('key_jingle', 0.12); F().key_off = true; runPair('shirt', true);
      await G.say('narr_shirt', { offscreen: true }); await plain(0);
    });
    F().lanyard_taken = true; give('reserve_key');
    await say('vasco_shirt_3');
  };

  // ---------------------------------------------------------------- the throw
  // Vasco bends right down to read the mark; the gold band is the moment his head is down.
  // After three misses the band is half as wide again; after five, the next throw can't miss.
  function tossGame(misses = 0) {
    return new Promise(resolve => {
      let m = document.getElementById('toss');
      if (!m) {
        m = document.createElement('div'); m.id = 'toss'; m.className = 'modal hidden';
        m.style.background = 'rgba(5,4,3,.55)'; m.style.justifyContent = 'flex-end'; m.style.paddingBottom = '9%';
        m.innerHTML = `<p class="hint" style="font-style:italic">Vasco bends over the mark. Throw the key to Inês while his head is down.</p>
          <div class="bar" style="position:relative;width:60%;height:28px;border:1px solid #8a7a60;background:#191920;border-radius:4px;margin:.6em 0">
            <div class="zone" style="position:absolute;top:0;bottom:0;background:rgba(224,184,102,.55);font:11px/28px sans-serif;color:#2a2010;text-align:center;overflow:hidden">head down</div>
            <div class="mark" style="position:absolute;top:-6px;bottom:-6px;width:6px;margin-left:-3px;background:#fff0c8;border-radius:3px"></div></div>
          <div class="controls"><button class="go">Throw!</button></div>`;
        (document.getElementById('cipher').parentNode).appendChild(m);
      }
      const zone = m.querySelector('.zone'), mark = m.querySelector('.mark');
      const sure = misses >= 5, zw = sure ? 1 : misses >= 3 ? 0.24 : 0.16, z0 = sure ? 0 : 0.2 + Math.random() * 0.5;
      zone.style.left = (z0 * 100) + '%'; zone.style.width = (zw * 100) + '%';
      let x = 0, dir = 1, last = performance.now(), live = true;
      const step = now => {
        if (!live) return;
        x += dir * (now - last) / 1300; last = now;
        if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; }
        mark.style.left = (x * 100) + '%';
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      m.querySelector('.go').onclick = e => { e.stopPropagation(); live = false; G.showModal('toss', false); resolve(sure || (x >= z0 && x <= z0 + zw)); };
      G.showModal('toss', true);
      if (window.FAST) { live = false; G.showModal('toss', false); resolve(sure || !window.TOSS_MISS || !(window.TOSS_MISS--)); }
    });
  }
  // Vasco down on his knees, facing the wall, and up again to face Alan: he turns, then goes down; he is up, then turns
  const vascoKneel = async function (v, pose) {
    if (v.dir !== 'e') { v.dir = 'e'; await T(260); }
    v.pose = pose; await T(700);
  };
  const vascoUp = async function (v) {
    if (!v) return;
    const down = /kneel|act_(trowel|brush)/.test(v.cur || '');
    v.idleIdx = 0; v.idleT = 3; // (no new idle position half way up: it would restart the run from the front view)
    v.turnT = -3; // (nor a look round at Alan before he is up: he would stand up straight and bend again)
    v.pose = null; v.set = null; if (down) await T(760);
    v.dir = 'w'; if (down) await T(200);
  };
  // the founder's mark low on the pit wall: Vasco gets his nose right down to it
  S.inscription = async function () {
    if (!G.has('reserve_key') || F().key_tossed) return;
    const p = G.player, v = G.npc('vasco'), ines = G.npc('ines');
    await say(F().inscription_tried ? 'vasco_inscription_again' : 'vasco_inscription_1');
    F().inscription_tried = true;
    // he kneels with his back to Alan, head right down over his own boot
    const kneel = S.kneelDown();
    if (v) await vascoKneel(v, kneel);
    S.inesWanderOn = false;
    if (ines && ines.visible) {
      if (ines.walking) await Promise.race([ines.walkTo(ines.x, ines.y), T(300)]);
      ines.dir = ines.x < p.x ? 'e' : 'w';
      p.dir = ines.x < p.x ? 'w' : 'e';
    }
    await say('alan_toss_ines');
    const faceInes = () => { if (ines && ines.visible) p.dir = ines.x < p.x ? 'w' : 'e'; }; // (speaking turned him to Vasco)
    faceInes(); p.pose = window.SPRITES.alan_throw1 ? 'throw1' : null; // the wind-up, low and quiet
    const ok = await tossGame(F().toss_misses || 0);
    if (!ok) { // too early or too late: he looks up, and Alan is still holding it
      p.pose = null; if (v && window.SPRITES.vasco_kneel_lookup) v.pose = 'kneel_lookup'; p.dir = 'e';
      await say('vasco_lookup');
      F().toss_misses = (F().toss_misses || 0) + 1;
      await vascoUp(v);
      await say('alan_lookup');
      S.inesWanderOn = true;
      return;
    }
    faceInes(); await S.throwKey(p, ines);
    G.takeItem('reserve_key'); F().key_tossed = true;
    await G.say('narr_catch', { offscreen: true });
    // she slips off along the arcade to the museum, and Vasco catches her in the glass of the find tray by him.
    // He watches her go, and says nothing (he lets it happen; that's Thursday's secret, not today's)
    p.dir = 'e';
    let gone = null;
    if (ines && ines.visible) { ines.pose = null; gone = window.FAST ? null : ines.walkTo(1060, 668).then(() => S.leaveBy(ines, 'se_museum', { keep: true })); } // round the front of the pit and in at the museum door
    S.glassGlint = performance.now();
    if (v) { if (window.SPRITES.vasco_kneel_look) v.pose = 'kneel_look'; else { v.pose = null; v.dir = 'n'; } } // still on his knees, eyes on the tray
    await T(900);
    await G.say('narr_glimpse', { offscreen: true });
    if (gone) await Promise.race([gone, T(6000)]);
    G.refreshNpcs(); // Inês is in the reserve
    if (v && S.CHARS.vasco.frames.sets.kneel) { v.pose = null; v.set = 'kneel'; } // talking on his knees
    await say('vasco_inscription_2');
    await vascoUp(v);
    await S.pitGame();
  };

  // ---------------------------------------------------------------- keeping him talking
  // While Inês is in the reserve: four exchanges, three replies each, one of each tone.
  // Vasco warms to real interest in his work and to gentle humour (on to the next subject);
  // anything pushy cools him (he steps back, and the subject comes round again); a bored or
  // dismissive reply makes him think of the reserve. Two misses in a row and he's on the ladder,
  // and Alan has to call him back with a question before they carry on where they left off.
  const EX = [
    // his prompt, then [warm reply, his answer], [pushy reply, his answer], [bored reply, his answer]
    ['vasco_layers', 'alan_layers', 'vasco_warm_1', 'alan_layers_much', 'vasco_cool_1', 'alan_layers_little', 'vasco_little_1'],
    ['vasco_coins', 'alan_coins_2', 'vasco_warm_2', 'alan_coins_much', 'vasco_much_4', 'alan_coins_little', 'vasco_little_4'],
    ['vasco_why', 'alan_why_dig', 'vasco_warm_3', 'alan_why_much', 'vasco_cool_3', 'alan_why_little', 'vasco_sus_3'],
    ['vasco_quiet', 'alan_quiet_2', 'vasco_warm_4', 'alan_quiet_much', 'vasco_much_5', 'alan_quiet_little', 'vasco_little_5'],
  ];
  const ORDER = [[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0]]; // the order the three replies are offered in, per exchange
  S.pitGame = async function () {
    const v = G.npc('vasco'), p = G.player;
    // the two of them down in the pit, at arm's length
    F().in_pit = true;
    await Promise.all([p.walkTo(750, PIT_RIM), v && Math.abs(v.x - 866) > 6 ? v.walkTo(866, PIT_RIM) : null]); // (a step of two pixels would show one frame of his walk)
    p.dir = 'e'; if (v) v.dir = 'w';
    let i = Math.min(F().pit_exchanges || 0, EX.length), miss = 0;
    if (!i) await say('alan_stall_rule');
    while (i < EX.length) {
      const [prompt, warm, warmR, pushy, pushyR, bored, boredR] = EX[i];
      await say(prompt);
      const opts = [{ line: warm, react: warmR, ok: true }, { line: pushy, react: pushyR }, { line: bored, react: boredR }];
      let pick = null;
      await G.dialog(ORDER[i].map(k => ({ line: opts[k].line, bye: true, run: () => { pick = opts[k]; } })));
      await say(pick.react);
      if (pick.ok) { i++; miss = 0; F().pit_exchanges = i; continue; }
      if (++miss < 2) continue;
      // he's had enough: up the ladder, towards the reserve, until Alan asks him something real
      miss = 0;
      if (v) { await v.walkTo(PIT_LADDER + 8, PIT_RIM); v.dir = window.SPRITES.vasco_climb ? 'e' : 'w'; if (window.SPRITES.vasco_climb) v.pose = 'climb'; } // (climb is painted looking back to the left, at Alan)
      await say('vasco_ladder', 'alan_rescue');
      if (v) { v.pose = null; await v.walkTo(866, PIT_RIM); v.dir = 'w'; }
      await say('vasco_rescue');
    }
    await S.pitEnd();
  };

  // Inês is done: the key comes back to Alan, and goes back on its clip before anyone can miss it
  // Turns and steps by a straight cut, from one painting to the next: the engine's dissolve shows him half transparent when
  // the two differ much (front to side, a stand to a stride). Blinks, lips, a walk's own steps and the bends of js/morphs.js stay.
  const cleanTurns = a => {
    if (!a || window.FAST || Object.getOwnPropertyDescriptor(a, 'fadeT').get) return () => {};
    const X = window.Engine.FADES; let t = 0, fresh = false;
    const keep = n => n <= t || (a.walking ? a.fadeDur === X.WALK_DISSOLVE : a.fadeSim ? a.fadeDur <= X.XFADE_SHORT && !a.fadeHand && a.viaT == null : !a.fadeHand && a.fadeDur === X.MORPH_T);
    Object.defineProperty(a, 'fadeT', { configurable: true, enumerable: true, set: n => { fresh = n > t; t = n > 0 && keep(n) ? n : 0; },
      get: () => { if (fresh && t) { fresh = false; if (a.headGap && a.prev && a.headGap(a.cur, a.curFlip, a.prev, a.prevFlip) > 6) t = 0; } return t; } }); // (his head somewhere else: two of him)
    return () => Object.defineProperty(a, 'fadeT', { configurable: true, enumerable: true, writable: true, value: 0 });
  };
  S.pitEnd = async function () {
    G.cutscene = true;
    try {
      // meanwhile, in the reserve
      await S.still('still_se_reserve', 'se_museum', async () => {
        await G.say('narr_reserve', { offscreen: true }); // (the card itself is read once, when she hands it over)
      }, { zoom: [1.04, 1.1] });
    } finally { G.cutscene = false; }
    F().pit_exchanges = EX.length;
    const p = G.player, v = G.npc('vasco');
    // she's back at the rim while he shows Alan the Roman floor, on his knees, eyes down
    F().ines_back = true; G.refreshNpcs();
    const back = G.npc('ines'); if (back && !window.FAST) back.visible = false;
    const plainAgain = [p, v, back].map(cleanTurns);
    if (v) await vascoKneel(v, window.SPRITES.vasco_act_brush_a ? 'act_brush_a' : S.kneelDown()); // kneeling, brushing at the floor
    if (v && window.SPRITES.vasco_kneel_look) v.pose = 'kneel_look'; // (he looks up from the brush to talk, his eyes on the floor: bent over it, his lips can't be seen)
    await say('vasco_roman');
    if (v && window.SPRITES.vasco_act_brush_a) v.pose = 'act_brush_a';
    // ...and as the narrator says it, she comes out of the museum and along the pit's near edge to Alan's side of it
    const comes = back && !window.FAST ? S.comeInBy(back, 'se_museum', [[1070, 668], [668, 646]]).then(() => { back.dir = 'e'; p.dir = 'w'; }) : null;
    await G.say('narr_key_back', { offscreen: true }); await comes;
    if (back && !window.FAST) { p.dir = 'w'; if (S.CHARS.ines.frames.poses.point) back.pose = 'point'; p.pose = 'reach'; await T(380); }
    sfx('key_jingle', 0.2); await T(back ? 420 : 0);
    if (back) back.pose = null; p.pose = null; await T(360); p.dir = 'e'; // (his arm down, then he turns)
    await vascoUp(v);
    // and back where it came from, with the same hands
    await pitPair('collar', async () => { runPair('collar', true); await say('alan_collar_2', 'vasco_collar_2'); await plain(0); });
    await say('alan_collar_3');
    F().key_off = false; // (the key on its clip again as the narrator says so)
    await G.say('narr_key_clip_2', { offscreen: true });
    // out of the pit: over the near rim (S.climbOut), else straight up as before
    if (!window.FAST) await p.walkTo(PIT[0] - 30, PIT_RIM);
    S.vascoHeld = true; // (no job for him while Alan climbs)
    F().in_pit = false; F().heist_done = true; F().key_returned = true;
    if (!await S.climbOut(p)) { p.x = PIT[0] - 30; p.y = PIT[1] + 10; }
    p.dir = 'e';
    // and Vasco after him, over the rim where he stands: the three of them side by side, nobody behind anybody, and the two
    // men already as far apart as the card is passed (pairSpot of pair_vasco_card)
    if (v) {
      if (window.FAST) { v.x = PIT[0] + 74; v.y = PIT[1] + 10; }
      else { await T(260); await S.vascoOut(v, PIT[0] + 74); }
      v.dir = 'w'; p.dir = 'e';
    }
    S.vascoHeld = false;
    await say('ines_innocent', 'vasco_flustered');
    await S.withPair('card', () => say('vasco_card'), { out: { kept: true } }); sfx('cloth_jacket', 0.3); // (into his pocket)
    give('vasco_card');
    await joke('alan_thursday');
    await say('vasco_liar'); // he knows; he isn't saying
    F().vasco_thursday = true;
    // goodbye to Vasco, who stays by his pit
    await say('alan_bye_vasco', 'vasco_bye_alan');
    // Inês and Alan walk into the museum together, and only there does she open the bag
    await say('ines_walk_museum');
    const ines = G.npc('ines');
    if (!window.FAST && ines) { // she goes in at the door and he after her
      // round in front of Vasco, both of them in one walk (the next stretch begins before the last one ends), Alan nearer to us
      const past = async (a, x, y) => { a.walkTo(x + 40, y); while (a.walking && a.x < x) await T(33); };
      past(p, 880, 690).then(() => p.walkTo(1010, 690)).then(() => { p.dir = 'e'; });
      await past(ines, 880, 674);
      await S.leaveBy(ines, 'se_museum', { keep: true });
    }
    F().ines_museum = true; plainAgain.forEach(f => f());
    await G.goRoom('se_museum', 'se_cloister');
    const i2 = G.npc('ines'), p2 = G.player;
    if (i2) { i2.x = p2.x - 120; i2.y = Math.min(700, p2.y + 6); i2.dir = 'e'; }
    if (!window.FAST) { await p2.walkTo(p2.x - 40, p2.y); }
    p2.dir = 'w';
    await say('ines_handover');
    give('brotherhood_charter');
    await S.readJoaquimCard();
    await say('alan_donated');
    S.lore('joaquim_card');
    await say('ines_home');
    // she heads off home with the register; Alan has the charter and the card
    if (i2 && !window.FAST) await Promise.race([i2.walkTo(-80, 690), T(9000)]);
    F().ines_back = false; F().ines_museum = false; G.refreshNpcs();
  };
  S.pitKiss = S.pitEnd; // (the old name)

  // Inês walks back into the cloister for the last exchange only
  ROOMS.se_cloister.npcs.push({ id: 'ines', x: 600, y: 650, dir: 'e', name: 'Inês', when: () => F().ines_back && !F().ines_museum, look: 'narr_look_ines', talk: () => say('ines_home') });
  ROOMS.se_museum.npcs.push({ id: 'ines', x: 1060, y: 660, dir: 'e', name: 'Inês', when: () => !!F().ines_museum, look: 'narr_look_ines', talk: () => say('ines_home') });

  // ---------------------------------------------------------------- Inês in the cloister (A24)
  // she wanders like a visitor: the arches, the tombs, the chained stair, never standing still for long
  const WANDER = [[300, 606, 'n'], [470, 600, 'n'], [380, 640, 'w'], [210, 614, 'w'], [520, 612, 'n']];
  S.inesArrive = async function () {
    const i = G.npc('ines'); if (!i) return;
    if (window.FAST) { S.inesWanderOn = false; return; } // (the scripted test wants her where she is)
    S.inesWanderOn = false;
    i.visible = false; S.inesComing = i;
    const here = () => G.npc('ines') === i && !F().key_tossed, off = () => { if (S.inesComing === i) S.inesComing = null; };
    await T(2600); // (she comes out of the museum after him)
    if (!here()) return off();
    await S.comeInBy(i, 'se_museum', [[1060, 662], [560, 650]]);
    if (!here()) return off();
    await i.walkTo(380, 606); i.dir = 'n'; off();
    i._wNext = performance.now() + 2500; S.inesWanderOn = true;
  };
  S.inesWander = function () {
    const i = S.inesWanderOn && G.npc('ines');
    if (!i || !i.visible || i.walking || i.engaged || i.pose || G.isBusy || F().key_tossed) return;
    const now = performance.now();
    if (!i._wNext) { i._wNext = now + 3000 + Math.random() * 3000; return; }
    if (now < i._wNext) return;
    const opts = WANDER.filter(w => Math.hypot(w[0] - i.x, w[1] - i.y) > 40), w = opts[Math.floor(Math.random() * opts.length)];
    i._wNext = Infinity;
    i.walkTo(w[0], w[1]).then(() => { if (!i.walking) i.dir = w[2]; i._wNext = performance.now() + 3500 + Math.random() * 4000; });
  };
  // Vasco reading the mark: head right down, where that frame is painted
  S.kneelDown = () => window.SPRITES.vasco_kneel_down ? 'kneeldown' : window.SPRITES.vasco_kneel ? 'kneel' : null;

  // ---------------------------------------------------------------- the throw (A26)
  // wind-up (already held), release, the key's arc, and Inês's catch
  let flight = null;
  S.throwKey = async function (p, ines) {
    // the arm comes over in one cut, and the key leaves the hand in the picture after it
    p.pose = window.SPRITES.alan_throw2 ? 'throw2' : 'reach'; p.cur = p.prev = null; p.fadeT = 0;
    sfx('key_jingle', 0.6); await T(window.FAST ? 0 : 34);
    if (ines && ines.visible) {
      const s = p.dir === 'w' ? -1 : 1;
      const H = p.height(), from = [p.x + s * H * 0.243, p.y - H * 0.864]; // his hand in alan_throw2
      const ih = ines.height ? ines.height() : 300;
      const to = [ines.x - s * 26, ines.y - ih * 0.86];
      const dur = window.FAST ? 30 : 650;
      flight = { t0: performance.now(), dur, from, to };
      await T(dur * 0.4); // her hand is up while the key is still coming down to it
      if (window.SPRITES.ines_catch) ines.pose = 'catch';
      await T(dur * 0.6);
      flight = null; sfx('key_pickup', 0.35);
      await T(window.FAST ? 20 : 500);
    } else await T(400);
    p.pose = null;
  };
  S.drawKeyFlight = function (g) {
    if (!flight) return;
    const k = Math.min(1, (performance.now() - flight.t0) / flight.dur), [x0, y0] = flight.from, [x1, y1] = flight.to;
    const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * 130;
    const ic = FX.icon('reserve_key'); if (!ic) return;
    g.save(); g.translate(x, y); g.rotate(k * Math.PI * 3); g.globalAlpha = 0.95;
    g.drawImage(ic, -11, -11, 22, 22); g.restore();
    FX.glow(g, x, y, 10, '255,236,180', 0.35);
  };

  // ---------------------------------------------------------------- documents
  const PAPER = 'close:paper_aged';
  S.readJoaquimCard = () => G.closeup([{ img: PAPER, cls: 'doc-hand', html: `<p style="margin-top:3em">Deposited 1956 by J. Sanches.</p><p>Sealed.</p><p>Not to be exhibited.</p>` }]);
  // the Brotherhood's register, open on the shop counter: the drowned, the Masses, then the one line that isn't a Mass,
  // and on its last page a note in Joaquim's hand (Inês reads it out: ines_register_fado)
  const REG = [['14 Fev.', 'Manuel Dias, caulker. Lost off Cabo da Roca.', '1 Mass'], ['3 Mar.', 'The three sons of Widow Roque. No bodies.', '3 Masses'], ['19 Mai.', 'João Baptista, ship’s boy, aged eleven.', '1 Mass'],
    ['2 Ago.', '<i>Santa Rita</i>, all hands. Forty-one names overleaf.', '41 Masses'], ['8 Nov.', 'António, husband of Luzia. She asks every week.', '1 Mass']];
  S.readRegisterPages = () => G.closeup([
    { img: PAPER, cls: 'doc-typed', html: `<p style="font-family:'IM Fell English',serif;text-align:center">BROTHERHOOD OF THE DROWNED BELL<br>Register of the drowned, 1753</p>
      <table class="doc-table" style="font-size:.86em;text-align:left">${REG.map(r => `<tr><th style="white-space:nowrap">${r[0]}</th><td style="text-align:left">${r[1]}</td><td style="white-space:nowrap">${r[2]}</td></tr>`).join('')}</table>
      <p style="font-family:'IM Fell English',serif;margin-top:1em">Paid by the widows, in copper.</p>` },
    { img: PAPER, cls: 'doc-typed', html: `<p style="font-family:'IM Fell English',serif;text-align:center">1754</p>
      <p style="font-family:'IM Fell English',serif">Received of a gentleman who will not have his name written here: gold, for one bell.</p>
      <p style="font-family:'IM Fell English',serif">The widows ask what a bell is for, when there are Masses.</p>
      <p style="font-family:'IM Fell English',serif">They are told: Masses are for the dead. The bell is to bring them home.</p>
      <p style="font-family:'IM Fell English',serif;margin-top:1.6em">No Masses are entered after this day.</p>` },
    { img: PAPER, cls: 'doc-hand', html: `<p style="margin-top:3em">O Sino Afogado.</p><p>Sung at the Taberna da Saudade.</p>` }]);
  S.readCharter = async function (quiet) {
    await G.closeup([{ img: PAPER, cls: 'doc-typed', html: `<p style="font-family:'IM Fell English',serif;text-align:center">RULE OF THE BROTHERHOOD OF THE DROWNED BELL<br>Lisbon, 1755</p>
      <p>I. The Sea has taken our husbands, our sons and our ships, and what is taken must be returned.</p>
      <p>II. We have caused a bell to be made, and have baptised it not in the font of the Church but in the font of the Sea, and named it for the Sea.</p>
      <p>III. The House of Lacerda stood as its godparents, and spoke the promise in its name: that when it rings, the Sea shall come, and bring our drowned home.</p>` }, { img: PAPER, cls: 'doc-typed', html: `
      <p>IV. The founders have given their blood to the bronze, that the bell may know its fathers.</p>
      <p>V. Nine days the Sea shall pray. On the tenth, it shall be answered.</p>
      <p>VI. Let no brother sleep at the turning of the tide.</p>` }]);
    if (!quiet) await say('alan_charter_read');
  };
  S.ITEMS.brotherhood_charter = { name: 'Charter of the Brotherhood', look: () => S.readCharter() };
  S.ITEMS.reserve_key = { name: "Dr. Teles's reserve key", look: 'alan_toss_wait' };
  S.ITEMS.vasco_card = { name: "Dr. Teles's card", look: 'alan_two_numbers' };
  S.ITEMS.sanches_fragment = { name: 'Fragment of Sanches bronze', look: 'alan_look_fragment' };
  // the drowned bell's twin tongue, on loan from the Sé reserve: it looks exactly like the real one
  S.ITEMS.twin = { name: 'Bell tongue (the twin)', icon: 'tongue', look: 'alan_look_twin' };

  // ================================================================ VASCO'S ARC
  // Chapter III, on the way to the tower: Vasco climbs out of the pit with something for Alan
  // Vasco up his ladder and out of the pit, onto the floor by its near edge
  S.vascoOut = async function (v, x) { // (x: over the rim where he is; else at his ladder)
    x = x || PIT_LADDER; if (Math.abs(v.x - x) > 6) await v.walkTo(x, PIT_RIM);
    if (await S.climbOut(v, x)) return;
    if (window.SPRITES.vasco_climb) { v.dir = 'w'; v.crossFade(0.1); v.pose = 'climb'; sfx('ladder_creak', 0.4); await T(700); v.crossFade(0.1); v.pose = null; }
    v.x = PIT_LADDER;
    v.y = 626;
  };
  S.cloisterCh3 = async function () {
    if (F().vasco_cameo) return;
    F().vasco_cameo = true;
    Sound.cue('vasco_theme');
    await G.busy(async () => {
      const p = G.player, v = G.npc('vasco');
      if (v) {
        // Alan is on his way to the tower stair when Vasco sees him: he is past the pit, so Vasco comes out on his right,
        // the side the fragment's painting has him on
        const go = p.x > 660 ? p.walkTo(660, 645) : null;
        if (go && !window.FAST) await T(p.x > 1000 ? 1200 : 300);
        if (v._pit || inPit(v)) await S.vascoOut(v);
        await go;
        await v.walkTo(p.x + 150, p.y); v.dir = 'w'; p.dir = 'e';
      }
      await S.withPair('fragment', () => say('vasco_fragment'), { out: { kept: true } }); sfx('cloth_jacket', 0.3);
      give('sanches_fragment');
      await say('vasco_sleep', 'alan_fine', 'vasco_thursday_then', 'alan_cameo');
    });
    Sound.cue(null);
  };
  // after each fling: a moment alone, and the narrator, who isn't fooled
  S.flingBeat = async function (n, stayDark) {
    // narr_fun_1 belongs to Teixeira's scene, narr_fun_2 to Duarte's, narr_fun_3 to Zé
    await G.fade(true);
    await T(900);
    await G.say('narr_fun_' + n, { offscreen: true });
    await T(600);
    if (!stayDark) await G.fade(false);
  };
  // Thursday morning, after the call to his mother: the cloister, two coffees, the Romans
  S.thursday = async function () {
    if (!F().vasco_thursday) return;
    F().thursday = true;
    Sound.cue('vasco_theme', { sticky: true }); // Thursday, the coffees, the reserve
    await G.fade(true); G.endStill();
    // first the front of the Sé, the fog gone (js/story/outside.js)
    if (S.seMorning) await S.seMorning(on => { const c = S.CHARS.alan.frames.sets && S.CHARS.alan.frames.sets.coffees; G.player.set = on && c && c.walk && c.walk.length ? 'coffees' : null; });
    await G.goRoom('se_cloister', 'map', { instant: true, noEnter: true, noSave: true, pos: [260, 650, 'e'] });
    const p = G.player, v = G.npc('vasco');
    // Vasco is down in the pit with his trowel (it stays in his hand while he talks, when that frame is painted)
    const trowel = c => {
      if (!v) return;
      if (S.CHARS.vasco.frames.sets && S.CHARS.vasco.frames.sets.trowel) { v.pose = null; v.set = c ? 'trowel' : null; } else v.pose = c && window.SPRITES.vasco_trowel ? 'trowel' : null;
    };
    if (v) { v.x = 880; v.y = PIT_RIM; v.dir = 'w'; trowel(true); }
    // two coffees: with an approved carry walk he walks with them (the 'coffees' set), else he holds the pose
    const cs = S.CHARS.alan.frames.sets && S.CHARS.alan.frames.sets.coffees, carry = !!(cs && cs.walk && cs.walk.length);
    const coffees = on => { if (carry) { p.set = on ? 'coffees' : null; p.pose = null; } else p.pose = on && window.SPRITES.alan_coffees ? 'coffees' : null; };
    coffees(true); if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(['alan', 'vasco'].flatMap(c => Object.values(S.CHARS[c].frames.sets[c === 'alan' ? 'coffees' : 'trowel']).flat(3)).filter(k => window.SPRITES[k]).map(k => 'spr:' + k));
    await T(500); await G.fade(false);
    // Alan comes to the rim and looks down at him
    await p.walkTo(700, 628); p.dir = 'e'; coffees(true);
    await say('alan_romans', 'vasco_closed', 'alan_wait', 'alan_documents', 'vasco_loan');
    trowel(false); // (both cups stay in Alan's hands until one of them is Vasco's)
    // he comes up the ladder for his coffee
    if (v) {
      const E = window.Engine; // (his cup, ready for the moment the two of them part)
      if (E.ensure && !window.FAST) E.ensure(Object.keys(window.SPRITES).filter(k => /^vasco_(lu_)?coffee/.test(k)).map(k => 'spr:' + k));
      await S.vascoOut(v); v.dir = 'w';
      const at = window.SPRITES.pair_vasco_coffee ? S.pairPartnerAt('pair_vasco_coffee') : { x: 800, y: 630 }; // (where the painting has him, so Alan needn't move)
      await v.walkTo(at.x, at.y); v.dir = 'w';
    }
    // one cup each, and the picture stays until the fade: neither of them puts his down
    const given = v && await S.pairIn(v, 'pair_vasco_coffee', { walk: false }); await T(2600);
    // and the two of them sit down in the hole, on the ladder, out of the wind
    await G.fade(true);
    if (given) { p.pairWho = p.pairNpc = p.pairKey = null; v.visible = true; v.alpha = 1; } coffees(false); p.pose = null;
    p.x = 760; p.y = PIT_RIM; p.dir = 'e';
    if (v) { v.x = 860; v.y = PIT_RIM; v.dir = 'w'; }
    const sat = S.vpair('ladder'); if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(['spr:pair_vasco_ladder', 'spr:vasco_stand_up', 'spr:vasco_hand_out']);
    await G.fade(false); await T(800);
    // the Sé strikes nine
    for (let i = 0; i < 9; i++) setTimeout(() => sfx('hour', 0.8, 1), window.FAST ? 0 : 400 + i * 1500);
    await G.say('narr_thursday', { offscreen: true });
    await T(window.FAST ? 20 : 1200);
    await G.say('narr_thursday_2', { offscreen: true }); // an ordinary Thursday: the Sé strikes nine
    await T(window.FAST ? 20 : 1500);
    // the debt: the truth about the twin, and the tongue that rang, only bronze now
    if (F().twin_lent) {
      await say('alan_thu_truth', 'vasco_thu_pause', 'alan_thu_return');
      if (F().fragment_given) await say('alan_thu_fragment'); // the little one went to a fisherman
      await say('vasco_thu_catalogue', 'alan_thu_owe');
    }
    else await T(window.FAST ? 20 : 2500);
    // a moment later they are on their feet (the change is made in the dark), and he holds out his hand. Without that they
    // stay as they sit, until the credits
    if (F().twin_lent) {
      await G.fade(true);
      if (sat) sat(); p.pose = null; p.dir = 'e'; if (v) { v.set = null; v.pose = null; v.x = Math.max(v.x, 905); v.dir = 'w'; }
      await T(500); await G.fade(false); await T(500);
      if (v && window.SPRITES.vasco_hand_out) v.pose = 'hand_out';
      await say('vasco_thu_down');
      if (v) v.pose = null;
    }
    if (F().twin_lent) await S.vascoLove();
  };

  // ---------------------------------------------------------------- the register, back at the shop
  // Inês reads it as soon as Alan walks in; its last page sends him to the tavern
  S.readRegister = async function () {
    if (!F().heist_done || F().reserve_raided) return;
    const ines = G.npc('ines');
    await G.busy(async () => {
      if (ines) { ines.engaged++; }
      await say('ines_liked_2', 'alan_key');
      await S.readRegisterPages();
      await say('ines_irmandade'); S.lore('irmandade');
      await say('ines_register_fado', 'ines_sketch_3');
      F().reserve_raided = true;
      if (ines) ines.engaged--;
    });
  };
  const shopEnter = ROOMS.shop.enter;
  ROOMS.shop.enter = async function (entry) {
    if (F().heist_done && !F().reserve_raided && G.npc('ines')) return S.readRegister();
    if (shopEnter) return shopEnter.call(this, entry);
  };

  // ================================================================ THE RESERVE (the Sé museum's store room)
  // Only ever visited with Vasco: in Chapter III for the twin, and on Thursday.
  const STORE_STAIR = [250, 612], STORE_SHELF = [560, 592];
  const inStore = () => !!F().store_scene;
  ROOMS.se_store = {
    name: 'Sé de Lisboa · reserve', bg: 'se_store', music: () => F().store_scene ? 'vasco_theme' : 'se_exhibition', ambience: 'museum', acoustic: 'convent', floor: 'stone', noSave: true,
    // the flagstones, clear of the stairs (left) and the big crate (right)
    walk: [[0, 600], [290, 578], [305, 548], [1060, 548], [1070, 642], [1280, 646], [1280, 716], [0, 716]],
    scale: [548, 250, 716, 372],
    light: { ambient: 'rgb(200,190,170)', base: 0.8, rim: 'rgba(255,220,160,0.2)', rimSide: 1 },
    lights: [
      { x: 652, y: 128, rgb: '255,214,150', kind: 'steady', glow: 70, ga: 0.22, power: 0.36, reach: 900, shadow: 0.5, floor: [652, 590], height: 470 }, // the work lamp
      { x: 780, y: 150, rgb: '225,232,240', power: 0.14, reach: 700, shadow: false }, // fog-light from the high window
    ],
    entries: { default: STORE_STAIR.concat('e'), se_museum: STORE_STAIR.concat('e') },
    anim(g, t) {
      FX.motes(g, t, 300, 100, 700, 420, 30, '245,230,200');
      FX.shaft(g, [[748, 120], [818, 120], [760, 600], [560, 600]], '225,232,240', 0.035, 0.35); // light from the barred window
      FX.moth(g, t, 652, 142, 30, 12, 3); // round the work lamp
    },
    animBack(g, t) { S.windowFog(g, t, [748, 115, 70, 70], '225,230,236', 0.18); FX.billow(g, G.bgImage(), [800, 260, 150, 240], t, 1.2, 9); }, // fog past the bars; the dust sheet in the draught
    layers: [{ img: 'store_lamp_under', x: 610, y: 36, k: 0.5 }, { img: 'store_lamp', x: 619, y: 45, k: 0.5, pivot: [654, 45], swing: t => 0.9 * Math.sin(t * 0.6) }], // the pendant lamp in the draught (scripts/swing_cut.py)
    npcs: [{ id: 'vasco', x: 260, y: 640, dir: 'e', name: 'Dr. Vasco Teles', when: inStore, look: () => say(S.keyOff() ? 'narr_look_vasco_nokey' : 'narr_look_vasco'), talk: () => S.vascoIdle(), items: { ...S.VASCO_ITEMS, any: 'alan_fail_04' } }],
    hotspots: [
      { name: 'Shelves', rect: [280, 150, 700, 370], look: 'narr_look_store' },
      { name: 'Stairs up', rect: [40, 120, 240, 460], at: [200, 610], exit: 'se_museum', entry: 'se_store' },
    ],
  };
  ROOMS.se_museum.entries.se_store = [1000, 640, 'w'];

  // Chapter III: honest for once. The apology, the clapper, and very nearly a kiss
  S.vascoTwin = async function () {
    const p = G.player;
    Sound.cue('vasco_theme', { sticky: true }); // down to the reserve with him, and back
    await G.busy(async () => {
      if (F().heist_done) await say('alan_vasco_sorry_2', 'vasco_hook_3', 'vasco_forgive'); // wry: he knew all along
      else await say('vasco_what');
      await say('alan_vasco_clapper');
      const vk = G.npc('vasco');
      if (vk && window.SPRITES.vasco_keys) vk.pose = 'keys'; // a long look, then his keys
      await say('vasco_come_down');
      if (vk) vk.pose = null;
      // he leads the way back through the museum and down into the reserve
      const v0 = G.npc('vasco');
      if (v0 && !window.FAST) { v0.walkTo(1210, 640); await T(500); await p.walkTo(1120, 650); }
      await G.fade(true);
      F().store_scene = true;
      await G.goRoom('se_store', null, { instant: true, noEnter: true, noSave: true, pos: [STORE_STAIR[0] - 60, STORE_STAIR[1] + 20, 'e'] });
      const v = G.npc('vasco'); if (v) { v.x = STORE_STAIR[0] + 40; v.y = STORE_STAIR[1]; v.dir = 'e'; }
      sfx('key_jingle', 0.5); sfx('door', 0.4);
      await G.fade(false);
      if (v) { await v.walkTo(STORE_SHELF[0] + 90, STORE_SHELF[1] - 10); v.dir = 'n'; }
      await p.walkTo(STORE_SHELF[0] - 40, STORE_SHELF[1] + 10); p.dir = 'e';
      if (v) { v.dir = 'n'; if (window.SPRITES.vasco_back_read) v.pose = 'back_read'; await T(700); }
      await say('vasco_tag');
      // the clapper off the shelf: lifted, and carried over in both arms
      if (v && window.SPRITES.vasco_clapper_lift) { v.dir = 'w'; v.pose = 'clapper_lift'; sfx('brass_heavy', 0.4); await T(900); }
      if (v && S.CHARS.vasco.frames.sets.clapper) { v.pose = null; v.set = 'clapper'; v.dir = 'w'; await p.walkTo(v.x - 130, v.y + 2); p.dir = 'e'; } // he holds it; Alan comes to him (no walk is painted with it)
      else if (v) { v.pose = null; v.dir = 'w'; await v.walkTo(p.x + 130, p.y - 2); v.dir = 'w'; }
      // Rui told Alan about the complaint (Chapter II): he asks, straight, before he takes anything
      if (F().knows_withdrawn) {
        await say('alan_vcall_2', 'vasco_vcall_2', 'alan_vcall_3');
        await T(900); // [pause]
        await say('vasco_vcall_3');
        await T(900); // [pause]
        await say('alan_vcall_4');
      }
      if (!(v && v.set === 'clapper')) sfx('brass_heavy', 0.4);
      if (v && window.SPRITES.vasco_clapper_give) v.pose = 'clapper_give'; // holding it out
      await say('vasco_store_loan');
      if (v) v.pose = null;
      await say('alan_owe_one');
      give('twin'); F().twin_lent = true;
      // he doesn't let go of it
      await S.withPair('clapper', async () => { await say('vasco_dust', 'alan_dust'); await T(1400); if (v) { v.set = null; } }, { out: { kept: true, pose: window.SPRITES.alan_ring_ready ? 'ringReady' : null } });
      if (v) { v.set = null; v.pose = null; } // (Alan has it now: in his own two hands, then away in the bag)
      await T(1100); sfx('cloth_jacket', 0.35); p.crossFade(0.2); p.pose = null;
      if (v && !window.FAST && v.x < p.x + 140) { await v.walkTo(p.x + 142, v.y); v.dir = 'w'; } // and he steps away from him
      await say('vasco_not_here', 'alan_withhold_2', 'vasco_thursday_truth');
      F().vasco_thursday = true; // (saves where the heist never happened: this is their Thursday too)
      // back up the stairs; Vasco stays with his crates
      await G.fade(true);
      F().store_scene = false;
      await G.goRoom('se_museum', 'se_store', { instant: true, noEnter: true });
      await G.fade(false);
      Sound.cue(null);
      await say('alan_twin_guilt');
    });
    G.autosave();
  };

  // Thursday, after the coffee and the truth: downstairs, and this time nobody stops
  // (the game's last romance: the epilogue's ending card follows it)
  S.vascoLove = async function () {
    const p = G.player;
    F().vasco_love = true;
    await G.fade(true); G.endStill && G.endStill();
    F().store_scene = true;
    await G.goRoom('se_store', null, { instant: true, noEnter: true, noSave: true, pos: [STORE_STAIR[0] - 60, STORE_STAIR[1] + 20, 'e'] });
    const v = G.npc('vasco'); if (v) { v.x = STORE_STAIR[0] + 40; v.y = STORE_STAIR[1]; v.dir = 'e'; v.pose = null; v.set = null; }
    await G.fade(false);
    if (v) { await v.walkTo(STORE_SHELF[0] + 60, STORE_SHELF[1] - 10); v.dir = 'w'; }
    await p.walkTo(STORE_SHELF[0] - 60, STORE_SHELF[1]); p.dir = 'e';
    await say('vasco_love_1', 'alan_love_1', 'vasco_love_2');
    // against the shelving, the tie pulled loose (the painted pair, as in the pit)
    const v0 = G.npc('vasco'), brow = !!(v0 && AF.pairRunIn.pair_vasco_brow);
    // into the kiss: the hand on his cheek, the step in, the two lines with their foreheads together, then the kiss
    const kiss = async () => {
      if (!brow) { sfx('v_alan_mmm', 0.5); const k = v0 && window.SPRITES.pair_vasco_kiss && await S.pairIn(v0, 'pair_vasco_kiss'); await T(1600); await say('alan_love_tie', 'vasco_love_tie'); return k; }
      if (window.Engine.ensure && !window.FAST) window.Engine.ensure(LEAN.concat('pair_vasco_kiss').map(f => 'spr:' + f));
      await S.pairIn(v0, 'pair_vasco_brow'); await T(700);
      sfx('cloth_shirt', 0.25); await say('alan_love_tie', 'vasco_love_tie'); await T(350);
      sfx('v_alan_mmm', 0.5); await S.pairStep('pair_vasco_kiss'); await T(1900);
      return true;
    };
    if (S.discreet()) { // Discreet: from the kiss straight to the afterwards, in the dark
      const k = await kiss(); await G.fade(true); if (k) await S.pairOut(v0); // (dark while they are still in each other's arms)
      await G.say('narr_store', { offscreen: true });
      await say('vasco_after_2', 'alan_after_every');
    } else {
      // the kiss (they stay in each other's arms under the painting), the painting, black; then the two of them on the floor.
      // The change of picture is made while the screen is black, never showing them standing or apart in between
      const E = window.Engine, v1 = v0;
      const got = E.ensure && !window.FAST && window.SPRITES.pair_vasco_after ? E.ensure(['spr:pair_vasco_after']) : null;
      const inKiss = await kiss();
      if (G.hasArt('still:still_store_kiss')) {
        sfx('v_alan_sigh', 0.45);
        if (!window.FAST) for (let i = 0; i < 10; i++) T(600 + i * 1500).then(() => { if (E.still) sfx('hour', 0.1, 1); }); // the Sé strikes ten, far up over them
        await G.showStill('still_store_kiss', () => G.say('narr_store', { offscreen: true }), { zoom: [1.02, 1.14], pan: [[0.5, 0.45], [0.48, 0.4]], keep: true });
        await G.fade(true);
      } else { await G.fade(true); await T(900); await G.say('narr_store', { offscreen: true }); }
      G.endStill && G.endStill(); await T(1100); // (the painting takes a second to go: all of it in the dark)
      await got;
      if (inKiss) await S.pairOut(v1);
      // later: on the floor against the shelves, shirts open, laughing, the clapper between them: the two of them in the
      // room (pair_vasco_after, a cut under the black); the narrator has the last word over them, then the dark
      const after = async () => {
        await G.fade(false);
        sfx('v_vasco_laugh', 0.45);
        await T(900); await say('vasco_love_romans', 'alan_love_romans');
        sfx('v_alan_chuckle', 0.45);
        await T(700);
        await say('vasco_after_1', 'alan_after_v', 'vasco_after_3', 'alan_after_know', 'vasco_after_2', 'alan_after_every');
        await T(600);
        await G.say('narr_fun_4', { offscreen: true }); // the narrator, who isn't fooled, and isn't joking either
      };
      if (window.SPRITES.pair_vasco_after) { const end = S.vpair('after'); await after(); await G.fade(true); if (end) end(); }
      else await S.withPair('kiss', after);
      F().store_scene = false;
      await G.fade(true);
      return;
    }
    F().store_scene = false;
    await S.flingBeat(4, true); // the narrator, who isn't fooled, and isn't joking either
    G.endStill();
  };

  window.EXTRA_STILLS = (window.EXTRA_STILLS || []).concat('still_se_reserve', 'still_store_kiss');
})();
