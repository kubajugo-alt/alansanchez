// The Drowned Bell — small life in the rooms: water that moves, fog that lies behind things, gulls, pigeons. Everything here
// is drawn over the paintings (art/bg never changes) by wrapping the rooms' own animBack / anim, in one piece: ?life=0 (or
// taking this file out of index.html) gives every room back exactly as it was. Loaded after the rooms, before main.js.
//
// - Water (WATER): the painting's own water, bent and lit by a slow swell in a small WebGL pass and laid back through a mask
//   (art/life/w_*.png). It takes the place of the loops js/story/sea.js asks for (S.seaLoop / S.seaOn), so the rooms' old
//   canvas shimmer steps aside by itself; without WebGL, or with Light effects, that shimmer is what shows.
// - Fog (FOG): two slow cloud textures, thick where the room's depth map says far, so it passes behind what stands near.
// - Birds: painted frames (art/life/*.webp), cut from short films. FX.birds draws gulls that glide and beat their wings in
//   place of the pen strokes; on the quay (where they never land: mender1_talk_1) the two painted ones look about; pigeons
//   peck in the squares, walk a little, and go up when Alan comes too near.
// Nothing carries meaning: no clock, bell, water level or salt is touched, the old gallery's tank (it follows him) is left alone.
(function () {
  const S = window.S, E = window.Engine, FX = window.FX, ROOMS = S.ROOMS, F = S.F;
  if (/[?&]life=0\b/.test(location.search)) return;
  const DIR = 'art/life/', W = 1280, H = 720;
  const full = () => window.WARP !== false;          // (the menu's Visual effects: Light keeps the birds, drops the shader passes)
  const calm = () => !!window.CALM;                  // (calm motion: nothing crosses the picture, water and fog barely move)
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---------------------------------------------------------------- pictures, fetched when a room first needs them
  const pics = {};
  const pic = n => { let p = pics[n]; if (!p) { p = pics[n] = new Image(); p.src = DIR + n; } return p.complete && p.naturalWidth ? p : null; };

  // ---------------------------------------------------------------- the shader passes: one small WebGL canvas for all
  let gl = null, cv = null, dead = false, lostN = 0; const progs = {}, texs = {};
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;';
  const WATER_FS = HEAD + [
    'uniform sampler2D uS,uM,uN;uniform vec4 uB,uP;uniform vec3 uL,uR0,uR1;uniform float uT,uH;',
    'vec2 ring(vec2 p,vec3 r){vec2 q=(p-r.xy)*vec2(1.,2.7);float d=length(q)+.001,f=d-r.z*24.,e=exp(-f*f*.03)*exp(-r.z*1.5)*step(0.,r.z);return q/d*sin(f*.55)*e;}',
    'void main(){float m=texture2D(uM,v).r;if(m<.004){gl_FragColor=vec4(0.);return;}',
    ' vec2 p=uB.xy+v*uB.zw;float d=max(p.y-uH,8.),z=150./d;',               // the water as a plane under the horizon uH
    ' vec2 w=vec2((p.x-640.)*mix(z,.8,.45),470.*z)*uP.w;',      // (long across the view, short along it)
    ' if(uH<0.){w=vec2(p.x-640.,p.y*2.4)*uP.w;d=170.;}',                    // (the map's river: seen from above)
    ' vec3 a3=texture2D(uN,w*.0031+uT*vec2(.0052,.0031)).rgb;vec2 a=a3.rg-.5;', // slow swell
    ' vec2 b=texture2D(uN,w.yx*.0083+uT*vec2(-.0113,.0071)).rg-.5;',        // and two finer trains across it
    ' vec2 c=texture2D(uN,w*.0191+uT*vec2(.0171,.0212)).rg-.5;',
    ' float g=.55+.9*a3.b;',                                                // livelier on its backs, stiller in its hollows
    ' vec2 s=(a*1.2+b*.8+c*.5)*g;',
    ' s+=(ring(p,uR0)+ring(p,uR1))*.42;',
    ' float k=clamp(d/170.,.22,1.15);',
    ' vec2 o=s*vec2(uP.x*.7,uP.x)*k*m;o*=texture2D(uM,v+o/uB.zw).r;', // (never a piece of the quay or a hull)
    ' vec3 col=texture2D(uS,v+o/uB.zw).rgb;',
    ' float l=dot(col,vec3(.3,.59,.11));',
    ' float up=clamp(s.y,-.7,.7);',
    ' col*=1.+uP.y*up;',                                                    // a slope towards the light, a slope away
    ' col+=uL*uP.z*smoothstep(.16,.62,up+.35*s.x)*(.25+1.5*l);',            // and what light there is, on the crests
    ' gl_FragColor=vec4(col*m,m);}'].join('\n');
  const FOG_FS = HEAD + [
    'uniform sampler2D uD,uC;uniform vec4 uF,uY;uniform vec3 uL;uniform float uT,uA;',
    'void main(){float far=1.-texture2D(uD,v).r;',
    ' vec2 q=v*vec2(.62,.62);float w=texture2D(uC,q*.7+uT*vec2(-.0011,.0004)).r-.5;q+=w*.09;',
    ' float a=texture2D(uC,q+uT*vec2(-.0031,.0006)).r,b=texture2D(uC,q*2.1+vec2(.37,.11)+uT*vec2(-.0071,-.0012)).r;',
    ' float f=smoothstep(.40,.80,a*.72+b*.34);',
    ' float k=smoothstep(uF.x,uF.y,far)+uF.w*smoothstep(uF.x*.35,uF.x,far)*smoothstep(uY.z,uY.w,v.y);',  // the far bank, and a thin one along the ground
    ' k*=smoothstep(uF.z,uF.z+.2,v.x)*smoothstep(uY.x,uY.x+.12,v.y)*(1.-smoothstep(uY.y-.1,uY.y,v.y));',
    ' float o=uA*f*min(k,1.);gl_FragColor=vec4(uL*o,o);}'].join('\n');
  function lose(e) { e.preventDefault(); gl = null; cv = null; for (const k in progs) delete progs[k]; for (const k in texs) delete texs[k]; if (++lostN > 2) dead = true; }
  function init() {
    if (gl) return !gl.isContextLost(); if (dead) return false;
    try {
      cv = document.createElement('canvas'); cv.width = cv.height = 16; cv.addEventListener('webglcontextlost', lose);
      gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false });
      if (!gl) throw new Error('no webgl');
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      for (const [n, fs] of [['water', WATER_FS], ['fog', FOG_FS]]) {
        const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
        const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        const u = {}; for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
        progs[n] = { p, u }; gl.useProgram(p); ['uS', 'uM', 'uN'].forEach((k, i) => u[k] && gl.uniform1i(u[k], i)); if (u.uD) gl.uniform1i(u.uD, 0); if (u.uC) gl.uniform1i(u.uC, 1);
      }
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.BLEND); return true;
    } catch (e) { console.info('Water and fog drawn the old way:', e.message); dead = true; gl = null; return false; }
  }
  // a texture by name, sent once (what: a picture or a canvas); tile: repeats, with smaller copies for the distance
  function tex(unit, name, what, tile) {
    gl.activeTexture(gl.TEXTURE0 + unit); let t = texs[name];
    if (t) { gl.bindTexture(gl.TEXTURE_2D, t); return; }
    t = texs[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, what());
    const wrap = tile ? gl.REPEAT : gl.CLAMP_TO_EDGE; if (tile) gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, tile ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  const drop = keep => { if (gl) for (const k in texs) if (/^(s:|d:|m:)/.test(k) && !keep(k)) { gl.deleteTexture(texs[k]); delete texs[k]; } }; // (a room's own textures go when he leaves it)
  const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const scratch = {}; // each pass's last picture, redrawn a few times a second and laid down every frame
  let passT = -1, passK = '', passRoom = '';
  function pass(key, w, h, every, t, run) {
    let k = scratch[key]; if (!k || k.c.width !== w || k.c.height !== h) k = scratch[key] = { c: board(w, h), t: -9 };
    const late = Math.abs(t - k.t); // (never two passes in one frame, unless one is long overdue)
    if (late >= every - 0.002 && (passT !== t || passK === key || late > every * 3)) {
      passT = t; passK = key; const id = E.room.id; // the shader canvas is as big as this room's passes need: reading it back is most of their cost
      if (passRoom !== id) { passRoom = id; cv.width = w; cv.height = h; } else if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
      gl.viewport(0, cv.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - h, w, h); run(); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const x = k.c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0, w, h, 0, 0, w, h); k.t = t;
    }
    return k.c;
  }

  // ---------------------------------------------------------------- water
  // box [x, y, w, h] on the 1280x720 painting (the mask's size); the horizon the plane runs to; px the picture is bent by;
  // how much the slopes shade it; how bright the crests catch the light, and the light's colour; the size of the waves
  const WATER = {
    cais: { box: [740, 440, 540, 280], hor: 395, amp: 9, shade: 0.5, glint: 0.12, rgb: [0.62, 0.66, 0.74], size: 1 },
    boat: { box: [0, 205, 470, 425], hor: 190, amp: 9, shade: 0.6, glint: 0.16, rgb: [0.66, 0.69, 0.74], size: 0.8 },
    lavadouro: { box: [165, 374, 1035, 80], hor: 318, amp: 7, shade: 0.75, glint: 0.3, rgb: [0.7, 0.78, 0.82], size: 2.2, mask: 'w_lav' },
    map: { box: [150, 480, 1080, 215], hor: -1, amp: 2.4, shade: 0.14, glint: 0.05, rgb: [0.85, 0.92, 1], size: 1.5, every: 1 / 9 },
  };
  const rings = [[0, 0, -1], [0, 0, -1]]; let ringAt = 0; // where drops have just landed: [x, y, seconds since]
  const lay = {}; // when each water was last drawn
  function waterPic(key, t) {
    const c = WATER[key]; if (!c || !full() || !init()) return null;
    const bg = E.curBg(), im = E.IMG['bg:' + bg], m = pic((c.mask || 'w_' + key) + '.png'), n = pic('noise.png'); if (!im || !m || !n) return null;
    if (key === 'lavadouro' && !/^lavadouro_tall/.test(bg)) return null; // (the mask is the taller tank's: the one the game shows)
    const [x, y, w, h] = c.box;
    return pass('w:' + key, w, h, c.every || 1 / 16, t, () => {
      const { p, u } = progs.water; gl.useProgram(p); drop(k => k === 's:' + bg || k === 'm:' + key || k === 'd:' + bg);
      tex(0, 's:' + bg, () => { const q = board(w, h), k = im.width / W; q.getContext('2d').drawImage(im, x * k, y * k, w * k, h * k, 0, 0, w, h); return q; });
      tex(1, 'm:' + key, () => m); tex(2, 'noise', () => n, true);
      const q = calm() ? 0.4 : 1;
      gl.uniform4f(u.uB, x, y, w, h); gl.uniform4f(u.uP, c.amp * q, c.shade * q, c.glint, c.size); gl.uniform3f(u.uL, ...c.rgb);
      gl.uniform1f(u.uT, (t * q) % 9000); gl.uniform1f(u.uH, c.hor);
      gl.uniform3f(u.uR0, ...rings[0]); gl.uniform3f(u.uR1, ...rings[1]);
    });
  }
  function water(g, key, t) {
    const c = waterPic(key, t); if (!c) return false;
    const b = WATER[key].box; g.drawImage(c, b[0], b[1], b[2], b[3]); lay[key] = performance.now(); return true;
  }
  const loop0 = S.seaLoop, on0 = S.seaOn;
  S.seaLoop = (g, key) => WATER[key] ? water(g, key, E.time) || loop0(g, key) : loop0(g, key);
  S.seaOn = key => WATER[key] ? performance.now() - (lay[key] || -1e9) < 250 || on0(key) : on0(key);

  // ---------------------------------------------------------------- fog behind things
  // far0..far1: from how far away it lies (0 the nearest thing in the painting, 1 the farthest); a: how thick; top..low: the
  // band of the picture it keeps to; ground: a thinner bank along the floor beyond the middle distance, from y0 to y1
  const FOG = {
    street: () => night() ? { a: 0.34, rgb: '84,96,130', far: [0.62, 0.95], band: [0.02, 0.86] } : { a: 0.5, rgb: '222,226,226', far: [0.62, 0.95], band: [-0.1, 0.86] },
    cais: () => ({ lie: 'f_cais.png', a: 0.42, rgb: '150,154,172', far: [0.84, 0.97], band: [0.05, 0.98], ground: 0.25, gy: [0.6, 0.72], left: 0.2 }),
    boat: () => ({ a: 0.44, rgb: '168,172,182', far: [0.62, 0.92], band: [-0.1, 0.9] }),
    lavadouro_out: () => dusk() ? { a: 0.3, rgb: '96,108,150', far: [0.6, 0.95], band: [-0.1, 0.84] } : { a: 0.46, rgb: '224,226,224', far: [0.6, 0.95], band: [-0.1, 0.84] },
    carmo_out: () => night() ? { a: 0.26, rgb: '76,92,150', far: [0.6, 0.95], band: [0.1, 0.84], ground: 0.3, gy: [0.62, 0.74] } : { a: 0.42, rgb: '214,206,226', far: [0.6, 0.95], band: [-0.1, 0.84], ground: 0.3, gy: [0.62, 0.74] },
    se_out: () => F().thursday ? null : (F().ch || 1) >= 3 ? { a: 0.32, rgb: '186,150,116', far: [0.84, 0.98], band: [-0.1, 0.84] } : { a: 0.44, rgb: '226,228,224', far: [0.84, 0.98], band: [-0.1, 0.84] },
    antiques_out: () => ({ a: 0.4, rgb: '176,176,172', far: [0.6, 0.95], band: [-0.1, 0.8] }),
    ferreira_out: () => ({ a: 0.42, rgb: '196,202,204', far: [0.6, 0.95], band: [-0.1, 0.8] }),
    bastos_out: () => ({ a: 0.5, rgb: '236,238,240', far: [0.6, 0.95], band: [-0.1, 0.8] }),
    convent: () => F().dawn ? null : { a: 0.3, rgb: '226,218,234', far: [0.6, 0.95], band: [0.3, 0.82], ground: 0.3, gy: [0.5, 0.64] },
    convent_night: () => ({ a: 0.32, rgb: '104,124,190', far: [0.6, 0.95], band: [0.3, 0.86], ground: 0.35, gy: [0.5, 0.64] }),
    se_cloister: () => F().thursday ? null : { a: 0.4, rgb: '236,238,236', far: [0.62, 0.92], band: [0.05, 0.62] },
  };
  const night = () => (F().ch || 1) >= 5, dusk = () => (F().ch || 1) >= 4;
  // the parts of the picture a fog can reach at all (upright strips, on the 256x144 grid): only those are laid down
  const reach = {}; let big = null, bigX = null, bigT = -1, bigV = null;
  function strips(id, c, d) {
    const key = id + c.far + c.band + c.gy + c.left; if (reach.key === key) return reach.v;
    const w = 256, h = 144, q = board(w, h), x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(d, 0, 0, w, h); const D = x.getImageData(0, 0, w, h).data, y0 = [], y1 = [], v = [];
    for (let i = 0; i < w; i++) { y0[i] = h; y1[i] = -1; for (let j = 0; j < h; j++) { const far = 1 - D[(j * w + i) * 4] / 255, V = j / h; if (V > c.band[0] && V < c.band[1] && i / w > (c.left || -1) && (far > c.far[0] + 0.02 || (c.ground && V > c.gy[0] && far > c.far[0] * 0.4))) { if (j < y0[i]) y0[i] = j; y1[i] = j; } } }
    let b = null, gap = 0; for (let i = 0; i < w; i++) { if (y1[i] < 0) { if (b && ++gap > 14) b = null; continue; } if (!b) v.push(b = [i, h, i, 0]); gap = 0; b[2] = i; b[1] = Math.min(b[1], y0[i]); b[3] = Math.max(b[3], y1[i]); }
    for (const b of v) { b[0] = Math.max(0, b[0] - 3); b[1] = Math.max(0, b[1] - 3); b[2] = Math.min(w, b[2] + 4) - b[0]; b[3] = Math.min(h, b[3] + 4) - b[1]; } // -> [x, y, w, h]
    reach.key = key; return (reach.v = v);
  }
  function fog(g, id, t) {
    const c = FOG[id] && FOG[id](); if (!c || !full() || !init()) return;
    const dn = E.room.depth, d = dn && E.IMG['depth:' + dn], n = pic('cloud.png'), lie = c.lie && pic(c.lie); if (!d || !n || (c.lie && !lie)) return; // (lie: the quay's depth without its far masts: the fog drifts over those, or each would stand in a dark slot)
    const im = pass('fog', 256, 144, 1 / 6, t, () => {
      const { p, u } = progs.fog; gl.useProgram(p); drop(k => k === 'd:' + dn || /^[sm]:/.test(k));
      tex(0, 'd:' + dn, () => { const q = board(640, 360), x = q.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(lie || d, 0, 0, 640, 360); return q; });
      tex(1, 'cloud', () => n, true);
      const q = c.rgb.split(','), gy = c.gy || [2, 3];
      gl.uniform4f(u.uF, c.far[0], c.far[1], c.left == null ? -1 : c.left, c.ground || 0); gl.uniform4f(u.uY, c.band[0], c.band[1], gy[0], gy[1]);
      gl.uniform3f(u.uL, q[0] / 255, q[1] / 255, q[2] / 255); gl.uniform1f(u.uT, (t * (calm() ? 0.4 : 1)) % 9000); gl.uniform1f(u.uA, c.a);
    });
    // (made as big as the room once each time it changes, so that every frame only lays it down as it is)
    const v = strips(id, c, d); if (!big) { big = board(W, H); bigX = big.getContext('2d'); }
    if (bigT !== scratch.fog.t || bigV !== v) { bigT = scratch.fog.t; bigV = v; bigX.imageSmoothingQuality = 'low'; for (const b of v) { bigX.clearRect(b[0] * 5, b[1] * 5, b[2] * 5, b[3] * 5); bigX.drawImage(im, b[0], b[1], b[2], b[3], b[0] * 5, b[1] * 5, b[2] * 5, b[3] * 5); } }
    for (const b of v) g.drawImage(big, b[0] * 5, b[1] * 5, b[2] * 5, b[3] * 5, b[0] * 5, b[1] * 5, b[2] * 5, b[3] * 5);
  }

  // ---------------------------------------------------------------- the birds' frames
  // [x, y, w, h, ox, oy]: where a frame lies in its sheet, and from the feet (the body, in flight) to its top left corner
  const SHEET = {"pigeon":{"peck":[[832,810,129,106,-38.9,-105.2],[963,810,129,106,-38.9,-105.2],[1094,810,129,106,-38.9,-105.2],[1225,810,129,106,-38.9,-105.2],[976,697,133,107,-42.9,-106.2],[1111,697,135,107,-44.9,-106.2],[1248,697,135,107,-44.9,-106.2],[1385,697,135,107,-44.9,-106.2],[1522,697,135,107,-44.9,-106.2],[1659,697,133,107,-42.9,-106.2],[1794,697,131,107,-40.9,-106.2],[0,810,130,107,-39.9,-106.2],[132,810,130,107,-39.9,-106.2],[264,810,131,107,-40.9,-106.2],[1846,810,133,105,-42.9,-104.2],[0,919,133,105,-42.9,-104.2],[135,919,133,105,-42.9,-104.2],[270,919,132,105,-42.9,-104.2],[404,919,132,105,-42.9,-104.2],[538,919,132,105,-42.9,-104.2],[1688,1347,132,99,-41.9,-98.2],[424,1452,133,94,-42.9,-93.2],[559,1452,133,94,-42.9,-93.2],[1889,1452,138,80,-46.9,-79.2],[0,1550,142,74,-49.9,-73.2],[144,1550,143,73,-49.9,-72.2],[289,1550,143,72,-49.9,-71.2],[878,1550,144,70,-50.9,-69.2],[1170,1550,144,68,-50.9,-67.2],[1316,1550,142,68,-48.9,-67.2],[1460,1550,144,68,-50.9,-67.2],[1606,1550,144,68,-50.9,-67.2],[1752,1550,142,68,-48.9,-67.2],[1896,1550,142,68,-48.9,-67.2],[0,1626,145,68,-51.9,-67.2],[147,1626,143,68,-49.9,-67.2],[292,1626,143,68,-49.9,-67.2],[437,1626,146,68,-52.9,-67.2],[585,1626,148,68,-53.9,-67.2],[1024,1550,144,69,-50.9,-68.2],[735,1626,144,68,-50.9,-67.2],[881,1626,145,68,-51.9,-67.2],[1028,1626,147,68,-53.9,-67.2],[1177,1626,144,68,-50.9,-67.2],[1323,1626,144,68,-50.9,-67.2],[1469,1626,144,68,-50.9,-67.2],[1615,1626,147,68,-53.9,-67.2],[1764,1626,144,68,-49.9,-67.2],[730,1550,146,71,-51.9,-70.2],[434,1550,146,72,-51.9,-71.2],[582,1550,146,72,-51.9,-71.2],[987,1452,141,88,-46.9,-87.2],[282,1452,140,95,-46.9,-94.2],[0,1452,139,96,-46.9,-95.2],[141,1452,139,96,-46.9,-95.2],[899,1240,131,104,-39.9,-103.2],[672,919,131,105,-39.9,-104.2],[805,919,130,105,-39.9,-104.2],[937,919,130,105,-39.9,-104.2],[1069,919,129,105,-38.9,-104.2],[1356,810,129,106,-38.9,-105.2]],"walk":[[1200,919,125,105,-36.9,-104.2],[1327,919,127,105,-38.9,-104.2],[1456,919,137,105,-50.9,-104.2],[1595,919,140,105,-53.9,-104.2],[1396,1240,138,103,-51.9,-104.2],[1536,1240,138,103,-50.9,-104.2],[1676,1240,137,103,-48.9,-104.2],[1815,1240,135,103,-46.9,-104.2],[1737,919,131,105,-45.9,-104.2],[1870,919,134,105,-50.9,-104.2],[0,1026,141,105,-58.9,-104.2],[143,1026,143,105,-61.9,-104.2],[288,1026,144,105,-61.9,-104.2],[434,1026,142,105,-59.9,-104.2],[578,1026,140,105,-57.9,-104.2],[720,1026,138,105,-55.9,-104.2],[860,1026,132,105,-51.9,-104.2],[994,1026,129,105,-51.9,-104.2],[1125,1026,135,105,-58.9,-104.2],[1262,1026,141,105,-64.9,-104.2],[0,1347,140,103,-63.9,-104.2],[142,1347,139,103,-61.9,-104.2],[283,1347,136,103,-58.9,-104.2],[421,1347,136,103,-57.9,-104.2],[559,1347,132,103,-54.9,-104.2],[1405,1026,130,105,-54.9,-104.2],[1537,1026,137,105,-62.9,-104.2],[1676,1026,143,105,-69.9,-104.2],[1821,1026,143,105,-69.9,-104.2],[0,1133,142,105,-68.9,-104.2],[144,1133,139,105,-65.9,-104.2],[285,1133,137,105,-63.9,-104.2],[424,1133,132,105,-60.9,-104.2],[558,1133,130,105,-60.9,-104.2],[690,1133,136,105,-68.9,-104.2],[828,1133,141,105,-73.9,-104.2],[693,1347,139,103,-71.9,-104.2],[834,1347,138,103,-70.9,-104.2],[974,1347,136,103,-67.9,-104.2],[1112,1347,134,103,-66.9,-104.2],[971,1133,130,105,-64.9,-104.2],[1103,1133,132,105,-68.9,-104.2],[1237,1133,139,105,-76.9,-104.2],[1378,1133,141,105,-79.9,-104.2],[1521,1133,139,105,-76.9,-104.2],[1662,1133,138,105,-75.9,-104.2],[1802,1133,136,105,-73.9,-104.2],[1487,810,133,106,-72.9,-105.2],[619,697,130,109,-70.9,-108.2],[0,697,128,111,-68.9,-110.2],[130,697,127,111,-67.9,-110.2],[259,697,127,111,-67.9,-110.2]],"off":[[1032,1240,134,104,-40.3,-103.1],[1248,1347,136,103,-41.3,-102.1],[1386,1347,138,100,-42.3,-99.1],[1822,1347,141,97,-43.3,-96.1],[694,1452,143,94,-44.3,-93.1],[839,1452,146,90,-46.3,-89.1],[1130,1452,148,88,-48.3,-87.1],[1433,1452,149,85,-49.3,-84.1],[1584,1452,150,83,-50.3,-82.1],[1736,1452,151,82,-51.3,-81.1],[1280,1452,151,88,-52.3,-87.1],[1526,1347,160,100,-53.3,-99.1],[885,572,168,117,-54.3,-116.1],[1796,227,165,150,-56.3,-149.1],[526,227,152,185,-57.3,-184.1],[1087,0,153,210,-60.3,-209.1],[772,0,152,213,-63.3,-212.1],[173,227,168,192,-84.3,-191.1],[159,423,210,145,-131.3,-144.1],[1491,572,245,114,-171.3,-113.1],[635,572,248,118,-179.3,-118.1],[1803,423,231,123,-168.3,-123.1],[727,423,192,140,-134.3,-141.1],[860,227,174,177,-96.3,-183.1],[460,0,158,218,-98.3,-231.1],[620,0,150,214,-100.3,-229.1],[1036,227,199,173,-147.3,-189.1],[412,572,221,119,-191.3,-138.1],[1262,572,227,115,-201.3,-139.1],[1738,572,218,113,-195.3,-140.1],[1062,423,191,131,-171.3,-159.1],[0,423,157,147,-119.3,-176.1],[1396,0,174,207,-123.3,-236.1],[0,0,151,225,-126.3,-256.1],[343,227,181,192,-156.3,-227.1],[0,572,208,123,-205.3,-163.1],[388,697,229,110,-229.3,-154.1],[397,810,221,107,-224.3,-156.1],[210,572,200,123,-205.3,-173.1],[371,423,150,143,-147.3,-192.1],[1730,0,176,200,-150.3,-249.1],[153,0,149,225,-152.3,-275.1],[0,227,171,194,-175.3,-247.1],[1598,423,203,128,-227.3,-185.1],[751,697,223,108,-250.3,-170.1],[0,1240,225,105,-254.3,-171.1],[1055,572,205,116,-238.3,-183.1],[921,423,139,138,-177.3,-206.1],[680,227,178,179,-177.3,-246.1],[304,0,154,221,-181.3,-290.1],[1572,0,156,204,-188.3,-274.1],[523,423,202,141,-245.3,-216.1],[1622,810,222,106,-278.3,-185.1],[1168,1240,226,104,-284.3,-186.1],[620,810,210,107,-272.3,-191.1],[1255,423,163,131,-230.3,-215.1],[1237,227,178,166,-206.3,-249.1],[926,0,159,211,-209.3,-295.1],[1242,0,152,209,-212.3,-295.1],[1596,227,198,152,-265.3,-241.1],[227,1240,219,105,-303.3,-199.1],[448,1240,227,105,-314.3,-202.1],[677,1240,220,105,-310.3,-203.1],[1420,423,176,129,-271.3,-227.1],[1417,227,177,159,-235.3,-256.1]]},"gull":{"stand":[[266,336,126,108,-39.0,-106.6],[394,336,126,108,-39.0,-106.6],[522,336,126,108,-39.0,-106.6],[650,336,126,108,-39.0,-106.6],[778,336,126,108,-39.0,-106.6],[0,447,126,108,-39.0,-106.6],[128,447,126,108,-39.0,-106.6],[256,447,119,108,-32.0,-106.6],[264,667,113,107,-25.0,-105.6],[377,447,112,108,-25.0,-106.6],[491,447,111,108,-25.0,-106.6],[604,447,111,108,-25.0,-106.6],[717,447,111,108,-25.0,-106.6],[830,447,111,108,-25.0,-106.6],[0,557,111,108,-25.0,-106.6],[113,557,111,108,-25.0,-106.6],[226,557,110,108,-25.0,-106.6],[338,557,109,108,-24.0,-106.6],[449,557,109,108,-24.0,-106.6],[786,224,109,109,-24.0,-107.6],[897,224,109,109,-24.0,-107.6],[560,557,109,108,-24.0,-106.6],[671,557,110,108,-24.0,-106.6],[379,667,121,107,-36.0,-105.6],[502,667,124,107,-38.0,-105.6],[628,667,125,107,-38.0,-105.6],[755,667,126,107,-38.0,-105.6],[883,667,126,107,-38.0,-105.6],[0,777,127,107,-38.0,-105.6],[129,777,127,107,-38.0,-105.6],[258,777,127,107,-38.0,-105.6],[387,777,127,107,-38.0,-105.6],[516,777,127,107,-38.0,-105.6],[645,777,129,107,-39.0,-105.6],[776,777,130,107,-39.0,-105.6],[0,886,134,107,-40.0,-105.6],[783,557,132,108,-40.0,-106.6],[0,667,130,108,-40.0,-106.6],[132,667,130,108,-41.0,-106.6],[0,336,131,109,-41.0,-107.6],[133,336,131,109,-41.0,-107.6],[0,0,132,110,-42.0,-108.6],[134,0,131,110,-42.0,-108.6],[267,0,132,110,-42.0,-108.6],[401,0,131,110,-42.0,-108.6],[534,0,132,110,-42.0,-108.6],[668,0,131,110,-42.0,-108.6],[801,0,130,110,-41.0,-108.6],[0,112,129,110,-40.0,-108.6],[131,112,128,110,-39.0,-108.6],[261,112,128,110,-39.0,-108.6],[391,112,128,110,-39.0,-108.6],[521,112,128,110,-39.0,-108.6],[651,112,128,110,-39.0,-108.6],[781,112,128,110,-39.0,-108.6],[0,224,129,110,-39.0,-108.6],[131,224,129,110,-39.0,-108.6],[262,224,129,110,-39.0,-108.6],[393,224,129,110,-39.0,-108.6],[524,224,129,110,-39.0,-108.6],[655,224,129,110,-39.0,-108.6]]},"gullfly":{"fly":[[519,308,122,44,-63.0,-29.0],[643,308,122,44,-63.0,-29.0],[767,308,122,44,-63.0,-29.0],[372,355,123,43,-63.0,-29.0],[891,308,122,44,-62.0,-30.0],[0,355,122,44,-61.0,-30.0],[458,256,123,46,-60.0,-31.0],[583,256,124,46,-60.0,-31.0],[824,256,127,45,-62.0,-30.0],[128,401,129,40,-65.0,-25.0],[392,401,127,37,-69.0,-22.0],[0,308,121,45,-70.0,-21.0],[818,199,113,50,-68.0,-26.0],[709,256,113,46,-63.0,-30.0],[114,256,113,48,-54.0,-34.0],[225,199,109,54,-43.0,-41.0],[123,0,104,66,-37.0,-52.0],[229,0,108,66,-41.0,-52.0],[0,0,121,67,-52.0,-52.0],[0,136,135,61,-66.0,-46.0],[636,355,141,42,-77.0,-27.0],[497,355,137,43,-82.0,-15.0],[137,136,118,61,-79.0,-15.0],[214,69,104,64,-76.0,-18.0],[857,136,105,55,-72.0,-28.0],[229,256,111,47,-62.0,-34.0],[446,199,110,52,-49.0,-39.0],[257,136,104,61,-38.0,-48.0],[709,0,103,65,-38.0,-52.0],[814,0,113,65,-47.0,-52.0],[339,0,131,66,-63.0,-52.0],[558,199,142,52,-76.0,-38.0],[521,401,141,34,-83.0,-18.0],[485,136,128,57,-83.0,-17.0],[472,0,111,66,-80.0,-18.0],[671,69,103,63,-77.0,-23.0],[336,199,108,53,-69.0,-33.0],[0,256,112,50,-57.0,-38.0],[0,199,109,55,-44.0,-43.0],[0,69,103,65,-37.0,-52.0],[105,69,107,65,-41.0,-52.0],[585,0,122,66,-54.0,-52.0],[776,69,139,63,-70.0,-48.0],[779,355,143,41,-80.0,-27.0],[123,308,136,45,-83.0,-17.0],[363,136,120,60,-81.0,-17.0],[320,69,106,64,-78.0,-21.0],[615,136,107,57,-75.0,-27.0],[342,256,114,47,-63.0,-34.0],[702,199,114,51,-52.0,-38.0],[111,199,112,55,-44.0,-42.0],[428,69,116,64,-46.0,-50.0],[546,69,123,64,-53.0,-50.0],[724,136,131,57,-61.0,-42.0],[261,308,133,45,-66.0,-30.0],[259,401,131,40,-69.0,-25.0],[0,401,126,41,-69.0,-25.0],[124,355,123,44,-68.0,-27.0],[249,355,121,44,-66.0,-29.0],[396,308,121,45,-64.0,-30.0]]}};
  // a sheet in a room's light: the colours pulled down to it, then a veil of its fog (kept for the room he is in only)
  const lit = {};
  function sheet(name, mul, fogRGB, k, dull = 0) {
    const im = pic(name + '.webp'); if (!im) return null;
    const key = name + mul + fogRGB + k, L = lit[name]; if (L && L.key === key) return L.c;
    const c = board(im.width, im.height), x = c.getContext('2d');
    x.drawImage(im, 0, 0); if (dull) { x.globalCompositeOperation = 'saturation'; x.globalAlpha = dull; x.fillStyle = '#808080'; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; }
    x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${mul})`; x.fillRect(0, 0, c.width, c.height);
    if (k) { x.globalCompositeOperation = 'source-over'; x.globalAlpha = k; x.fillStyle = `rgb(${fogRGB})`; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    lit[name] = { key, c }; return c;
  }
  function put(g, im, r, x, y, k, flip, a) {
    if (!r) return; const old = g.globalAlpha; g.globalAlpha = old * (a == null ? 1 : a);
    if (flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(im, r[0], r[1], r[2], r[3], r[4] * k, r[5] * k, r[2] * k, r[3] * k); g.restore(); }
    else g.drawImage(im, r[0], r[1], r[2], r[3], x + r[4] * k, y + r[5] * k, r[2] * k, r[3] * k);
    g.globalAlpha = old;
  }

  // ---------------------------------------------------------------- gulls (and whatever else) crossing the sky
  // FX.birds' own terms (a band of sky, how many, how often, their colour and size), drawn with the painted gull: long
  // glides, a few slow beats, each on a path of its own. Black bats and the like keep the old stroke.
  const birds0 = FX.birds;
  // Whatever stands against the sky is in front of them: masts, rigging, lamps, the clock, trees, roofs, window bars. Each
  // painting with birds has the outline of its open sky (art/life/sky_<painting>.webp), and a bird shows through that only.
  // They are drawn into the painting (animBack), so the parallax moves them with it: what a room draws in its anim waits a frame.
  const SKY = { street: 1, cais: 1, boat: 1, carmo_out: 1, carmo_out_night: 1, se_out: 1, se_out_late: 1, se_out_morning: 1, bastos_out: 1, se_cloister: 1, se_cloister_morning: 1, shop: 1 };
  const skyKey = () => { const b = E.curBg(); return SKY[b] ? b : /^lavadouro_tall/.test(b) ? 'lavadouro_tall_smalltowel' : null; };
  const LATER = { cais: null, boat: null, carmo_out: null, shop: null }; let inBack = false;
  let air = null, airX = null;
  function behind(g, m, x, y, fn) { // fn draws round (120, 100) of a small board; only what m leaves open is laid down
    if (!air) { air = board(240, 200); airX = air.getContext('2d'); } const X = Math.round(x) - 120, Y = Math.round(y) - 100;
    airX.globalCompositeOperation = 'source-over'; airX.clearRect(0, 0, 240, 200); fn(airX, x - X, y - Y);
    airX.globalCompositeOperation = 'destination-in'; m(airX, X, Y); g.drawImage(air, X, Y);
  }
  const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const FLY = SHEET.gullfly.fly, GLIDE = 6, B0 = 10, B1 = 57; // (frames 0-8 the glide, 10-57 the beats, back into the glide)
  function wing(t, s) { // which frame at time t: glides of a few seconds, then two or three beats
    const P = 6.2 + 3 * hash(s + 3), q = (((t + 20 * hash(s)) % P) + P) % P, beats = (B1 - B0) / 14;
    return q < beats ? B0 + Math.floor(q * 14) : [0, 1, 2, 3, 4, 3, 2, 1][Math.floor((q - beats) * 3) % 8];
  }
  const inks = {};
  function ink(rgb) { // the sheet as one flat tone of the far sky, its own light and dark just showing
    if (inks[rgb]) return inks[rgb]; const im = pic('gullfly.webp'); if (!im) return null;
    const c = board(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.72; x.fillStyle = `rgb(${rgb})`; x.fillRect(0, 0, c.width, c.height);
    const ks = Object.keys(inks); if (ks.length > 1) delete inks[ks[0]]; return (inks[rgb] = c);
  }
  let bats = null, batsX = null;
  FX.birds = function (g, t, opts) {
    const id = E.room && Object.keys(LATER).find(k => ROOMS[k] === E.room); if (id && !inBack) { LATER[id] = { off: t - E.time, opts, at: E.time }; return; }
    if (E.room === ROOMS.se_tower) return; // (it crossed the loft in front of the bells)
    const key = skyKey(), m0 = key && pic('sky_' + key + '.webp'); if (key && !m0) return;
    const m = /rgba?\((\d+), ?(\d+), ?(\d+)(?:, ?([\d.]+))?\)/.exec((opts || {}).color || ''); if (!m || +m[1] + +m[2] + +m[3] < 60) {
      if (!m0) return birds0.call(this, g, t, opts);
      if (!bats) { bats = board(W, 330); batsX = bats.getContext('2d'); } batsX.globalCompositeOperation = 'source-over'; batsX.clearRect(0, 0, W, 330); birds0.call(this, batsX, t, opts);
      batsX.globalCompositeOperation = 'destination-in'; batsX.drawImage(m0, 0, 0); g.drawImage(bats, 0, 0); return;
    }
    const im = ink(`${m[1]},${m[2]},${m[3]}`); if (!im) return; if (calm()) return;
    const { y0 = 40, y1 = 200, n = 3, period = 26, size = 7, x0 = -60, x1 = W + 60 } = opts, L = x1 - x0 + 120;
    const P = period * 1.6, cyc = Math.floor(t / P), h = i => hash(cyc * 7.3 + i * 3.1 + y0); if (h(9) < 0.3) return; // an empty sky some of the time
    const dir = h(1) < 0.5 ? -1 : 1, a = Math.min(1, (m[4] == null ? 1 : +m[4]) * 1.15);
    for (let i = 0; i < n; i++) {
      const go = 0.18 * h(20 + i) + 0.1 * i, q = (t / P % 1 - go) / (0.62 + 0.12 * h(30 + i)); if (q <= 0 || q >= 1 || (i && h(50 + i) < 0.35)) continue;
      const x = dir > 0 ? x0 - 60 + L * q : x1 + 60 - L * q, y = y0 + (y1 - y0) * (0.15 + 0.6 * h(40 + i)) + 14 * Math.sin(q * 4.4 + 6 * h(60 + i)) + 4 * Math.sin(t * 0.9 + i * 2) - 26 * (h(70 + i) - 0.5) * q;
      const one = (c, X, Y) => put(c, im, FLY[wing(t, cyc * 5 + i * 17)], X, Y, size * (0.8 + 0.45 * h(80 + i)) * 3.3 / 120, dir > 0, a);
      if (m0) behind(g, (c, X, Y) => c.drawImage(m0, -X, -Y), x, y, one); else one(g, x, y);
    }
  };

  // ---------------------------------------------------------------- the two gulls on the bollards of the quay
  // The same birds as painted, on the same spots: a clean piece of the painting goes over each and the moving one stands there.
  // They look round at whoever is about, look away, shake their wings into place; most of the time nothing.
  const GS = SHEET.gull.stand;
  const perch = (o) => Object.assign({ i: 0, t: 0, act: null, next: rand(2, 6), last: null, mix: 0, clock: -1 }, o);
  const GULLS = [perch({ patch: ['p_gull1.webp', 673, 442, 84, 66], x: 702.5, y: 500, k: 0.525 }), perch({ patch: ['p_gull2.webp', 526, 402, 56, 48], x: 546.5, y: 442, k: 0.345, next: rand(7, 14) })];
  // the clip: 0-27 a look at you and back (12-20 is the look, held as long as he likes), 28-60 the wings shaken and settled
  function gullTick(b, t) {
    if (b.clock === t) return; let dt = b.clock < 0 ? 0 : clamp(t - b.clock, 0, 0.1); b.clock = t; if (calm()) dt = 0;
    b.t += dt; b.mix = Math.max(0, b.mix - dt * 3.5);
    const to = i => { if (Math.abs(i - b.i) > 3) { b.last = b.i; b.mix = 1; } b.i = i; };
    if (!b.act) { if (b.t > b.next) { b.act = Math.random() < 0.72 ? 'look' : 'shake'; b.t = 0; b.hold = rand(0.4, 3.2); b.rate = rand(9, 12); } return; }
    if (b.act === 'look') { const a = 5 + b.t * b.rate, h = b.hold * b.rate; to(a < 15 ? Math.floor(a) : a < 15 + h ? 15 + Math.floor((a - 15) * 0.3) % 3 : Math.min(28, Math.floor(a - h + 3))); if (b.i >= 28) end(); }
    else { to(Math.min(60, 28 + Math.floor(b.t * 11))); if (b.i >= 60) end(); }
    function end() { b.act = null; b.t = 0; b.next = Math.random() < 0.2 ? rand(0.8, 2) : rand(4, 15); if (Math.random() < 0.8) to(0); else b.t = -2; }
  }
  function gullDraw(g, b, t) {
    const im = sheet('gull', '160,154,150', '90,92,104', 0.03), p = pic(b.patch[0]); if (!im || !p) return;
    gullTick(b, t); g.drawImage(p, b.patch[1], b.patch[2], b.patch[3], b.patch[4]);
    put(g, im, GS[b.i], b.x, b.y, b.k); if (b.mix > 0 && b.last != null) put(g, im, GS[b.last], b.x, b.y, b.k, false, b.mix);
  }

  // ---------------------------------------------------------------- their sounds (recordings the rooms' ambience already uses;
  // here they come from the bird one sees, at its place: the clatter of going up, a coo, the passing gull's cry)
  const heard = {};
  function hear(name, x, vol, gap) { // (never twice within `gap` seconds)
    const t = E.time, was = heard[name]; if (!window.Sound || !Sound.sfxAt || (was != null && t >= was && t - was < gap)) return;
    heard[name] = t; Sound.sfxAt(name, x, vol);
  }
  // ---------------------------------------------------------------- pigeons
  const PK = SHEET.pigeon.peck, WK = SHEET.pigeon.walk, UP = SHEET.pigeon.off;
  const STEP = -31; // sheet px a walk clip carries it forward (to the left)
  class Pigeon {
    constructor(o) { Object.assign(this, { x: 0, y: 0, k: 0.4, flip: false, lo: 0, hi: W, stay: false, shy: 150 }, o); this.i = 0; this.set = PK; this.mix = 0; this.act = null; this.t = 0; this.next = rand(0.3, 4); this.clock = -1; this.gone = false; this.pace = rand(0.9, 1.12); }
    to(set, i) { if (set !== this.set || Math.abs(i - this.i) > 4) { this.was = [this.set, this.i, this.x]; this.mix = 1; } this.set = set; this.i = i; }
    rest() { this.act = null; this.t = 0; this.next = Math.random() < 0.45 ? rand(0.2, 1) : rand(2, 7); }
    choose() {
      const r = Math.random(), d = (this.flip ? -1 : 1) * STEP * this.k, room = this.x + d > this.lo && this.x + d < this.hi && !flock.some(o => o !== this && Math.abs(o.x - this.x - d) < 130 * this.k);
      this.act = this.stay ? (r < 0.8 ? 'look' : 'peck') : r < 0.3 && room ? 'walk' : r < 0.55 ? 'look' : 'peck';
      this.t = 0; if (this.act === 'look' && Math.random() < 0.35 && !E.dialogResolve) hear('pigeons', this.x, 0.28, 22); this.again = Math.random() < 0.45 ? 1 + (Math.random() < 0.3) : 0;
    }
    scare(d) { if (this.act !== 'off' && !this.scared) { this.scared = true; this.wait = d; } }
    tick(t) {
      const dt = this.clock < 0 ? 0 : clamp(t - this.clock, 0, 0.1); this.clock = t; this.t += dt; this.mix = Math.max(0, this.mix - dt * 8);
      if (this.scared && this.act !== 'off' && (this.wait -= dt) <= 0) { this.act = 'off'; this.t = 0; way(this); hear('pigeon_wings', this.x, 0.45, 0.1); this.vx = 0; this.vy = 0; this.fx = 0; this.fy = 0; }
      if (this.act === 'off') return this.fly(dt);
      if (!this.act) { if (this.t > this.next) this.choose(); return; }
      const f = this.t * 12 * this.pace;
      if (this.act === 'look') { const i = Math.floor(f); this.to(PK, i < 17 ? i : Math.max(0, 34 - i)); if (i >= 34) this.rest(); }
      else if (this.act === 'peck') { // down, a few pecks (again if there was something), up
        let i = 18 + Math.floor(f); while (i > 47 && this.again > 0) { this.again--; this.t -= 20 / 12 / this.pace; i -= 20; }
        this.to(PK, Math.min(60, i)); if (i >= 60) this.rest();
      } else { const i = Math.floor(f); this.to(WK, Math.min(51, i)); if (i >= 51) { this.x += (this.flip ? -1 : 1) * STEP * this.k; this.was = null; this.mix = 0; this.set = PK; this.i = 0; this.was = [WK, 51, this.x - (this.flip ? -1 : 1) * STEP * this.k]; this.mix = 1; this.rest(); } }
    }
    fly(dt) { // up in a clatter: the filmed spring, then the same wing-beat over and over, faster and higher, out of the picture
      const f = this.t * 46; let i = Math.floor(f), n = 0; if (i > 40) { n = Math.floor((i - 33) / 8); i = 33 + (i - 33) % 8; }
      this.set = UP; this.i = i; this.mix = 0; this.cyc = n;
      if (f > 14) { this.vx = Math.min(1, this.vx + dt * 1.1); this.fx += dt * this.vx * 190 * (this.lean == null ? 1 : this.lean); this.fy -= dt * this.vx * 210; }
      const y = this.y + this.fy + (-19 * n - 40) * this.k, x = this.at(); if (y < -90 || x < -120 || x > W + 120 || this.t > 9) this.gone = true;
    }
    at() { return this.act === 'off' ? this.x + (this.flip ? 1 : -1) * (this.fx + 26 * (this.lean == null ? 1 : this.lean) * (this.cyc || 0) * this.k) : this.x; }
    draw(g, im, wet) {
      if (this.gone) return; const up = this.act === 'off', k = this.k, r = this.set[this.i]; if (!r) return;
      const x = this.at(), y = up ? this.y + (this.fy || 0) - 19 * (this.cyc || 0) * k : this.y;
      const low = up ? clamp(1 - (this.y - y - (r[5] + r[3]) * k) / (60 * k), 0, 1) : 1;
      if (!this.stay && low > 0) { // its shade on the ground, and on wet stone the bird again, faint, upside down
        const bx = x + (this.flip ? 1 : -1) * 4 * k; g.save(); g.globalAlpha = 0.6 * low; g.translate(bx, this.y - 1.2 * k); g.scale(1, 0.2); g.fillStyle = SHADE(g); g.beginPath(); g.arc(0, 0, 40 * k, 0, 7); g.scale(k, k); g.fill(); g.restore();
        if (wet && !up) { g.save(); g.translate(0, this.y); g.scale(1, -0.55); put(g, im, r, x, 0, k, this.flip, wet); g.restore(); }
      }
      if (this.mix > 0 && this.was) put(g, im, this.was[0][this.was[1]], this.was[2], this.y, k, this.flip, 1);
      put(g, im, r, x, y, k, this.flip, this.mix > 0 && this.was ? 1 - this.mix * 0.9 : 1);
    }
  }
  let shade = null; const SHADE = g => shade || (shade = (() => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 40); q.addColorStop(0, 'rgba(12,12,16,0.9)'); q.addColorStop(0.5, 'rgba(12,12,16,0.5)'); q.addColorStop(1, 'rgba(12,12,16,0)'); return q; })());

  // where they are to be found, by day and in the open: spots [x, y, from x, to x] behind the line where people walk
  const tall = y => { const [y0, h0, y1, h1] = E.room.scale || [560, 300, 716, 400]; return h0 + (h1 - h0) * (y - y0) / (y1 - y0); }; // Alan's height there
  const FLOCK = {
    street: { when: () => !night(), chance: 0.75, n: [2, 3], mul: '200,188,164', veil: ['190,184,168', 0.12], wet: 0.05, spots: [[606, 541, 570, 640], [668, 552, 640, 706], [742, 549, 716, 790], [806, 566, 770, 840]] },
    se_out: { when: () => (F().ch || 1) < 3 || F().thursday, chance: 0.85, n: [2, 4], mul: () => F().thursday ? '255,236,206' : '210,208,196', veil: () => ['206,208,200', F().thursday ? 0 : 0.2], wet: 0.13, spots: [[985, 558, 940, 1010], [1052, 562, 1020, 1090], [1120, 566, 1096, 1160], [1196, 571, 1170, 1230]] },
    carmo_out: { when: () => !night(), chance: 0.8, n: [2, 3], mul: '196,184,206', veil: ['196,186,206', 0.2], wet: 0.14, spots: [[470, 551, 430, 500], [520, 556, 500, 548], [610, 552, 592, 660], [440, 558, 408, 460]] },
    bastos_out: { when: () => true, chance: 0.8, n: [1, 3], mul: '214,216,214', veil: ['226,228,230', 0.24], wet: 0.14, spots: [[1010, 552, 960, 1040], [1090, 556, 1060, 1130], [1200, 552, 1160, 1240]] },
    convent: { when: () => true, chance: 0.7, n: [1, 3], mul: () => F().dawn ? '255,226,190' : '200,188,186', veil: ['206,196,212', 0.12], wet: 0, spots: [[560, 541, 520, 590], [640, 536, 610, 676], [724, 545, 690, 760]] },
    se_tower: { when: () => true, tower: true },
  };
  const val = v => typeof v === 'function' ? v() : v;
  // the tower's: two of the painted pigeons on the beams, awake (they were there first, and nothing scares them)
  const LOFT = [new Pigeon({ x: 853, y: 102.5, k: 0.505, stay: true }), new Pigeon({ x: 1140, y: 212, k: 0.47, stay: true, next: 5 })];
  let flock = [], here = null, came = 0;
  const live = {}; // rooms with something of ours in them
  function arrive(id, t) { // he has just come in: who is there this time
    here = id; came = t; flock = []; for (const k in lit) if (k !== 'gull') delete lit[k];
    const c = FLOCK[id]; if (!c || c.tower || !c.when() || calm() || Math.random() > c.chance) return;
    const spots = c.spots.slice().sort(() => Math.random() - 0.5), n = Math.round(rand(c.n[0] - 0.4, c.n[1] + 0.4)), px = E.player.x;
    for (const [x, y, lo, hi] of spots.slice(0, n)) { if (Math.abs(x - px) < 130 && E.player.y < y + 60) continue; const X = clamp(x + rand(-14, 14), lo, hi); if (flock.some(o => Math.abs(o.x - X) < 50)) continue; flock.push(new Pigeon({ x: X, y: y + rand(-2, 2), lo, hi, k: 0.165 * tall(y) / 105 * rand(0.94, 1.06), flip: Math.random() < 0.5 })); }
    flock.sort((a, b) => a.y - b.y);
  }
  // going up they pass behind what stands nearer than the spot they rose from (the depth map says what does)
  let near = null, nearKey = null;
  function nearer(b) {
    const dn = E.room.depth, d = dn && E.IMG['depth:' + dn]; if (!d) return null;
    const c0 = near || (near = board(640, 360)), key = dn + '|' + Math.round(b.y / 12); if (nearKey === key) return c0; nearKey = key;
    const x = c0.getContext('2d', { willReadFrequently: true }); x.globalCompositeOperation = 'copy'; x.drawImage(d, 0, 0, 640, 360); x.globalCompositeOperation = 'source-over';
    const I = x.getImageData(0, 0, 640, 360), D = I.data, f = D[(Math.min(359, Math.round(b.y / 2)) * 640 + Math.round(clamp(b.x, 0, W - 2) / 2)) * 4] / 255;
    for (let i = 0; i < D.length; i += 4) D[i + 3] = 255 * (1 - clamp((D[i] / 255 - f - 0.05) / 0.05, 0, 1)); x.putImageData(I, 0, 0); return c0;
  }
  function pigeons(g, id, t) {
    const c = FLOCK[id]; if (!flock.length) return; const im = sheet('pigeon', val(c.mul), ...val(c.veil), 0.5); if (!im) return;
    const p = E.player, walking = p.visible && p.walking && !E.dialogResolve, PX = window.Parallax, px = PX && PX.active && E.room.depth;
    for (const b of flock) {
      if (b.gone) continue;
      if (walking && t - came > 0.8 && Math.hypot(p.x - b.x, (p.y - b.y) * 1.6) < tall(b.y) * 0.5 + 30 * b.pace) { b.scare(0); for (const o of flock) if (o !== b && Math.abs(o.x - b.x) < 160) o.scare(rand(0.12, 0.6)); }
      b.tick(t);
      if (px) { const a = PX.at(b.x, b.y), q = PX.unzoom(a[0], a[1]); g.save(); g.translate(q[0] - b.x, q[1] - b.y); rise(g, b, im, c.wet); g.restore(); } // (it stands on the stones, so it slides with them)
      else rise(g, b, im, c.wet);
    }
    if (flock.every(b => b.gone)) { flock = []; delete lit.pigeon; }
  }
  // the way out: behind a post or a corner on the way up is fine, but the last of the flight has to be in the open, so a bird is
  // seen leaving by the edge of the picture and never melts into a wall. It keeps its heading if it can, going up steeper;
  // else it turns
  function way(b) {
    b.lean = 1; const m = nearer(b); if (!m) return; const D = m.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 640, 360).data;
    const seen = (x, y) => D[(clamp(Math.round(y / 2), 0, 359) * 640 + clamp(Math.round(x / 2), 0, 639)) * 4 + 3] / 255;
    const cost = (flip, lean) => { let hid = 0, n = 0, end = 1; for (let u = 0.12; u <= 1; u += 0.04) { const y = b.y * (1 - u) - 30 * b.k, x = b.x + (flip ? 1 : -1) * b.y * u * 0.95 * lean; if (x < 0 || x > W) break; const s = Math.min(seen(x, y), seen(x - 30 * b.k, y), seen(x + 30 * b.k, y)); hid += 1 - s; n++; end = Math.min(u > 0.5 ? end : 1, s); } return (n ? hid / n : 1) + (1 - end) * 3; };
    let best = 9; for (const [f, l, p] of [[b.flip, 1, 0], [b.flip, 0.6, 0.05], [b.flip, 0.3, 0.1], [!b.flip, 1, 0.2], [!b.flip, 0.6, 0.25], [!b.flip, 0.3, 0.3], [b.flip, 0.08, 0.3]]) { const c = cost(f, l) + p; if (c < best - 0.01) { best = c; b.lean = l; b.to2 = f; } }
    b.flip = b.to2;
  }
  function rise(g, b, im, wet) {
    const m = b.act === 'off' && b.fy < -4 && nearer(b); if (!m) return b.draw(g, im, wet);
    const x = b.at(), y = b.y + b.fy - 19 * (b.cyc || 0) * b.k - 40 * b.k; behind(g, (c, X, Y) => c.drawImage(m, -X, -Y, W, H), x, y, (c, X, Y) => { c.save(); c.translate(X - x, Y - y); b.draw(c, im, 0); c.restore(); });
  }
  function loft(g, t) {
    const im = sheet('pigeon', '134,126,128', '40,42,52', 0.06, 0.55); if (!im) return;
    LOFT.forEach((b, i) => { const p = pic(i ? 'p_tower2.webp' : 'p_tower1.webp'); if (!p) return; if (i) g.drawImage(p, 1119, 157, 60, 63); else g.drawImage(p, 826, 46, 81, 66); if (!calm()) b.tick(t); b.draw(g, im, 0); });
  }

  // ---------------------------------------------------------------- a gull close by, now and then, over the river
  const PASS = { cais: [150, 330, 0.62], boat: [60, 250, 0.7], bastos_out: [60, 190, 0.4] }; let over = null, overNext = 0;
  function passing(g, id, t) {
    const c = PASS[id]; if (!c || calm()) return;
    if (!over) { if (!overNext || t < overNext - 400) overNext = t + rand(6, 26); if (t < overNext) return; const d = Math.random() < 0.5 ? -1 : 1; over = { t0: t, d, y: rand(c[0], c[1]), k: c[2] * rand(0.75, 1.15), v: rand(120, 165), s: rand(0, 99), dip: rand(-70, 40), cry: Math.random() < 0.7 ? rand(0.2, 0.55) : 9 }; }
    const q = (t - over.t0) * over.v, x = over.d > 0 ? -110 + q : W + 110 - q, u = q / (W + 220); if (u > 1 || u < 0) { over = null; overNext = t + rand(38, 110); return; }
    const im = ink(id === 'bastos_out' ? '206,210,214' : '158,162,174'); if (!im) return;
    if (u > over.cry) { over.cry = 9; if (!E.dialogResolve) hear('gulls', x, id === 'bastos_out' ? 0.22 : 0.34, 20); }
    const m = skyKey() && pic('sky_' + skyKey() + '.webp'); if (!m) return;
    const y = over.y + over.dip * Math.sin(u * 3.1) + 7 * Math.sin(t * 0.8 + over.s);
    behind(g, (c, X, Y) => c.drawImage(m, -X, -Y), x, y, (c, X, Y) => put(c, im, FLY[wing(t, over.s)], X, Y, over.k, over.d > 0, 0.85));
  }

  // ---------------------------------------------------------------- the washhouse tap: it runs, and its rings cross the tank
  // (only while the painting has it running: it is dry once Alan has had his bath)
  let ringNext = 0;
  function tap(g, t) {
    const dt = clamp(t - ringAt, 0, 0.1); ringAt = t; for (const r of rings) if (r[2] >= 0 && (r[2] += dt) > 3) r[2] = -1;
    if (E.curBg() !== 'lavadouro_tall_smalltowel' || calm()) return;
    if (t > ringNext || t < ringNext - 9) { const r = rings[0][2] < 0 || rings[0][2] > rings[1][2] ? rings[0] : rings[1]; r[0] = 1172; r[1] = 445; r[2] = 0; ringNext = t + rand(0.7, 1.9); }
    g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round'; g.lineWidth = 1; // the light slipping down the stream
    for (let i = 0; i < 4; i++) { const q = (t * (1.5 + 0.23 * i) + hash(i) * 3) % 1, y = 423 + 22 * q * (0.6 + 0.4 * q), x = 1178 - 2.6 * q + 2.2 * (hash(i + 9) - 0.5) + 0.5 * Math.sin(t * 7 + i); g.strokeStyle = `rgba(205,222,226,${0.34 * Math.sin(Math.PI * q)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.25, Math.min(447, y + 4 + 3 * q)); g.stroke(); }
    g.restore();
  }

  // ---------------------------------------------------------------- put into the rooms
  const wrap = (id, hook, fn, before) => { const r = ROOMS[id]; if (!r) return; const old = r[hook]; live[id] = 1; r[hook] = function (g, t) { if (before) fn(g, t); if (old) old.call(r, g, t); if (!before) fn(g, t); }; };
  for (const id in FOG) wrap(id, 'animBack', (g, t) => fog(g, id, t));
  for (const id in FLOCK) if (!FLOCK[id].tower) wrap(id, 'anim', (g, t) => pigeons(g, id, t), id === 'street' || id === 'se_out'); // (under the tram that goes by in front of them)
  for (const id in PASS) wrap(id, 'animBack', (g, t) => passing(g, id, t));
  for (const id in LATER) wrap(id, 'animBack', (g, t) => { const b = LATER[id]; if (!b || Math.abs(t - b.at) > 0.5) return; inBack = true; try { FX.birds(g, t + b.off, b.opts); } finally { inBack = false; } });
  wrap('se_tower', 'animBack', (g, t) => loft(g, t));
  // the quay: the gulls stand on bollards that are painted again over whoever walks behind them, so they are drawn there too
  wrap('cais', 'animBack', (g, t) => { for (const b of GULLS) gullDraw(g, b, t); });
  for (const o of ROOMS.cais.occluders) { const i = o.y === 628 ? 0 : o.y === 522 ? 1 : -1; if (i >= 0) o.draw = (g, t) => gullDraw(g, GULLS[i], t); }
  // the washhouse: the basins and the tank are painted again over whoever stands behind them, so the water goes there too
  for (const o of ROOMS.lavadouro.occluders) { const d = o.draw; o.draw = (g, t) => { if (d) d(g, t); water(g, 'lavadouro', t); }; }
  wrap('lavadouro', 'animBack', (g, t) => { if (S.seaOn('lavadouro')) tap(g, t); });
  // what stands in front of people (lamp posts, fountains) is painted again after them: the fog in front of it goes on that too,
  // or its outline would show as a hole in the fog. (A getter: with nothing to lay there the engine keeps its ready-made patch.)
  // Cutting a patch afresh every frame costs, so only those the fog does lie on (a fair part of the outline is far off), and
  // only while there is somebody they could hide: with nobody near, the painting under them already shows the same thing.
  const inside = (P, x, y) => { let c = false; for (const p of P) for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  function foggy(o, id) { // (worked out once, when the depth map is there)
    if (o.lifeFog != null) return o.lifeFog; const PX = window.Parallax, c = FOG[id](); if (!c || !PX || !PX.active || E.room !== ROOMS[id]) return false;
    const P = o.polys || [o.poly], xs = P.flat().map(p => p[0]), ys = P.flat().map(p => p[1]), b = o.lifeBox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; let n = 0, f = 0;
    for (let y = b[1]; y < b[3]; y += 4) for (let x = b[0]; x < b[2]; x += 3) if (x > (c.left || 0) * W + 60 && inside(P, x, y)) { n++; if (1 - PX.depthAt(x, y) > c.far[0] + 0.06) f++; }
    o.lifePart = n ? f / n : 0; return (o.lifeFog = o.lifePart > 0.12);
  }
  function hides(o) { // anybody whose figure (or a bird of ours) could be behind it
    const b = o.lifeBox, near = (x, y, h) => y < o.y + 40 && x + h * 0.6 > b[0] && x - h * 0.6 < b[2] && y - h * 1.2 < b[3] && y > b[1];
    if (E.player.visible && near(E.player.x, E.player.y, tall(E.player.y))) return true;
    for (const a of E.npcs) if (a.visible && near(a.x, a.y, tall(a.y))) return true;
    for (const q of flock) if (!q.gone && near(q.at(), q.y + (q.fy || 0), 90)) return true;
    return !!over;
  }
  for (const id in FOG) for (const o of ROOMS[id].occluders || []) {
    const old = Object.getOwnPropertyDescriptor(o, 'draw'), was = () => old && (old.get ? old.get.call(o) : old.value), when = o.when;
    const both = (g, t) => { fog(g, id, t); const d = was(); if (d) d(g, t); };
    const on = () => full() && !dead && FOG[id]() && foggy(o, id);
    Object.defineProperty(o, 'draw', { configurable: true, enumerable: true, get: () => on() ? both : was() });
    o.when = () => (!when || when()) && (!on() || !!was() || hides(o));
  }
  // the map: the river by night as by day (its old light is for when there is none of this)
  { const r = ROOMS.map, old = r.anim, none = () => {}; r.anim = function (g, t) { const w = FX.water; if (night() && water(g, 'map', t)) FX.water = none; try { old.call(r, g, t); } finally { FX.water = w; } }; }
  // who is there changes when he comes into a room, not while he stands in it
  const go = window.Game.goRoom;
  const look = id => { if (here !== id) { arrive(id, E.time); over = null; overNext = E.time + rand(5, 22); } };
  for (const id in ROOMS) { const r = ROOMS[id], old = live[id] && r.anim; if (old) r.anim = function (g, t) { if (S.lifeSeen !== r || t < seenT || t - seenT > 1) { here = null; } S.lifeSeen = r; seenT = t; look(id); old.call(r, g, t); }; }
  let seenT = -9;
  S.life = { get flock() { return flock; }, set flock(v) { flock = v; }, Pigeon, GULLS, LOFT, rings, WATER, FOG, reach, arrive, fog, water, pigeons, passing, gullDraw, fly(s) { overNext = E.time + (s || 0); over = null; } }; // (for tests)
})();
