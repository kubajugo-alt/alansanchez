// Actors: painted sprite characters (class Actor). Walking (eased, routed, feet never slide), idle and
// talk frames, in-betweens, breath / sway / listening, turning round, and how two frames mix
// (morph, cross-fade or cut: composeFrames).
(function () {
  const E = window.Engine;
  const { W, g, CHARS, IMG, GROUND_K, fit } = E;

  // ---------------------------------------------------------------- actors
  // A character's frames (CHARS[ch].frames):
  //   idle: [rest, variant...]  talk: [gesture...]  walk: [8-frame profile cycle]
  //   front / back: standing frames seen from the front / back, frontWalk / backWalk: their cycles
  //   poses: { name: frame | { frames, fps, hold, loop?, loopFps?, out? } } (loop: goes round from that frame; out: the way out)  loops: { name: { frames, fps } }  sets: { name: { idle?, talk? } }
//   Ludo runs (Game II): talkFps (talk is one continuous loop, played in order from the line's start), a pose as a run
//   (plays in to its hold frame, holds while the story runs, plays the rest out), viewTurn { front, back } (side to
//   that view, reversed for the way back), turnLR (facing right to facing left, mirrored for the other way), turnFps,
//   walkStep / frontStep / backStep (ground per frame of each cycle, in heights)
  // Feet are pinned to (x, y). Breathing only stretches the upper body, the walk
  // cycle advances by the distance actually covered, and every pose change is
  // cross-dissolved.
  const arr = v => v == null ? [] : Array.isArray(v) ? v : [v];
  // what a talk loop plays while someone speaks: once there are face sets (lip-sync), the longest unbroken run of frames
  // that have mouths, played there and back (a frame without one would show the painting's own mouth, and skipping it
  // would jump the head); without sets, the whole loop
  const SPEAK = new WeakMap();
  function speakLoop(F) {
    const all = arr(F.talk); if (!E.hasFace || !all.some(E.hasFace)) return all;
    let run = SPEAK.get(F);
    if (!run) {
      const n = all.length, ok = all.map(E.hasFace); let best = [0, 0];
      for (let s = 0; s < n; s++) { if (!ok[s] || ok[(s - 1 + n) % n] && ok.some(v => !v)) continue; let k = 0; while (k < n && ok[(s + k) % n]) k++; if (k > best[1]) best = [s, k]; }
      const seg = Array.from({ length: best[1] }, (_, k) => all[(best[0] + k) % n]);
      run = seg.length > 2 ? seg.concat(seg.slice(1, -1).reverse()) : seg;
      SPEAK.set(F, run);
    }
    return run;
  }
  const XFADE = 0.2, MORPH_T = 0.34;
  const IB_STEP = 0.11;         // how long each in-between frame of a pose change is held (s)
  const WALK_EDGE = 0.13;       // the start step and the stop step of a walk are held this long (s)
  const PAIR_FADE = 0.25;       // into and out of a combined sprite (Alan with someone): a 250 ms cross-fade
  const PAIR_STEP = 0.16;       // one pair painting to the next (an unbutton, a kiss): a quick dissolve
  const canMorph = () => !!(window.Warp && window.WARP !== false && !window.FAST && Warp.ok); // the mesh warp is running
  const XFADE_SHORT = 0.1, FLAT_XF = 0.06;
  const APART = 9, APART_XF = 0.045; // the face more than this far from where it was (scene px): two or three frames, no longer
  // Walking (the walk lab, ?scene=walklab, compares the settings; window.WALK overrides them):
  //   lock    how much of the planted foot's slide is taken out: while a walk frame is up the figure is drawn where it
  //           stood when that frame began (1: the foot stays put, then the next frame steps on; 0: it glides)
  //   blend   between walk frames: 'cut', 'dissolve' (a very short cross-fade) or 'morph' (the mesh bends one into the next)
  //   timing  'foot': each frame lasts as far as its planted foot travels in the art (S.WALK_PLANT); 'even': all alike
  //   bob     the body's rise and fall and the head's tilt: 'frame' once per painting (as before), 'step' once per step
  //           (lowest just after the heel lands, highest just after passing, whatever the number of paintings)
  // steady movement (no lock), approved for everyone by the user on 2026-10-21; the lock made walkers stop and start
  const WALK_DEFAULT = { lock: 0, blend: 'cut', timing: 'foot', bob: 'step' };
  const walkOpt = a => Object.assign({}, WALK_DEFAULT, (a && a.c && a.c.walkOpt) || {}, window.WALK || {}); // a character's own (CHARS[ch].walkOpt), then the lab's
  const WALK_DISSOLVE = 0.07;
  const OCC_BAND = 0.2;         // behind furniture: how far up the figure its shade reaches (of his height)
  const OCC_DARK = 0.6;         // ...and how dark it is right at the edge
  const WALK_XF = 0.14;         // standing into a stride and a stride into standing: a short eased cross-fade
  const TURN_XF = 0.18;         // a turn with no front view: the two facings dissolve      // near-identical frames (talk, idle variants, a cigarette drag): a 100 ms eased cross-fade
  // Movement feel (all tunable; 0 switches a feature off). Lengths are in walker heights.
  const WALK_EASE_IN = 0.24;    // s from a standstill to full pace (the first steps are shorter and slower)
  const WALK_START_PACE = 0.3;  // pace of the very first step, as a fraction of full pace
  const WALK_EASE_OUT = 0.2;    // ground over which a walker slows into the last step
  const WALK_END_PACE = 0.45;   // pace of the last step
  const LEAN_START = 0.03;      // the body tips into a walk as it starts (head displacement / height)
  const LEAN_WALK = 0.009;      // forward lean kept while walking
  const LEAN_SETTLE = 0.6;      // the backward rock as a walker plants and stops (spring kick)
  const LEAN_TURN = 0.18;       // a standing figure shifts its weight toward the side it turns to
  const LISTEN_TILT = 0.045;    // listeners incline their heads toward whoever is speaking (radians)
  const LISTEN_NOD = 0.075;     // a listener's small nod as a phrase ends (radians)
  const LISTEN_NOD_P = 0.45;    // chance that a given listener nods at a given phrase end
  const LISTEN_RANGE = 900;     // only people within this many px of the speaker listen
  const IDLE_RATE_JITTER = 0.22; // each figure breathes and sways at its own tempo (+/- this fraction)
  const CALM_RATE = 2.2;        // how quickly breath and the head's sway return after a walk (1/s)
  // A figure standing, sitting or lying still: the chest swells and lifts a little, the head turns a very little on the
  // neck, and nothing else moves (hands, what they hold, a guitar, a chair, legs, feet). Where each person's head and
  // chest are in each painting, and what must keep still, is data: js/breath.js (scripts/breath/run.sh).
  // Lengths are in head heights (crown to chin), the same share of the figure as in Matt Long, whose movement this is.
  const BREATH_T = 3.8;         // one breath (s)
  const BREATH_SWELL = 0.024;   // the chest widens by this fraction at the top of a breath, and narrows by it at the bottom
  const BREATH_LIFT = 0.040;    // ...and rises by this much
  const HEAD_A = 0.016, HEAD_TA = 7.3; // the head's slow turn (radians, s)
  const HEAD_B = 0.006, HEAD_TB = 2.9; // ...and a smaller, quicker one over it
  const PERF_TILT = 0.03, PERF_BOB = 0.004; // a performer's head goes with the music (radians; of his height)
  const RUN_REST = 0.7;         // a frame-by-frame run (a `cut` sprite) counts as playing until a frame has stayed up this long (s)

  class Actor {
    constructor(id, ch, x, y, dir) {
      Object.assign(this, { id, ch, x, y, dir: dir || 'e', walking: false, talking: false, visible: true, phase: 0, h: null });
      this.target = null; this.resolve = null;
      this.talkT = 0; this.talkIdx = 0; this.quietT = 0;
      this.idleT = 2 + Math.random() * 5; this.idleIdx = 0;
      this.pose = null; this.loop = null; this.set = null; this.engaged = 0; this.resumeT = 0;
      this.cur = null; this.prev = null; this.fadeT = 0; this.lastFlip = false;
      this.breath = Math.random() * 10; this.sink = 0; this.turnT = 0; this.stepIdx = -1;
      this.rate = 1 + (Math.random() * 2 - 1) * IDLE_RATE_JITTER; // no two figures breathe in step
      this.leanX = 0; this.leanV = 0; this.calm = 1; this.walkT = 0; this.pace = 1; this.listen = 0; this.heardT = E.phraseEndT; this.nodAt = -9;
      this.alpha = 1; this.alphaTo = null; this.xfNext = 0; // fade(): the whole figure; crossFade(): the next frame change
      this.perf = 0; this.tiltPh = Math.random() * 60; this.beatPh = Math.random() * 60;
    }
    get c() { return CHARS[this.ch]; }
    get F() {
      const f = this.c.frames, s = this.set && f.sets && f.sets[this.set];
      return s ? Object.assign({}, f, s) : f;
    }
    // Which way he faces along the leg he's starting (this.target, then this.path): a short leg (a small correction
    // round a corner or into place) doesn't turn him, it takes the facing of the next real leg, else keeps his own;
    // the front and back walks are for a long walk mostly up or down the room, never for a shuffle
    facingFor(hh, F) {
      if (this.faceWalk) return this.faceWalk; // (through a doorway: his back, or his front, however short the step)
      const legs = [[this.x, this.y, this.target.x, this.target.y]];
      let q = [this.target.x, this.target.y];
      for (const p of (this.path || [])) { legs.push([q[0], q[1], p[0], p[1]]); q = p; }
      const SHORT = hh * 0.33, ew = this.dir === 'e' || this.dir === 'w' ? this.dir : null;
      // a step or two into place with a facing to end on (approach): take it already facing that way, no turn and back
      if (this.endFace && legs.reduce((s, [x0, y0, x1, y1]) => s + Math.hypot(x1 - x0, (y1 - y0) * GROUND_K), 0) < hh * 0.5) return this.endFace;
      for (const [x0, y0, x1, y1] of legs) {
        const dx = x1 - x0, dy = (y1 - y0) * GROUND_K, len = Math.hypot(dx, dy);
        if (len < SHORT) continue;
        const hEnd = E.scaleAt ? hh * Math.min(1, E.scaleAt(y1) / Math.max(1e-6, E.scaleAt(y0))) : hh; // (smaller further away)
        // towards or away from the camera: a leg more up and down than across, long enough for one step (a painted step is
        // about 0.34 of his height; at 0.8, two steps, the rooms are too shallow and the front/back walks never played)
        // (each way needs its own cycle: Vasco's dinner outfit has a front walk but no back view, so going away he walks in
        // the side view; HANDOFF 125)
        if ((dy > 0 ? F.frontWalk : F.backWalk) && Math.abs(dx) <= Math.abs(dy) * 0.75 && len > Math.min(hh, hEnd) * 0.4) return dy > 0 ? 's' : 'n';
        if (Math.abs(dx) < hh * 0.06) return ew || (dx > 0 ? 'e' : 'w'); // straight up or down a little: no turn
        return dx > 0 ? 'e' : 'w';
      }
      // nothing but short legs: keep his side facing, unless he's going somewhere clearly to the other side
      const tx = (this.path && this.path.length ? this.path[this.path.length - 1][0] : this.target.x) - this.x;
      return ew && Math.abs(tx) < hh * 0.2 ? ew : tx > 0 ? 'e' : 'w';
    }
    walkTo(x, y, endFace) {
      this.endFace = endFace || null;
      return new Promise(res => {
        if (this.resolve) this.resolve();
        if (Math.hypot(x - this.x, y - this.y) < 2) { res(); return; }
        // everyone goes round the furniture cut out of the floor, not through it (route() keeps a straight line when either
        // end is off Alan's floor, as for someone behind a counter, or when the straight line stays on it)
        const [first, ...rest] = !(this.def && this.def.ambient) && E.room && E.room.walk ? E.roundCorners([this.x, this.y], E.route([this.x, this.y], [x, y], E.room.walk), E.room.walk, this.height()) : [[x, y]];
        const on = this.lastLeg; this.lastLeg = null;
        if (!this.walking && on && on.t === E.time && !window.FAST) { this.walkT = WALK_EASE_IN * 0.55; this.phase = on.phase; this.stepIdx = on.stepIdx; this.stopAt = null; } // a scene's walk in several legs: on from the same step, no halt at the corner
        else if (!this.walking) this.walkT = 0; // a fresh start eases in; a change of mind mid-stride keeps the pace
        this.target = { x: first[0], y: first[1] }; this.path = rest; this.resolve = res; this.walking = true;
      });
    }
    cycle() {
      const F = this.F;
      if (this.dir === 'n' && F.backWalk) return F.backWalk;
      if (this.dir === 's' && F.frontWalk) return F.frontWalk;
      return F.walk || arr(F.idle).filter(x => !Array.isArray(x));
    }
    // ground covered by each frame of the current cycle (in heights), measured from where the planted
    // foot sits in each painting; null = the even default (frameStep)
    cycleLens(cyc) {
      const F = this.F, L = this.dir === 'n' && F.backWalk ? F.backWalkLen : this.dir === 's' && F.frontWalk ? F.frontWalkLen : F.walkLen;
      return L && L.length === cyc.length ? L : null;
    }
    // how far through the current step the walker is (0 as a heel lands, 1 as the other one does), by ground covered
    stepU() {
      const cyc = this.cycle(), n = cyc.length; if (!n) return 0;
      const lens = this.cycleLens(cyc) || cyc.map(() => 1), side = !this.dir || this.dir === 'e' || this.dir === 'w';
      let at = side && this.F.walkSteps && this.F.walkSteps.length && this.cycleLens(cyc) ? this.F.walkSteps : null;
      if (!at) at = n >= 8 ? [0, n / 2] : n >= 2 ? [0, Math.floor(n / 2)] : [0]; // contact, then the same on the other foot
      const cum = [0]; for (let i = 0; i < n; i++) cum.push(cum[i] + lens[i]);
      const p = ((this.phase % n) + n) % n, i = Math.floor(p), d = cum[i] + (p - i) * lens[i], T = cum[n];
      const cs = at.map(k => cum[k]);
      for (let j = 0; j < cs.length; j++) {
        const a = cs[j], b = j + 1 < cs.length ? cs[j + 1] : cs[0] + T, dd = d < a ? d + T : d;
        if (dd >= a && dd < b) return (dd - a) / (b - a);
      }
      return 0;
    }
    // the whole figure fades in or out (a partner melting into a combined sprite and back out of it)
    fade(to, dur) {
      if (window.FAST || !(dur > 0)) { this.alpha = to; this.alphaTo = null; return Promise.resolve(); }
      if (this.alphaTo && this.alphaTo.done) this.alphaTo.done();
      return new Promise(done => { this.alphaTo = { from: this.alpha, to, t: 0, dur, done }; });
    }
    // the next frame change dissolves over dur seconds instead of cutting (into and out of a combined sprite)
    crossFade(dur) { this.xfNext = window.FAST ? 0 : (dur || PAIR_FADE); }
    // every frame change dissolves over dur seconds until switched off (0): a scene played as a run of paintings
    crossFadeAll(dur) { this.xfAll = dur || 0; }
    update(dt) {
      const F = this.F;
      if (this.fadeT > 0) this.fadeT = Math.max(0, this.fadeT - dt);
      if (!this.visible || this.alpha <= 0.005) this.cur = null; // off screen: it comes back in its new frame, no dissolve from the old one
      if (this.alphaTo) {
        const A = this.alphaTo, u = Math.min(1, (A.t += dt) / A.dur);
        this.alpha = A.from + (A.to - A.from) * u * u * (3 - 2 * u);
        if (u >= 1) { this.alphaTo = null; A.done(); }
      }
      if (this.ibSeq && (this.ibT += dt) >= (this.ibStep || IB_STEP)) { const st = this.ibStep || IB_STEP; this.ibI += Math.floor(this.ibT / st); this.ibT %= st; } // a slow frame skips ahead
      if (this.resumeT > 0) this.resumeT -= dt;
      this.breath += dt * this.rate;
      // performers move with the music. The song's loudness is smoothed per figure and only changes
      // how fast each phase advances, never the phase itself: read straight into
      // sin(time * f(level)), every flicker of the level jumped the phase by time * df, and the
      // whole room shook (the Taberna fado and every scene after it)
      const pt = Math.min(1.5, (this.perform || 0) * (1 + 0.6 * (this.perform && window.Sound && Sound.songLevel ? Sound.songLevel() : 0)));
      this.perf += (pt - this.perf) * Math.min(1, dt * 1.5);
      if (this.perf < 1e-4 && !this.perform) this.perf = 0;
      this.tiltPh += dt * this.rate * Math.PI * 2 * (0.09 + this.perf * 0.22);
      this.beatPh += dt * this.rate * Math.PI * 2 * 1.05;
      // (no breath while a frame-by-frame run plays: it goes out quickly as one starts; the frame it ends on breathes in from nothing)
      const cutNow = E.SPRITES[this.cur], playing = !!(cutNow && cutNow.cut) && E.time - (this.curAt || 0) < RUN_REST;
      this.calm += ((this.walking || playing ? 0 : 1) - this.calm) * Math.min(1, dt * (playing ? 12 : CALM_RATE));
      const easy = !window.FAST;
      if (this.target) {
        const hh = this.height();
        // pace: the first steps are shorter and slower, and the walker slows into the last one
        this.walkT += dt;
        let rem = Math.hypot(this.target.x - this.x, (this.target.y - this.y) * GROUND_K), q0 = [this.target.x, this.target.y];
        for (const q of (this.path || [])) { rem += Math.hypot(q[0] - q0[0], (q[1] - q0[1]) * GROUND_K); q0 = q; }
        const sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
        const pIn = easy && WALK_EASE_IN > 0 ? WALK_START_PACE + (1 - WALK_START_PACE) * sm(this.walkT / WALK_EASE_IN) : 1;
        const pOut = easy && WALK_EASE_OUT > 0 ? WALK_END_PACE + (1 - WALK_END_PACE) * sm(rem / (hh * WALK_EASE_OUT)) : 1;
        this.pace = Math.min(pIn, pOut);
        // hurry (a double-click): twice the pace for the rest of this walk; the cycle follows the ground covered, so the legs keep up
        let budget = hh * 0.62 * dt * (this.c.speed || 1) * this.pace * (this.hurry ? 2 : 1), moved = 0, arrived = false;
        // the step carries on round a path point instead of stalling on it (arcs are many short legs)
        for (let guard = 0; guard < 24 && budget > 1e-6; guard++) {
          const dx = this.target.x - this.x, dy = this.target.y - this.y;
          const gd = Math.hypot(dx, dy * GROUND_K); // distance on the ground plane
          if (gd > 0.5) {
            if (this.legFor !== this.target) { this.legFor = this.target; this.legDir = this.facingFor(hh, F); } // once per leg
            if (this.legDir) this.dir = this.legDir;
          }
          if (gd <= budget) {
            this.x = this.target.x; this.y = this.target.y; budget -= gd; moved += gd;
            if (this.path && this.path.length) { const [nx, ny] = this.path.shift(); this.target = { x: nx, y: ny }; } else { arrived = true; break; }
          } else { this.x += dx / gd * budget; this.y += dy / gd * budget; moved += budget; budget = 0; }
        }
        // the cycle advances by ground covered, so planted feet never slide
        const cyc = this.cycle(), lens = this.cycleLens(cyc);
        if (lens) { // each frame lasts exactly as far as its planted foot travels: no sliding
          let m = moved / hh;
          for (let g = 0; g < 64 && m > 1e-9; g++) {
            const i0 = Math.floor(this.phase), len = lens[((i0 % lens.length) + lens.length) % lens.length], rest = (i0 + 1 - this.phase) * len;
            if (m < rest) { this.phase += m / len; m = 0; } else { this.phase = i0 + 1; m -= rest; }
          }
        } else this.phase += moved / (hh * ((this.dir === 'n' && this.F.backWalk && this.F.backStep) || (this.dir === 's' && this.F.frontWalk && this.F.frontStep) || this.F.walkStep || this.c.frameStep || (cyc.length >= 8 ? 0.085 : 0.17))); // frameStep: ground per frame (a 4-frame stride + passing cycle uses half)
        if (this.rigS && this.cur && this.cur.startsWith('rig:')) {
          const u0 = this.rigS.u; this.rigS.u += moved / (hh * E.rigStride(this.ch));
          if (Math.floor(u0 * 2) !== Math.floor(this.rigS.u * 2) && this.visible) Sound.step((E.room && E.room.floor) || 'stone', this === E.player ? 1 : 0.5, this.x);
        }
        // the planted foot stays put: remember where this walk frame began (drawn there, see drawAt)
        const fi = Math.floor(this.phase);
        if (fi !== this.lockI || this.lockX == null) { this.lockI = fi; this.lockX = this.x; this.lockY = this.y; }
        const idx = Math.floor(this.phase) % cyc.length;
        if (idx !== this.stepIdx && !(this.cur && this.cur.startsWith('rig:'))) {
          this.stepIdx = idx;
          const steps = !this.dir || this.dir === 'e' || this.dir === 'w' ? this.F.walkSteps : null;
          const contact = steps && lens ? steps.includes(idx) : cyc.length >= 8 ? idx % 4 === 0 : idx % 2 === 0;
          if (contact && this.visible && this.x > -40 && this.x < 1320) Sound.step((E.room && E.room.floor) || 'stone', this === E.player ? 1 : 0.35 + 0.4 * Math.max(0, Math.min(1, (this.y - 520) / 200)), this.x);
        }
        if (arrived) this.stop();
      }
      // lean: a damped spring. The body tips into the first steps, keeps a little lean while
      // walking, rocks back a touch as it plants and stops, and shifts its weight as it turns.
      if (easy) {
        const sgn = this.dir === 'e' ? 1 : this.dir === 'w' ? -1 : 0;
        const want = this.walking ? sgn * (LEAN_WALK + (LEAN_START - LEAN_WALK) * Math.max(0, 1 - this.walkT / Math.max(0.05, WALK_EASE_IN * 1.4))) : 0;
        this.leanV += ((want - this.leanX) * 160 - this.leanV * 16) * Math.min(dt, 0.05);
        this.leanX += this.leanV * Math.min(dt, 0.05);
        if (Math.abs(this.leanX) > 0.05) this.leanX = Math.sign(this.leanX) * 0.05;
      } else { this.leanX = 0; this.leanV = 0; }
      // listening: the head inclines toward whoever is speaking; now and then a nod as a phrase ends
      const spk = E.speaking && E.speaking.actor;
      let lt = 0;
      if (spk && spk !== this && spk.visible && this.visible && !this.talking && !this.walking && Math.abs(spk.x - this.x) < LISTEN_RANGE) lt = spk.x > this.x ? 1 : spk.x < this.x ? -1 : 0;
      this.listen += (lt - this.listen) * Math.min(1, dt * 3.5);
      if (E.phraseEndT > this.heardT) { this.heardT = E.phraseEndT; if (lt && Math.random() < LISTEN_NOD_P) this.nodAt = E.time + 0.12 + Math.random() * 0.35; }
      if (this.talking) {
        this.talkT -= dt;
        const lvl = E.speaking && E.speaking.actor === this ? Sound.voiceLevel() : 0.5;
        this.lvl = (this.lvl || 0) + (lvl - (this.lvl || 0)) * Math.min(1, dt * 12);
        this.quietT = lvl < 0.06 ? this.quietT + dt : 0;
        if (E.speaking && E.speaking.actor === this) {
          if (lvl >= 0.06) this.voiced = true; else if (this.voiced && this.quietT > 0.28) { this.voiced = false; E.phraseEndT = E.time; }
        }
        if (window.TALK_CALM) this.calmTalk(window.TALK_CALM); else {
        const n = arr(F.talk).length, rest = this.c.talkRest, gest = this.c.talkGesture || [0.8, 1.8];
        const any = (r) => r[0] + Math.random() * (r[1] - r[0]);
        // (c.talkRest: he talks mostly in his standing pose, the mouth moving, and only now and then gestures: each
        // rest lasts that long, and a gesture always goes back to it)
        if (this.talkIdx === -2) { this.talkIdx = -1; this.talkT = any([rest[0] * 0.3, rest[0] * 0.9]); } // a line starts at rest
        if (this.quietT > 0.45 && this.talkIdx >= 0 && this.talkT < 0.5) { this.talkIdx = -1; this.talkT = rest ? any(rest) * 0.5 : 0.3; }
        else if (this.talkT <= 0) {
          if (this.talkIdx >= 0 && (rest || Math.random() < 0.3)) { this.talkIdx = -1; this.talkT = rest ? any(rest) : 0.35 + Math.random() * 0.4; }
          else { // another gesture than the last one (from a rest too: the one before it)
            const prev = this.talkIdx >= 0 ? this.talkIdx : this.lastTalk != null ? this.lastTalk : Math.floor(Math.random() * n);
            this.talkIdx = this.lastTalk = n > 1 ? (prev + 1 + Math.floor(Math.random() * (n - 1))) % n : 0; this.talkT = any(gest);
          }
        }
        }
      } else { this.talkIdx = this.c.talkRest ? -2 : 0; this.talkT = 0; this.quietT = 0; this.lvl = 0; if (this.calmPose != null) this.calmRest(window.TALK_CALM); }
      const nIdle = arr(F.idle).length;
      if (!(E.cutscene && this.def && this.def.ambient) && !this.calmIdle()) this.idleT -= dt; // ambient extras freeze during cutscenes
      if (this.idleT <= 0) {
        const vh = this.c.variantHold || [2, 4.5], ih = this.c.idleHold || [4, 10];
        if (this.idleIdx === 0 && nIdle > 1) {
          this.idleIdx = 1 + Math.floor(Math.random() * (nIdle - 1));
          this.idleT = vh[0] + Math.random() * (vh[1] - vh[0]);
          const v = arr(F.idle)[this.idleIdx];
          if (Array.isArray(v)) this.idleT *= Math.max(1, v.length * 0.6);
          this.idleDur = this.idleT;
        }
        else { this.idleIdx = 0; this.idleT = ih[0] + Math.random() * (ih[1] - ih[0]); }
      }
      // background extras that walk a beat (dockworkers, etc.)
      if (this.def && this.def.patrol && !this.walking && !E.cutscene) {
        this.patrolT = (this.patrolT || 0) - dt;
        if (this.patrolT <= 0) {
          const P = this.def.patrol; this.patrolI = ((this.patrolI || 0) + 1) % P.points.length;
          const [px, py] = P.points[this.patrolI]; this.walkTo(px, py);
          this.patrolT = P.pause[0] + Math.random() * (P.pause[1] - P.pause[0]);
        }
      }
      // NPCs turn toward Alan (after a human beat), unless busy or posed
      if (this !== E.player && E.player && E.player.visible && !this.walking && !this.pose && !this.loopActive() && !(this.def && (this.def.fixedDir || this.def.ambient)) && (this.dir === 'e' || this.dir === 'w') && E.turnsFreely(this)) {
        const want = E.player.x > this.x ? 'e' : 'w';
        if (want !== this.dir && Math.abs(E.player.x - this.x) > 40) { this.turnT += dt; if (this.turnT > 0.6) { this.dir = want; this.turnT = 0; } }
        else this.turnT = 0;
      }
    }
    // Calm talk (window.TALK_CALM = { lines: [min, max], gap: s }, set by the game; without it none of this runs): whoever
    // speaks keeps one position for whole lines, `lines` of his own lines at a time, standing and one gesture by turns. A
    // position is only ever chosen as a line starts, and it is held, mouth shut, while the others have their say (paintings
    // with a face set; the rest go back to standing between lines); `gap` seconds without a word, or the scene over, and he
    // stands again. Lips, eyelids, breath and the listening tilt go on as ever; poses a scene asks for by name come first.
    // the talk paintings whose mouth moves, and whether he can speak standing as he is
    talkSet() { let t = arr(this.F.talk); if (E.hasFace && t.some(E.hasFace)) t = t.filter(E.hasFace); return t; }
    standKey() { const id = arr(this.F.idle), v = id[this.idleIdx % id.length], f = [].concat(id[0])[0]; return typeof v === 'string' && E.hasFace && E.hasFace(v) ? v : f; }
    calmTalk(C) {
      this.calmAt = E.time;
      if (this.calmIn) return;
      this.calmIn = true;
      const n = this.talkSet().length, stands = !n || !!(E.hasFace && E.hasFace(this.standKey())), some = () => C.lines[0] + Math.floor(Math.random() * (C.lines[1] - C.lines[0] + 1));
      const other = () => { const p = this.lastTalk != null ? this.lastTalk : Math.floor(Math.random() * n); return this.lastTalk = n > 1 ? (p + 1 + Math.floor(Math.random() * (n - 1))) % n : 0; };
      if (this.calmPose == null || (this.calmPose === -1 && !stands)) { this.calmPose = stands ? -1 : other(); this.calmLeft = 1 + Math.floor(Math.random() * C.lines[1]); }
      else if (--this.calmLeft <= 0) { this.calmPose = this.calmPose >= 0 && stands ? -1 : n ? other() : -1; this.calmLeft = some(); }
    }
    calmRest(C) {
      this.calmIn = false;
      if (!C || this.walking || E.time - this.calmAt > (E.busy ? C.gap : 1.4)) this.calmPose = null;
      else if (this.pose && this.calmPose >= 0) { this.calmPose = -1; this.calmLeft = C.lines[0]; } // a pose of the scene's own: out of it he stands
    }
    // in a calm conversation: no new idle position (a little action already under way plays out)
    calmIdle() { const id = arr(this.F.idle); return this.calmPose != null && !Array.isArray(id[this.idleIdx % id.length]); }
    loopActive() { const F = this.F; return !!(this.calmPose == null && this.loop && F.loops && F.loops[this.loop] && !this.engaged && this.resumeT <= 0 && !this.talking); }
    stop() {
      if (this.walking && !window.FAST) this.leanV -= (this.dir === 'e' ? 1 : this.dir === 'w' ? -1 : 0) * LEAN_SETTLE; // planted: the body rocks back a touch
      this.lastLeg = this.walking ? { t: E.time, phase: this.phase, stepIdx: this.stepIdx } : null;
      if (this.walking) this.stopAt = E.time;
      this.target = null;
      this.path = null;
      this.walking = false;
      this.phase = 0;
      this.stepIdx = -1;
      this.walkT = 0;
      this.hurry = false;
      const r = this.resolve;
      this.resolve = null;
      if (r) r();
    }
    height() { return (this.h || E.scaleAt(this.y)) * (this.c.scale || 1) * ((this.def && this.def.size) || 1); }   // (size: as placed in a room)
    // frames not painted yet fall back to the character's idle (then talk) frame
    frameKey() {
      const k = this.rawKey(), ok = f => f && E.SPRITES[f] && IMG['spr:' + f];
      if (k && !ok(k) && E.SPRITES[k] && E.want) E.want('spr:' + k, true); // a pose still on its way: fetch it next
      if (k && !ok(k) && E.SPRITES[k] && this.pose && !ok(this.cur) && !window.FAST) {
        if (this.waitK !== k) { this.waitK = k; this.waitT = E.time; }
        if (E.time - this.waitT < 4) return k;
      } else this.waitK = null;
      const F = this.F, moving = !this.pose && ok(this.cur) && [F.idle].concat(this.walking ? [F.walk, F.frontWalk, F.backWalk, F.walkStart, F.front, F.back] : Object.values(F.loops || {}).map(l => l.frames), this.talking ? [F.talk] : []).some(l => arr(l).flat().includes(this.cur));
      const key = ok(k) ? k : moving ? this.cur : this.pose && ok(this.cur) && !this.walking ? this.cur : arr(F.idle).concat(arr(F.talk)).find(ok) || (ok(this.cur) ? this.cur : k); // (a set whose paintings aren't in yet: the frame he's in stays)
      return window.FAST ? key : this.between(key, ok);
    }
    // In-betweens (frames.inbetween: { 'from>to': [frame, ...] }, played backwards for 'to>from'): a big
    // pose change passes through them, IB_STEP each; a walk opens with frames.walkStart (one frame or a run) and ends on
    // frames.walkStop (side views only). Each hand-over is still morphed or cross-faded as usual.
    between(key, ok) {
      if (key.startsWith('rig:')) { this.settled = key; return key; } // the rig makes its own way in and out of a walk
      const F = this.F, side = this.dir === 'e' || this.dir === 'w';
      const ws = arr(F.walkStart).filter(ok); // a walk can open on a short run of frames (weight shift, first step)
      if (side && !this.pose && this.walking && ws.length && this.walkT < WALK_EDGE * ws.length) return ws[Math.floor(this.walkT / WALK_EDGE)];
      if (side && !this.pose && !this.walking && this.stopAt != null && E.time - this.stopAt < WALK_EDGE && ok(F.walkStop)) return F.walkStop;
      // a Ludo turn between the side view and the front or back (frames.viewTurn): the run, side to that view, or reversed
      if (F.viewTurn) {
        const view = k => arr(F.front).concat(arr(F.frontWalk)).includes(k) ? 'front' : arr(F.back).concat(arr(F.backWalk)).includes(k) ? 'back' : 'side';
        if (this.vtSeq && view(key) !== this.vtTo) this.vtSeq = null; // changed his mind: go straight there
        if (!this.vtSeq && this.settled && !this.pose && view(key) !== view(this.settled)) {
          const a = view(this.settled), b = view(key), run = a === 'side' ? F.viewTurn[b] : b === 'side' && F.viewTurn[a] ? F.viewTurn[a].slice().reverse() : null;
          // walking off into it: every other frame, so the turn is made in the first step
          const seq = run && run.every(ok) ? run.filter((f, i) => !this.walking || i % 2 === 0 || i === run.length - 1) : null;
          if (seq) { this.vtSeq = seq; this.vtT0 = E.time; this.vtTo = b; }
        }
        if (this.vtSeq) {
          const i = Math.floor((E.time - this.vtT0) * (F.turnFps || 30));
          if (i < this.vtSeq.length) { this.runOn = true; this.runStep = 1 / (F.turnFps || 30); return this.vtSeq[i]; }
          this.vtSeq = null;
        }
      }
      const IB = F.inbetween;
      if (!IB) { this.settled = key; return key; }
      if (this.ibSeq && this.ibTarget !== key) { // changed its mind: go straight there, unless the way there is this
        // same run (his two standing paintings share one: the idle swapping them mid-run would restart it)
        const fwd = IB[this.settled + '>' + key], rev = IB[key + '>' + this.settled], same = (fwd || (rev ? rev.slice().reverse() : [])).filter(ok);
        if (same.length === this.ibSeq.length && same.every((f, i) => f === this.ibSeq[i])) this.ibTarget = key; else this.ibSeq = null;
      }
      if (!this.ibSeq && this.settled && key !== this.settled) {
        const fwd = IB[this.settled + '>' + key], rev = IB[key + '>' + this.settled];
        const all = fwd || (rev ? rev.slice().reverse() : []), seq = all.filter(ok);
        // a run with frames still on their way: fetch them now and change plainly this once (half a run would jump)
        if (seq.length < all.length) { if (E.want) all.forEach(f => { if (!ok(f) && E.SPRITES[f]) E.want('spr:' + f, true); }); seq.length = 0; }
        // a run drawn as one motion (frames.ibFps, the Ludo runs) plays at its own frame rate
        const fps = F.ibFps && (F.ibFps[this.settled + '>' + key] || F.ibFps[key + '>' + this.settled]);
        if (seq.length) { this.ibSeq = seq; this.ibI = 0; this.ibT = 0; this.ibTarget = key; this.ibStep = fps ? 1 / fps : IB_STEP; }
      }
      while (this.ibSeq && this.ibI < this.ibSeq.length && !ok(this.ibSeq[this.ibI])) this.ibI++; // (let go for memory while the run played: past it, never an empty frame)
      if (this.ibSeq && this.ibI < this.ibSeq.length) return this.ibSeq[this.ibI];
      this.ibSeq = null; this.settled = key;
      return key;
    }
    rawKey() {
      const F = this.F;
      this.runOn = false;
      if (this.talking !== this.talkWas) { this.talkWas = this.talking; if (this.talking) this.talkT0 = E.time; }
      // a pose drawn as a run (Ludo): in to its hold frame, held while the story runs, then the rest played out
      if (this.pose !== this.poseWas) {
        const was = this.poseWas && F.poses && F.poses[this.poseWas];
        this.poseWas = this.pose; this.poseT0 = E.time;
        this.poseOut = !this.pose && was && was.frames ? { frames: was.out || was.frames.slice((was.hold != null ? was.hold : was.frames.length - 1) + 1), fps: was.fps, t0: E.time, through: was.through } : null;
        if (this.pose) this.poseDir = this.dir;
      }
      if (this.pose) {
        const P = (F.poses && F.poses[this.pose]) || this.pose;
        if (P && P.frames) {
          this.runOn = true; this.runStep = 1 / P.fps; const n = P.frames.length, i = Math.floor((E.time - this.poseT0) * P.fps);
          // (loop: k, a run that goes round from its frame k on, at loopFps if it has one, for as long as the pose is held)
          if (P.loop != null && i >= n) { const m = n - P.loop, f = P.loopFps || P.fps; this.runStep = 1 / f; return P.frames[P.loop + Math.floor((E.time - this.poseT0 - n / P.fps) * f) % m]; }
          return P.frames[Math.min(P.hold != null ? P.hold : n - 1, i)];
        }
      }
      if (this.poseOut) {
        const i = Math.floor((E.time - this.poseOut.t0) * this.poseOut.fps);
        if (!this.walking && (!this.talking || this.poseOut.through) && i < this.poseOut.frames.length) { this.runOn = true; this.runStep = 1 / this.poseOut.fps; return this.poseOut.frames[i]; }
        this.poseOut = null;
      }
      // the right/left turn (frames.turnLR) is played by drawBody, which knows the facing
      if (this.lrRun) {
        const i = Math.floor((E.time - this.lrRun.t0) * (F.turnFps || 30));
        if (i < this.lrRun.frames.length) { this.runOn = true; this.runStep = 1 / (F.turnFps || 30); return this.lrRun.frames[i]; }
        this.lrRun = null;
      }
      if (E.rigOn && E.rigOn(this.ch) && !this.pose && !this.set && !this.loopActive() && (this.dir === 'e' || this.dir === 'w')) return 'rig:' + this.ch;
      if (this.pose) return (F.poses && F.poses[this.pose]) || this.pose;
      if (this.walking) {
        const c = this.cycle(), i = Math.floor(this.phase) % c.length, a = c[i], b = c[(i + 1) % c.length], M = window.MORPHS;
        // a step with no morph shows its next painting from half way (the planted foot slips half as far, either side of
        // the cut) unless the foot is locked: then each painting holds for its whole step and the foot doesn't slip at all
        const morphs = walkOpt(this).blend === 'morph' && M && M[a + '>' + b] && M[b + '>' + a] && canMorph();
        return !morphs && !(walkOpt(this).lock > 0 && !window.FAST) && this.phase - Math.floor(this.phase) >= 0.5 ? b : a;
      }
      if (this.dir === 'n' && F.back) return arr(F.back)[0];
      if (this.dir === 's' && F.front) return arr(F.front)[0];
      if (this.talking && F.talkFps && arr(F.talk).length) {
        const t = speakLoop(F), i = Math.floor((E.time - (this.talkT0 || 0)) * F.talkFps) % t.length;
        return t[i];
      }
      if (this.calmPose != null && (this.talking || this.calmPose >= 0)) {
        const t = this.talkSet(), k = this.calmPose >= 0 && t.length ? t[this.calmPose % t.length] : null;
        if (this.talking) return k || this.standKey();
        if (k && E.hasFace && E.hasFace(k)) return k;
      }
      if (this.talking) { let t = arr(F.talk); if (E.hasFace && t.some(E.hasFace)) t = t.filter(E.hasFace); /* only paintings whose mouth moves */ return t.length && this.talkIdx >= 0 ? t[this.talkIdx % t.length] : arr(F.idle)[0]; }
      if (this.loopActive()) {
        // it waits on its first frame until she has fully come into it (from folded arms), then runs: each frame gives way
        // to the next inside its own time. (A dissolve longer than a frame showed two of her, and jumped back to the old pose.)
        const L = F.loops[this.loop], into = !L.frames.includes(this.cur) || (this.prev && this.fadeT > 0 && !L.frames.includes(this.prev));
        if (into || this.loopT0 == null) this.loopT0 = E.time;
        if (into) return L.frames[0];
        this.runOn = true; this.runStep = 0.5 / L.fps;
        return L.frames[Math.floor((E.time - this.loopT0) * L.fps) % L.frames.length];
      }
      const id = arr(F.idle), v = id[this.idleIdx % id.length];
      // an idle variant can be a little action, [frame, frame, ...], played through over its hold
      if (!Array.isArray(v)) return v;
      if (v.length > 6) { this.runOn = true; this.runStep = (this.idleDur || 1) / v.length; } // (one drawn as a run: its frames hand over quickly)
      return v[Math.min(v.length - 1, Math.floor((1 - Math.max(0, this.idleT) / (this.idleDur || 1)) * v.length))];
    }
    bbox() {
      const h = this.height(), w = (this.def && this.def.hitW) || h * 0.36; // (hitW: a figure wider than it is tall, the cat)
      return { x: this.x - w / 2, y: this.y - h, w, h };
    }
    // is the scene point on a painted (non-transparent) pixel of the current frame?
    opaqueAt(x, y) {
      const key = this.cur || this.frameKey(), A = this.place(key, this.lastFlip);
      if (!A) return true;
      let u = (x - this.x - A.x) / A.w, v = (y - this.y - A.y) / A.h;
      if (u < 0 || u > 1 || v < 0 || v > 1) return false;
      if (A.flipped) u = 1 - u;
      return E.alphaAt(A.im, u, v) > 40;
    }
    // how far his face moves between two paintings (scene px; js/faces.js knows where each has it). null: not known
    headGap(a, af, b, bf) {
      const at = (k, f) => { const F = window.FACES && window.FACES[k], A = F && F.box && this.place(k, f); if (!A) return null;
        const [x, y, w, h] = F.box, u = (x + w / 2) / A.sp.w; return [A.x + (f ? 1 - u : u) * A.w, A.y + (y + h / 2) * A.s]; };
      const p = at(a, af), q = at(b, bf); return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : null;
    }
    // sprite placement relative to the feet, in scene px
    place(key, flipped) {
      const sp = E.SPRITES[key], im = IMG['spr:' + key];
      if (sp && !im && E.want) E.want('spr:' + key, true); // a frame still on its way: fetch it next
      else if (im && E.touchImg) E.touchImg('spr:' + key); // (in use: kept in memory)
      if (!sp || !im) return null;
      const s = this.height() / sp.h;
      const ax = flipped ? sp.w - sp.ax : sp.ax;
      return { key, sp, im, flipped, s, x: -ax * s, y: -sp.fy * s, w: sp.w * s, h: sp.hh * s };
    }
    // The living part of the figure, as a displacement of the painted frame (buffer px, feet at fx,fy): each person's
    // breath in the chest and head turning on the neck (lifeOf, below); and for a figure on his own the lean into a walk
    // or a turn, the bob of a step, the nod of a listener. held: a painting of two people or a frame-by-frame run, where
    // nothing but the breath and the heads may move. grid: the mesh it is drawn on (the weights are kept per point).
    motion(h, fx, fy, sp, key, held, grid) {
      const fixed = window.ANIM_T != null; // (ANIM_T: test clips render from a fixed clock; the phases advance in update())
      const seed = this.seed || (this.seed = Math.random() * 100), T = fixed ? window.ANIM_T : this.breath;
      const c = this.c.anim || {}, d = (this.def && this.def.anim) || {};
      const k = (n, def) => (d[n] != null ? d[n] : c[n] != null ? c[n] : def);
      const s = h / sp.h, X0 = fx, Y0 = fy;
      // a waist-up painting (sp.waist) is placed on the whole figure: its feet below the cut, the body still from the cut down
      const cut = waistDrop(sp) * s;
      fy += cut;
      const F = Math.max(1, (sp.fy - sp.top) * s + cut), vCut = cut / F;
      // groups, pairs, lying figures (anim.wide: false for one figure painted with what he sits on: the bench's old man)
      const wide = held || k('wide', sp.w / Math.max(1, sp.fy - sp.top + waistDrop(sp)) > 0.78) || k('rig', '') === 'flat';
      const perf = held ? 0 : this.perf || 0;
      const TAU = Math.PI * 2;
      // talking never bends the painting: mouths and gestures are frame swaps (talk frames), so the
      // voice level drives no tilt, bob or breath here
      // the lean bends seated / kneeling frames from the seat or the knees (char-wide via SEATED, per frame via c.seatedFrames)
      const root = Math.max(vCut, k('seated', SEATED.has(this.ch) || !!(key && this.c.seatedFrames && this.c.seatedFrames.test(key))) ? 0.42 : 0.1);
      // listening: which way the painting faces (side views only), the incline toward the speaker
      // (stronger when the speaker is in front of them), and the nod's envelope
      const fs = (sp.facesLeft ? -1 : 1) * (this.lastFlip ? -1 : 1), side = !(this.F.front && arr(this.F.front).includes(key)) && !(this.F.back && arr(this.F.back).includes(key));
      const ahead = this.listen * fs > 0 ? 1 : 0.45;
      const nu = (E.time - this.nodAt) / 0.5, nod = !wide && nu > 0 && nu < 1 ? Math.pow(Math.sin(nu * Math.PI), 2) : 0;
      const hear = !wide && side ? this.listen * ahead * LISTEN_TILT + fs * nod * LISTEN_NOD : 0;
      const rigged = key && key.startsWith('rig:');
      const walking = this.walking && !rigged && !wide, byStep = walking && walkOpt(this).bob === 'step', stepU = byStep ? this.stepU() : 0;
      const tilt = hear + (perf ? k('nod', 1) * perf * PERF_TILT * Math.sin((fixed ? T * TAU * (0.09 + perf * 0.22) : this.tiltPh) + 2.1) : 0)
        + (walking ? (byStep ? 0.006 * Math.sin(TAU * stepU) : 0.012 * Math.sin(this.phase * Math.PI)) : 0);
      const dip = ((perf ? perf * PERF_BOB * (0.5 + 0.5 * Math.sin(fixed ? T * TAU * 1.05 : this.beatPh)) : 0) + nod * 0.008) * F;
      // walking: the body rises over the passing foot and settles on the stride
      const step = walking ? -0.007 * F * (byStep ? 0.5 - 0.5 * Math.cos(TAU * (stepU - 0.25)) : Math.pow(Math.sin(this.phase * Math.PI), 2)) : 0;
      // lean (into a walk, back on stopping, into a turn) bends from the feet
      const lean = held ? 0 : wide ? this.leanX * 0.4 : this.leanX;
      const leanAt = v => { const q = ss(root, 1, v); return lean * h * q * q; };
      // turning round: the figure narrows through the turn and opens out facing the new way
      const tp = !held && this.turnT0 != null ? (E.time - this.turnT0) / 0.22 : 1;
      const turnS = tp < 1 ? 0.3 + 0.7 * ss(0, 1, tp) : 1;
      // everyone in the painting: his own breath and his own head, none in step with another
      const P = lifeOf(key, sp), n = P.length, B = [], A = [], nodK = this.calm * k('nod', 1);
      for (let j = 0; j < n; j++) {
        const t = T * (1 - 0.13 * j) + j * 1.7 + (fixed ? 0 : seed);
        B.push(this.calm * Math.sin(t * TAU / BREATH_T));
        A.push(nodK * (HEAD_A * Math.sin(t * TAU / HEAD_TA + seed) + HEAD_B * Math.sin(t * TAU / HEAD_TB + 1)) + tilt);
      }
      const fl = this.lastFlip ? -1 : 1, moving = lean || step || turnS < 1;
      // the weights at each point of the mesh: kept while the painting, its size and its place in the buffer stay the same
      const sig = key + '|' + fl + '|' + s.toFixed(5) + '|' + X0.toFixed(2) + ',' + Y0.toFixed(2) + '|' + (grid ? grid.join('x') : '');
      let W = grid && this.lifeW;
      if (grid && (!W || W.sig !== sig || W.P !== P)) { W = this.lifeW = { sig, P, w: new Float32Array((grid[0] + 1) * (grid[1] + 1) * n * 5), ok: new Uint8Array((grid[0] + 1) * (grid[1] + 1)) }; }
      const one = new Float32Array(n * 5), out = [0, 0];
      return (x, y, i) => {
        let w = one, o = 0;
        if (W && i != null) { w = W.w; o = i * n * 5; }
        if (w === one || !W.ok[i]) { lifeAt(P, sp.ax + (x - X0) / s * fl, sp.fy + (y - Y0) / s, s, fl, w, o); if (w !== one) W.ok[i] = 1; }
        let nx = x, ny = y;
        for (let j = 0; j < n; j++, o += 5) {
          nx += B[j] * w[o] + A[j] * w[o + 2]; ny += B[j] * w[o + 1] + A[j] * w[o + 3] + dip * w[o + 4];
        }
        if (moving) {
          const v = (fy - y) / F;
          nx += leanAt(v); ny += step * ss(0.05, 0.45, v);
          if (turnS < 1) nx = fx + (nx - fx) * turnS;
        }
        out[0] = nx; out[1] = ny; return out;
      };
    }
    // where the figure is drawn: its own position, less what the planted foot would have slid since the walk frame began
    drawAt(dt) {
      const L = window.FAST ? 0 : walkOpt(this).lock;
      if (this.walking && L > 0 && this.lockX != null && !(this.cur && this.cur.startsWith('rig:'))) {
        this.lockDX = L * (this.x - this.lockX); this.lockDY = L * (this.y - this.lockY);
      } else { const k = Math.exp(-(dt || 0.016) * 18); this.lockDX = (this.lockDX || 0) * k; this.lockDY = (this.lockDY || 0) * k; if (!this.walking) this.lockX = null; }
      return [this.x - (this.lockDX || 0), this.y - (this.lockDY || 0)];
    }
    draw() {
      if (!this.visible || this.alpha <= 0.005) return;
      const x = this.x, y = this.y, now = performance.now(), [dx, dy] = this.drawAt(this.drawMs ? (now - this.drawMs) / 1000 : 0.016);
      this.drawMs = now; this.x = dx; this.y = dy;
      // straightening up out of a pose that plays through (`through`): he turns to whoever he speaks to once he is up, not half way
      const dir = this.dir, o = this.poseOut, w = !o && !this.pose && this.poseWas && this.F.poses && this.F.poses[this.poseWas];
      if (!this.walking && ((o && o.through) || (w && w.through))) this.dir = this.poseDir || dir;
      try {
        if (this.alpha >= 1) return this.drawBody();
        g.save(); g.globalAlpha = this.alpha;
        try { this.drawBody(); } finally { g.restore(); }
      } finally { this.x = x; this.y = y; this.dir = dir; }
    }
    drawBody() {
      this.drawnAt = this.posNow; this.posNow = [this.x, this.y, this.height()]; // (where the last drawing had him)
      let key = this.frameKey();
      if (key.startsWith('rig:')) E.rigDraw(this);
      let sp = E.SPRITES[key];
      if (!sp) return;
      // background extras keep the pose they were painted in (unless they walk)
      const ambientHold = this.def && this.def.ambient && !this.walking && !this.def.flip;
      let flipped = ambientHold ? false
        : this.dir === 'w' ? !sp.facesLeft : (this.dir === 'e' ? !!sp.facesLeft : this.lastFlip);
      // Turning round between east and west: a figure with a painted front view swings through it
      // (side, front, other side), like an old adventure game; others dissolve from one facing to
      // the other instead of narrowing into a flat card.
      const F = this.F, fk = F.front && arr(F.front)[0], frontOK = fk && E.SPRITES[fk] && IMG['spr:' + fk];
      // a real turn is a change of facing, not two paintings that happen to face different ways
      // ...and judged by which way he faces on screen: in a painting of two, his own figure's facing (he stands right of
      // his partner looking left, but left of Vasco and of Duarte in two of theirs, looking right), so stepping in and out
      // of a pair that keeps him facing his partner is no turn at all
      const ew = this.dir === 'e' || this.dir === 'w';
      const paintedLeft = /^pair_/.test(key) ? !/^pair_(ib_)?(vasco_|guitar_p1|guitar_underwear)/.test(key) : !!sp.facesLeft;
      const looksLeft = flipped ? !paintedLeft : paintedLeft;
      const faceTurn = ew && this.lastLooksLeft != null && looksLeft !== this.lastLooksLeft && !ambientHold;
      // a Ludo turn (frames.turnLR, painted from facing right to facing left): played as it is to face left, mirrored
      // to face right; walking off into it, every other frame
      if (faceTurn && F.turnLR && !this.pose && !window.FAST && arr(F.turnLR).every(f => E.SPRITES[f] && IMG['spr:' + f])) {
        const run = F.turnLR.filter((f, i) => !this.walking || i % 2 === 0 || i === F.turnLR.length - 1);
        this.lrRun = { frames: run, t0: E.time, left: looksLeft };
        key = run[0]; sp = E.SPRITES[key]; // from this frame on: no flash of the new facing first
      }
      if (this.lrRun && arr(F.turnLR).includes(key)) { const pl = !!sp.facesLeft; flipped = this.lrRun.left ? pl : !pl; }
      if (faceTurn && !this.walking && !window.FAST) this.leanV += (looksLeft ? -1 : 1) * LEAN_TURN; // weight onto the new side
      if (ew) { this.lastLooksLeft = looksLeft; this.lastEW = this.dir; } // (lastEW: his last side facing, for smoke.js)
      const sf = this.c.seatedFrames, seat = !!sf && (sf.test(key) || sf.test(this.cur || '')); // (kneeling or sitting, he doesn't stand up to turn)
      if (this.viaT == null && faceTurn && !this.lrRun && this.cur && !window.FAST && frontOK && key !== fk && this.cur !== fk && !this.pose && !seat) this.viaT = E.time;
      if (this.viaT != null) {
        if (E.time - this.viaT < TURN_VIA && frontOK) { key = fk; sp = E.SPRITES[fk]; flipped = !!sp.facesLeft; }
        else { this.viaT = null; this.lastFlip = flipped; this.viaOut = true; } // out of the front view: no second turn
      }
      this.lastFlip = flipped;
      // a turn with no painted front view: the old facing dissolves into the new one (a mirror flip, softened)
      const turned = faceTurn && !this.lrRun && !frontOK && !this.walking && !window.FAST && this.curFlip != null && this.curFlip !== flipped;
      if (turned && key === this.cur) { this.prev = key; this.prevFlip = this.curFlip; this.fadeDur = this.fadeT = this.headGap(key, flipped, key, this.curFlip) > APART ? APART_XF : TURN_XF; this.fadeSim = true; this.fadeHand = false; }
      if (key !== this.cur) {
        // a walk frame to the next (in any of its cycles: side, front, back) is a step, blended as WALK says
        const inCycle = this.walking && this.cycle().includes(key) && [F.walk, F.frontWalk, F.backWalk].some(c => arr(c).includes(this.cur));
        const stepX = inCycle && walkOpt(this).blend === 'dissolve' && !window.FAST; // a walk frame to the next: a very short cross-fade
        // a change in the middle of a dissolve leaves behind whichever painting is still more on screen (no pop)
        // a run drawn as one motion (its own frame rate, faster than IB_STEP): each frame hands over to the next one
        const run = (this.ibStep < IB_STEP && !!(this.ibSeq || this.ibWas)) || this.runOn;
        const mid = !run && this.prev && this.fadeT > 0 && this.fadeT / (this.fadeDur || XFADE) > 0.5;
        if (!mid) this.prevFlip = this.curFlip != null ? this.curFlip : flipped; // the outgoing frame keeps the facing it was drawn with
        this.prev = this.cur && (!inCycle || stepX) ? (mid ? this.prev : this.cur) : null;
        // a scene that dissolves every change (crossFadeAll), without the mesh warp, and he is set down somewhere else as the
        // painting changes (off a rim onto the floor): a straight cut, or the old painting hangs beside the new one
        const was = this.drawnAt;
        if (this.prev && this.xfAll > 0 && was && !this.walking && !canMorph() && (Math.hypot(this.x - was[0], this.y - was[1]) > 6 || Math.abs(this.height() / was[2] - 1) > 0.04)) this.prev = null;
        // a mouth or gesture change while speaking is a clean frame swap, never a mesh morph
        const tf = this.talking && !this.walking && !this.pose ? arr(F.talk).concat(arr(F.idle).flat()) : null;
        const talkSwap = !!(tf && tf.includes(key) && tf.includes(this.prev));
        // (a set that mixes paintings facing each way shows one of them mirrored: that pair has its own data, 'a>b~')
        const mir = this.prevFlip !== flipped ? '~' : '';
        const M = window.MORPHS, morphable = this.prev && !talkSwap && sameFacing(key, flipped, this.prev, this.prevFlip) && M && M[key + '>' + this.prev + mir] && M[this.prev + '>' + key + mir];
        // without the mesh warp (a slow device, Effects: Light) a pose with morph data dissolves instead of cutting
        const morph = morphable && canMorph();
        // a pair with morph data moves between poses; two near-identical paintings (a mouth, a hand,
        // a drag on the cigarette) get a quick eased cross-fade; anything else dissolves (plain, below)
        const SIM = window.SIMILAR, ibHand = this.ibSeq || this.ibWas || this.runOn; this.ibWas = !!this.ibSeq; // in-between frames hand over with a quick cross-fade too
        // into or out of a combined sprite, or from one pair painting to the next: a plain dissolve (pairs never morph)
        const pairs = this.prev && E.SPRITES[key] && E.SPRITES[this.prev] && E.SPRITES[key].rigid && E.SPRITES[this.prev].rigid;
        if (pairs && !(this.xfNext > 0)) this.xfNext = PAIR_STEP;
        if (this.xfAll > 0 && !(this.xfNext > 0) && !window.FAST) this.xfNext = this.xfAll; // a scene that dissolves every change (crossFadeAll)
        const forced = this.xfNext > 0 && this.prev;
        const flat = !!(morphable && !morph);
        // into a walk and out of one: the standing frame and the stride ease over each other instead of cutting
        const cyc = this.cycle(), edge = !!(this.prev && !morph && !talkSwap && this.prevFlip === flipped &&
          ((this.walking && !cyc.includes(this.prev) && this.walkT < 0.3) || (!this.walking && cyc.includes(this.prev))));
        const similar = forced || flat || edge || stepX || (turned && this.prev) || (!morph && this.prev && this.prevFlip === flipped && (ibHand || (SIM && (SIM[key + '|' + this.prev] || SIM[this.prev + '|' + key]))));
        // anything else (a talk gesture, a pose or a reaction with no morph data, a turn through the front view, another
        // facing, a review frame): the standard dissolve, the new painting up, then the old one gone. Only walk steps cut.
        const plain = !!(this.prev && !morph && !similar);
        const via = this.viaT != null || this.viaOut; // side, front, side: each hand-over quick enough for the swing
        // inside such a run, frame to frame: a fade of half a frame; into it and out of it, one frame
        const inRun = run && this.ibSeq && this.ibSeq.includes(key) && this.ibSeq.includes(this.prev);
        this.fadeDur = fadeTime({ run, similar, forced, inRun, flat, stepX, turned, edge, plain, via, walking: this.walking, runStep: this.runOn ? this.runStep : this.ibStep, xfNext: this.xfNext });
        if (!forced && !window.FAST && !canMorph()) this.fadeDur = Math.min(this.fadeDur, FLAT_XF); // no warp to bend one into the other: hardly more than a cut, or two of him show
        // a dissolve between two paintings with the head in two places shows two of him: hardly more than a cut
        if (this.prev && !forced && !morph && !run && !(this.xfAll > 0) && this.fadeDur > APART_XF && this.headGap(key, flipped, this.prev, this.prevFlip) > APART) this.fadeDur = APART_XF;
        this.xfNext = 0;
        this.fadeSim = !!similar;
        this.fadeHand = !!(forced || plain);
        this.viaOut = false;
        // an animation painted frame by frame (a sprite marked `cut`, e.g. Tuesday's undressing): straight cuts from one
        // of its frames to the next, no dissolve to smear it
        if (E.SPRITES[key] && E.SPRITES[key].cut && this.prev && E.SPRITES[this.prev] && E.SPRITES[this.prev].cut) this.fadeDur = 0;
        this.fadeT = this.prev ? this.fadeDur : 0;
        const D = this.drawnAt;
        if (!mid) { this.prevAt = D && this.prev && !this.walking && Math.hypot(D.x - this.x, D.y - this.y) > 3 ? D : null; if (this.prevAt) D.of = this.prev; }
        this.cur = key; this.curAt = E.time;
      }
      this.curFlip = flipped;
      const A = this.place(key, flipped);
      if (!A) return;
      let B = this.prev && this.fadeT > 0 ? this.place(this.prev, this.prevFlip) : null;
      if (B && this.prevAt && this.prevAt.of === this.prev) { const o = this.prevAt, u = 1 - Math.min(1, Math.max(0, 1 - this.fadeT / this.fadeDur) / 0.5), e = u * u * (3 - 2 * u), k = 1 + (o.h / this.height() - 1) * e; B.x = B.x * k + (o.x - this.x) * e; B.y = B.y * k + (o.y - this.y) * e; B.w *= k; B.h *= k; B.s *= k; }
      this.drawnAt = { x: this.x, y: this.y, h: this.height() };
      // walking: each step frame flows into the next with the ground covered (when the pair has a morph)
      let walkF = 0;
      if (!B && this.walking && walkOpt(this).blend === 'morph' && window.MORPHS && window.WARP !== false && !window.FAST) {
        const c = this.cycle(), i = Math.floor(this.phase) % c.length, nk = c[(i + 1) % c.length];
        if (nk !== key && MORPHS[key + '>' + nk] && MORPHS[nk + '>' + key] && sameFacing(key, flipped, nk, flipped)) {
          const N = this.place(nk, flipped);
          if (N) { B = N; walkF = this.phase - Math.floor(this.phase); }
        }
      }
      // the mouth and eyelids (js/engine/faces.js) go into the painting before it is lit and bent
      if (E.faceImage) { A.im = E.faceImage(this, A.key, A.im); if (B) B.im = E.faceImage(this, B.key, B.im); }
      if (E.skinTint) { A.im = E.skinTint(this, A.key, A.im); if (B) B.im = E.skinTint(this, B.key, B.im); }   // (Tuesday's sunburn)
      const h = this.height();
      // union of both frames, in feet-relative coordinates
      const U = { x: Math.min(A.x, B ? B.x : A.x), y: Math.min(A.y, B ? B.y : A.y) };
      U.r = Math.max(A.x + A.w, B ? B.x + B.w : -1e9); U.b = Math.max(A.y + A.h, B ? B.y + B.h : -1e9);
      const bw = Math.ceil(U.r - U.x) + 1, bh = Math.ceil(U.b - U.y) + 1;
      // the figure is put together at the screen's pixel density (engine/base.js render scale, and the parallax zoom),
      // never above the painting's own, so it is scaled down once, well, and goes on screen 1:1 (buffer px = q scene px)
      const zoom = window.Parallax && Parallax.active && E.room && E.room.depth ? 1.022 : 1;
      const q = Math.max(1, Math.min((E.RS || 1) * zoom, 1 / A.s));
      const Q = P => P && Object.assign({}, P, { x: P.x * q, y: P.y * q, w: P.w * q, h: P.h * q, s: P.s * q });
      const Aq = Q(A), Bq = Q(B), Uq = { x: U.x * q, y: U.y * q, r: U.r * q, b: U.b * q };
      const bwq = Math.round(bw * q), bhq = Math.round(bh * q);
      // standing behind furniture (render.js markOccluded): the figure darkens softly towards the furniture's top edge
      const yE = this.occEdge != null && !window.FAST ? (this.occEdge - (this.y + U.y)) * q : 0, band = h * OCC_BAND * q, occ = yE > 0 && yE - band < bhq, dark = this.noShade ? 0 : this.occK != null ? this.occK : 1;
      // A figure holding one painting (no dissolve, no morph, no step in progress) is put together once and kept, with its
      // texture on the GPU (js/warp.js) and its shadow's silhouette (lights.js): until the painting, its face, its size or
      // the furniture's shade on it changes, a frame only bends and lights what is already there. Before, every figure
      // was scaled into the scratch canvas, shaded and sent to the GPU again every frame, standing still or not.
      // (?figcache=0, or window.FIGCACHE = false: as before)
      let comp, kept = null;
      if (!B && !walkF && FIGCACHE && window.FIGCACHE !== false) {
        const K = kept = this.fig || (this.fig = { c: document.createElement('canvas'), sig: '', ver: 0 });
        const sig = key + '|' + (flipped ? 1 : 0) + '|' + imId(A.im) + '.' + (A.im._v || 0) + '|' + bwq + 'x' + bhq + '|' + q + '|' + Aq.w.toFixed(2) + 'x' + Aq.h.toFixed(2) + '|' + (Aq.x - Uq.x).toFixed(2) + ',' + (Aq.y - Uq.y).toFixed(2) + '|' + (occ ? yE.toFixed(2) + ':' + band.toFixed(2) + ':' + dark.toFixed(2) : '');
        if (K.sig !== sig) {
          // (a clear margin right and below, as the scratch canvas had: the light pass reads the outline a little way out)
          const m = Math.ceil(h * q * 0.04) + 2, kx = K.c.getContext('2d');
          if (K.c.width !== bwq + m || K.c.height !== bhq + m) { K.c.width = bwq + m; K.c.height = bhq + m; } else kx.clearRect(0, 0, K.c.width, K.c.height);
          blit(kx, Aq, Uq, 1);
          if (occ) occShade(kx, yE, band, bwq, dark);
          K.sig = sig; K.ver++;
        }
        comp = K.c;
      } else {
        comp = walkF ? composeFrames(Aq, Bq, 1 - walkF, Uq, bwq, bhq, true) : composeFrames(Aq, Bq, B ? this.fadeT / (this.fadeDur || XFADE) : 0, Uq, bwq, bhq, false, this.fadeSim, !!(E.SPRITES[key].rigid || (B && B.sp.rigid)), this.fadeHand);
        if (occ && comp.getContext) occShade(comp.getContext('2d'), yE, band, bwq, dark);
      }
      const sinkPx = this.sink * h;
      const unlit = !!(E.room && E.room.unlit && E.room.unlit.test(key));
      const lights = unlit ? [] : E.lightsOn(this.x, this.y - h * 0.55, h, this);
      if (!sinkPx && !unlit) E.groundShadows(this, comp, U, bw, bh, h, lights, q, kept);
      const shaded = !unlit && !window.FAST && window.Warp && window.WARP !== false && window.LIT3D !== false && Warp.ok;
      const lit = shaded || unlit ? comp : E.lightSprite(comp, bwq, bhq, Uq, h * q, lights);
      const LP = shaded ? E.lightParams(Uq, h * q, lights, q) : null;
      // in a combined sprite (two people in one painting) only their chests and heads move: no lean, step or nod
      const rigid = !!(E.SPRITES[key].rigid || E.SPRITES[key].cut || (B && B.sp.rigid));   // (cut: a frame-by-frame animation)
      const X0 = this.x + U.x, Y0 = this.y + U.y + sinkPx;
      g.save();
      if (sinkPx) { g.beginPath(); g.rect(0, 0, W, this.clipY || this.y); g.clip(); } // (clipY: a rim that cuts him wherever his own feet are)
      if (this.rot) { const cy = this.y - h * 0.5; g.translate(this.x, cy); g.rotate(this.rot); g.translate(-this.x, -cy); } // a figure in the air (Inês thrown)
      // the painting is drawn through a mesh that bends with the figure: breath, head, steps
      // (the mesh works in the buffer's px: its bends, worked out in scene px, scaled by q; drawn back at 1/q)
      let warped = false;
      if (!window.FAST && window.Warp) {
        const grid = lifeGrid(key, E.SPRITES[key], bw / A.s, bh / A.s), bend = this.motion(h, -U.x, -U.y, E.SPRITES[key], key, rigid, grid);
        const bendQ = q === 1 ? bend : (x, y, i) => { const r = bend(x / q, y / q, i); r[0] *= q; r[1] *= q; return r; };
        g.save(); g.translate(X0, Y0); g.scale(1 / q, 1 / q);
        warped = Warp.draw(g, lit, bwq, bhq, 0, 0, bendQ, h * (rigid ? 0.02 : 0.1) * q, LP, lit === comp ? kept : null, grid);
        g.restore();
      }
      // no mesh (a slow device, Effects: Light): the painting as it is. Without it the chest can't be moved on its own.
      if (!warped) g.drawImage(shaded ? E.lightSprite(comp, bwq, bhq, Uq, h * q, lights) : lit, 0, 0, bwq, bhq, X0, Y0, bw, bh);
      g.restore();
    }
  }

  const ss = (a, z, v) => { const q = Math.max(0, Math.min(1, (v - a) / (z - a))); return q * q * (3 - 2 * q); };
  // ---- breath and heads: who is in a painting, and how much of each point of it is his chest or his head
  // js/breath.js: BREATH[key] = [people, still]; people: [head x, y, head height, neck x, y, chest x, y, chest radius
  // across, down, breath %, head %], left to right; still: [x, y, radius across, down, how still %] of hands and
  // what they hold (all in the painting's px). A painting it doesn't know: a guess from its size and head anchor, at half strength; a painting
  // of two, a run or something wide that it doesn't know keeps still.
  const LIFE = new Map(), HH = 0.137; // (HH: a head, as a share of a standing height)
  function lifeOf(key, sp) {
    let P = LIFE.get(key); if (P) return P;
    const D = window.BREATH, d = D && (D[key] || D[key.replace(/~$/, '')]);
    if (d) {
      P = d[0].map(p => ({ hx: p[0], hy: p[1], hh: p[2], nx: p[3], ny: p[4], cx: p[5], cy: p[6], rx: p[7], ry: p[8], k: p[9] / 100, kh: p[10] / 100 }));
      P.still = d[1] || [];
    } else if (sp.rigid || sp.cut || sp.placeholder || sp.w / Math.max(1, sp.fy - sp.top) > 0.78) { P = []; P.still = []; }
    else { const u = sp.h * HH, x = sp.ax, y = sp.top; P = [{ hx: x, hy: y + 0.5 * u, hh: u, nx: x, ny: y + 1.08 * u, cx: x, cy: y + 1.66 * u, rx: 0.58 * u, ry: 0.46 * u, k: 0.5, kh: 0.5 }]; P.still = []; }
    if (D) LIFE.set(key, P);
    return P;
  }
  // the mesh for a painting: fine enough for the smallest chest in it
  function lifeGrid(key, sp, w, h) {
    const u = lifeOf(key, sp).reduce((m, p) => Math.min(m, p.hh), 1e9), c = 0.17 * u;
    return [w / c > 24 ? 40 : w / c > 14 ? 24 : 14, h / c > 36 ? 48 : 36];
  }
  // the weights of one point (px,py: painting px) into w from o, five for each person: the way it goes at the top of a
  // breath (across, down) and for each radian his head turns (across, down), in scene px, and how much of his head it is
  function lifeAt(P, px, py, s, fl, w, o) {
    let held = 0; // 1 on a hand or on what it holds, 0 a little way off
    for (const e of P.still) { const q = Math.hypot((px - e[0]) / e[2], (py - e[1]) / e[3]); if (q < 1.9) held += (e[4] == null ? 1 : e[4] / 100) * (1 - ss(0.9, 1.9, q)); }
    const free = Math.max(0, 1 - held);
    for (let j = 0; j < P.length; j++, o += 5) {
      const p = P[j], u = p.hh, dh = Math.hypot(px - p.hx, py - p.hy) / u;
      // two people close together: what lies between them belongs to neither (a kiss, an embrace)
      let own = 1, ownB = 1;
      for (let i = 0; i < P.length; i++) if (i !== j) {
        const r = P[i];
        own *= ss(0, 0.45, Math.hypot(px - r.hx, py - r.hy) / r.hh - dh);
        const q = Math.min(Math.hypot((px - r.cx) / r.rx, (py - r.cy) / r.ry), Math.hypot(px - r.hx, py - r.hy) / (0.6 * r.hh));
        ownB *= ss(0, 0.7, q - Math.hypot((px - p.cx) / p.rx, (py - p.cy) / p.ry) + 0.35);
      }
      const dx = px - p.cx, dy = py - p.cy, g = Math.exp(-(dx * dx) / (p.rx * p.rx) - (dy * dy) / (p.ry * p.ry));
      const wc = p.k * (g < 0.01 ? 0 : g) * free * ownB;
      w[o] = dx * BREATH_SWELL * wc * s * fl;
      w[o + 1] = (dy * BREATH_SWELL * 0.6 - BREATH_LIFT * u) * wc * s;
      // the head: all of it out to the hair, fading round it and just below the neck
      const ax = p.nx - p.hx, ay = p.ny - p.hy, al = Math.hypot(ax, ay) || 1, below = ((px - p.nx) * ax + (py - p.ny) * ay) / al / u;
      const wh = p.kh * (1 - ss(0.34, 0.78, dh)) * (1 - ss(-0.06, 0.3, below)) * own * (1 - (1 - free) * ss(0.45, 0.62, dh));
      // (fl: seen mirrored, across goes the other way; the turn itself is the same way round on screen)
      w[o + 2] = -(py - p.ny) * wh * s; w[o + 3] = (px - p.nx) * wh * s * fl; w[o + 4] = wh;
    }
  }

  // the figure cache (drawBody): each picture a figure can be made from gets a number, so a change of painting or face shows
  const FIGCACHE = !/[?&]figcache=0\b/.test(location.search), IM_ID = new WeakMap(); let imN = 0;
  const imId = im => { let n = IM_ID.get(im); if (!n) IM_ID.set(im, n = ++imN); return n; };
  function occShade(c2, yE, band, bwq, dark) {
    c2.save(); c2.globalCompositeOperation = 'source-atop';
    const gr = c2.createLinearGradient(0, yE - band, 0, yE + 1);
    for (const [u, k] of [[0, 0], [0.25, 0.05], [0.5, 0.2], [0.75, 0.52], [1, 1]]) gr.addColorStop(u, `rgba(12,8,5,${(OCC_DARK * dark * k).toFixed(4)})`); // (coming in from nothing: no line where it starts)
    // (and on below the edge: where the furniture's top runs lower beside them, the shade ended in a straight line across the body)
    c2.fillStyle = gr; c2.fillRect(0, yE - band, bwq, c2.canvas.height - yE + band); c2.restore();
  }
  // How long one painting takes to give way to the next (s), from what kind of change it is (worked out in drawBody; the
  // first that applies): a frame of a run drawn as one motion, a dissolve the story asked for, a pose with morph data on a
  // device without the mesh warp, a walk step, a turn, into or out of a walk, two near-identical paintings, any other
  // change (quicker through the front view of a turn, or while walking), and last a mesh morph.
  // (scripts/tests/unit.mjs holds the table)
  function fadeTime(c) {
    if (c.run && c.similar && !c.forced) return c.runStep * (c.inRun ? 0.5 : 1);
    if (c.forced) return c.xfNext;
    if (c.flat) return XFADE;
    if (c.stepX) return WALK_DISSOLVE;
    if (c.turned) return TURN_XF;
    if (c.edge) return WALK_XF;
    if (c.similar) return XFADE_SHORT;
    if (c.plain) return c.via ? XFADE_SHORT : c.walking ? WALK_XF : XFADE;
    return MORPH_T;
  }
  // Cross-dissolves two frames (both anchored at the feet) into one buffer.
  const compBuf = document.createElement('canvas'), cg = compBuf.getContext('2d');
  function blit(ctx, P, U, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingQuality = 'high';
    const x = P.x - U.x, y = P.y - U.y;
    if (P.flipped) { ctx.translate(x + P.w, y); ctx.scale(-1, 1); ctx.drawImage(P.im, 0, 0, P.w, P.h); }
    else ctx.drawImage(P.im, x, y, P.w, P.h);
    ctx.restore();
  }
  // A pose change with a known correspondence (js/morphs.js) slides each painting along it:
  // the new frame starts in the old one's shape and settles into its own while the old one
  // flows towards the new and fades out on top.
  const MCOLS = 10, MROWS = 26;
  // the front-view swing: how long a turning figure shows its front view between the two sides
  const TURN_VIA = 0.15;
  // painted sitting down: they sway from the seat, not the feet
  const SEATED = new Set(['npc_bench', 'npc_cards', 'npc_couple', 'npc_fish', 'npc_guard', 'npc_guitar', 'npc_mender1', 'npc_mender2', 'npc_washer1']);
  // painted waist-up (sp.waist: the bath's frames at the waterline and behind the tank), drawn at his standing size (sp.h,
  // from the top of his head) and cut at fy: how far the rest of him goes on below the cut, in painting px
  const waistDrop = sp => sp.waist ? Math.max(0, sp.h - (sp.fy - sp.top)) : 0;
  function morphBlit(ctx, P, U, F, amt, alpha) {
    const ox = P.x - U.x, oy = P.y - U.y, sw = P.sp.w, sh = P.sp.hh, s = P.s, fl = P.flipped;
    ctx.save(); ctx.globalAlpha = alpha;
    const ok = Warp.draw(ctx, P.im, sw, sh, ox, oy, (x, y) => {
      const i = Math.round(x / sw * MCOLS), j = Math.round(y / sh * MROWS), q = (j * (MCOLS + 1) + i) * 2;
      const dx = F[q] * amt, dy = F[q + 1] * amt;
      return [fl ? (sw - x - dx) * s : (x + dx) * s, (y + dy) * s];
    }, Math.max(P.w, P.h) * 0.25);
    ctx.restore();
    return ok;
  }
  // which way a frame faces on screen: 1 right, -1 left, 0 front/back views (painted facing x mirror)
  function facing(key, flipped) {
    const sp = E.SPRITES[key]; if (!sp) return 0;
    if (/_(front|back)(_|\d|$)/.test(key)) return 0;
    return (!!sp.facesLeft !== !!flipped) ? -1 : 1;
  }
  // a frame facing right never morphs into one facing left (any character): that bends one painting
  // into its mirror image. Front and back views can morph with either side.
  const sameFacing = (a, af, b, bf) => { const x = facing(a, af), y = facing(b, bf); return !x || !y || x === y; };
  // linear: B is the frame coming next in a walk (kB = 1 - progress); otherwise B is the frame
  // being left behind in a pose change (kB runs 1 -> 0, eased)
  // the shapes slide over the whole change, the pictures swap only in its middle
  function composeFrames(A, B, kB, U, w, h, linear, similar, rigid, hand) {
    fit(compBuf, cg, w, h);
    // two paintings drawn with opposite flips (one painted facing left, shown mirrored) use the data measured against
    // the mirror image ('a>b~', scripts/morphs.py); same flips, the plain pair
    const mir = B && !!A.flipped !== !!B.flipped ? '~' : '';
    const M = window.MORPHS, fAB = B && M && M[A.key + '>' + B.key + mir], fBA = B && M && M[B.key + '>' + A.key + mir];
    if (B && kB > 0 && hand) { // into / out of a combined sprite: the new painting comes up, then the old one goes
      const e = kB * kB * (3 - 2 * kB);
      blit(cg, B, U, Math.min(1, 2 * e)); blit(cg, A, U, Math.min(1, 2 * (1 - e))); return compBuf;
    }
    if (B && kB > 0 && fAB && fBA && !rigid && sameFacing(A.key, A.flipped, B.key, B.flipped) && window.Warp && window.WARP !== false && !window.FAST) {
      const e = linear ? kB : kB * kB * (3 - 2 * kB); // weight of A's own shape is 1 - e
      // Both paintings bend toward a shared in-between shape, but only one is ever on screen:
      // the outgoing one up to the middle, then the incoming one. Never two at once (no extra hands).
      if (linear) {
        const f = 1 - e; // the step in progress: A bends towards the next frame, then hands over
        if (f < 0.5 ? morphBlit(cg, A, U, fAB, f, 1) : morphBlit(cg, B, U, fBA, 1 - f, 1)) return compBuf;
      } else if (e >= 0.5 ? morphBlit(cg, B, U, fBA, 1 - e, 1) : morphBlit(cg, A, U, fAB, e, 1)) return compBuf; // e: 1 -> 0, the old frame first
      fit(compBuf, cg, w, h);
    }
    if (linear) { blit(cg, A, U, 1); return compBuf; }
    if (B && kB > 0 && similar) { // near-identical frames: the new one eases in over the old
      const e = kB * kB * (3 - 2 * kB);
      blit(cg, B, U, 1); blit(cg, A, U, 1 - e); return compBuf;
    }
    // a morph the warp couldn't draw: the same dissolve as any other change (the new painting up, then the old one gone)
    if (B && kB > 0) { const e = kB * kB * (3 - 2 * kB); blit(cg, B, U, Math.min(1, 2 * e)); blit(cg, A, U, Math.min(1, 2 * (1 - e))); return compBuf; }
    blit(cg, A, U, 1);
    return compBuf;
  }

  Object.assign(E, { Actor, fadeTime, sameFacing, FADES: { XFADE, XFADE_SHORT, MORPH_T, WALK_DISSOLVE, WALK_XF, TURN_XF } });
})();
