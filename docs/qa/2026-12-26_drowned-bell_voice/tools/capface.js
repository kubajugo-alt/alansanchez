// usage: page.addInitScript({path:'capface.js'}) with probe.js; __LIPS.cap = for every line: caption box, rows, and the heads (top 13 % of a figure) it lies over
(function () {
  let cur = null; const T = () => window.__LIPS && (window.__LIPS.cap = window.__LIPS.cap || []);
  const tick = () => { try { const E = window.Engine, id = E && E.speaking ? E.speaking.id : null; if (id && id !== cur && T()) {
    const e = [document.querySelector('#speech'), document.querySelector('#narration')].find(x => getComputedStyle(x).display !== 'none' && x.textContent.trim());
    if (e) { cur = id; const g = document.querySelector('#game').getBoundingClientRect(), k = g.width / 1280, r = e.getBoundingClientRect(), q = [(r.x - g.x) / k, (r.y - g.y) / k, r.width / k, r.height / k].map(Math.round), over = [];
      if (!(E.still && E.still.target > 0)) for (const a of [E.player].concat(E.npcs || [])) { if (!a || !a.visible || !a.bbox) continue; const b = a.bbox(); if (b.h < 60) continue; const h = [b.x + b.w * .3, b.y, b.w * .4, b.h * .13], ox = Math.min(q[0] + q[2], h[0] + h[2]) - Math.max(q[0], h[0]), oy = Math.min(q[1] + q[3], h[1] + h[3]) - Math.max(q[1], h[1]); if (ox > 0 && oy > 0) { const f = +(ox * oy / (h[2] * h[3])).toFixed(2); if (f > .15) over.push([a.id || 'player', a.cur || '', f]); } }
      T().push([id, e.id, q, Math.round(q[3] / (parseFloat(getComputedStyle(e).lineHeight) / k || 30)), E.room && E.room.id, over]); } } else if (!id) cur = null; } catch (x) {} requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();
