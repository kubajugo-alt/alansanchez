// usage: page.addInitScript({path:'probe.js'}); then window.__LIPS holds every line, sound, music cue, ambience and on-screen text with time, room, chapter and clock
(function () {
  const T = window.__LIPS = { lines: [], snd: [], text: {} }; let cur = null, hooked = false;
  const ctx = () => { const G = window.Game; return [Math.round(performance.now()), G && G.room ? G.room.id : null, G && G.flags ? G.flags.ch : null, G && G.flags ? G.flags.clock : null]; };
  const hook = () => {
    if (hooked || !window.Sound || !window.Sound.sfx) return; hooked = true;
    for (const k of ['sfx', 'sfxAt', 'ambience', 'cue', 'playMusic', 'playSong', 'setRoom', 'playVoice', 'stopVoice', 'refreshMusic', 'transitionMusic']) {
      const f = Sound[k]; if (typeof f !== 'function') continue;
      try { Sound[k] = function (...a) { try { T.snd.push([k, a.map(x => x && typeof x === 'object' ? JSON.stringify(x).slice(0, 80) : x), cur, ...ctx()]); } catch (e) {} return f.apply(this, a); }; } catch (e) {}
    }
  };
  const txt = () => { for (const s of ['#dialog.open button', '#closeup:not(.hidden)', '#toast', '.toast', '#tip', '.tip', '#clock', '#place', '#label', '#hover', '#ending', '#death', '#card', '.card', '#bshelf', '#brec', '#cipher', '#menu', '#title']) document.querySelectorAll(s).forEach(e => { const v = (e.innerText || '').trim(); if (v) { const m = T.text[s] || (T.text[s] = {}); if (!m[v]) m[v] = ctx().slice(1); } }); };
  let n = 0;
  const tick = () => { hook(); const E = window.Engine, sp = E && E.speaking; const id = sp ? sp.id : null; if (id !== cur) { cur = id; if (id) T.lines.push([id, ...ctx()]); } if (++n % 6 === 0) txt(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();
