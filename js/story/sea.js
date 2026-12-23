// Water that moves: Higgsfield video loops drawn through feathered masks onto the paintings (ported from Game II's
// sequel/js/story/sea.js, 2026-11-04). Each painting with water in it can have a loop of itself in which only the water
// moves (art/video/<key>.mp4, .webm), cut down (scripts/water/) to the box where it moves, with a feathered mask
// (<key>_mask.png); S.SEA (js/story/sea_clips.js) says where the box sits on the 1280x720 painting.
//
// A water room's animBack calls S.seaLoop(g, key): the loop drawn through its mask into the painting. It returns false
// while the room has no clip or until the video can be drawn, and the room keeps its old canvas
// shimmer as the fallback; an `anim` hook asks S.seaOn(key) whether the loop is showing this frame.
// (Named seaLoop, not Game II's S.sea: in this game S.sea is the notebook's "The Sea" page, js/story/bastos.js.)
// S.seaTick() pauses any loop not drawn in the last 400 ms (another room, a still over the room): main.js runs it.
(function () {
  const S = window.S;
  const vids = {}, shown = {};
  let off = null, drawn = 0;
  function get(key) {
    let v = vids[key];
    if (!v) {
      v = vids[key] = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.src = 'art/video/' + key + (v.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm');   // (VP9 where there's no H.264)
      v.mask = new Image(); v.mask.src = 'art/video/' + key + '_mask.png';
    }
    return v;
  }
  S.seaLoad = key => { get(key); }; // fetched ahead of the moment it's shown
  // the loop playing, or null until it can be drawn (S.seaLoop lays it on the painting; ch5.js S.drawFlood shapes its own)
  S.seaFrame = function (key) {
    const v = get(key); drawn = performance.now();
    // only the loops on screen play (the cistern has two: the pool, and the flood over the floor)
    for (const k in vids) if (k !== key && !vids[k].paused && performance.now() - (vids[k].asked || 0) > 400) vids[k].pause();
    v.asked = drawn;
    if (v.paused && !v.starting) { v.starting = true; v.play().catch(() => {}).then(() => { v.starting = false; }); }
    // (a loop going back to its start can miss a frame or two: the last one is held, or the old water would flash through)
    if (v.readyState < 2) return v.held || null;
    const h = v.held || (v.held = document.createElement('canvas')); if (h.width !== v.videoWidth) { h.width = v.videoWidth; h.height = v.videoHeight; }
    h.getContext('2d').drawImage(v, 0, 0);
    return h;
  };
  // where the loop's water lies, as a mask drawn at its place on the painting (js/story/swell.js)
  S.seaCover = (g, key) => { const c = S.SEA && S.SEA[key], m = vids[key] && vids[key].mask; if (c && m && m.complete && m.naturalWidth) g.drawImage(m, ...c); };
  S.seaLoop = function (g, key) {
    const c = S.SEA && S.SEA[key];
    if (!c) return false;
    const v = S.seaFrame(key);
    const mask = vids[key].mask;
    if (!v || !mask.complete || !mask.naturalWidth) return false;
    const [x, y, w, h] = c;
    if (!off) off = document.createElement('canvas');
    if (off.width !== w || off.height !== h) { off.width = w; off.height = h; }
    const o = off.getContext('2d');
    o.globalCompositeOperation = 'copy'; o.drawImage(v, 0, 0, w, h);
    o.globalCompositeOperation = 'destination-in'; o.drawImage(mask, 0, 0, w, h);
    g.drawImage(off, x, y, w, h);
    shown[key] = drawn;
    return true;
  };
  // did the loop draw this frame (animBack runs before anim)? false whenever the room has no clip
  S.seaOn = key => !!(S.SEA && S.SEA[key]) && performance.now() - (shown[key] || -1e9) < 250;
  S.seaTick = () => { if (performance.now() - drawn > 400) for (const k in vids) if (!vids[k].paused) vids[k].pause(); };

  // ---- water filmed on black (Higgsfield), cut out with its own transparency into sheets of frames
  // (art/layers/film_<name>.webp, made by scripts/water/films.py): an arm, a breaking wave, a whirlpool, a splash.
  // S.filmLoad() fetches them (Chapter V, before the cistern needs them); S.film(name) is falsy until one can be drawn,
  // and ch5.js draws its old water meanwhile. S.drawFilm draws frame f (a fraction dissolves into the next), standing
  // on (x, y): bottom centre, or the spot `at` [0..1, 0..1] of the frame.
  const FILMS = { arm: [240, 480, 10, 58], crest: [480, 360, 6, 31], whirl: [512, 288, 8, 34], splash: [400, 300, 8, 44] }, sheets = {};
  S.filmLoad = function () {
    for (const n in FILMS) if (!sheets[n]) {
      const im = new Image(), s = sheets[n] = { im: null }; im.src = 'art/layers/film_' + n + '.webp';
      (im.decode ? im.decode() : new Promise(r => { im.onload = r; })).then(() => window.createImageBitmap ? createImageBitmap(im) : im).then(b => { s.im = b; }).catch(() => {});
    }
  };
  S.film = name => (sheets[name] && sheets[name].im) || null;
  S.filmLength = name => FILMS[name][3];
  S.drawFilm = function (g, name, f, x, y, h, o = {}) {
    const im = S.film(name), [fw, fh, cols, n] = FILMS[name]; if (!im || h < 1) return false;
    const w = o.w || h * fw / fh, [ax, ay] = o.at || [0.5, 1], a = o.alpha == null ? 1 : o.alpha, i = o.loop ? ((Math.floor(f) % n) + n) % n : Math.max(0, Math.min(n - 1, Math.floor(f)));
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1);
    const one = (k, al) => { if (al > 0.01) { g.globalAlpha = al; g.drawImage(im, k % cols * fw, Math.floor(k / cols) * fh, fw, fh, -w * ax, -h * ay, w, h); } };
    const q = f - Math.floor(f); one(i, a); if (o.loop || i < n - 1) one((i + 1) % n, a * q);
    g.restore(); return true;
  };
})();
