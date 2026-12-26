// Input: what is under the cursor, hover names and cursor shapes, mouse / touch / keys, and the
// smart action on a target (walk up, reach, run its handler, fail lines).
(function () {
  const E = window.Engine;
  const { W, H, canvas, $, wrap, hoverEl, invBar, dialogEl, wait } = E;

  // ---------------------------------------------------------------- input
  let mouse = { x: -1, y: -1 }, hoverTarget = null;
  // only the box of items takes the mouse: the faded band around it lets clicks through to the scene (an exit along the
  // bottom edge, like the antiques shop's door, stays clickable with the bar open)
  E.invEl.addEventListener('mouseenter', () => { E.invHover = true; invBar.classList.add('show'); });
  E.invEl.addEventListener('mouseleave', () => { E.invHover = false; if (!E.selItem) invBar.classList.remove('show'); });
  $('#bag').addEventListener('click', e => { e.stopPropagation(); if (!staged) invBar.classList.toggle('show'); });
  $('#nb-btn').addEventListener('click', e => { e.stopPropagation(); E.readItem('notebook'); });

  // ---------------------------------------------------------------- while the player can't act
  // staged: a line, a scene, a painting or a choice is up. The bag shuts and the hover name goes (the wrap's `staged` class;
  // an item just given still shows), and the bottom edge opens the bag again only once the pointer has been seen above it:
  // left where the last choice was clicked, it doesn't.
  // Where a click goes meanwhile: with a line up it moves the line on; anywhere else in the locked stretches (the gaps
  // between lines, Alan's walk to a thing) the last one is kept, and carried out if the game is free within KEEP_MS.
  const KEEP_MS = 1000;
  let staged = false, bagWait = false, keptClick = null, skipClick = null, lockAt = 0, lockCls = '';
  function shutBag() {
    invBar.classList.remove('show');
    if (E.invEl.contains(document.activeElement)) document.activeElement.blur();
  }
  const skipLineAt = e => { skipClick = { x: e.clientX, y: e.clientY, at: performance.now() }; E.skipFn(); };
  function keepClick(e, look) {
    if (!E.room || E.cutscene || E.still || E.dialogResolve) return;
    const now = performance.now(), s = skipClick;
    if (s && now - s.at < 400 && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 14) return; // (the second half of a double-click on a line)
    keptClick = { clientX: e.clientX, clientY: e.clientY, look, at: now, room: E.room.id };
  }
  // once a frame (render.js)
  function inputTick() {
    const now = performance.now(), s = !!(E.speaking || E.cutscene || E.still || E.dialogResolve);
    if (s !== staged) {
      staged = s; wrap.classList.toggle('staged', s);
      if (s) { bagWait = true; shutBag(); hideHover(); }
    }
    if (!E.busy || E.dialogResolve) lockAt = 0; else if (!lockAt) lockAt = now;
    const cls = E.dialogResolve ? '' : E.skipFn ? 'c-skip' : lockAt && now - lockAt > 250 ? 'c-busy' : '';
    if (cls !== lockCls) { lockCls = cls; if (cls) canvas.className = cls; else updateHover(); }
    if (keptClick) {
      const k = keptClick;
      if (now - k.at > KEEP_MS || !E.room || E.room.id !== k.room) keptClick = null;
      else if (!E.busy && !staged) { keptClick = null; (k.look ? lookClick : sceneClick)(k); }
    }
  }

  function targetAt(x, y) {
    if (!E.room) return null;
    // an item in hand, and Alan standing in the way: whoever or whatever takes that item wins over him, however big it is,
    // unless he has a use for it himself; only then is it "use it on Alan"
    if (E.selItem && E.player.visible) {
      const b = E.player.bbox();
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        const mine = (E.room.self && E.room.self.items) || {}, takes = d => d && d.items && d.items[E.selItem];
        if (!mine[E.selItem]) {
          const who = E.npcs.filter(a => a.visible && takes(a.def)).sort((p, q) => q.y - p.y).find(a => { const n = a.bbox(); return x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h; });
          if (who) return { kind: 'npc', actor: who, def: who.def };
          const h = (E.room.hotspots || []).filter(o => (!o.when || o.when()) && takes(o) && E.hitShape(o, x, y)).sort((p, q) => E.hotArea(p) - E.hotArea(q))[0];
          if (h) return { kind: 'hot', def: h };
        }
        return { kind: 'self', def: { name: 'Alan', items: mine } };
      }
    }
    // the smallest hotspot under the cursor wins, so a box of matches on the bar
    // or a tile on the bunk is never swallowed by the bigger thing around it;
    // small props also win over the empty corners of a person's bounding box
    let best = null, bestA = Infinity;
    for (const h of E.room.hotspots || []) {
      if (h.when && !h.when()) continue;
      if (!E.hitShape(h, x, y)) continue;
      const ar = E.hotArea(h); if (ar <= bestA) { best = h; bestA = ar; }
    }
    // a finger is broader than a mouse's point: near a small thing (under 44 px on the glass) it means that thing, unless
    // something about as small is right under it
    if (finger) {
      const k = canvas.getBoundingClientRect().width / W || 1; let nb = null, nd = Infinity;
      for (const h of E.room.hotspots || []) {
        if (!h.rect || (h.when && !h.when())) continue;
        const [rx, ry, rw, rh] = h.rect, side = Math.min(rw, rh) * k; if (side >= 44) continue;
        const ox = Math.max(rx - x, 0, x - rx - rw) * k, oy = Math.max(ry - y, 0, y - ry - rh) * k, d = Math.hypot(ox, oy);
        if (d > 0 && d <= Math.min(24, (44 - side) / 2 + 8) && d < nd) { nb = h; nd = d; }
      }
      if (nb && (!best || E.hotArea(nb) * 4 < bestA)) { best = nb; bestA = E.hotArea(nb); }
    }
    const people = E.npcs.filter(a => a.visible && a.def && !(a.def.ambient && !a.def.name)).sort(   // (nameless extras: clicks go through them)
      (a, b) => b.y - a.y);
    const inBox = a => { const b = a.bbox(); return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; };
    // a click on someone's painted body is always that person
    for (const a of people) if (inBox(a) && a.opaqueAt(x, y)) return { kind: 'npc', actor: a, def: a.def };
    if (best && bestA < 5000) return { kind: 'hot', def: best };
    // beside someone, in the empty corners of their box: what is behind them, unless the click all but touches them
    const near = a => [[-12, 0], [12, 0], [0, -12], [0, 12]].some(d => a.opaqueAt(x + d[0], y + d[1]));
    for (const a of people) if (inBox(a) && (!best || near(a))) return { kind: 'npc', actor: a, def: a.def };
    return best ? { kind: 'hot', def: best } : null;
  }
  function nameOf(t) { const n = t.def.name; return typeof n === 'function' ? n() : n; }
  // What a left click does on a target (Broken Sword-style smart action).
  function defaultVerb(def) {
    if (def.ambient) return def.talk ? 'talk' : 'look';
    if (def.exit) return 'exit';
    if (def.talk) return 'talk';
    if (def.use) return 'use';
    if (def.take) return 'take';
    return 'look';
  }
  const CURSOR_CLASS = { exit: 'c-exit', talk: 'c-talk', use: 'c-use', take: 'c-use', look: 'c-look' };
  function updateHover() {
    if (E.busy || !E.room || mouse.x < 0) { hideHover(); canvas.className = lockCls; return; }
    hoverTarget = targetAt(mouse.x, mouse.y);
    if (!hoverTarget) { canvas.className = ''; hideHover(); return; }
    canvas.className = E.selItem ? '' : CURSOR_CLASS[defaultVerb(hoverTarget.def)];
    const name = nameOf(hoverTarget);
    showHoverText(E.selItem ? `Use ${E.itemName(E.selItem)} on ${name}` : name);
  }
  function showHoverText(txt, el) {
    hoverEl.textContent = txt; hoverEl.style.display = txt ? 'block' : 'none';
    if (el) {
      const r = el.getBoundingClientRect(), gr = wrap.getBoundingClientRect();
      hoverEl.style.left = ((r.left + r.width / 2 - gr.left) / gr.width * 100) + '%';
      hoverEl.style.top = ((r.top - gr.top) / gr.height * 100 - 4) + '%';
    }
    else { hoverEl.style.left = (mouse.x / W * 100) + '%'; hoverEl.style.top = (mouse.y / H * 100 - 5) + '%'; }
    if (txt) E.keepInside(hoverEl, 8);
  }
  function hideHover() { hoverEl.style.display = 'none'; }
  function sceneCoords(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (window.Parallax && Parallax.active && E.room && E.room.depth) { const [ux, uy] = Parallax.unzoom(x, y); return { x: ux, y: uy }; } // (the parallax zoom)
    return { x, y };
  }
  let finger = false; // (the last press was a finger's)
  canvas.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; }, true);
  canvas.addEventListener('mousemove', e => {
    kbAt = -1; // (the mouse takes over from the keyboard)
    mouse = sceneCoords(e); updateHover();
    if (mouse.y <= H - 60 && !E.busy && !staged) bagWait = false;
    if (mouse.y > H - 60 && !E.busy && !bagWait) invBar.classList.add('show');
    else if (!E.invHover && !E.selItem && mouse.y < H - 140) invBar.classList.remove('show');
  });
  canvas.addEventListener('mouseleave', () => { mouse = { x: -1, y: -1 }; hideHover(); });
  canvas.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (E.skipFn) { skipLineAt(e); return; }
    if (E.busy) { keepClick(e, true); return; }
    lookClick(e);
  });
  function lookClick(e) {
    if (E.selItem) { E.selItem = null; E.renderInv(); updateHover(); return; }
    const p = sceneCoords(e), t = targetAt(p.x, p.y);
    if (t) interact(t, 'look');
  }
  let pressFired = 0; // when a long-press examined something: the click the browser sends on lifting the finger is swallowed
  canvas.addEventListener('click', e => {
    if (pressFired && performance.now() - pressFired < 1500) { pressFired = 0; return; } // (else it would skip the line just begun)
    pressFired = 0;
    if (E.skipFn) { skipLineAt(e); return; }
    if (E.busy || !E.room) { keepClick(e); return; }
    sceneClick(e);
  });
  function sceneClick(e) {
    const p = sceneCoords(e);
    const t = targetAt(p.x, p.y);
    if (!t) {
      if (E.room.walk && E.player.visible) { const [x, y] = E.clampToPoly(p.x, p.y, E.room.walk); E.player.walkTo(x, y); }
      if (E.selItem) { E.selItem = null; E.renderInv(); }
      return;
    }
    interact(t, E.selItem ? 'item' : defaultVerb(t.def));
  }
  // ---------------------------------------------------------------- show what can be clicked (H, the ◎ button)
  const marksEl = $('#marks'); let marksT = null;
  function showHotspots() {
    if (!E.room || E.cutscene || E.still || !marksEl) return;
    const P = window.Parallax && Parallax.active && E.room.depth ? Parallax : null;
    const put = (x, y, fx, fy) => P ? P.at(x, y, fx, fy) : [x, y];
    const marks = [];
    for (const h of (E.room.hotspots || [])) {
      if (h.when && !h.when()) continue;
      let x, y;
      if (h.mark) [x, y] = h.mark; // (the thing itself, when the area round it is wider)
      else if (h.rect) { x = h.rect[0] + h.rect[2] / 2; y = h.rect[1] + h.rect[3] / 2; }
      else if (h.poly) { x = h.poly.reduce((s, p) => s + p[0], 0) / h.poly.length; y = h.poly.reduce((s, p) => s + p[1], 0) / h.poly.length; }
      else continue;
      marks.push({ x, y, fx: h.at ? h.at[0] : x, fy: h.at ? h.at[1] : y, name: typeof h.name === 'function' ? h.name() : h.name, exit: !!h.exit });
    }
    for (const a of E.npcs) if (a.visible && a.def && a.def.name) marks.push({ x: a.x, y: a.y - a.height() * 0.55, fx: a.x, fy: a.y, name: typeof a.def.name === 'function' ? a.def.name() : a.def.name });
    marksEl.innerHTML = '';
    for (const m of marks) {
      const [sx, sy] = put(m.x, m.y, m.fx, m.fy), d = document.createElement('div');
      d.className = 'mk' + (m.exit ? ' exit' : ''); d.style.left = (sx / W * 100) + '%'; d.style.top = (sy / H * 100) + '%';
      d.innerHTML = '<i></i><span></span>'; d.querySelector('span').textContent = m.name || '';
      marksEl.appendChild(d);
    }
    marksEl.classList.add('on'); clearTimeout(marksT);
    marksT = setTimeout(() => marksEl.classList.remove('on'), 2600);
  }
  $('#hot-btn').addEventListener('click', e => { e.stopPropagation(); showHotspots(); });

  // ---------------------------------------------------------------- playing by keyboard
  // Tab / Shift+Tab step through what can be clicked in the room, left to right (its name shows as on hover); Enter
  // does what a click would (with the selected item, if any), L looks at it. I opens the bag on its first item: the left and
  // right arrows step along it, Enter takes the item in hand (again: puts it back), L looks at it, R reads it; Escape puts it back
  let kbAt = -1, kbList = [];
  function clickables() {
    const out = [];
    for (const h of (E.room.hotspots || [])) {
      if (h.when && !h.when()) continue;
      const c = h.mark ? h.mark : h.rect ? [h.rect[0] + h.rect[2] / 2, h.rect[1] + h.rect[3] / 2] : h.poly ? [h.poly.reduce((s, p) => s + p[0], 0) / h.poly.length, h.poly.reduce((s, p) => s + p[1], 0) / h.poly.length] : null;
      if (c) out.push({ t: { kind: 'hot', def: h }, x: c[0], y: c[1] });
    }
    for (const a of E.npcs) if (a.visible && a.def && a.def.name) out.push({ t: { kind: 'npc', actor: a, def: a.def }, x: a.x, y: a.y - a.height() * 0.55 });
    // (Alan himself, while something is in hand: the knife, a drink)
    if (E.selItem && E.player.visible) out.push({ t: { kind: 'self', def: { name: 'Alan', items: (E.room.self && E.room.self.items) || {} } }, x: E.player.x, y: E.player.y - E.player.height() * 0.55 });
    return out.sort((p, q) => p.x - q.x);
  }
  const slotNow = () => { const a = document.activeElement; return a && a.classList && a.classList.contains('slot') && E.invEl.contains(a) ? a : null; };
  function slotStep(dir) {
    const ss = [...E.invEl.querySelectorAll('.slot')], i = ss.indexOf(slotNow()); if (!ss.length) return;
    const el = ss[i < 0 ? (dir > 0 ? 0 : ss.length - 1) : (i + dir + ss.length) % ss.length];
    kbAt = -1; el.focus({ preventScroll: true }); showHoverText(el.title, el);
  }
  function kbStep(dir) {
    if (slotNow()) slotNow().blur();
    kbList = clickables(); if (!kbList.length) return;
    kbAt = kbAt < 0 ? (dir > 0 ? 0 : kbList.length - 1) : (kbAt + dir + kbList.length) % kbList.length;
    const k = kbList[kbAt]; mouse = { x: k.x, y: k.y }; hoverTarget = k.t;
    const name = nameOf(k.t);
    showHoverText(E.selItem ? `Use ${E.itemName(E.selItem)} on ${name}` : name);
  }
  // double-click: on the way to an exit, go straight through; any other walk, hurry (twice the pace to the end of it)
  canvas.addEventListener('dblclick', () => {
    const p = E.player; if (!p || E.cutscene) return;
    if (E.exitWalk) { E.exitNow = true; if (p.walking) p.stop(); } else if (p.walking) p.hurry = true; // (exitNow: the way through the door is skipped too)
  });
  // long-press = examine on touch devices
  // (a finger that moves more than about 10 px is a drag, not a press)
  let pressT = null, pressAt = null;
  canvas.addEventListener('touchstart', e => {
    const tch = e.touches[0]; const p = sceneCoords(tch); pressAt = [tch.clientX, tch.clientY];
    pressT = setTimeout(() => { pressT = null; const t = targetAt(p.x, p.y); if (t && !E.busy) { pressFired = performance.now(); interact(t, 'look'); } }, 550);
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    const tch = e.touches[0]; if (!pressT || !tch || !pressAt) return;
    if (Math.hypot(tch.clientX - pressAt[0], tch.clientY - pressAt[1]) > 10) { clearTimeout(pressT); pressT = null; }
  }, { passive: true });
  // (the window for swallowing the lift's click starts at the lift: a finger held a long while after the look began
  // must not skip the line it started)
  canvas.addEventListener('touchend', () => { if (pressT) clearTimeout(pressT); pressT = null; if (pressFired) pressFired = performance.now(); });
  document.addEventListener('keydown', e => {
    // a close-up: Escape closes it, the arrows turn its pages
    const cu = $('#closeup');
    if (cu && !cu.classList.contains('hidden')) {
      const b = e.key === 'Escape' ? '.x' : e.key === 'ArrowLeft' ? '.prev' : e.key === 'ArrowRight' ? '.next' : null;
      const pg = cu.querySelector('.page'), dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (dy && pg.scrollHeight > pg.clientHeight + 2) { pg.scrollTop += dy * pg.clientHeight * 0.3; e.preventDefault(); return; } // (a page longer than the paper)
      if (b) { const el = cu.querySelector(b); if (el && el.offsetParent !== null) el.click(); e.preventDefault(); return; }
    }
    // dialogue choices: the arrows move between them, by row and by column (Enter picks; 1-9 as before)
    if (E.dialogResolve && /^Arrow/.test(e.key)) {
      const bs = [...dialogEl.querySelectorAll('button')], i = bs.indexOf(document.activeElement), cols = getComputedStyle(dialogEl).gridTemplateColumns.split(' ').length;
      const step = { ArrowDown: cols, ArrowUp: -cols, ArrowRight: 1, ArrowLeft: -1 }[e.key], to = i + step;
      const n = i < 0 ? bs[step > 0 ? 0 : bs.length - 1] : cols > 1 ? bs[to] || (step === cols && Math.floor(i / cols) < Math.floor((bs.length - 1) / cols) ? bs[bs.length - 1] : bs[i]) : bs[(to + bs.length) % bs.length];
      if (n) { n.focus(); e.preventDefault(); } return;
    }
    const inGame = E.room && !E.busy && !E.dialogResolve && !E.cutscene && $('#title').classList.contains('hidden') && !document.querySelector('.modal:not(.hidden)') && !$('#menu').classList.contains('open');
    if (e.key === 'Tab' && inGame) { kbStep(e.shiftKey ? -1 : 1); e.preventDefault(); return; }
    const slot = inGame && slotNow(), bagUp = invBar.classList.contains('show') || !!E.selItem;
    if (inGame && bagUp && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { slotStep(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); return; }
    if (slot && e.key === 'Enter') { slot.click(); e.preventDefault(); return; }
    if (slot && (e.key === 'l' || e.key === 'L')) { slot.oncontextmenu(e); return; }
    if (slot && (e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) { const rb = slot.querySelector('.read'); if (rb) rb.click(); return; }
    if (inGame && e.key === 'Escape' && E.selItem) { E.selItem = null; E.renderInv(); updateHover(); e.preventDefault(); return; }
    if ((e.key === 'Enter' || e.key === 'l' || e.key === 'L') && inGame && kbAt >= 0 && kbList[kbAt]) {
      const t = kbList[kbAt].t; kbAt = -1; hideHover(); e.preventDefault();
      interact(t, e.key === 'Enter' ? (E.selItem ? 'item' : defaultVerb(t.def)) : 'look'); return;
    }
    // M: the menu, its first button focused (Tab goes on through it, Escape or M shuts it)
    const menu = $('#menu');
    if ((e.key === 'm' || e.key === 'M' || (e.key === 'Escape' && menu.classList.contains('open'))) && !e.ctrlKey && !e.metaKey && !e.altKey && $('#title').classList.contains('hidden') && !document.querySelector('.modal:not(.hidden)')) {
      const on = !menu.classList.contains('open') && e.key !== 'Escape'; menu.classList.toggle('open', on); hideHover();
      if (on) { const b = menu.querySelector('button'); if (b) b.focus({ preventScroll: true }); } else if (menu.contains(document.activeElement)) document.activeElement.blur();
      e.preventDefault(); return;
    }
    if (e.key === 'Escape' || e.key === '.' || e.key === ' ') { if (E.skipFn) { E.skipFn(); e.preventDefault(); } return; }
    if ((e.key === 'i' || e.key === 'I') && !staged && !e.ctrlKey && !e.metaKey) { if (invBar.classList.contains('show')) { shutBag(); hideHover(); } else { invBar.classList.add('show'); if (inGame) slotStep(1); } }
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && $('#title').classList.contains('hidden')) showHotspots();
    if ((e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey && !e.altKey && $('#title').classList.contains('hidden')) E.readItem('notebook'); // (not on the title screen)
    const n = parseInt(e.key, 10);
    if (E.dialogResolve && n >= 1) { const btn = dialogEl.querySelectorAll('button')[n - 1]; if (btn) btn.click(); }
    else if (n >= 1 && invBar.classList.contains('show')) { const slot = E.invEl.querySelectorAll('.slot')[n - 1]; if (slot) slot.click(); } // (the inventory open: 1-9 pick an item)
  });

  async function runHandler(h, ctx) {
    if (!h) return;
    if (typeof h === 'string') return E.say(LINES[h] ? h : failLine(ctx || { def: {} }, 'use'));
    if (Array.isArray(h)) { for (const x of h) await runHandler(x, ctx); return; }
    if (typeof h === 'function') return h(ctx);
  }
  async function approach(def, actor) {
    if (!E.player.visible || !E.room.walk) return;
    let at = def.at;
    if (!at && actor) {
      // someone who keeps their facing is met on the side they face; anyone else on Alan's side
      const gap = actor.height() * 0.42, holds = !E.turnsFreely(actor) && (actor.dir === 'e' || actor.dir === 'w');
      const side = holds ? (actor.dir === 'e' ? 1 : -1) : (actor.x > E.player.x ? -1 : 1);
      at = [actor.x + side * gap, actor.y + 6];
    }
    if (!at) return;
    let [x, y] = E.clampToPoly(at[0], at[1], E.room.walk);
    // talking to someone: stand beside them, never in front covering them. If the spot would put
    // Alan over the figure (closer than the two half-widths, at or in front of their depth), step
    // out to whichever side of them is free on the floor, nearer side first.
    // (a spot the room names, def.at, is where the scene wants him: kept as it is)
    if (actor && actor.visible && !def.at) {
      const gap = (actor.height() + E.player.height()) * 0.21;
      if (y >= actor.y - 12 && Math.abs(x - actor.x) < gap) {
        const holds = !E.turnsFreely(actor) && (actor.dir === 'e' || actor.dir === 'w');
        const near = holds ? (actor.dir === 'e' ? 1 : -1) : (E.player.x < actor.x ? -1 : 1), opts = [near, -near].map(sd => E.clampToPoly(actor.x + sd * gap, y, E.room.walk));
        const best = opts.find(([cx]) => Math.abs(cx - actor.x) >= gap * 0.85) || opts.sort((a, b) => Math.abs(b[0] - actor.x) - Math.abs(a[0] - actor.x))[0];
        [x, y] = best;
      }
    }
    // the way he'll end up facing, so a short step into place is taken already facing it
    const end = def.face || (actor && Math.abs(actor.x - x) > 12 ? (actor.x > x ? 'e' : 'w') : null);
    await E.player.walkTo(x, y, end);
    if (def.face) E.player.dir = def.face;
    else if (actor) {
      if (Math.abs(actor.x - E.player.x) > 12 || E.player.dir === 'n' || E.player.dir === 's') E.player.dir = actor.x > E.player.x ? 'e' : 'w'; // (right on top of them: keep the way he came)
      if (E.canTurn(actor) || (E.turnsFreely(actor) && !actor.def.fixedDir)) actor.dir = E.player.x > actor.x ? 'e' : 'w';
    }
  }
  // A failed use always gets an Alan line: the target's own, then a
  // character-specific refusal, then the shared pool (no immediate repeats).
  let lastFail = null;
  function failLine(t, verb) {
    if (t.def.fail) return t.def.fail;
    const byChar = window.FAIL_BY_CHAR || {}; // npc id -> the line for an item they won't take (the story's, js/story/core.js:
    // read here, not when this file loads, which is before the story sets it)
    if (verb === 'item' && t.actor && byChar[t.actor.id]) return byChar[t.actor.id];
    const who = E.player.speaker || 'alan'; // (Vasco has his own, in his chapter)
    const now = window.FAIL_POOL && window.FAIL_POOL(verb, t); if (now) return now; // (the story's own, for a time when the usual jokes don't fit)
    if (verb === 'look') return who + '_fail_look';
    if (verb === 'talk') return who + '_fail_talk';
    if (verb === 'take' && Math.random() < 0.5) return who + '_fail_take';
    let id; do { id = who + '_fail_' + String(1 + Math.floor(Math.random() * 10)).padStart(2, '0'); } while (id === lastFail);
    return (lastFail = id);
  }
  async function interact(t, verb) {
    const def = t.def, item = verb === 'item' ? E.selItem : null;
    if (verb !== 'look' && E.reachWarm) E.reachWarm(); // (the reaching poses start loading while he walks there)
    E.busy++;
    hideHover(); canvas.className = '';
    try {
      if (t.actor && t.actor !== E.player) { // Alan's lines go to whoever he is dealing with, and he turns to them
        E.lastPartner = t.actor;
        // (only when he won't walk to them: a walk sets his facing at the end, and turning first to then walk away is a flick)
        if (verb !== 'look' && verb !== 'exit' && !(E.player.visible && E.room.walk && (t.def.at || t.actor)) && E.canTurn(E.player) && Math.abs(t.actor.x - E.player.x) > 30) E.player.dir = t.actor.x > E.player.x ? 'e' : 'w';
      }
      if (def.ambient && verb !== 'look' && !(verb === 'talk' && def.talk) && !(item && def.items && def.items[item])) {
        if (item) { E.selItem = null; E.renderInv(); }
        await E.say((E.player.speaker || 'alan') + '_npc_busy');
        return;
      }
      if (t.kind === 'self') {
        const h = def.items[item] || def.items.any;
        E.selItem = null; E.renderInv(); invBar.classList.remove('show');
        await runHandler(h || failLine(t, 'item'), t); return;
      }
      if (verb === 'look') {
        if (E.player.visible && def.at && !t.actor) E.player.dir = def.at[0] > E.player.x ? 'e' : 'w';
        if (t.actor && t.actor !== E.player && E.canTurn(E.player) && Math.abs(t.actor.x - E.player.x) > 30) E.player.dir = t.actor.x > E.player.x ? 'e' : 'w';
        await runHandler(def.look || failLine(t, 'look'), t); return;
      }
      if (verb === 'exit') {
        if (def.locked && def.locked()) {
          if (def.exit) Sound.sfx('door_rattle', 0.6);
          await E.say((typeof def.lockedLine === 'function' ? def.lockedLine() : def.lockedLine) || 'alan_fail_04');
          return;
        }
        E.exitWalk = true; E.exitNow = false; // (a double-click now goes straight through)
        try { await approach(def, t.actor); } finally { E.exitWalk = false; }
        await E.goRoom(typeof def.exit === 'function' ? def.exit() : def.exit, def.entry || E.room.id); E.exitNow = false; return;
      }
      if (t.actor) t.actor.engaged++;
      await approach(def, t.actor);
      if ((verb === 'take' || verb === 'use' || item) && E.player.visible && def.reach !== false) await reach(t, verb);
      if (item) {
        const h = def.items && (def.items[item] || def.items.any);
        E.selItem = null; E.renderInv(); invBar.classList.remove('show');
        await runHandler(h || failLine(t, 'item'), t);
      } else await runHandler(def[verb] || failLine(t, verb), t);
    } finally {
      if (t.actor) { t.actor.engaged = Math.max(0, t.actor.engaged - 1); t.actor.resumeT = 1.4; }
      E.busy--;
      if (E.room && E.room.onAction && verb !== 'exit') { E.busy++; try { await E.room.onAction(t, verb); } finally { E.busy--; } }
      updateHover();
      // every finished action is autosaved: a walk through a door (goRoom's own autosave is skipped while
      // the click is still running), an item taken, a puzzle solved, a conversation over
      if (!E.busy && !E.dialogResolve && !E.cutscene && E.room && !E.room.noSave) E.autosave();
    }
  }
  // Alan reaches toward what he takes, uses or hands over.
  // Which pose is the story's to say (E.reachPose, js/story/moves.js in Game I); a pose drawn as a run is given its own time.
  async function reach(t, verb) {
    const side = E.player.dir === 'n' || E.player.dir === 's';
    const cx = t.actor ? t.actor.x : t.def.rect ? t.def.rect[0] + t.def.rect[2] / 2 : E.player.x;
    if (Math.abs(cx - E.player.x) > 8) E.player.dir = cx > E.player.x ? 'e' : 'w';
    else if (E.player.dir === 'n' || E.player.dir === 's') E.player.dir = E.player.lastFlip ? 'w' : 'e';
    // (standing with his back or his face to us: round to it first)
    if (side && !window.FAST) await wait(280);
    const F = E.player.F; let pose = (E.reachPose && E.reachPose(t, verb)) || 'reach', run = F && F.poses && F.poses[pose];
    // a pose drawn as a run starts once all its paintings are in (a missing one showed him standing for a moment); on a slow line, the plain reach
    if (run && run.frames && !window.FAST) {
      const keys = run.frames.map(f => 'spr:' + f), have = () => keys.every(k => E.IMG[k]);
      if (!have()) await Promise.race([E.ensure(keys), wait(900)]);
      if (!have()) { pose = 'reach'; run = null; }
    }
    E.player.pose = pose;
    await wait(window.FAST ? 30 : run && run.frames ? run.frames.length / run.fps * 1000 + 80 : 520);
    E.player.pose = null;
  }

  // (the bag opened by the player's own act on an item in it: left open after the line)
  const bagBack = () => { bagWait = false; invBar.classList.add('show'); };
  Object.assign(E, { inputTick, bagBack, defaultVerb, updateHover, showHoverText, hideHover, runHandler, interact, reach });
})();
