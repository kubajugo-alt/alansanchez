// Speech and dialogue: captions over the speaker (or in the narration box), one voice at a time,
// speakers facing each other, sung lyrics with timed captions, the dialogue menu.
(function () {
  const E = window.Engine;
  const { W, H, wrap, speechEl, narrEl, dialogEl, wait } = E;

  // who speaks: id -> [name, caption colour], from the story (window.SPEAKERS in js/lines.js)
  const SPK = window.SPEAKERS || {};
  const COLORS = Object.fromEntries(Object.entries(SPK).map(([k, v]) => [k, v[1]]));
  const NAMES = Object.fromEntries(Object.entries(SPK).map(([k, v]) => [k, v[0]]));

  // ---------------------------------------------------------------- speech
  function actorFor(who) {
    // the player speaks from the player's figure: Alan, or Vasco in his own chapter (E.player.speaker)
    if (who === (E.player.speaker || 'alan')) return E.player.visible ? E.player : null;
    if (who === 'alan') return null; // (Alan's voice, off, while Vasco is played: a phone, a memory)
    // (a figure can speak as someone else: the same background person placed twice has two ids and one speaker)
    return E.npcs.find(a => (a.id === who || a.id === 'npc_' + who || (a.def && a.def.speaker === who)) && a.visible)
      // someone painted into Alan's pair frame speaks from the pair (Game.pairSpeaker: pose -> speaker id)
      || (E.player.visible && E.player.pose && ((E.player.pairWho && (E.player.pairWho === who || E.player.pairWho === 'npc_' + who))
        || (window.Game.pairSpeaker && window.Game.pairSpeaker(E.player.pose) === who)) ? E.player : null);
  }
  // Only the people who move around the rooms with Alan turn to follow him (the player, the game's window.TURNERS
  // in js/game.js, or a def with turns: true). Everyone else keeps the facing their room gives them: no flipping back and
  // forth; Alan comes to the side they already face (see approach).
  const TURNERS = new Set(window.TURNERS || []);
  const turnsFreely = a => a === E.player || TURNERS.has(a.id) || !!(a.def && a.def.turns);
  const canTurn = a => a && a.visible && !a.walking && !a.pose && (a.dir === 'e' || a.dir === 'w') && !(a.def && (a.def.fixedDir || a.def.ambient)) && turnsFreely(a);
  // Speakers face each other: an NPC turns to Alan when it speaks, and Alan turns
  // to whoever he is talking with (the last NPC who spoke, else the nearest one).
  // the names Alan calls people by, for addressee(): a name standing alone ("Inês. Catch.", "Thank you, Father.")
  const CALLED = window.CALLED || {};
  const visibleNpc = who => E.npcs.find(a => (a.id === who || a.id === 'npc_' + who || (a.def && a.def.speaker === who)) && a.visible);
  function addressee(id) {
    if (!id) return null;
    const to = window.Game.lineTo && window.Game.lineTo(id);
    if (to === false) return 'keep';
    if (to) return visibleNpc(to) || null;
    const L = LINES[id], text = L ? strip(L[1]) : '';
    for (const [who, names] of Object.entries(CALLED))
      for (const n of names) if (new RegExp('(^|[,.!?…]\\s*)' + n + '(?=[,.!?…])').test(text)) { const a = visibleNpc(who); if (a) return a; }
    return null;
  }
  function faceEachOther(actor, id) {
    if (!E.player.visible) return;
    if (actor && actor !== E.player) {
      E.lastPartner = actor;
      if (canTurn(actor) && Math.abs(E.player.x - actor.x) > 30) actor.dir = E.player.x > actor.x ? 'e' : 'w';
      if (canTurn(E.player) || (E.player.visible && !E.player.walking && !E.player.pose && (E.player.dir === 'n' || E.player.dir === 's'))) E.player.dir = actor.x > E.player.x ? 'e' : 'w';
    } else if (actor === E.player) {
      // whoever he's addressing: the script's say-so (Game.lineTo), or someone on screen he calls by name; else the last to speak to him
      let other = addressee(id);
      if (other === 'keep') return;
      if (other) E.lastPartner = other;
      else other = E.lastPartner && E.lastPartner.visible && E.npcs.includes(E.lastPartner) ? E.lastPartner : null;
      if (!other) other = E.npcs.filter(a => a.visible && !(a.def && a.def.ambient)).sort((a, b) => Math.abs(a.x - E.player.x) - Math.abs(b.x - E.player.x))[0];
      if (other && Math.abs(other.x - E.player.x) > 30 && Math.abs(other.x - E.player.x) < 900 && !E.player.walking && !E.player.pose) E.player.dir = other.x > E.player.x ? 'e' : 'w';
      if (other && canTurn(other)) other.dir = E.player.x > other.x ? 'e' : 'w';
    }
  }
  // Nudges an overlay placed in % back inside the game frame, measuring the box it
  // actually renders (so long or multi-line captions never run off an edge).
  function keepInside(el, m) {
    m = m === undefined ? 10 : m;
    const r = el.getBoundingClientRect(), gr = wrap.getBoundingClientRect();
    if (!r.width || !gr.width) return;
    const px = gr.width / W;   // scene px -> screen px
    let dx = 0, dy = 0;
    if (r.width > gr.width - 2 * m * px) dx = gr.left + gr.width / 2 - (r.left + r.width / 2);
    else if (r.left < gr.left + m * px) dx = gr.left + m * px - r.left;
    else if (r.right > gr.right - m * px) dx = gr.right - m * px - r.right;
    if (r.top < gr.top + m * px) dy = gr.top + m * px - r.top;
    else if (r.bottom > gr.bottom - m * px) dy = gr.bottom - m * px - r.bottom;
    if (dx) el.style.left = `calc(${el.style.left} + ${dx / gr.width * 100}%)`;
    if (dy) el.style.top = `calc(${el.style.top} + ${dy / gr.height * 100}%)`;
  }
  // The caption over a speaker follows them every frame. Its box is measured when the line goes up, when the speaker
  // moves across the room (the box can be narrower towards the right edge: its width depends on where it starts) and when
  // the frame or the text size changes; between those, its place is worked out from the numbers kept and written only if
  // it moved. Before, every frame wrote the place, measured the page (a forced layout) and often wrote it again. It sits
  // where keepInside(speechEl, 14) put it (scripts/tests/captions.mjs).
  const cap = { w: 0, h: 0, gw: 0, gh: 0, at: null, stale: true, left: '', top: '' };
  const captionStale = () => { cap.stale = true; };
  let capWatch = null;
  try { if (window.ResizeObserver) { capWatch = new ResizeObserver(captionStale); capWatch.observe(wrap); } } catch (e) { capWatch = null; }
  // (the caption's font arrives the first time a caption needs it: measured again when it lands)
  try { if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', captionStale); } catch (e) { /* old browser */ }
  function positionSpeech(fresh) {
    if (!E.speaking || !E.speaking.actor) return;
    const a = E.speaking.actor, b = a.bbox();
    let [sx, sy] = [b.x + b.w / 2, b.y - 10];
    if (window.Parallax && Parallax.active && E.room && E.room.depth) [sx, sy] = Parallax.at(sx, sy, a.x, a.y); // (where the parallax put them)
    const at = Math.round(sx / W * 1000); // (the speaker's place across the room, in thousandths)
    if (fresh || cap.stale || !capWatch || at !== cap.at || window.CAPTION_OLD) {
      // measured where the speaker is, as it always was: then nudged inside the frame
      speechEl.style.left = (sx / W * 100) + '%'; speechEl.style.top = (sy / H * 100) + '%'; cap.left = cap.top = '';
      if (window.CAPTION_OLD) { keepInside(speechEl, 14); cap.stale = true; return; } // (the old way: tests)
      const r = speechEl.getBoundingClientRect(), gr = wrap.getBoundingClientRect();
      cap.w = r.width; cap.h = r.height; cap.gw = gr.width; cap.gh = gr.height; cap.at = at; cap.stale = false;
      // over somebody else's face it goes up, clear of the top of their head (as far as the frame lets it)
      cap.up = 0;
      const px = gr.width / W, foot = Math.max(sy * px, cap.h + 14 * px), l = Math.max(14 * px, Math.min(gr.width - 14 * px - cap.w, sx * px - cap.w / 2));
      for (const o of E.npcs.concat(E.player || [])) {
        if (!o || o === a || !o.visible || o.alpha < 0.5) continue;
        const h = o.bbox(), head = { l: (h.x + h.w * 0.25) * px, r: (h.x + h.w * 0.75) * px, t: h.y * px, b: (h.y + h.h * 0.16) * px };
        if (head.r > l && head.l < l + cap.w && head.b > foot - cap.h && head.t < foot) cap.up = Math.max(cap.up, foot - head.t + 4 * px);
      }
    }
    if (!cap.w || !cap.gw) return;
    // the caption's middle (x) and foot (y) in the frame's own px, kept 14 scene px inside its edges
    const m = 14 * cap.gw / W;
    let x = sx / W * cap.gw, y = sy / H * cap.gh - (cap.up || 0);
    if (cap.w > cap.gw - 2 * m) x = cap.gw / 2; else x = Math.max(m + cap.w / 2, Math.min(cap.gw - m - cap.w / 2, x));
    if (y - cap.h < m) y = m + cap.h; else if (y > cap.gh - m) y = cap.gh - m;
    const left = (x / cap.gw * 100).toFixed(2) + '%', top = (y / cap.gh * 100).toFixed(2) + '%';
    if (left !== cap.left) speechEl.style.left = cap.left = left;
    if (top !== cap.top) speechEl.style.top = cap.top = top;
  }
  function clearSpeech() {
    if (E.speaking && E.speaking.actor) E.phraseEndT = E.time; // the line is over: listeners may nod
    speechEl.style.display = 'none'; narrEl.style.display = 'none';
    if (E.speaking && E.speaking.actor) E.speaking.actor.talking = false;
    E.speaking = null;
  }
  const strip = t => t.replace(/\[[^\]]*\]\s*/g, '');

  const cutsceneHold = () => E.room && E.room.holdFacing && E.room.holdFacing();
  // One voice at a time: if two scripts ever try to speak at once, the second
  // waits its turn, so the caption on screen is always the line being heard.
  let speechChain = Promise.resolve();
  // (a painting already on its way out doesn't count: the first line after it was said from off the picture, lips still)
  const stillUp = () => !!(E.still && E.still.target > 0);
  function say(id, opts) {
    if (Sound.preloadVoice) Sound.preloadVoice(id); // decoding starts now, so the line is ready when its turn comes
    const La = LINES[id], spk = La && !(opts && opts.offscreen) && !stillUp() && E.wantFaces && actorFor(La[0]);
    if (spk) E.wantFaces(spk, La[0]); // ...and the mouths of the paintings he talks in, so the first word already moves them
    const run = speechChain.then(() => sayNow(id, opts));
    speechChain = run.catch(() => {});
    return run;
  }
  async function sayNow(id, opts) {
    opts = opts || {};
    const L = LINES[id];
    if (!L) { console.warn('missing line', id); return; }
    const [who, raw] = L;
    const text = strip(raw);
    E.busy++;
    // (try/finally: a line that throws must not leave the game busy, refusing every click from then on)
    let held = true;
    try {
      clearSpeech();
      const actor = (opts.offscreen || stillUp()) ? null : actorFor(who);
      E.speaking = { id, actor };
      if (actor) {
        actor.talking = true; actor.talkPose = true; actor.talkT = 0.6; actor.talkWho = who;
        const pd = E.player.dir;
        if (!cutsceneHold()) faceEachOther(actor, id);
        // Alan turning to the speaker (now, or just before): the line waits for the turn, so nobody is spoken to over his shoulder
        // (or set but not drawn yet: the frame on screen still looks the other way)
        const p = E.player, unshown = (p.dir === 'e' || p.dir === 'w') && !p.pairKey && p.lastLooksLeft != null && p.lastLooksLeft !== (p.dir === 'w');
        if (!window.FAST && p.visible && (p.dir !== pd || p.viaT != null || unshown)) await wait(220);
        if (!opts.low) { speechEl.textContent = text; speechEl.style.color = COLORS[who] || '#fff'; speechEl.style.display = 'block'; positionSpeech(true); }
      }
      if (!actor || opts.low) { // (low: he speaks where he stands, and his words are in the box at the bottom, off the things he is showing)
        narrEl.querySelector('.who').textContent = who === 'narr' ? '' : (opts.label || NAMES[who] || '');
        const t = narrEl.querySelector('.txt');
        t.textContent = text;
        t.style.fontStyle = who === 'narr' ? 'italic' : 'normal';
        t.style.color = COLORS[who];
        narrEl.classList.toggle('top', !!(E.captionTop && E.still)); // a still whose subject is at the bottom keeps it clear
        narrEl.style.display = 'block';
      }
      const dur = await Sound.playVoice(id, !actor);
      const ms = window.FAST ? 20 : dur ? dur * 1000 + 250 : Math.max(2500, 800 + text.length * 70); // no recording: about 14 characters a second, the narrator's own pace
      await new Promise(res => {
        let finished = false, t = setTimeout(check, ms);
        // a slow-loading voice can outlast the estimate: hold the line until it has finished
        function check() { if (finished) return; if (!window.FAST && Sound.voicePlaying && Sound.voicePlaying()) t = setTimeout(check, 120); else done(); }
        function done() { if (finished) return; finished = true; clearTimeout(t); if (E.skipFn === done) E.skipFn = null; res(); }
        setTimeout(() => { if (!finished) E.skipFn = done; }, 180);
      });
      Sound.stopVoice();
      clearSpeech();
      held = false; E.busy--;
    } finally { if (held) { E.busy--; try { Sound.stopVoice(); clearSpeech(); } catch (e) { /* ignore */ } } }
    await wait(110);
  }
  // a recorded song with timed captions: cues [[seconds, text], ...]; a click ends it early
  async function lyrics(song, cues, who) {
    E.busy++;
    const t = narrEl.querySelector('.txt');
    narrEl.querySelector('.who').textContent = NAMES[who] || '';
    t.style.fontStyle = 'italic'; t.style.color = COLORS[who] || '#fff';
    let shown = -1, over = false;
    const tick = setInterval(() => {
      const now = song.el.currentTime; let k = -1;
      cues.forEach(([at], i) => { if (now >= at) k = i; });
      if (k !== shown) {
        shown = k;
        if (k >= 0 && cues[k][1]) { t.textContent = cues[k][1]; narrEl.style.display = 'block'; } else narrEl.style.display = 'none';
      }
    }, 120);
    const skip = () => { if (!over) song.stop(900); };
    if (!window.FAST && E.toast) setTimeout(() => { if (!over) E.toast('Click to end the song'); }, 6500); // (once its title card has gone)
    E.skipFn = skip;
    if (window.FAST) song.stop(10);
    try { await song.ended; } finally {
      over = true;
      clearInterval(tick); if (E.skipFn === skip) E.skipFn = null;
      narrEl.style.display = 'none'; t.style.fontStyle = 'normal';
      E.busy--;
    }
  }
  async function says(...ids) { if (Sound.preloadVoice) ids.forEach(id => Sound.preloadVoice(id)); for (const id of ids) await say(id); }

  // ---------------------------------------------------------------- dialogue
  async function dialog(topics) {
    const used = new Set();
    for (;;) {
      // (a topic whose line is missing is left out and logged: reading its text threw inside the menu and left the game
      // waiting on a choice that could never be made)
      const avail = topics.filter(t => (!t.when || t.when()) && !(t.once && used.has(t))).filter(t => t.label || LINES[t.line] || (console.warn('dialog: missing line', t.line), false));
      if (!avail.length) { console.warn('dialog: nothing left to choose'); return; }
      const pick = await new Promise(res => {
        E.dialogResolve = res;
        dialogEl.innerHTML = '';
        avail.forEach((t, i) => {
          const b = document.createElement('button');
          b.innerHTML = `<span class="n">${i + 1}</span>`;
          b.appendChild(document.createTextNode(t.label || strip(LINES[t.line][1])));
          b.onclick = e => { e.stopPropagation(); Sound.sfx('click'); res(t); };
          dialogEl.appendChild(b);
        });
        // short choices stand in two or three columns, long ones one under another (style.css: the width of the longest)
        const ch = Math.max(...[...dialogEl.children].map(b => b.textContent.length)); dialogEl.style.setProperty('--ch', ch); dialogEl.classList.toggle('short', ch <= 40);
        dialogEl.classList.add('open');
      });
      E.dialogResolve = null;
      dialogEl.classList.remove('open');
      used.add(pick);
      // the story layer can stage a chosen line like any other (speaker poses, listeners' faces)
      if (pick.line && !pick.silent) await (window.Game.sayChoice ? window.Game.sayChoice(pick.line) : say(pick.line));
      if (pick.run) await pick.run();
      if (pick.bye) return;
    }
  }

  Object.assign(E, { turnsFreely, canTurn, keepInside, positionSpeech, captionStale, clearSpeech, say, lyrics, says, dialog });
})();
