// The Drowned Bell — "O Sino Afogado" in the Taberna: the whole room plays its part.
// Lino takes the big guitar off the wall and joins Duarte on the bass line, the card players
// turn in their chairs, Amália gives it everything, and Alan forgets to breathe.
// Every frame is optional: anything not painted falls back to what the scene had before.
(function () {
  const S = window.S, { G, F, ROOMS, sfx } = S;
  const T = ms => G.wait(window.FAST ? 20 : ms);
  const has = k => !!window.SPRITES[k];
  const pick = (list, i) => { const ok = list.filter(has); return ok.length ? ok[i % ok.length] : null; };

  // the guitar comes off the wall for the song (and goes back after)
  const prevBg = ROOMS.tavern.bgFn;
  ROOMS.tavern.bgs = (ROOMS.tavern.bgs || []).concat(['tavern_noguitar']);
  ROOMS.tavern.bgFn = () => F().ch < 5 && F().bass_off && G.image('bg:tavern_noguitar') ? 'tavern_noguitar' : prevBg();

  S.CHARS.alan.frames.poses.enchanted1 = 'alan_enchanted1';
  S.CHARS.alan.frames.poses.enchanted2 = 'alan_enchanted2';
  ['rapt1', 'rapt2', 'rapt3'].forEach(k => { S.CHARS.alan.frames.poses[k] = 'alan_' + k; });

  // Lino on his feet: a walk cycle empty-handed and one carrying the bass (used only once painted)
  const LINO_WALK = ['lino_walk1', 'lino_pass1', 'lino_walk2', 'lino_pass2'];
  const LINO_CARRY = ['lino_carry1', 'lino_carrypass1', 'lino_carry2', 'lino_carrypass2'];
  const canWalk = () => LINO_WALK.every(has) && LINO_CARRY.every(has);
  // HOOK: against the back wall under the guitarra (wall guitar x ~762); his lifted guitar lines up on it
  const BAR_IN = [1370, 520], BAR_OUT = [1370, 650], // off the picture's edge, where the bar ends
     HOOK = [785, 616], PLAY = [1178, 646], REACH_H = 382;
  // walks Lino somewhere (ground-scaled, a touch shorter than Alan); falls back to a cut
  async function linoGo(lino, [x, y], carry) {
    const C = lino.c;
    if (!canWalk() || window.FAST) { lino.dir = x < lino.x ? 'w' : 'e'; lino.x = x; lino.y = y; return; }
    const R = C.frames; // (his strides: Ludo's run where it's in, js/story/cast.js)
    Object.assign(C.frames, { walk: R.walkRun || LINO_WALK, sets: Object.assign(C.frames.sets || {}, { carry: { walk: R.carryRun || LINO_CARRY, walkStep: R.carryRun ? R.carryStep : 0.085, idle: ['lino_carry1'] } }) });
    C.frameStep = 0.085; const sc = C.scale; C.scale = 0.94;
    lino.pose = null; lino.set = carry ? 'carry' : null; lino.h = null;
    try { await lino.walkTo(x, y); } finally { C.scale = sc; }
  }

  // behind the counter he keeps the size he has there
  async function linoBar(lino, [x, y]) {
    const h = lino.h; await Promise.race([linoGo(lino, [x, y]), (async () => { while (lino.x !== x && !window.FAST) { lino.h = h; await T(16); } })()]); lino.h = h;
  }

  // the song's shape, in seconds of the recording: verses, the two choruses, the mournful lines
  const CHORUS = [[50, 80], [125, 160]], MOURN = [[66, 80], [138, 160]], PEAK = [[101, 125]];
  const within = (t, spans) => spans.some(([a, b]) => t >= a && t < b);

  S.fadoPerformance = async function (am, songOrNull) {
    const gui = G.npc('npc_guitar'), lino = G.npc('npc_lino'), cards = G.npc('npc_cards'), p = G.player;
    const home = lino && { x: lino.x, y: lino.y, h: lino.h, pose: lino.pose, dir: lino.dir };
    // 1. Lino comes round the bar, lifts the big guitar off its hook and carries it to Amália's side
    // at the wall, facing the room: the guitar comes off its hook into his raised hands (the wall goes
    // bare at that moment), then he lowers it; hanging it back is the same in reverse
    const take = async () => {
      lino.dir = 'e'; lino.h = REACH_H; lino.set = null;
      const run = lino.c.frames.poses && lino.c.frames.poses.unhook;
      if (run) { lino.pose = 'unhook'; F().bass_off = true; sfx('guitar_lift', 0.6); return T(run.frames.length / run.fps * 1000 + 250); }
      lino.pose = 'lino_reach'; F().bass_off = true; sfx('guitar_lift', 0.6); await T(900);
      if (has('lino_reach2')) { lino.pose = 'lino_reach2'; await T(600); }
      // (the pose holds until the walk back starts: never a frame of him empty-handed with the wall bare)
    };
    const hang = async () => {
      lino.dir = 'e'; lino.h = REACH_H; lino.set = null;
      const run = lino.c.frames.poses && lino.c.frames.poses.hang;
      if (run) { lino.pose = 'hang'; await T(run.frames.length / run.fps * 1000 + 150); }
      else { if (has('lino_reach2')) { lino.pose = 'lino_reach2'; await T(600); } lino.pose = 'lino_reach'; await T(700); }
      F().bass_off = false; sfx('guitar_hang', 0.5); lino.pose = null; await T(400); // h stays at his walking size
    };
    if (lino && has('lino_reach') && has('lino_bass1')) {
      const E = window.Engine;
      if (E.ensure && !window.FAST) await Promise.race([E.ensure(Object.keys(window.SPRITES).filter(k => /^lino_/.test(k)).map(k => 'spr:' + k)), T(4000)]);
      if (!canWalk()) { lino.visible = false; await T(250); }
      if (canWalk()) {
        await linoBar(lino, BAR_IN); // along behind the counter and out past its end, then in on our side of it
        lino.x = BAR_OUT[0]; lino.y = BAR_OUT[1]; lino.dir = 'w'; lino.pose = null;
        await linoGo(lino, HOOK);
        await take();
        await linoGo(lino, PLAY, true);
        lino.set = null; lino.dir = 'w';
      } else {
        lino.x = HOOK[0]; lino.y = HOOK[1]; lino.visible = true; await take(); await T(300);
        lino.visible = false; await T(250);
        lino.x = PLAY[0]; lino.y = PLAY[1]; lino.dir = 'w'; lino.visible = true;
      }
      const st = lino.c.frames.poses && lino.c.frames.poses.settle;
      lino.h = 392; if (st) { lino.pose = 'settle'; await T(st.frames.length / st.fps * 1000); }
      lino.pose = 'lino_bass1'; await T(st ? 100 : 400);
    }
    if (p && (has('alan_rapt1') || has('alan_enchanted1'))) { if (am) p.dir = am.x >= p.x ? 'e' : 'w'; p.pose = has('alan_rapt1') ? 'rapt1' : 'enchanted1'; }
    // 2. the song: everyone moves with the recording (the mesh warp sways them with its loudness)
    const song = songOrNull;
    const performers = [[am, 1], [gui, 1], [lino, 0.9], [cards, 0.5], [p, 0.35]].filter(([a]) => a);
    performers.forEach(([a, v]) => { a.perform = v; });
    const now = () => song && song.el ? song.el.currentTime : (performance.now() - t0) / 1000;
    const t0 = performance.now();
    if (am && song && window.SONG_CUES) am.sings = { el: song.el, cues: SONG_CUES.o_sino_afogado }; // her mouth follows the recording
    let beat = 0;
    const tick = setInterval(() => {
      const t = now(); beat++;
      const chorus = within(t, CHORUS), mourn = within(t, MOURN), peak = within(t, PEAK);
      // poses hold for a few beats and cross-fade, so every change reads as a gesture, not a flicker
      // Amália, to the room: the sway in the verses, arms open in the choruses, the shawl clutched on the sad lines
      if (am) {
        am.dir = 'w';
        const four = !song && (am.c.frames.poses || {}).sing4 ? 'sing4' : 'amalia_sing4'; // (the run's lips are its own: with the recording, the painting, whose mouth follows the words)
        const k = song && (t < 19 || t > 160) ? 'amalia_idle2' // the guitars' bars: she listens, her mouth closed
          : mourn ? pick(['amalia_sing5', 'amalia_sing4'], beat >> 3)
          : chorus || peak ? pick(['amalia_sing3', 'amalia_sing4', 'amalia_sing3'], beat >> 2)
          : pick(['amalia_sing1', 'amalia_sing4', 'amalia_sing1', 'amalia_sing2'], beat >> 2);
        if (k) am.pose = k === 'amalia_sing4' ? four : k;
      }
      // Duarte: bent to the strings in the verses, head back and a hand raised to her in the choruses
      if (gui) {
        // his hands never rest: the strumming hand and the fretting hand change every couple of beats
        // (duarte_play4-6: tremolo at the bridge, the flourish off the strings, the stretch up the neck)
        const k = chorus || peak ? pick(['duarte_play3', 'duarte_play5', 'duarte_play2', 'duarte_play4', 'duarte_play2', 'duarte_play6', 'duarte_play1', 'duarte_play5'], beat >> 1)
          : mourn ? pick(['duarte_play4', 'duarte_play1', 'duarte_play6', 'duarte_play3'], beat >> 1)
          : pick(['duarte_play1', 'duarte_play4', 'duarte_play3', 'duarte_play6'], beat >> 1);
        // (with his playing drawn as a loop, he plays, and raises a hand to her now and then in the choruses)
        const L = (gui.c.frames.loops || {}).play;
        if (L) { gui.loop = 'play'; gui.pose = (chorus || peak) && beat % 10 < 3 ? 'duarte_play2' : null; } else if (k) gui.pose = k;
      }
      // Lino on the bass, eyes shut, rocking on the beat
      if (lino && F().bass_off && !lino.walking) {
        const k = chorus || peak ? pick(['lino_bass3', 'lino_bass1', 'lino_bass2', 'lino_bass1'], beat >> 1)
          : mourn ? pick(['lino_bass4', 'lino_bass2'], beat >> 2)
          : pick(['lino_bass1', 'lino_bass2'], beat >> 1);
        if (k) lino.pose = (lino.c.frames.poses || {}).bass && !mourn ? 'bass' : k;
      }
      // the card players, turned round in their chairs; in the choruses one closes his eyes, the other's hand to his heart
      if (cards) { const k = pick(['cards_listen_b', 'cards_listen'], 0); if (k) cards.pose = k; }
      // Alan: rapt, hand to his chest; by the last chorus, the tear
      if (p) {
        if (am) p.dir = am.x >= p.x ? 'e' : 'w';
        // turned to her when painted that way: rapt in the verses, hand to the heart in the choruses, the tear at the end
        const k = t >= 138 ? (has('alan_rapt3') ? 'rapt3' : has('alan_enchanted2') && 'enchanted2')
          : chorus || peak ? (has('alan_rapt2') ? 'rapt2' : has('alan_enchanted1') && 'enchanted1')
          : (has('alan_rapt1') ? 'rapt1' : has('alan_enchanted1') && 'enchanted1');
        if (k) p.pose = k;
      }
    }, window.FAST ? 20 : 820);
    // the legend in paintings over the verses, the live room for the final refrain (js/story/transitions.js)
    const slides = song && S.fadoSlides ? S.fadoSlides(song) : null;
    try {
      if (song) await G.lyrics(song, S.SINO_LYRICS, 'amalia');
      else await S.say('amalia_sing_1', 'amalia_sing_2', 'amalia_sing_3');
    } finally {
      if (slides) slides.stop();
      clearInterval(tick);
      performers.forEach(([a]) => { a.perform = 0; });
      if (am) { am.pose = null; am.sings = null; } if (gui) gui.pose = null; if (cards) { cards.idleIdx = 0; cards.idleT = 6; cards.pose = null; }
      if (p) p.pose = null;
    }
    if (song) sfx('applause_tavern', 0.5); // the room comes back to itself
    // 3. a breath of silence, then the guitar goes back on its hook
    if (lino && F().bass_off) {
      await T(900);
      if (canWalk()) {
        await linoGo(lino, HOOK, true);
        await hang();
        await linoGo(lino, BAR_OUT);
        lino.x = BAR_IN[0]; lino.y = BAR_IN[1]; lino.h = home.h; await linoBar(lino, [home.x, home.y]);
      } else {
        lino.visible = false; await T(250);
        lino.x = HOOK[0]; lino.y = HOOK[1]; lino.visible = true; await hang();
        lino.visible = false; await T(250);
      }
      Object.assign(lino, home); lino.pose = null; lino.set = null; lino.visible = true;
    }
  };
})();
