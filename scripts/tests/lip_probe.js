// What each speaker looks like while each line is up (put into a page by smoke.mjs and play.mjs when AUDIT=<file> is set;
// read by lipsync_audit.mjs): line id -> speaker, the paintings he was drawn in, and whether each has a mouth for him.
(function () {
  const R = window.__LIPS = {};
  const tick = () => {
    const E = window.Engine, sp = E && E.speaking;
    if (sp) {
      const r = R[sp.id] || (R[sp.id] = { who: null, off: false, keys: {} }), a = sp.actor;
      if (!a) r.off = true;
      else {
        r.who = a.talkWho || a.ch; r.ch = a.ch;
        const k = a.visible === false || a.alpha < 0.05 ? '(not on screen)' : (a.pairKey || a.cur || '(none)');
        r.keys[k] = (r.keys[k] || 0) + 1;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
