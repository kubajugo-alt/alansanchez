// Chapter V — The Drowned Bell: Carmo at midnight, the cistern rite, dawn, epilogue.
(function () {
  const { G, F, say, ROOMS, posed, joke, give, sfx } = window.S;
  // a still, or a fallback painting while a still is missing
  S.still = (name, fallback, fn, opts) => G.showStill(G.hasArt('still:' + name) ? name : fallback, fn, opts);

  // ================================================================ CARMO AT MIDNIGHT
  ROOMS.convent_night = {
    quietTo: ['convent'], // the sound between rooms (engine/rooms.js passSound)
    name: 'Convento do Carmo — midnight', bg: 'convent_night', music: 'carmo_night', ambience: 'night', floor: 'stone', skyMask: 'convent_night_sky',
    fog: 0.3, fogRGB: '120,135,180',
    walk: [[0, 640], [230, 560], [1000, 560], [1000, 594], [790, 594], [778, 716], [0, 716]], // around the open grate, and not behind the grating leaning on the wall
    scale: [560, 230, 716, 360],
    layers: [{ img: 'convent_stone_night', x: 14, y: 88, k: 0.5 }], // the stone he washed: the bell, as by day
    light: { ambient: 'rgb(120,135,185)', base: 0.72 },
    lights: [
      { x: 800, y: 168, rgb: '200,215,255', level: t => S.moonLevel(t), glow: 90, ga: 0.2, power: 0.35, reach: 1500, rim: 0.6, shadow: 0.5, floor: [800, 470], height: 900 },
      { x: 990, y: 640, rgb: '90,255,160', kind: 'pulse', seed: 0, glow: 175, ga: 0.22, power: 0.4, reach: 650, rim: 0.7, floor: [990, 640], height: 200 },
      { actor: 'tomas', off: [0.25, -0.73], rgb: '255,190,110', kind: 'flame', seed: 9, glow: 75, ga: 0.38, power: 0.55, reach: 520, rim: 0.7, height: 160, when: () => !F().confessed }, // out once he has given it to Alan
      { actor: 'alan', off: [0.152, -0.44], offs: { alan_lantern: [0.152, -0.44], alan_lwalk1: [0.15, -0.391], alan_lwalk2: [0.181, -0.42] }, rgb: '255,190,110', kind: 'flame', seed: 11, glow: 70, ga: 0.35, power: 0.5, reach: 500, rim: 0.7, height: 160, when: () => F().has_lantern },
      { x: 1158, y: 440, rgb: '255,140,80', kind: 'candle', seed: 5, glow: 55, ga: 0.25, power: 0.15, reach: 300, shadow: false },
    ],
    entries: { default: [70, 670, 'e'], map: [70, 670, 'e'], cistern: [740, 650, 'w'] }, // up from the cistern: beside the open grate, not in it
    animBack(g, t) {
      FX.masked(g, G.mask(), m => { FX.drawClouds(m, S.nightClouds, t, 7, 0, 1); FX.birds(m, t + 11, { y0: 50, y1: 230, n: 2, period: 13, color: 'rgba(8,10,22,0.85)', size: 6 }); }); // and bats
      [[1135, 434], [1145, 433], [1155, 433], [1170, 433]].forEach(([x, y], i) => FX.flame(g, t, x, y, 6, i * 1.7, '255,160,80')); // the votive candles
      g.save(); g.beginPath(); g.ellipse(277, 448, 40, 6, 0, 0, 7); g.clip(); FX.water(g, t * 0.4, 237, 442, 80, 12, '170,190,240'); g.restore(); // moonlight on the font
    },
    anim(g, t) {
      S.carry();
      FX.motes(g, t, 800, 590, 400, 110, 14, '130,255,180'); // green sparks off the grate
      for (let i = 0; i < 3; i++) FX.wisps(g, t + i * 1.3, 900 + i * 90, 640, { n: 5, rise: 120, spread: 30, rgb: '120,255,180', a: 0.06, size: 26, speed: 0.12 });
    },
    npcs: [
      { id: 'tomas', ch: 'tomas_night', x: 430, y: 600, dir: 'w', set: () => F().confessed ? 'pray' : null, name: 'Father Tomás', look: 'narr_look_tomas_night', talk: () => S.tomasConfession(), when: () => !F().won,
        items: { tongue: 'tomas_item_tongue', any: 'alan_fail_07' } },
      // (Rui is outside, in the square, by his car: js/story/outside.js)
    ],
    hotspots: [
      { name: 'Weeping stone', rect: [40, 125, 190, 345], look: 'narr_stone_washed' },
      { name: 'Ruined arches', rect: [320, 0, 330, 500], look: 'narr_look_arches' },
      { name: 'Open grate', rect: [790, 585, 420, 120], at: [760, 645], face: 'e', look: 'narr_look_grate',
        use: async () => {
          if (!F().has_lantern) return say('alan_need_lantern');
          if (F().vasco_thursday && !F().descent_thought) { F().descent_thought = true; await G.say('narr_descent', { offscreen: true }); }
          await joke('alan_descend'); sfx('stairs'); await G.goRoom('pass_stair', 'convent_night'); // the passages (js/story/passages.js), and through them the cistern
        } },
      { name: 'Way out', rect: [0, 590, 60, 126], at: [30, 672], exit: 'carmo_out', entry: 'convent_night' },
    ],
    async enter() {
      G.setClock('00:10');
      if (!F().night_entered) { F().night_entered = true; await say('narr_look_convent_night'); await S.tomasGrate(); }
    },
  };
  S.moonLevel = t => 1 - 0.75 * S.nightClouds.alphaAt(800 + FX.cloudOffset(S.nightClouds, t, 7), 188);
  // his first words: who went down, and with whom (a save from inside the nave before these lines hears them when he talks)
  S.tomasGrate = async () => { if (F().grate_told) return; F().grate_told = true; await say('tomas_grate_1', 'tomas_grate_2', 'alan_grate_ines', 'tomas_grate_3'); };
  S.tomasConfession = async function () {
    if (F().confessed) return say(G.has('lantern') || F().bell_lit ? 'tomas_pray' : 'tomas_lantern');
    await S.tomasGrate();
    await say('tomas_grate_4', 'tomas_grate_5', 'alan_ask_midnight', 'tomas_night_hello'); // he couldn't follow them down, and why: 1955
    const kneel = window.Engine.ensure && !window.FAST && window.SPRITES.tomas_kneel ? window.Engine.ensure(['spr:tomas_kneel']) : null; // (ready for the moment he kneels)
    G.cutscene = true;
    try {
      // the three paintings dissolve one into the next; only the last fades back to the room
      await S.still('still_1955_a', 'cistern', () => say('tomas_boy'), { sepia: true, grain: true, zoom: [1.02, 1.12], keep: true });
      await S.still('still_1955_b', 'cistern', () => say('tomas_ran'), { sepia: true, grain: true, zoom: [1.06, 1.0], keep: true, cross: true });
      await S.still('still_1955_c', 'convent_night', () => say('tomas_count', 'tomas_1955_water'), { sepia: true, grain: true, zoom: [1.0, 1.1], cross: true });
    } finally { G.cutscene = false; }
    await say('alan_thanks', 'tomas_lantern', 'tomas_hurry', 'gag_tomas', 'gag_alan_tomas');
    await kneel;
    F().confessed = true; F().has_lantern = true; give('lantern');
    // the lantern is Alan's now: Tomás's hand is left open and empty, then he goes down on his knees to pray
    { const tm = G.npc('tomas'); if (tm) { tm.crossFade(0.06); tm.set = 'empty'; await G.wait(window.FAST ? 20 : 700); tm.set = 'pray'; await G.wait(window.FAST ? 20 : 1500); } }
  };

  // ================================================================ THE CISTERN
  // Lacerda is the Brotherhood: he knows the rite and the order, and needs only a founder's hand on
  // the bronze. He watches everything, and lets Alan free Inês and light the bell (he wants it rung).
  // Steps: 1 knife on Inês's ropes, 2 lantern to Inês (the marks appear), 3 knife on Alan's palm,
  // 4 the tongue on the marks, last to first. The first strike shows him what Alan is doing, and the
  // water won't obey him against the hand on the bell (Bastos's rule), so he comes along the walkway
  // for the hand: each correct strike lets him gain a stage, dawdling or a wrong strike too, and if he
  // reaches the platform before the fourth note, the water has Alan. Six marks of water, as before.
  const ORDER = ['sanches', 'coutinho', 'bastos', 'ferreira'];
  // the four founders' letters on the bronze: their middles, and where each one's glow (art/layers/mark_<id>.webp, four times the size) lies
  const MARKS = { ferreira: [608, 217], coutinho: [699, 217], sanches: [600, 273], bastos: [703, 270] };
  const LETTERS = { ferreira: [595, 198.5], coutinho: [682.75, 196.75], sanches: [585.25, 251], bastos: [685, 247] };
  const PLATFORM = [690, 420], CAUSEWAY_END = [600, 428]; // on the platform's front band; the walkway's top, where it meets it
  ROOMS.cistern = {
    quiet: true, // the sound between rooms (engine/rooms.js passSound)
    name: 'The Cistern', bg: 'cistern', noSave: true, music: () => F().won ? null : F().bell_lit ? 'bell_motif' : 'cistern_deep', // the rite: the bell's motif ambience: 'cistern', floor: 'wet',
    fog: () => F().won ? 0 : 0.16, fogRGB: '90,140,120',
    shake: t => S.shakeAt(t), // the room jolts when Lacerda surges, when someone hits the water, and rumbles as the bell goes quiet
    // the walkway between its two curbs, out to the front of the bell's platform (the rim hangs too low to stand under), and off the pillar's plinth
    walk: [[0, 560], [196, 560], [200, 540], [568, 428], [600, 421], [712, 419], [714, 423], [640, 425], [612, 432], [370, 540], [372, 560], [960, 560], [960, 604], [1228, 604], [1280, 640], [1280, 716], [0, 716]],
    scale: [420, 192, 716, 378],
    light: () => F().won ? { ambient: 'rgb(200,190,170)', base: 0.8 } : { ambient: 'rgb(150,165,135)', base: 0.6, flickerShade: 0.32 },
    lights: [
      { x: 102, y: 205, rgb: '255,150,60', kind: 'torch', seed: 2, glow: 150, ga: 0.35, power: 0.75, reach: 1150, rim: 0.7, floor: [100, 560], height: 420 },
      { x: 1215, y: 250, rgb: '255,150,60', kind: 'torch', seed: 4, glow: 120, ga: 0.3, power: 0.6, reach: 950, rim: 0.7, floor: [1215, 560], height: 380 },
      { x: 650, y: 470, rgb: '110,255,170', kind: 'pulse', seed: 2, power: 0.22, reach: 700, rim: 0.5, shadow: false },
      { actor: 'ines', off: [0, -0.85], offs: { ines_lantern: [-0.01, -0.88], ines_lantern_talk: [-0.01, -0.84], ines_lwalk1: [0.15, -0.75], ines_lwalk2: [0.15, -0.75], ines_block: [0.14, -1.04] }, rgb: '255,195,120', kind: 'flame', seed: 8, glow: 90, ga: 0.4, power: 0.6, reach: 700, rim: 0.8, height: 120, when: () => F().bell_lit && !F().lamp_lost && !F().won },
      // the lantern out of her hand, still burning till the water has it; then the four marks' own light on the bronze and the platform
      { get x() { return flying ? flying.x : 0; }, get y() { return flying ? flying.y : 0; }, rgb: '255,195,120', kind: 'flame', seed: 8, glow: 70, ga: 0.4, power: 0.6, reach: 700, rim: 0.8, height: 120, when: () => !!flying && !flying.out },
      { x: 652, y: 270, rgb: '130,255,200', kind: 'pulse', seed: 6, power: 0.45, reach: 620, rim: 0.8, floor: [652, 430], height: 160, shadow: false, level: () => ownLight(), when: () => !!F().lamp_lost && !F().won },
      { actor: 'alan', off: [0.152, -0.44], offs: { alan_lantern: [0.152, -0.44], alan_lwalk1: [0.15, -0.391], alan_lwalk2: [0.181, -0.42] }, rgb: '255,190,110', kind: 'flame', seed: 11, glow: 60, ga: 0.3, power: 0.4, reach: 450, rim: 0.6, height: 160, when: () => F().has_lantern && !F().bell_lit },
    ],
    entries: { default: [140, 640, 'e'], convent: [140, 640, 'e'] },
    layers: [
      { img: 'cistern_plate', x: 0, y: 0, full: true },
      { img: 'cistern_bell', x: 524, y: 0, k: 0.25, pivot: [652, 0], swing: t => 0.4 * Math.sin(t * 0.6) + S.bellShudder(t), over: (g, t) => S.drawMarks(g, t) },
      // (only to have the letters' glows loaded with the room: S.drawMarks lays them on the bell, so they swing with it)
      ...Object.keys(LETTERS).map(id => ({ img: 'mark_' + id, x: 0, y: 0, when: () => false })),
    ],
    animBack(g, t) {
      S.filmLoad(); S.seaLoad('flood');
      const im = G.bgImage();
      FX.sway(g, im, [84, 130, 34, 100], t * 3.2, 1.6, 0, true); FX.sway(g, im, [1199, 192, 37, 72], t * 3.4, 1.4, 1.1, true); // the torch flames licking
      // their reflections: the black water's loop, if it has one (js/story/sea.js), else rippled here. (The green light on
      // the water, in anim, is the bell's and stays either way; the rite's rising water, rings and marks are drawn over it.)
      if (!S.seaLoop(g, 'cistern')) { FX.ripple(g, im, [192, 410, 48, 96], t, 1.6, 0.4); FX.ripple(g, im, [1198, 395, 46, 95], t + 1, 1.6, 0.4); }
    },
    anim(g, t) {
      S.carry();
      FX.wisps(g, t, 100, 128, { n: 5, rise: 100, spread: 14, rgb: '25,20,14', a: 0.12, size: 12, speed: 0.15, dark: true }); FX.wisps(g, t + 2, 1215, 188, { n: 5, rise: 90, spread: 14, rgb: '25,20,14', a: 0.12, size: 12, speed: 0.15, dark: true }); // torch soot
      if (!S.seaOn('cistern')) FX.water(g, t, 160, 400, 850, 140, '120,255,170');
      FX.drips(g, t, [[330, 470, 120, 4.3], [940, 505, 150, 5.7], [470, 440, 140, 6.9]], '170,255,210', dropRing());
      FX.embers(g, t, 104, 175, 7); FX.embers(g, t + 3, 1216, 225, 6);
      if (F().sinkAt) FX.drips(g, t, [[F().sinkAt[0], F().sinkAt[1], F().sinkAt[1] - 1, 1.2]], '170,255,210', dropRing());
      if (S.seaFrame && S.film('arm')) S.drawFlood(g, t);
      S.drawPuddle(g, t);
      S.drawTideMarks(g, t);
      S.drawBellHit(g, t);
      if (F().ringing) for (let i = 0; i < 3; i++) { // the fourth note drawn back in: rings close on the bell, brighter as they reach it
        const r = 480 - ((t * 220) + i * 160) % 480;
        if (swell()) S.swell.air(652, 300, r * 1.25, 0.9 * (1 - r / 480) * Math.min(1, r / 90)); else softRing(g, 652, 260, r, r * 0.45, '150,255,210', 0.12 * (1 - r / 480), 3);
      }
      if (S.swell) S.swell.draw(g, t, m => { S.seaCover(m, 'cistern'); offStone(m); if (fc && F().water > 0 && !F().won && S.seaOnFlood) m.drawImage(fc, 0, 480, 1280, 240, 0, 480, 1280, 240); });
      S.drawSplashes(g, t, true);
      S.idleHint(t); S.raceTick(t); S.floatTick(t);
    },
    animFg(g, t) { if (S.seaFrame && S.film('arm')) S.drawWading(g, t); else S.drawFlood(g, t); S.drawVortex(g, t); drawLamp(g); S.drawWet(g, t); S.drawLiving(g, t); S.drawSplashes(g, t); if (F().won) { g.fillStyle = 'rgba(255,200,140,0.08)'; g.fillRect(0, 0, 1280, 720); } },
    npcs: [
      { id: 'lacerda', ch: 'lacerda_robe', x: 845, y: 572, dir: 'w', fixedDir: true, name: 'Lacerda', when: () => !F().won,
        look: 'narr_look_lacerda_robe', talk: () => say('lacerda_patient'), // ("You killed him." was said once, on the way in)
        take: () => S.cisternDeath(),
        items: { ledger: () => S.giveLedger(), tongue: () => S.cisternDeath(), knife: () => S.cisternDeath(), any: 'alan_fail_lacerda_item' } },
      { id: 'ines', x: 1078, y: 640, dir: 'w', fixedDir: true, set: () => F().bell_lit ? 'lantern' : F().ines_free ? 'freed' : 'tied', name: 'Inês',
        look: () => say(F().ines_wet ? 'narr_look_ines_free' : F().ines_free ? 'narr_look_ines_loose' : 'narr_look_ines_tied'), talk: () => say(S.cisternHint()),
        items: { knife: () => S.cutRopes(), lantern: () => S.giveLantern(), any: 'alan_fail_07' } },
    ],
    hotspots: [
      { name: 'Waterline marks', rect: [990, 280, 160, 300], look: 'narr_look_marks' },
      { name: 'Walkway', rect: [210, 410, 560, 150], look: 'narr_look_walkway' },
      { name: 'The Drowned Bell', rect: [533, 60, 236, 330], reach: false, look: 'narr_look_bell',
        use: () => say(!F().bell_lit ? 'alan_too_dark' : !F().blood ? 'alan_need_blood' : 'ines_hint_lastfirst'),
        items: { tongue: () => S.strike(null), any: 'alan_fail_09' } },
      ...Object.keys(MARKS).map(id => ({ name: () => `${id[0].toUpperCase() + id.slice(1)} mark`, rect: [MARKS[id][0] - 26, MARKS[id][1] - 22, 52, 44], reach: false,
        when: () => F().bell_lit, look: () => S.markHint(), use: () => F().strikes && G.has('tongue') ? S.strike(id) : S.markHint(), items: { tongue: () => S.strike(id), any: 'alan_fail_09' } })),
      { name: 'Black water', rect: [160, 395, 850, 150], look: 'narr_look_cistern' },
    ],
    self: { items: { knife: () => S.cutPalm(), any: 'alan_fail_06' } },
    async enter() {
      // the finale's own frames, loaded now rather than when first needed (the surge, the throw, afloat, the grab)
      G.ensure(FINALE_FRAMES);
      if (!F().won) S.riteClock();
      if (F().finaleIntro) return;
      F().finaleIntro = true; F().water = 0; F().strikes = 0;
      Sound.cue('lacerda_theme'); // Lacerda, with Inês tied up behind him
      await G.player.walkTo(330, 640); G.player.dir = 'e';
      await say('lacerda_joaquim', 'alan_fin_angry', 'lacerda_spared_2', 'lacerda_ze', 'lacerda_demand', 'lacerda_font', 'lacerda_interrupted', 'lacerda_father');
      if (F().saw_afonso) await say('alan_father_photo'); // the boy in the photograph behind his counter
      await say('alan_father');
      S.lore && S.lore('father');
      await say('ines_warn', 'lacerda_quiet');
      Sound.cue(null);
      G.checkpoint();
    },
  };
  // each strike: the bell shudders on its chain, rings spread over the black water
  // and the bronze flares, green for a note rung backward, amber for a wrong one
  // a ring of light, soft-edged; and a ring on the water: a swell with a lit side and a dark one, broken where the
  // surface moves, stronger toward us
  const softRing = (g, x, y, rx, ry, rgb, a, w) => { for (const [k, m] of [[7, 0.1], [3, 0.2], [1, 0.45]]) { g.strokeStyle = `rgba(${rgb},${a * m})`; g.lineWidth = w * k; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.stroke(); } };
  const ripple = (g, x, y, rx, ry, rgb, a, t) => {
    a *= 0.5; if (a < 0.01) return;
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 40; i++) {
      const p = i / 40 * Math.PI * 2, n = 0.5 + 0.5 * Math.sin(p * 5 + rx * 0.05 + t) * Math.sin(p * 9 - t * 1.7), near = 0.55 + 0.45 * Math.sin(p), al = a * n * near, w = 1 + 2.2 * near;
      if (al < 0.01) continue;
      const wob = 1 + 0.012 * Math.sin(p * 7 + t * 3);
      g.lineWidth = w * 1.6; g.strokeStyle = `rgba(0,14,10,${al * 0.7})`; g.beginPath(); g.ellipse(x, y + w, rx * wob, ry * wob, 0, p, p + 0.17); g.stroke();
      g.lineWidth = w; g.strokeStyle = `rgba(${rgb},${al * 0.75})`; g.beginPath(); g.ellipse(x, y, rx * wob, ry * wob, 0, p, p + 0.17); g.stroke();
    }
    g.restore();
  };
  // the rings above are the fallback: with WebGL the water itself is bent (js/story/swell.js)
  // the stone in the pool: the walkway and the bell's platform, the pillars' feet
  const offStone = m => {
    m.save(); m.globalCompositeOperation = 'destination-out'; m.filter = 'blur(1.5px)'; m.beginPath();
    [[186, 550], [194, 532], [545, 421], [553, 407], [627, 405], [627, 394], [678, 394], [680, 405], [735, 408], [750, 418], [748, 434], [716, 440], [644, 439], [462, 550]].forEach((p, i) => i ? m.lineTo(...p) : m.moveTo(...p)); m.closePath();
    for (const [x, y, w, h] of [[160, 370, 109, 51], [336, 370, 83, 35], [520, 370, 53, 18], [871, 370, 77, 37], [1222, 370, 60, 46]]) m.rect(x, y, w, h);
    m.fill(); m.restore();
  };
  const swell = () => S.swell && S.swell.on();
  const dropRing = () => swell() ? (x, y, q) => S.swell.ring(x, y, 6 + q * 95, 0.75 * (1 - q) * (1 - q), 15) : undefined;
  let hit = null;
  S.bellHit = kind => { hit = { kind, t0: null }; };
  const hitAge = t => { if (!hit) return Infinity; if (hit.t0 === null) hit.t0 = t; return t - hit.t0; };
  const DRAWN = 9.2; // bell_drawn_in's length: the shudder grows through it and stops dead at its last suck-in
  S.bellShudder = t => { const a = hitAge(t); if (hit && hit.kind === 'drawn') return a < DRAWN ? 1.8 * (a / DRAWN) ** 2 * Math.sin(a * 9) : 0; return a < 4 ? 1.8 * Math.exp(-a * 1.3) * Math.sin(a * 9) : 0; };
  S.drawBellHit = function (g, t) {
    const a = hitAge(t), drawn = hit && hit.kind === 'drawn'; if (a > (drawn ? DRAWN : 5)) return;
    const rgb = hit.kind === 'wrong' ? '255,150,80' : '150,255,210';
    if (swell()) { // the water and the air take the blow (swell.js); inward when the note is drawn back
      FX.glow(g, 652, 250, 240, rgb, drawn ? 0.3 * (a / DRAWN) : 0.3 * Math.exp(-a * 1.6));
      for (let i = 0; i < 4; i++) {
        const k = drawn ? (a * 0.3 + i / 4) % 1 : (a - i * 0.5) / 4.5; if (k <= 0 || k >= 1) continue;
        const r = drawn ? 90 + (1 - k) * 620 : 80 + k * 760, f = drawn ? Math.min(1, k * 2.5) * Math.min(1, (1 - k) * 5) * Math.min(1, (DRAWN - a) * 2) : (1 - k) * Math.min(1, k * 12);
        S.swell.ring(652, 420, r, 0.62 * f, 34 + r * 0.03);
      }
      if (!drawn && a < 1.6) S.swell.air(652, 300, 60 + a * 620, 1.1 * (1 - a / 1.6));
      return;
    }
    FX.glow(g, 652, 250, 240, rgb, drawn ? 0.3 * (a / DRAWN) : 0.3 * Math.exp(-a * 1.6));
    g.save();
    // ripples stay on the water: the band of pool minus the stone walkway
    g.beginPath(); g.rect(0, 372, 1280, 176);
    g.moveTo(150, 548); g.lineTo(598, 404); g.lineTo(762, 408); g.lineTo(472, 548); g.closePath();
    g.clip('evenodd');
    if (drawn) for (let i = 0; i < 4; i++) { // ripples running in across the water to the platform
      const k = (a * 0.45 + i / 4) % 1, r = 95 + (1 - k) * 600, fade = k * Math.min(1, (DRAWN - a) * 2);
      ripple(g, 652, 414, r, r * 0.16, rgb, 0.55 * fade, t);
    }
    else for (let i = 0; i < 4; i++) {
      const k = a - i * 0.45; if (k < 0) continue;
      const r = 95 + k * 170, fade = Math.max(0, 1 - r / 760);
      ripple(g, 652, 414, r, r * 0.16, rgb, 0.55 * fade, t);
    }
    g.restore();
  };
  // the lantern once it has left Inês's hand: over the walkway and into the water on the left, with a splash of its own, and out
  // (F().lamp_lost). From then on the marks shine by themselves (ownLight: 0 the lantern's light on them, 1 their own)
  let flying = null, drowned = -1e9;
  const ownLight = () => F().lamp_lost ? Math.min(1, Math.max(0, (performance.now() - drowned - 500) / 1400)) : 0;
  const LAMP = new Image(); LAMP.src = 'art/layers/ines_lamp.webp';
  const LAMP_IN = [212, 462]; // where it goes under: farther out than she does
  const throwLamp = async (x0, y0) => {
    const L = flying = { x: x0, y: y0, rot: 0, out: false }, [x1, y1] = LAMP_IN;
    await tween(window.FAST ? 40 : 800, k => { L.x = x0 + (x1 - x0) * k; L.y = y0 + (y1 - y0) * k * k - Math.sin(k * Math.PI) * 95; L.rot = -2.6 * k; });
    L.out = true; F().lamp_lost = true; drowned = performance.now(); S.splashAt(x1, y1, false, true);
    await tween(window.FAST ? 10 : 500, k => { L.sink = k; }); // under, its glass dark
    flying = null;
  };
  const drawLamp = g => {
    const L = flying; if (!L || !LAMP.complete || !LAMP.naturalWidth) return;
    const h = 38, w = h * LAMP.naturalWidth / LAMP.naturalHeight;
    g.save(); if (L.out) { g.beginPath(); g.rect(0, 0, 1280, LAMP_IN[1] + 2); g.clip(); g.filter = 'brightness(0.35)'; }
    g.translate(L.x, L.y + (L.sink || 0) * 40); g.rotate(L.rot); g.drawImage(LAMP, -w / 2, -h / 2, w, h); g.restore();
    if (!L.out) FX.glow(g, L.x, L.y, 60, '255,195,120', 0.45);
  };
  S.drawTideMarks = function (g, t) {
    // six painted marks on the pillar; the ones under water glow
    // chiselled tide marks wrapping round the pillar, numbered in Roman; the
    // ones under water glow
    const NUM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
    g.font = "700 13px 'Cinzel', serif"; g.textAlign = 'center';
    for (let k = 1; k <= 6; k++) {
      const y = 568 - k * 46, on = (F().water || 0) >= k;
      const arc = (dy, col, w) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(1034, y + dy);
        g.quadraticCurveTo(1080, y + 10 + dy, 1140, y + 2 + dy);
        g.stroke();
      };
      if (on) { arc(0, `rgba(140,255,200,${0.7 + 0.2 * Math.sin(t * 6 + k)})`, 3); FX.glow(g, 1071, y + 4, 46, '120,255,180', 0.12); }
      else { arc(1.6, 'rgba(255,236,200,0.32)', 2.2); arc(0, 'rgba(18,12,6,0.75)', 2.6); }   // groove: dark cut, lit lower lip
      if (!on) { g.fillStyle = 'rgba(255,236,200,0.3)'; g.fillText(NUM[k - 1], 1023.8, y + 5.2); }
      g.fillStyle = on ? 'rgba(200,255,225,0.95)' : 'rgba(18,12,6,0.8)'; g.fillText(NUM[k - 1], 1023, y + 4);
    }
    g.textAlign = 'left';
  };
  // the founders' four letters: nothing on the bronze until Inês brings the lantern near, then each comes up in the light, one
  // after the other, amber; with the lantern drowned they shine by themselves, sea-blue; one that has been struck stays green.
  // (Drawn with the bell, so they swing with it.) The glows are painted; a colour of their own is laid on once and kept.
  const TINT = { own: '120,225,255', done: '120,255,180' }, tinted = {};
  const letter = (id, tint) => {
    const im = window.Engine.IMG['lay:mark_' + id]; if (!im || !tint) return im;
    const k = id + tint; if (tinted[k] && tinted[k].of === im) return tinted[k];
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.of = im;
    const m = c.getContext('2d'); m.drawImage(im, 0, 0); m.globalCompositeOperation = 'source-atop'; m.fillStyle = `rgba(${TINT[tint]},0.8)`; m.fillRect(0, 0, c.width, c.height);
    return tinted[k] = c;
  };
  let litAt = null;
  S.drawMarks = function (g, t) {
    if (!F().bell_lit || F().won) { litAt = null; return; }
    if (litAt === null) litAt = t;
    const own = ownLight();
    Object.keys(MARKS).forEach((id, i) => {
      const [x, y] = MARKS[id], [lx, ly] = LETTERS[id], done = (F().struck || []).includes(id), up = window.FAST ? 1 : Math.min(1, Math.max(0, (t - litAt - i * 0.45) / 1.1));
      const lay = (tint, a) => {
        const im = letter(id, tint); if (!im || a <= 0) return;
        FX.glow(g, x, y, 40, tint ? TINT[tint] : '255,190,100', 0.3 * a);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(im, lx, ly, im.width / 4, im.height / 4); g.restore();
      };
      const a = up * (0.88 + 0.12 * Math.sin(t * 2.6 + x)); // (breathing, each in its own time)
      if (done) lay('done', a); else { lay(null, a * (1 - own)); lay('own', a * own); }
    });
  };
  // the black water closing over Lacerda: a churning pool at his feet, foam, bubbles
  let vortex = null;
  S.drawVortex = function (g, t) {
    if (!vortex) return;
    const now = performance.now(), k = Math.min(1, (now - vortex.t0) / 900), fade = vortex.end ? Math.max(0, 1 - (now - vortex.end) / 2500) : 1;
    if (fade <= 0) { vortex = null; return; }
    const { x, y } = vortex, rx = 90 * k + 30, ry = 22 * k + 8;
    if (filmsReady()) { // it opens round him, turning faster than the film, and closes over the place when he's gone
      const w = (150 + 250 * ease(k)) * (0.55 + 0.45 * fade);
      S.drawFilm(g, 'whirl', (now - vortex.t0) / 1000 * 22, x, y + 13, w * 0.36, { w, loop: true, alpha: Math.min(1, k * 2) * fade, at: [0.5, 0.52] });
      return;
    }
    g.save(); g.globalAlpha = fade;
    const gr = g.createRadialGradient(x, y, 4, x, y, rx);
    gr.addColorStop(0, 'rgba(8,30,22,0.95)'); gr.addColorStop(0.7, 'rgba(18,60,44,0.85)'); gr.addColorStop(1, 'rgba(30,90,64,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    for (let i = 0; i < 3; i++) {
      const ph = (t * 1.8 + i / 3) % 1;
      g.strokeStyle = `rgba(170,255,215,${0.5 * (1 - ph)})`; g.lineWidth = 2.5;
      g.beginPath(); g.ellipse(x, y, rx * (0.4 + ph * 0.9), ry * (0.4 + ph * 0.9), 0, t * 2 + i, t * 2 + i + 4.5); g.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const a = t * 3 + i * 0.45, r = rx * (0.5 + 0.45 * Math.sin(t * 2.3 + i));
      g.fillStyle = 'rgba(220,255,235,0.7)';
      g.beginPath();
      g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.25 - Math.abs(Math.sin(t * 6 + i)) * 10, 2.5, 0, 7);
      g.fill();
    }
    g.restore();
  };
  // ---------------------------------------------------------------- the living water
  // Water that moves like something alive. Its shapes (an arm with a grasping hand, a crest, a ring of
  // rising tongues) come from the silhouettes in art/layers/water_*.webp; only their outline is used. What
  // fills them is drawn here, like the pool itself: the cistern seen through it, bent; dark green deep down,
  // lighter where it's thin; light running up it; a glow; spray and drops. S.living(kind, opts) starts one
  // movement and resolves when it's done (a 'follow' one runs until L.stop is set):
  //   'stir'   he calls it after the first note: arms rise toward the bell, hesitate, and slump back
  //   'surge'  he rides it along the walkway: a swell under his feet that follows him (opts.actor)
  //   'throw'  "Gladly.": a crest rises under Inês and flings her into the pool
  //   'ankles' "Take him!": small arms climb out on both sides of the walkway to Alan's feet, shiver, stop
  //   'drag'   arms come out of the pool for Lacerda and pull him off the walkway (opts.actor)
  //   'whirl'  the ring and a whirlpool where he went in, turning, until it has all of him
  const WIMG = {}; ['water_arm', 'water_crest', 'water_vortex'].forEach(n => { const i = new Image(); i.src = 'art/layers/' + n + '.webp'; WIMG[n] = i; });
  const living = [];
  // the films (js/story/sea.js) for each piece of living water, once they're loaded: where in the movement (v, 0 to 1)
  // it has risen and starts to sink, and the frames of its hold. The arm's film: 0-10 it comes up, 10-17 the hand open,
  // 18-26 closed, 28-40 open again, 40-57 it slumps back in a splash
  const HOLD = { stir: [0.4, 0.62, 10, 16], ankles: [0.45, 0.8, 10, 40], throw: [0.3, 0.5, 10, 15], drag: [0.3, 0.6, 12, 25], whirl: [0.25, 0.8, 10, 40] };
  let armBuf = null;
  const filmPart = (g, t, L, P, v, k, now) => {
    if (P.img === 'water_crest') {
      if (P.ride) return S.drawFilm(g, 'crest', 3 + ((now - L.t0) * 9) % 11, P.bx - (P.flip ? 1 : -1) * 26, P.by + 16, 330 * P.s, { flip: P.flip, alpha: Math.min(1, k * 1.2), at: [0.5, 0.96 - (1 - k) * 0.5] });
      const rise = ease(v / 0.3); // the wave comes up beside her, breaks over, and goes down as it falls
      return S.drawFilm(g, 'crest', 30 * Math.min(1, v / 0.72), P.bx, P.by + 10, 440 * P.s, { flip: P.flip, alpha: rise * (1 - ease((v - 0.62) / 0.38)), at: [0.5, 0.96 - (1 - rise) * 0.55 - ease((v - 0.55) / 0.45) * 0.4] });
    }
    const [r, d, a, b] = HOLD[L.kind], shut = b === 25, h = 440 * P.s;
    const f = v < r ? 10 * ease(v / r) : v < d ? a + (b - a) * (v - r) / (d - r) : shut ? b : 40 + 17 * (v - d) / (1 - d);
    const down = shut ? ease((v - d) / (1 - d)) : 0; // a hand that has hold of him goes under closed
    // it comes up through the water, not off a line: its foot sinks away into the dark over a hand's height, and the surface rings round it
    const c = armBuf || (armBuf = document.createElement('canvas')), W = 420, H = 400, q = armBuf.getContext('2d'), bx = W / 2, by = H - 40; if (c.width !== W) { c.width = W; c.height = H; }
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H);
    S.drawFilm(q, 'arm', f, bx, by + 10, h, { flip: P.flip, rot: (P.rotAbs != null ? P.rotAbs : P.rot || 0) * Math.min(1, k * 1.2) + Math.sin(t * 1.3 + P.bx) * 0.03, at: [0.5, 1 - down] });
    q.globalCompositeOperation = 'destination-out'; const m = 26 + 50 * P.s, fade = q.createLinearGradient(0, by + 6 - m, 0, by + 6);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.5, 'rgba(0,0,0,0.35)'); fade.addColorStop(1, '#000'); q.fillStyle = fade; q.fillRect(0, by + 6 - m, W, H);
    g.drawImage(c, P.bx - bx, P.by - by);
    for (let i = 0; i < 2; i++) { const z = (t * 0.7 + i / 2 + P.bx * 0.01) % 1; if (swell()) { S.swell.ring(P.bx, P.by - 2, (50 + 190 * z) * P.s + 10, 0.7 * k * (1 - z), 20); continue; } ripple(g, P.bx, P.by - 4, (60 + 110 * z) * P.s + 8, ((60 + 110 * z) * P.s + 8) * 0.2, '170,240,205', 0.5 * k * (1 - z), t); }
    return true;
  };
  const filmsReady = () => ['arm', 'crest', 'whirl', 'splash'].every(n => S.film(n));
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  S.living = function (kind, o = {}) {
    const now = performance.now() / 1000, slow = window.FAST ? 0.05 : 1;
    const L = { kind, t0: now, dur: (o.dur || ({ stir: 4.2, surge: 1, throw: 2.2, ankles: 4.6, drag: 2.4, whirl: 6 })[kind]) * slow, x: o.x || 650, y: o.y || 430, actor: o.actor, follow: kind === 'surge', drops: [] };
    // stir: small arms out of the pool by Lacerda, leaning to his hand (rot), then turning to the bell (rot2) as they hesitate
    if (kind === 'stir') L.parts = [
      { img: 'water_arm', bx: 770, fx: 712, by: 478, s: 0.4, flip: false, rot: 0.3, rot2: -0.32, lag: 0.05 },
      { img: 'water_arm', bx: 815, fx: 776, by: 472, s: 0.45, flip: true, rot: 0.38, rot2: -0.26, lag: 0 },
      { img: 'water_arm', bx: 790, fx: 742, by: 488, s: 0.35, flip: false, rot: 0.22, rot2: -0.38, lag: 0.12 }];
    else if (kind === 'surge') L.parts = [{ img: 'water_crest', bx: 0, by: 0, s: o.s || 0.42, flip: false, lag: 0, crest: true, ride: true }]; // smaller each time: the sea slipping away from him
    else if (kind === 'throw') L.parts = [ // out of the water beside the walkway, at her side
      { img: 'water_crest', bx: L.x, by: L.y + 30, s: 0.55, flip: true, lag: 0, crest: true },
      { img: 'water_arm', bx: L.x + 50, by: L.y + 36, s: 0.4, flip: true, rot: -0.35, lag: 0.1 }];
    else if (kind === 'ankles') L.parts = [ // from the platform's waterline right beside him, cupping at his ankles
      { img: 'water_arm', bx: L.x - 45, by: 440, s: 0.22, flip: false, rot: 0.2, lag: 0 },
      { img: 'water_arm', bx: L.x + 45, by: 438, s: 0.22, flip: true, rot: -0.2, lag: 0.08 }];
    else if (kind === 'drag') L.parts = [
      { img: 'water_arm', bx: L.x - 40, by: L.y + 40, s: 0.6, flip: true, rot: -0.75, lag: 0 },
      { img: 'water_arm', bx: L.x + 50, by: L.y + 36, s: 0.55, flip: true, rot: -0.55, lag: 0.08 },
      { img: 'water_arm', bx: L.x + 10, by: L.y + 46, s: 0.5, flip: false, rot: -0.3, lag: 0.15 }];
    else L.parts = [
      { img: 'water_vortex', bx: L.x, by: L.y + 26, s: 0.42, lag: 0, ring: true }, // to his chest, not over his head: he is seen to go under
      { img: 'water_arm', bx: L.x - 60, by: L.y + 20, s: 0.42, flip: false, rot: 0.5, lag: 0.15 },
      { img: 'water_arm', bx: L.x + 60, by: L.y + 20, s: 0.42, flip: true, rot: -0.5, lag: 0.22 }];
    living.push(L);
    L.done = new Promise(res => { L.resolve = res; if (!L.follow) setTimeout(res, L.dur * 1000); });
    return L.follow ? L : L.done;
  };
  // the silhouette of one piece, grown to k of its height out of the surface at (bx, by), swaying in strips
  const maskPart = (c, t, P, k, sway) => {
    const im = WIMG[P.img]; if (!im || !im.complete || !im.naturalWidth || k <= 0.01) return false;
    const w = im.naturalWidth * P.s, h = im.naturalHeight * P.s, rise = h * k;
    c.save();
    c.beginPath(); c.rect(0, 0, 1280, P.by + 2); c.clip(); // nothing below the surface it climbs out of
    c.translate(P.bx, P.by); c.rotate((P.rotAbs != null ? P.rotAbs : (P.rot || 0) * k) + Math.sin(t * 1.3 + P.bx) * 0.04 * sway);
    if (P.flip) c.scale(-1, 1);
    const strips = 18, sh = im.naturalHeight / strips;
    for (let i = 0; i < strips; i++) {
      const v = i / strips, y = -rise + v * h, up = 1 - v;
      const dx = (Math.sin(t * 2.6 + v * 5 + P.bx * 0.01) * 10 + Math.sin(t * 4.1 + v * 11) * 3) * up * sway * P.s * 2;
      c.drawImage(im, 0, i * sh, im.naturalWidth, sh + 1, -w / 2 + dx, y, w, h / strips + 1);
    }
    c.restore();
    return true;
  };
  // fill the silhouettes on the offscreen canvas with water, then lay it (and its glow) on the room
  let off = null, oc = null, edge = null, ec = null;
  const pourWater = (g, t, box) => {
    const [x0, y0, x1, y1] = box.map(Math.round), w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
    oc.save(); oc.beginPath(); oc.rect(x0, y0, w, h); oc.clip();
    oc.globalCompositeOperation = 'source-in';
    const gr = oc.createLinearGradient(0, y1, 0, y0);
    gr.addColorStop(0, 'rgba(4,30,24,0.94)'); gr.addColorStop(0.5, 'rgba(14,78,58,0.8)'); gr.addColorStop(1, 'rgba(60,165,128,0.7)');
    oc.fillStyle = gr; oc.fillRect(x0, y0, w, h);
    oc.globalCompositeOperation = 'source-atop';
    // the cistern behind, seen through moving water: the painting, bent sideways in bands
    const bg = G.bgImage();
    if (bg) { oc.globalAlpha = 0.4; for (let y = y0; y < y1; y += 6) { const dx = Math.sin(y * 0.045 + t * 3.1) * 7 + Math.sin(y * 0.11 - t * 1.7) * 3; oc.drawImage(bg, x0 - 10, y, w + 20, 6, x0 - 10 + dx, y, w + 20, 6); } oc.globalAlpha = 1; }
    // light running up it: wavy streaks climbing, and ripple bands across (only on the water itself)
    oc.globalCompositeOperation = 'source-atop';
    const r = FX.rng(31);
    for (let i = 0; i < 90; i++) {
      const sx = x0 + r() * w, len = 18 + r() * 50, ph = r() * 10, sp = 60 + r() * 90;
      const sy = y1 - ((t * sp + r() * h * 3) % (h + len));
      oc.strokeStyle = `rgba(170,255,215,${0.12 + 0.12 * Math.sin(t * 3 + ph)})`; oc.lineWidth = 1.2 + r() * 1.5;
      oc.beginPath(); oc.moveTo(sx + Math.sin(sy * 0.05 + ph) * 6, sy); oc.quadraticCurveTo(sx + Math.sin(t * 2 + ph) * 10, sy - len / 2, sx + Math.sin((sy - len) * 0.05 + ph) * 6, sy - len); oc.stroke();
    }
    for (let i = 0; i < 40; i++) {
      const by = y0 + r() * h, bx = x0 + r() * w, len = 10 + r() * 34;
      oc.strokeStyle = `rgba(200,255,230,${Math.max(0, 0.1 + 0.12 * Math.sin(t * (1.5 + r() * 2) + i))})`; oc.lineWidth = 1.4;
      oc.beginPath(); oc.moveTo(bx + Math.sin(t + i) * 8, by); oc.lineTo(bx + len + Math.sin(t + i) * 8, by + Math.sin(t * 2 + i) * 2); oc.stroke();
    }
    oc.restore();
    // its edges: a dark side (the body of it) and a lit side (the torchlight catching its skin)
    const rim = (dx, dy, col, op) => {
      ec.save(); ec.clearRect(x0, y0, w, h); ec.globalCompositeOperation = 'source-over'; ec.drawImage(off, x0, y0, w, h, x0, y0, w, h);
      ec.globalCompositeOperation = 'destination-out'; ec.drawImage(off, x0, y0, w, h, x0 + dx, y0 + dy, w, h);
      ec.globalCompositeOperation = 'source-in'; ec.fillStyle = col; ec.fillRect(x0, y0, w, h); ec.restore();
      g.save(); g.globalCompositeOperation = op; g.drawImage(edge, x0, y0, w, h, x0, y0, w, h); g.restore();
    };
    g.save(); g.globalAlpha = 0.95; g.drawImage(off, x0, y0, w, h, x0, y0, w, h); g.restore();
    rim(-4, -5, 'rgba(0,18,12,0.7)', 'source-over');
    rim(3, 4, 'rgba(200,255,230,0.85)', 'lighter');
    if (!window.FAST) { g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(8px)'; g.globalAlpha = 0.16; g.drawImage(off, x0, y0, w, h, x0, y0, w, h); g.restore(); }
  };
  S.drawLiving = function (g, t) {
    if (!living.length) return;
    if (!off) { off = document.createElement('canvas'); off.width = 1280; off.height = 720; oc = off.getContext('2d'); edge = document.createElement('canvas'); edge.width = 1280; edge.height = 720; ec = edge.getContext('2d'); }
    const now = performance.now() / 1000, films = filmsReady();
    for (let li = living.length - 1; li >= 0; li--) {
      const L = living[li], u = (now - L.t0) / L.dur;
      if (L.follow ? (L.stop && now - L.stop > 0.6) : u > 1.1) { living.splice(li, 1); if (L.resolve) L.resolve(); continue; }
      oc.clearRect(0, 0, 1280, 720);
      const box = [1280, 720, 0, 0]; let any = false;
      for (const P of L.parts) {
        const v = Math.max(0, Math.min(1, (u - P.lag) / (1 - P.lag)));
        let k, sway = 1;
        if (P.ride) { const A = L.actor; P.bx = A.x - (A.dir === 'w' ? -30 : 30); P.by = A.y + 6; P.flip = A.dir === 'w'; k = Math.min(1, (now - L.t0) / 0.4) * (L.stop ? Math.max(0, 1 - (now - L.stop) / 0.6) : 1); sway = 1.6; }
        else if (L.kind === 'stir') { k = ease(v / 0.4) * (1 - ease((v - 0.62) / 0.38)) * (v > 0.4 && v < 0.62 ? 0.95 + 0.05 * Math.sin(v * 60) : 1); P.rotAbs = (P.rot + (P.rot2 - P.rot) * ease((v - 0.4) / 0.22)) * ease(v / 0.25); } // up toward his hand, a hesitation turning to the bell, and down
        else if (L.kind === 'ankles') { k = ease(v / 0.45) * (1 - ease((v - 0.8) / 0.2)); sway = v > 0.45 && v < 0.8 ? 1.8 : 1; } // it shivers at his feet
        else if (L.kind === 'throw') { k = ease(v / 0.3) * (1 - ease((v - 0.5) / 0.5)); sway = 1.4; }
        else if (L.kind === 'drag') { k = ease(v / 0.3) * (1 - ease((v - 0.6) / 0.4)); sway = 1.5; if (L.actor && v > 0.3) { if (P.rot0 == null) P.rot0 = P.rot || 0; P.rot = P.rot0 + (Math.atan2(L.actor.x - P.bx, P.by - L.actor.y) * 0.6 - P.rot0) * ease((v - 0.3) / 0.25); /* leaning over to him */ } }
        else { k = ease(v / 0.25) * (1 - ease((v - 0.8) / 0.2)); sway = 1.3; if (P.ring) P.rot = Math.sin(t * 2) * 0.05; }
        if (films) { // filmed water; the ring that rose round him is the whirlpool's now
          if (P.ring || k <= 0.01) continue;
          if (P.fx) P.bx = P.fx; // (the filmed hands are broader than the drawn ones: further apart)
          FX.glow(g, P.bx, P.by, 60 * P.s + 24, '120,255,190', 0.14 * k);
          filmPart(g, t, L, P, v, k, now); continue;
        }
        if (!maskPart(oc, t, P, k, sway)) continue;
        any = true;
        const im = WIMG[P.img], hh = im.naturalHeight * P.s * k + 40, hw = im.naturalWidth * P.s * 0.8 + hh * Math.abs(Math.sin(P.rot || 0));
        box[0] = Math.min(box[0], P.bx - hw - 30); box[2] = Math.max(box[2], P.bx + hw + 30); box[1] = Math.min(box[1], P.by - hh - 30); box[3] = Math.max(box[3], P.by + 10);
        if (k > 0.05) {
          FX.glow(g, P.bx, P.by, 50 * P.s + 20, '120,255,190', 0.16 * k);
          for (let s2 = 0; s2 < 5; s2++) { g.fillStyle = 'rgba(210,255,235,0.6)'; g.beginPath(); g.arc(P.bx + Math.sin(t * 7 + s2 * 2 + P.bx) * 26 * P.s, P.by - Math.abs(Math.sin(t * 9 + s2 * 1.7)) * 18 * k, 1.8, 0, 7); g.fill(); }
          if (Math.random() < 0.3 * k) L.drops.push({ x: P.bx + (Math.random() - 0.5) * 60 * P.s, y: P.by - Math.random() * 200 * P.s * k, vy: -30 * Math.random(), t: now, floor: P.by });
        }
      }
      if (any) pourWater(g, t, [Math.max(0, box[0]), Math.max(0, box[1]), Math.min(1280, box[2]), Math.min(720, box[3])]);
      // the whirlpool on the surface where he went in
      if (L.kind === 'whirl' && !films) {
        const k = ease(u / 0.2) * (1 - ease((u - 0.85) / 0.15)), x = L.x, y = L.y + 18;
        g.save(); g.globalAlpha = k;
        const gr = g.createRadialGradient(x, y, 2, x, y, 120); gr.addColorStop(0, 'rgba(2,14,10,0.95)'); gr.addColorStop(0.5, 'rgba(10,50,38,0.6)'); gr.addColorStop(1, 'rgba(20,80,60,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 130, 30, 0, 0, 7); g.fill();
        for (let arm = 0; arm < 5; arm++) {
          g.strokeStyle = 'rgba(170,255,215,0.5)'; g.lineWidth = 2; g.beginPath();
          for (let q = 0; q <= 40; q++) { const f = q / 40, ang = arm * 1.2566 + f * 5 + t * 3.2, rr = 8 + f * 120; const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * 0.23; q ? g.lineTo(px, py) : g.moveTo(px, py); }
          g.stroke();
        }
        g.restore();
      }
      for (let i = L.drops.length - 1; i >= 0; i--) {
        const d = L.drops[i], a = now - d.t, y = d.y + d.vy * a + 380 * a * a;
        if (y > d.floor || a > 2) { L.drops.splice(i, 1); continue; }
        g.fillStyle = 'rgba(190,255,225,0.75)'; g.beginPath(); g.ellipse(d.x, y, 1.6, 3, 0, 0, 7); g.fill();
      }
    }
  };
  // a splash where something hits the water: a ring and a burst of drops
  const splashes = [];
  S.splashAt = (x, y, big, left) => { splashes.push({ x, y, t0: performance.now() / 1000, big: big ? 1.6 : 1, left }); // (left: on the left of the walkway: behind whoever stands on it, and not over its stone)
    sfx(big ? 'splash_3' : 'splash', big ? 0.9 : 0.6); };
  S.drawSplashes = function (g, t, left) {
    const now = performance.now() / 1000;
    if (left) { if (!splashes.some(q => q.left)) return; g.save(); g.beginPath(); [[0, 0], [1280, 0], [1280, 405], [553, 407], [545, 421], [194, 532], [186, 560], [0, 560]].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.clip(); }
    // Inês afloat: the water round her waist, rings spreading from her
    if (!left && F().ines_afloat && !F().won) { const i = G.npc('ines'); if (i) {
      g.fillStyle = 'rgba(10,46,36,0.55)'; g.beginPath(); g.ellipse(i.x, i.y, 60, 9, 0, 0, 7); g.fill();
      for (let r = 0; r < 3; r++) { const k = ((t * 0.6 + r / 3) % 1); if (swell()) { S.swell.ring(i.x, i.y, 26 + k * 130, 0.8 * (1 - k), 22); continue; } ripple(g, i.x, i.y, 30 + k * 90, (30 + k * 90) * 0.2, '180,255,220', 0.4 * (1 - k), t); }
    } }
    for (let i = splashes.length - 1; i >= 0; i--) {
      const S2 = splashes[i], a = now - S2.t0; if (!S2.left !== !left) continue;
      if (filmsReady()) {
        if (swell()) for (let r = 0; r < 2; r++) { const k = (a - r * 0.35) / 2.4; if (k > 0 && k < 1) S.swell.ring(S2.x, S2.y, 14 + k * 330 * S2.big, (1 - k) * Math.min(1, k * 14), 26 + 6 * S2.big); }
        const n = S.filmLength('splash') - 1, f = 1 + a * 17; if (f > n) { splashes.splice(i, 1); continue; }
        S.drawFilm(g, 'splash', f, S2.x, S2.y + 6, S2.big > 1 ? 250 : 130, { flip: S2.x > 600, alpha: 0.92 * Math.min(1, (n - f) / 14), at: [0.52, 0.83] }); continue;
      }
      if (a > 2.2) { splashes.splice(i, 1); continue; }
      for (let r = 0; r < 3; r++) { const k = a - r * 0.25; if (k < 0) continue; const R = (20 + k * 160) * S2.big; g.strokeStyle = `rgba(190,255,225,${0.6 * Math.max(0, 1 - k / 1.6)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(S2.x, S2.y, R, R * 0.22, 0, 0, 7); g.stroke(); }
      const r2 = FX.rng(Math.floor(S2.t0 * 10));
      for (let d = 0; d < 26 * S2.big; d++) { const vx = (r2() - 0.5) * 260 * S2.big, vy = -(160 + r2() * 260) * S2.big; const x = S2.x + vx * a, y = S2.y + vy * a + 520 * a * a; if (y > S2.y + 4) continue; g.fillStyle = 'rgba(200,255,230,0.75)'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
    }
    if (left) g.restore();
  };
  // the room jolts (the cistern room's shake, which the renderer applies as a shift): S.quake(strength) is a knock
  // that dies away fast, S.rumble(sec) a low slow roll that swells and fades
  const jolts = [];
  S.quake = (amp = 1) => { jolts.push({ t0: performance.now() / 1000, amp: 5 * amp }); };
  S.rumble = (sec = 1.5) => { jolts.push({ t0: performance.now() / 1000, amp: 3, roll: sec }); };
  S.shakeAt = t => {
    const now = performance.now() / 1000; let x = 0, y = 0;
    for (let i = jolts.length - 1; i >= 0; i--) {
      const J = jolts[i], a = now - J.t0;
      if (a > (J.roll || 1)) { jolts.splice(i, 1); continue; }
      const env = J.roll ? Math.sin(Math.PI * a / J.roll) : Math.exp(-a * 6);
      const f = J.roll ? 9 : 31; // a roll is slow; a knock rattles
      x += J.amp * env * (Math.sin(t * f + 1.3) * 0.6 + Math.sin(t * f * 1.7) * 0.4);
      y += J.amp * env * 0.7 * (Math.sin(t * f * 1.3 + 0.4) * 0.6 + Math.sin(t * f * 2.1) * 0.4);
    }
    return x || y ? [x, y] : null;
  };
  // The flooded floor, filmed: a painting of the hall under water, moving (art/video/flood.*, S.SEA.flood), kept to where
  // the water has got to. It comes in from the pool (no line at the top), thins to the wet stone at its edge, climbs the
  // big pillar's plinth only once it is past it, and S.drawWading lays it over the feet of whoever stands in it.
  let fc = null, fo = null;
  const PLINTH = [[966, 480], [1186, 480], [1214, 520], [1214, 600], [980, 600]];
  const floodFilm = (g, t, v, front, edge, shore) => {
    const [, vy, , vh] = S.SEA.flood;
    if (!fc) { fc = document.createElement('canvas'); fc.width = 1280; fc.height = 720; fo = fc.getContext('2d'); }
    const o = fo; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 480, 1280, 240);
    o.save(); o.beginPath(); o.moveTo(0, 480); o.lineTo(1280, 480); shore(o); o.closePath(); o.clip(); o.drawImage(v, 0, vy, 1280, vh); o.restore();
    o.globalCompositeOperation = 'destination-in';
    const m = o.createLinearGradient(0, 480, 0, front + 6), at = y => Math.max(0, Math.min(1, (y - 480) / (front - 474))), thin = Math.min(60, (front - 540) * 0.8);
    m.addColorStop(at(508), 'rgba(0,0,0,0)'); m.addColorStop(at(546), 'rgba(0,0,0,0.96)'); m.addColorStop(at(Math.max(546, front - thin)), 'rgba(0,0,0,0.94)'); m.addColorStop(1, 'rgba(0,0,0,0.5)');
    o.fillStyle = m; o.fillRect(0, 480, 1280, 240);
    o.globalCompositeOperation = 'destination-out';
    const line = front < 600 ? 600 : 600 - (front - 600) / 123 * 92; // the waterline on the plinth
    if (line > 510) { o.save(); o.beginPath(); o.rect(900, 470, 380, line - 470 + Math.sin(t * 1.4) * 1.2); o.clip(); o.beginPath(); PLINTH.forEach((p, i) => i ? o.lineTo(...p) : o.moveTo(...p)); o.fill(); o.restore(); }
    g.drawImage(fc, 0, 480, 1280, 240, 0, 480, 1280, 240);
  };
  // it lies under the figures; over them only round the feet of whoever stands in it (a soft patch of the same water)
  S.drawWading = function (g, t) {
    if (!fc || !(F().water > 0) || F().won || !S.seaOnFlood) return;
    const front = 548 + (F().water / 6) * 175;
    for (const a of [G.player].concat(G.npcs || [])) if (a && a.visible && a.y > 552 && a.y < front + 4) {
      const d = Math.min(26, 6 + (front - a.y) * 0.3), x0 = Math.round(a.x - 70), y0 = Math.round(a.y - d), h = Math.round(d + 16);
      g.save(); g.beginPath(); g.ellipse(a.x, a.y - d * 0.35 + 8, 62, d * 0.65 + 8, 0, 0, 7); g.clip();
      for (let i = 0; i < 5; i++) { g.globalAlpha = 0.34; const k = i * 3; g.drawImage(fc, x0, y0 + k, 140, Math.max(1, h - k), x0, y0 + k, 140, Math.max(1, h - k)); }
      g.restore();
    }
  };
  S.drawFlood = function (g, t) {
    const w = F().water || 0; if (!w || F().won) return;
    const top = 540, front = 548 + (w / 6) * 175;
    const edge = x => front + Math.sin(t * 1.3 + x * 0.013) * 4 + Math.sin(t * 2.1 + x * 0.041) * 2.2 + Math.sin(x * 0.11 + 1.7) * 0.6;
    const shore = (c = g) => { for (let x = 1280; x >= 0; x -= 8) c.lineTo(x, edge(x)); };
    const film = S.seaFrame && S.SEA.flood && S.seaFrame('flood');
    g.save();
    S.seaOnFlood = !!film;
    if (film) floodFilm(g, t, film, front, edge, shore);
    else {
    // the body of black-green water, shallower (lighter) toward its edge
    g.beginPath(); g.moveTo(0, top); g.lineTo(1280, top); shore(); g.closePath();
    const gr = g.createLinearGradient(0, top, 0, front + 6);
    gr.addColorStop(0, 'rgba(8,30,24,0)');
    gr.addColorStop(Math.min(0.5, 24 / (front + 6 - top)), 'rgba(8,30,24,0.84)');
    gr.addColorStop(0.7, 'rgba(18,58,44,0.64)');
    gr.addColorStop(1, 'rgba(40,96,74,0.36)');
    g.fillStyle = gr; g.fill(); g.clip();
    // torchlight and lantern glints: broken streaks drifting on the surface
    const r = FX.rng(9);
    for (let i = 0; i < 80; i++) {
      const y = top + 4 + r() * (front - top), x = (r() * 1400 + t * (6 + r() * 10)) % 1400 - 60, len = 10 + r() * 40, warm = r() < 0.35;
      const a = 0.05 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2 + i));
      g.fillStyle = warm ? `rgba(255,190,110,${a})` : `rgba(170,255,215,${a * 0.8})`; g.fillRect(x, y, len, 1.3);
    }
    }
    g.restore();
    g.save(); g.lineCap = 'round';
    // wet stone just beyond the edge
    const wet = g.createLinearGradient(0, front, 0, front + 20); wet.addColorStop(0, 'rgba(0,0,0,0.28)'); wet.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = wet; g.beginPath(); g.moveTo(0, front + 22); g.lineTo(1280, front + 22); shore(); g.closePath(); g.fill();
    // the lapping foam line, broken up
    for (const [off, a, lw] of (film ? [[0, 0.13, 1.4], [2.5, 0.06, 4]] : [[0, 0.34, 2], [3, 0.12, 4]])) {
      g.strokeStyle = `rgba(190,255,225,${a})`; g.lineWidth = lw; g.beginPath();
      for (let x = 0; x <= 1280; x += 6) {
        const y = edge(x) - off;
        if (Math.sin(x * 0.071 + t * 1.5) + Math.sin(x * 0.023 + 2.1) * 0.9 + Math.sin(x * 0.17) * 0.4 > -0.5) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
    }
    g.restore();
  };
  // Inês calls out the next step if the player hesitates for 20 seconds (10 once the water has
  // reached the top twice: the restarts count, the water's rules don't change)
  let lastAct = 0, hinted = 0;
  const said = {};
  S.idleHint = function (t) {
    if (G.isBusy || F().won || !F().finaleIntro || S.dead) { lastAct = t; return; }
    const id = S.cisternHint(), n = said[id] || 0, wait = ((F().cistern_floods || 0) >= 2 ? 10 : 20) * 3 ** n; // (the same words again only after a much longer wait)
    if (t - lastAct > wait && t - hinted > wait) { hinted = t; lastAct = t; said[id] = n + 1; G.busy(() => say(id)); }
  };
  S.cisternHint = () => !F().ines_free ? 'ines_hint_free' : !F().bell_lit ? 'ines_hint_light' : !F().blood ? 'ines_hint_blood' : 'ines_hint_lastfirst';
  const raise = async (n) => {
    F().water = Math.min(6, (F().water || 0) + n); sfx('water_rise', 0.55 + F().water * 0.06, 1.05 - F().water * 0.04);
    if (F().water >= 6) { await G.wait(window.FAST ? 20 : 600); await S.cisternDeath(true, F().struck_wrong ? 'order' : 'slow'); return true; }
    return false;
  };
  // the ledger: Lacerda has no use for it (he wrote the rite Joaquim was hiding from)
  S.giveLedger = async function () {
    G.takeItem('ledger');
    await say('lacerda_toss');
    sfx('splash', 0.5);
  };
  S.cutRopes = async function () {
    if (F().ines_free) return S.done();
    const ines = G.npc('ines');
    // he doesn't mind: he believes the water is his
    if (!F().lamp_ok) { F().lamp_ok = true; await say('alan_ask_lamp', 'lacerda_lamp_ok'); }
    if (!window.FAST) await G.player.walkTo(1010, 646);
    G.player.dir = 'e'; G.player.pose = 'reach'; sfx('rope_cut'); // close to her, and turned to her
    await G.wait(window.FAST ? 20 : 700); G.player.pose = null;
    F().ines_free = true; ines.idleIdx = 0; ines.set = 'freed'; ines.pose = 'free'; ines.def.fixedDir = false; // (the ropes drop off her as she straightens)
    await say('ines_free', 'alan_cat');
    await say('ines_whisper'); // Bastos's rule: the sea obeys the hand on the bell
    ines.pose = null;
  };
  // Inês takes the lamp out along the walkway, close to the bell
  const LAMP_SPOT = [462, 482]; // mid-walkway (its curbs are at x 377 and 510 here)
  S.giveLantern = async function () {
    if (!F().ines_free) return say('ines_hint_free');
    if (F().bell_lit) return S.done();
    G.takeItem('lantern'); F().has_lantern = false;
    const ines = G.npc('ines'); ines.set = 'lantern'; ines.def.fixedDir = false;
    await say('ines_lantern');
    await G.busy(async () => {
      if (ines.y > 570) await ines.walkTo(330, 600);
      await ines.walkTo(272, 556); await ines.walkTo(LAMP_SPOT[0], LAMP_SPOT[1]);
      ines.dir = 'e';
    });
    F().bell_lit = true; Sound.refreshMusic();
    await say('narr_bell_lit');
  };
  S.cutPalm = async function () {
    if (F().blood) return S.done();
    if (!G.has('tongue')) return say('alan_fail_06');
    G.player.pose = 'cut'; sfx('knife');
    await say('ines_no', 'alan_papercut'); // (no score: she's terrified)
    G.player.pose = null; F().blood = true; G.renderInv();
  };
  S.toPlatform = async function () {
    const p = G.player;
    if (p.y < 470) { p.dir = 'w'; return; } // (already up there: turned to the bell all the same)
    await p.walkTo(272, 556);
    // the old man is on the walkway already: he shrinks back to its far edge from the bronze in Alan's hand, and Alan goes by
    // in front of him, on the near one
    const lac = G.npc('lacerda'), [cx, cy] = CAUSEWAY_END, by = lac && lac.visible && !S.dead && lac.x > 285 && lac.x < cx - 20 && lac.y < 550;
    if (by) {
      const [x0, y0] = [lac.x, lac.y], aside = (from, to) => tween(window.FAST ? 20 : 420, k => { const u = from + (to - from) * k * k * (3 - 2 * k); lac.x = x0 - 12 * u; lac.y = y0 - 13 * u; });
      if (!lac.pose) { lac.crossFade(0.15); lac.pose = 'terror'; }
      const gave = aside(0, 1);
      await p.walkTo(x0 + 10, y0 + 9); await gave; await p.walkTo(cx, cy);
      if (lac.pose === 'terror') { lac.crossFade(0.2); lac.pose = null; }
      aside(1, 0);
    } else await p.walkTo(cx, cy);
    await p.walkTo(PLATFORM[0], PLATFORM[1]);
    p.dir = 'w';
  };
  // the race: where Lacerda stands on his way to the hand on the bell (0 his step by the water;
  // 1 the foot of the walkway; 2 below Inês and her lantern, so she stands between him and the bell; 3 up the walkway,
  // past where she stood; 4 at the platform: too late)
  const STAGES = [null, [272, 556], [372, 520], [500, 462], CAUSEWAY_END];
  const RACE_GAP = 25; // seconds he gives Alan between notes before he gains a stage on his own
  let raceAt = 0, bracing = false;
  // he doesn't walk: he rides a swell of the water along the walkway, robe flying, and the room shakes. The swell is
  // smaller each time (the sea slipping away from him); the last step, onto the platform, is a lunge with no water at all
  const FINALE_FRAMES = ['robe_walk1', 'robe_pass1', 'robe_command', 'robe_grab', 'robe_surge', 'robe_terror', 'robe_lunge', 'ines_block', 'ines_thrown', 'ines_wet_float', 'ines_wet_climb', 'ines_wet', 'ines_wet_talk', 'alan_pull', 'pair_lacerda_grab', 'alan_ring_ready', 'alan_ring', 'alan_strike']
    .concat(Object.keys(window.SPRITES).filter(k => /^lacerda_robe_lu_|^alan_lu_(ring_|lac_tug)/.test(k))).map(k => 'spr:' + k);
  const CREST = [0.42, 0.42, 0.32, 0.22];
  const RISE = ['water_rise_2', 'water_rise_2', 'water_rise_3', 'water_rise_4'];
  const tween = (ms, f) => new Promise(res => { const t0 = performance.now(), step = () => { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
  S.surgeTo = async function (lac, x, y) {
    await G.ensure(FINALE_FRAMES);
    lac.def.fixedDir = false; lac.dir = x < lac.x ? 'w' : 'e';
    const st = Math.min(3, F().lac_stage || 1), fast = window.FAST;
    lac.pose = 'surge';
    // gathering: a third of a second drifting back as the swell rises under him (the crouch of his run)
    const ax = lac.x, ay = lac.y, bx = x > ax ? -8 : 8;
    const L = S.living('surge', { actor: lac, s: CREST[st] });
    sfx(RISE[st], 0.9, 0.85 + st * 0.08); // pitched up as the swells get smaller
    await tween(fast ? 10 : 330, k => { lac.x = ax + bx * k; });
    S.quake(1); // the launch
    const x0 = lac.x, y0 = lac.y, d = Math.hypot(x - x0, y - y0), dur = fast ? 40 : Math.max(500, d * 2.6);
    const ox = (x - x0) / (d || 1) * 6, oy = (y - y0) / (d || 1) * 6; // carried 6 px past, then settling back
    await tween(dur, k => { const e = 1 - (1 - k) ** 3; lac.x = x0 + (x + ox - x0) * e; lac.y = y0 + (y + oy - y0) * e; });
    S.quake(0.4); // the landing
    L.stop = performance.now() / 1000; lac.dir = G.player.x < lac.x ? 'w' : 'e'; lac.pose = 'command'; // (turned to Alan as the spray comes down)
    if (!G.player.pose && !G.player.walking) G.player.dir = lac.x < G.player.x ? 'w' : 'e'; // and Alan to him
    await tween(fast ? 10 : 200, k => { lac.x = x + ox * (1 - k); lac.y = y + oy * (1 - k); });
    await G.wait(fast ? 20 : 300); lac.pose = null; // (his race set keeps him commanding)
  };
  // the last step, onto the platform: no swell, a lunge, and he has Alan's arm
  S.lungeTo = async function (lac, x, y) {
    await G.ensure(FINALE_FRAMES);
    lac.def.fixedDir = false; lac.dir = x < lac.x ? 'w' : 'e';
    // he ends where the painting of the two of them has him with Alan's sleeve in his hands, Alan keeping his feet
    const P = 'pair_lacerda_grab', tug = !window.FAST && window.SPRITES[P] && S.CHARS.alan.frames.poses.tug && G.player.x > x;
    if (tug) { x -= S.pairSpot(P, x, y).x - G.player.x; }
    lac.pose = S.CHARS.lacerda_robe.frames.poses.lungeRun ? 'lungeRun' : 'lunge';
    const x0 = lac.x, y0 = lac.y;
    await tween(window.FAST ? 10 : 480, k => { const e = 1 - (1 - k) ** 2; lac.x = x0 + (x - x0) * e; lac.y = y0 + (y - y0) * e; });
    lac.dir = 'e';
    if (tug) return S.tugOn(lac);
    lac.pose = 'grab'; const p = G.player; p.dir = lac.x < p.x ? 'w' : 'e'; p.pose = 'pull'; // braced, pulling back against him
  };
  // the two of them hauling on Alan's sleeve, painted as one and played by Alan (as the other pairs are), until tugOff
  S.tugOn = function (lac) {
    const p = G.player, at = S.pairSpot('pair_lacerda_grab', lac.x, lac.y);
    p.x = at.x; p.y = at.y; p.dir = 'e'; p.pairWho = lac.id; p.pairNpc = lac; p.pairKey = 'pair_lacerda_grab'; p.crossFade(0.1); p.pose = 'tug'; lac.visible = false;
  };
  S.tugOff = function (lac) {
    const p = G.player; if (p.pairKey !== 'pair_lacerda_grab') return;
    p.pairWho = p.pairNpc = p.pairKey = null; p.crossFade(0.1); p.pose = null; p.dir = 'w'; p.x = PLATFORM[0]; p.y = PLATFORM[1]; if (lac) { lac.visible = true; lac.dir = 'e'; }
  };
  S.lacAdvance = async function (to) {
    const lac = G.npc('lacerda'); if (!lac || S.dead) return;
    F().lac_stage = Math.max(F().lac_stage || 0, to);
    const [x, y] = STAGES[F().lac_stage]; S.riteClock();
    if (F().lac_stage >= 4) await S.lungeTo(lac, x, y); else await S.surgeTo(lac, x, y);
    if (F().lac_stage >= 4 && F().strikes < 4) return S.cisternDeath(true, 'slow'); // he has the hand
  };
  // "Gladly.": the wave comes up on her right, out of his side of the pool, and flings Inês off the left of the walkway; the
  // lantern leaves her hand and goes out in the water. She stays afloat there, wet to the hair from now on (the 'wet' set)
  const FLOAT_AT = [276, 486], SHORE = [212, 522], OUT_AT = [216, 574];
  const WET_FRAMES = ['ines_thrown', 'ines_wet_float', 'ines_wet_climb', 'ines_wet', 'ines_wet_talk'].map(k => 'spr:' + k);
  // (the ?scene=finale link starts after it: she is in the water already)
  S.setAfloat = () => { const i = G.npc('ines'); F().lamp_lost = F().ines_wet = F().ines_afloat = true; i.def.fixedDir = false; i.dir = 'e'; i.set = 'wet'; i.pose = 'float'; [i.x, i.y] = FLOAT_AT; };
  S.throwInes = async function () {
    const ines = G.npc('ines'); if (!ines) return;
    await G.ensure(['spr:ines_block'].concat(WET_FRAMES));
    ines.def.fixedDir = false; ines.dir = 'e'; ines.set = null; ines.crossFade(0.08); ines.pose = 'thrown';
    const x0 = ines.x, y0 = ines.y, [x1, y1] = FLOAT_AT;
    const lamp = throwLamp(x0 + 30, y0 - 225); // from her raised hand
    // a short arc, falling faster than it rose, turning over as she goes
    await tween(window.FAST ? 40 : 700, k => { ines.x = x0 + (x1 - x0) * k; ines.y = y0 + (y1 - y0) * k * k - Math.sin(k * Math.PI) * 60; ines.rot = -0.5 * k; });
    ines.rot = 0; ines.sink = 1; ines.x = x1; ines.y = y1; // under for a moment, and up again
    S.splashAt(x1, y1, true, true); S.quake(0.6);
    ines.set = 'wet'; ines.pose = 'float'; ines.crossFade(0.01); F().ines_wet = true;
    await lamp; await G.wait(window.FAST ? 10 : 250);
    sfx('splash', 0.35);
    await tween(window.FAST ? 20 : 600, k => { ines.sink = (1 - k) ** 2; });
    ines.sink = 0; F().ines_afloat = true;
  };
  // the water still on her: drops off her hair and sleeves, and a small pool where she stands
  let puddle = null;
  S.drawPuddle = function (g, t) { // (under her, spreading as she drips)
    const a = F().ines_wet && G.npc('ines'); if (!a || !a.visible || a.y < 560 || a.sink > 0) { puddle = null; return; }
    if (puddle === null) puddle = t;
    const k = Math.min(1, (t - puddle) / 9), rx = 26 + 40 * k, ry = 5 + 7 * k;
    g.save(); g.beginPath(); g.ellipse(a.x + 4, a.y + 1, rx, ry, 0, 0, 7); g.ellipse(a.x + rx * 0.7, a.y + ry * 0.6, rx * 0.5, ry * 0.5, 0, 0, 7); g.fillStyle = 'rgba(8,16,18,0.5)'; g.fill();
    g.strokeStyle = 'rgba(200,225,220,0.16)'; g.lineWidth = 1; g.beginPath(); g.ellipse(a.x + 4, a.y + 1, rx * 0.86, ry * 0.8, 0, 0.3, 2.6); g.stroke(); g.restore();
  };
  S.drawWet = function (g, t) {
    const a = F().ines_wet && G.npc('ines'); if (!a || !a.visible || a.sink > 0.5) return;
    const h = a.pose === 'float' ? 118 : a.pose === 'climb' ? 130 : 262, floor = a.y - 1, r = FX.rng(77);
    for (let i = 0; i < 9; i++) {
      const per = 1.1 + r() * 1.7, ox = (r() - 0.5) * 62, top = 0.35 + r() * 0.42, q = ((t + r() * 9) % per) / per, y0 = floor - h * top, y = y0 + 420 * (q * per) ** 2;
      if (y >= floor) continue;
      g.fillStyle = 'rgba(190,235,240,0.5)'; g.beginPath(); g.ellipse(a.x + ox, y, 0.9, 2.2, 0, 0, 7); g.fill();
    }
  };
  let lapAt = 0, lapIn = 3;
  S.floatTick = function (t) {
    const ines = G.npc('ines'); if (!ines || !F().ines_afloat || F().won) return;
    ines.x = FLOAT_AT[0]; ines.y = FLOAT_AT[1] + Math.sin(t * 1.6) * 2.5;
    if (t < lapAt) lapAt = t;
    if (t - lapAt > lapIn) { lapAt = t; lapIn = 2.5 + Math.random() * 3.5; if ((F().struck || []).length < 4) sfx('water_lick', 0.3); } // the water lapping round her
  };
  const WARN = 6; // seconds before he moves by himself: he raises his hand and the water answers
  let warned = false, raceT = 0;
  // his time starts again after each blow and each step he gains; a line said meanwhile only holds it (it used to start it
  // again, so Inês's own hints kept him where he was)
  const raceReset = () => { raceAt = null; if (warned) { warned = false; const l = G.npc('lacerda'); if (l && l.pose === 'command') l.pose = null; } };
  S.raceTick = function (t) {
    // between blows Alan stands braced on the platform, the clapper up at his shoulder (not while he walks or speaks)
    const p = G.player, up = F().race && !F().won && !S.dead && p.y < 470;
    if (p.pose === 'ringReady' && bracing && (!up || p.walking || p.talking)) { p.crossFade(0.12); p.pose = null; bracing = false; }
    else if (up && !p.pose && !p.walking && !p.talking && !p.pairKey && !G.isBusy) { p.dir = 'w'; p.crossFade(0.12); p.pose = 'ringReady'; bracing = true; }
    const dt = t - raceT; raceT = t;
    if (!F().race || F().won || S.dead) { raceReset(); return; }
    if (raceAt === null || raceAt > t) raceAt = t;
    if (G.isBusy) { raceAt = Math.min(t, raceAt + dt); return; }
    if (!warned && !window.FAST && t - raceAt > RACE_GAP - WARN) {
      warned = true; const lac = G.npc('lacerda'); if (lac && !lac.pose) lac.pose = 'command';
      sfx('water_rise', 0.6, 0.8); S.quake(0.35); const c = document.getElementById('clock'); c.classList.remove('tick'); void c.offsetWidth; c.classList.add('tick');
    }
    if (t - raceAt > (window.FAST ? 6 : RACE_GAP)) { raceReset(); G.busy(() => S.lacAdvance((F().lac_stage || 0) + 1)); }
  };
  // Alan's blow with the clapper (the bell here, the tile in Zé's cabin): raised over the shoulder, then down; it returns as
  // it lands. swingDone lets him hold the blow a moment before he straightens up
  S.swing = async function (blow) {
    const p = G.player, w = ms => G.wait(window.FAST ? 10 : ms), P = S.CHARS.alan.frames.poses;
    if (window.Engine.ensure && !window.FAST) await window.Engine.ensure(Object.keys(window.SPRITES).filter(k => /^alan_(ring|ring_ready|strike|strike_low)$|^alan_lu_ring_/.test(k)).map(k => 'spr:' + k));
    if (P.ringReady && p.pose !== P[blow] && p.pose !== blow) { p.crossFade(0.08); p.pose = 'ringReady'; await w(260); }
    p.pose = 'ring'; await w(700);
    if (P[blow]) { p.crossFade(0.04); p.pose = blow; await w(260); }   // (a blow is quick: no picture over picture)
  };
  S.swingDone = () => { const p = G.player, k = p.pose; bracing = false; setTimeout(() => { if (p.pose === k) { p.crossFade(0.08); p.pose = null; } }, window.FAST ? 0 : 320); };
  // a mark clicked with nothing in hand: what is still missing. (Once he has struck, the clapper stays in his hand: a click on
  // a mark is the next blow.) The narrator's lines about the marks are heard once each, as the light comes and goes.
  S.markHint = () => say(!F().blood ? 'alan_need_blood' : 'ines_hint_lastfirst');
  // the clock over the rite: half past twelve as he comes in, and every step Lacerda gains (after each blow, or by himself when
  // Alan is slow) takes it on; the turning, 00:35, is the fourth note, or Lacerda's hand on the bell
  const RITE = ['00:30', '00:31', '00:32', '00:34', '00:35'];
  S.riteClock = n => G.setClock(RITE[Math.max(0, Math.min(4, n == null ? Math.max(F().strikes || 0, F().lac_stage || 0) : n))]);
  S.strike = async function (id) {
    if (!F().bell_lit) return say('alan_too_dark');
    if (!F().blood) return say('alan_need_blood');
    if (!id) return S.markHint();
    await G.ensure(FINALE_FRAMES); // his commanding poses, before anything needs them
    await S.toPlatform();
    const p = G.player; await S.swing('strike'); raceReset();
    const struck = F().struck || (F().struck = []);
    const want = ORDER[struck.length];
    const PITCH = { sanches: 1.18, coutinho: 1.06, bastos: 0.94, ferreira: 0.84 };
    // every strike is a plain bell note; only after the fourth is the sound drawn back in (S.silence)
    sfx('bell_forward', 1, PITCH[id] || 1);
    if (id !== want) {
      S.bellHit('wrong'); S.swingDone(); F().struck_wrong = true;
      await say('narr_wrong_strike', 'alan_wrong_strike', 'lacerda_lovely'); // the founders' order: what he wants
      return raise(2);
    }
    struck.push(id); F().strikes = (F().strikes || 0) + 1;
    S.bellHit('back'); S.swingDone();
    if (struck.length === 4) { F().race = false; S.riteClock(4); await say('alan_ringback'); return S.silence(); }
    S.riteClock();
    if (await raise(1)) return;
    const lac = G.npc('lacerda');
    const wait = ms => G.wait(window.FAST ? 10 : ms);
    if (struck.length === 1) {
      // Sanches first: he knows the order, and he knows what this is
      await say('alan_strike_1', 'lacerda_ferreira');
      if (lac) { lac.pose = 'command'; } sfx('water_rise', 0.8); // he calls the water; it rises to his hand, turns to the bell, and sinks back
      const stir = S.living('stir');
      setTimeout(() => sfx('water_drain', 0.6), window.FAST ? 10 : 2600); // slumping back
      await stir;
      if (lac) lac.set = 'race'; // from here on he stays commanding between moves
      F().race = true; // (raceTick restarts its clock while anything is playing)
      const line = say('lacerda_listening');
      await wait(3000); // he goes on "Then I'll take the hand"
      if (lac) lac.pose = null;
      await Promise.all([line, S.lacAdvance(1)]);
    } else if (struck.length === 2) {
      await S.lacAdvance(2);
      const ines = G.npc('ines');
      if (ines) { ines.dir = 'w'; ines.pose = 'block'; } // the lantern high, her arm across the walkway
      await say('ines_block');
      if (lac) lac.pose = 'command';
      const thrown = S.living('throw', { x: ines ? ines.x + 80 : 540, y: ines ? ines.y : 482 }); // a wave out of the water on her right
      sfx('crash_wave', 0.8);
      const line = say('lacerda_gladly');
      await wait(300); if (ines) ines.dir = 'e'; // she turns to it as it comes up
      await wait(250); // and goes as it peaks
      await S.throwInes(); // off the left of the walkway, the lantern gone
      await line; await thrown;
      p.dir = 'w';
      await say('ines_afloat', 'narr_lamp_lost'); // the marks go on by themselves
      if (lac) lac.pose = null;
    } else if (struck.length === 3) {
      await S.lacAdvance(3);
      if (lac) lac.pose = 'command';
      sfx('water_seep', 0.9);
      const ankles = S.living('ankles', { x: PLATFORM[0], y: PLATFORM[1] });
      const glance = (async () => { await wait(1500); p.dir = 'e'; await wait(300); p.dir = 'w'; })(); // he looks down at his feet
      await Promise.all([say('lacerda_take'), ankles, glance]); // to Alan's ankles, and it stops
      if (lac) lac.pose = null;
    }
  };
  S.cisternDeath = async function (step5, why) { // (why: what the narrator advises, the order or the time; else, not to go at him)
    S.dead = true;
    F()._flooded = !!step5;
    await G.busy(async () => {
      const lac = G.npc('lacerda');
      if (lac && G.player.pairKey !== 'pair_lacerda_grab') { lac.set = null; lac.def.fixedDir = false; lac.dir = G.player.x < lac.x ? 'w' : 'e'; lac.pose = 'lunge'; }
      const told = why === 'order' ? 'narr_death_order' : why === 'slow' ? 'narr_death_slow' : 'narr_death';
      Sound.cue('bell_motif'); // game over
      await say('lacerda_death');
      sfx('splash');
      await G.fade(true);
      G.setClock(null); // (no clock over the black)
      document.querySelector('#death .msg').textContent = LINES[told][1];
      F()._deathStep5 = !!step5 && F().blood;
      G.showModal('death', true);
      Sound.playVoice(told);
    });
  };
  S.retryCistern = async function () {
    S.dead = false;
    Sound.stopVoice();
    G.showModal('death', false);
    const keep = F()._deathStep5 ? { ines_free: true, bell_lit: true, blood: true } : null;
    const floods = (F().cistern_floods || 0) + (F()._flooded ? 1 : 0); // restarts from water level 6 (survives the reload)
    const cp = G.flags._checkpoint;
    await G.loadSave(cp);
    G.flags._checkpoint = cp;
    G.flags.cistern_floods = floods;
    if (keep) {
      Object.assign(G.flags, keep, { lamp_ok: true });
      G.takeItem('ledger');
      G.takeItem('lantern');
      G.refreshNpcs(true);
      G.player.x = PLATFORM[0] - 300;
      G.player.y = 600;
      const ines = G.npc('ines');
      if (ines) { ines.x = LAMP_SPOT[0]; ines.y = LAMP_SPOT[1]; ines.dir = 'e'; ines.def.fixedDir = false; }
    }
    F().water = 0; F().strikes = 0; F().struck = []; F().race = false; F().lac_stage = 0; S.riteClock(0); bracing = false; F().ines_afloat = F().ines_wet = F().lamp_lost = false; flying = null;
    { const lac = G.npc('lacerda'); S.tugOff(lac); if (lac) { lac.set = null; lac.pose = null; } const i = G.npc('ines'); if (i) { i.rot = 0; i.sink = 0; i.pose = null; if (F().bell_lit) i.set = 'lantern'; } G.player.pose = null; }
    await G.fade(false);
  };
  document.getElementById('btn-retry').onclick = () => S.retryCistern();

  S.silence = async function () {
    G.cutscene = true;
    await G.ensure(FINALE_FRAMES);
    const lac = G.npc('lacerda'), ines = G.npc('ines'), p = G.player, fast = window.FAST;
    const wait = ms => G.wait(fast ? 10 : ms);
    // he reaches the platform and has Alan's arm; he holds it until the water tears him off
    if (Math.hypot(lac.x - CAUSEWAY_END[0], lac.y - CAUSEWAY_END[1]) > 8) await S.lungeTo(lac, CAUSEWAY_END[0], CAUSEWAY_END[1]);
    else if (p.pose !== 'tug') { lac.pose = 'grab'; p.pose = 'pull'; }
    // the fourth note's ring is drawn back into the bronze: the rings and the ripples close in, the bell shudders more
    // and more, and stops dead at the last suck-in; the narrator waits for the sound to start, and after it, a silence
    F().ringing = true; await wait(700);
    sfx('bell_drawn_in'); S.bellHit('drawn'); const t0 = performance.now();
    setTimeout(() => sfx('fog_lift'), fast ? 10 : 8600);
    setTimeout(() => { F().ringing = false; S.rumble(1.5); }, fast ? 10 : DRAWN * 1000);
    await wait(1500);
    await say('narr_ring');
    await wait(Math.max(800, DRAWN * 1000 + 1000 - (performance.now() - t0)));
    await say('lacerda_come'); // the water doesn't answer him any more
    await G.say('narr_renounce', { offscreen: true });
    // the water comes up out of the pool on the right of the walkway (Inês is on the left of it) and pulls him in
    const POOL = [668, 482];
    const letGo = say('alan_let_go'); // he doesn't
    await wait(500);
    const drag = S.living('drag', { x: POOL[0], y: POOL[1], actor: lac, dur: 3.2 }); const dragAt = performance.now();
    sfx('water_rise', 0.9);
    await letGo;
    await wait(Math.max(0, 1100 - (performance.now() - dragAt))); // the arms at their height
    S.tugOff(lac); lac.pose = 'terror'; p.pose = null; lac.def.fixedDir = false;
    { const x0 = lac.x, y0 = lac.y, [x1, y1] = [POOL[0] - 8, POOL[1] + 4]; // off the stone and down, on the right
      await tween(fast ? 40 : 650, k => { const e = k * k * k; lac.x = x0 + (x1 - x0) * e; lac.y = y0 + (y1 - y0) * e; }); }
    S.splashAt(lac.x, lac.y, true); S.quake(1);
    p.dir = lac.x < p.x ? 'w' : 'e';
    lac.sink = 0.4; // in to the chest
    const x1 = lac.x, y1 = lac.y, SINK = fast ? 0.04 : 3.5;
    vortex = { x: x1, y: y1 + 2, t0: performance.now() };
    // the ring and the whirlpool turn round him; the ring closes (u 0.85) on the beat he goes under
    const take = S.living('whirl', { x: x1, y: y1, dur: SINK / 0.85 });
    const sinking = (async () => {
      await tween(SINK * 1000, k => { const e = k * k; lac.sink = 0.4 + 0.6 * e; lac.x = x1 + Math.sin(e * 14) * 6 * (1 - e); }); // turned round once, twice, and under
      lac.visible = false; S.splashAt(x1, y1); vortex.end = performance.now();
    })();
    await say('narr_end_1');
    await sinking; await take; await drag;
    F().sinkAt = [x1, y1];
    await G.wait(window.FAST ? 20 : 900);
    await say('narr_no_floor', 'narr_turned_away'); // Novel I, and what Novel II's cave remembers
    // the water lets go of everything else
    F().ringing = false; F().sinkAt = null;
    if (F().water) sfx('water_drain', 0.9);
    for (let w = F().water || 0; w > 0; w -= window.FAST ? 6 : 0.05) { F().water = Math.max(0, w); await G.wait(16); }
    F().water = 0;
    Sound.ambience(null); Sound.cue('silence', { sticky: true, xf: 1.2 });
    setTimeout(() => Sound.cue({ id: 'main_theme', fadeIn: 6 }, { sticky: true }), window.FAST ? 30 : 6200); // five seconds of nothing, then the theme
    await say('narr_silence');
    F().won = true;
    await say('narr_still');
    ines.def.fixedDir = false;
    if (F().ines_afloat) { // she swims to the floor's edge on the left, gets her arms and a knee over it, and stands up, streaming
      F().ines_afloat = false; const x0 = ines.x, y0 = ines.y, [x1, y1] = SHORE;
      await tween(fast ? 20 : 1900, k => { const e = k * k * (3 - 2 * k); ines.x = x0 + (x1 - x0) * e; ines.y = y0 + (y1 - y0) * e + Math.sin(k * 9) * 2; });
      // down for a breath, then up behind the edge of the stone (clipY cuts her there) and over it on hands and knee
      await tween(fast ? 10 : 260, k => { ines.sink = 0.3 * k * k; });
      S.splashAt(ines.x, ines.y, false, true);
      ines.crossFade(0.01); ines.pose = 'climb'; [ines.x, ines.y] = OUT_AT; ines.y -= 12; ines.clipY = 533; ines.sink = 0.6;
      await tween(fast ? 20 : 620, k => { ines.sink = 0.6 * (1 - k * k * (3 - 2 * k)) + 0.001; });
      ines.sink = 0; ines.clipY = null;
      await wait(1000); ines.crossFade(0.25); ines.y = OUT_AT[1]; ines.pose = null; sfx('water_drain', 0.3);
    }
    if (p.y < 470) await p.walkTo(CAUSEWAY_END[0], CAUSEWAY_END[1]);
    await p.walkTo(344, 538); await p.walkTo(346, 578); // to her, where she stands dripping
    ines.dir = 'e'; p.dir = 'w';
    await say('ines_end', 'alan_end', 'gag_ines_2', 'gag_alan_ines_2');
    G.cutscene = false;
    await S.dawn();
  };

  // ================================================================ DAWN & EPILOGUE
  S.dawn = async function () {
    G.setClock(null); // the night's countdown is over
    if (S.transition) await S.transition(5, { toBlack: true }); // end of chapter V: the paintings (js/story/transitions.js)
    await G.fade(true);
    F().dawn = true;
    await G.goRoom('convent', 'map', { instant: true, noEnter: true, noSave: true, pos: [740, 652, 'w'] });
    Sound.cue('main_theme', { sticky: true }); // (already up since the silence: it carries on)
    const tm = G.npc('tomas'); if (tm) { tm.loop = null; tm.pose = 'kneel'; tm.x = 560; tm.y = 600; }
    await G.wait(window.FAST ? 20 : 900); // (he is already on his knees when the light comes up)
    await G.fade(false);
    await joke('alan_dawn');
    await S.epilogue();
  };
  S.epilogue = async function () {
    G.cutscene = true;
    // each painting dips to black and opens on the next: never a glimpse of the room behind
    const shot = (name, fallback, fn, opts) => (async () => {
      await G.fade(true);
      await S.still(name, fallback, async () => { await G.fade(false); await fn(); }, Object.assign({}, opts, { keep: true }));
    })();
    await shot('still_city_morning', 'street', async () => { await say('narr_epilogue'); await say('narr_epi_city_2'); }, { zoom: [1.0, 1.12], pan: [[0.5, 0.55], [0.5, 0.45]] });
    await shot('still_drawer', 'police', async () => { await say('narr_epi_drawer'); sfx('drawer_scrape'); await say('rui_click'); }, { zoom: [1.08, 1.0] });
    await shot('still_shop_after', 'shop', () => say('narr_epi_shop2') /* the brass weight is gone from the game */, { zoom: [1.0, 1.1], captionTop: true });
    if (F().amalia_box && F().rui_called) await shot('still_amalia_box', 'tavern', () => say('narr_vig_box'), { zoom: [1.04, 1.12] });
    if (F().amalia_night) {
      Sound.cue('tavern_day', { sticky: true });
      await shot('still_tavern_full', 'tavern', () => say('narr_vig_night'), { zoom: [1.0, 1.1] });
      Sound.cue('main_theme', { sticky: true });
    } // the taberna full again: its busy tune
    await shot('still_quay_sweater', 'cais', () => say('narr_vig_ze'), { zoom: [1.0, 1.1] });
    Sound.cue('silence', { sticky: true, xf: 3 }); // the post-credits pictures: silence, then the clock
    // (Zé and Lacerda's jacket in his net: cut, at the author's request)
    if (F().founder_order && !(F().struck_wrong)) await shot('still_abilio_ring', 'se_tower', async () => { sfx('bell_forward', 0.6); await say('narr_vig_abilio'); }, { zoom: [1.0, 1.12] });
    await shot('still_shelf', 'antiques', async () => {
      sfx('clock_chime', 0.6);
      await say('narr_post');
      sfx('tideclock_tick', 0.5);
      await G.wait(window.FAST ? 20 : 2500);
    }, { zoom: [1.0, 1.15] });
    // the last picture: Alan rings his mother. Then the end.
    Sound.cue('main_theme', { sticky: true });
    await shot('still_phone', 'shop', async () => {
      sfx('phone_dial_long', 0.6);
      await G.wait(window.FAST ? 20 : 2000);
      sfx('phone_ring_distant', 0.5);
      await G.wait(window.FAST ? 20 : 2500);
      await say('narr_call');
      await G.wait(window.FAST ? 20 : 1500);
    }, { zoom: [1.0, 1.08] });
    if (S.thursday) await S.thursday(); // Thursday morning, the cloister
    Sound.cue('main_theme', { sticky: true }); // the credits
    await G.fade(true);
    G.showModal('ending', true);
    await G.fade(false);
    G.cutscene = false;
    if (!/[?&]scene=/.test(location.search)) try { localStorage.removeItem('drowned-bell-save-v3'); } catch (e) { /* ignore */ } // (the game's own save only: the one the player made in the menu stays theirs, and Continue opens it)
  };
  document.getElementById('btn-again').onclick = () => location.reload();
})();
