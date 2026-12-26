// The Drowned Bell — mesh warp: a painted frame drawn through a fine grid whose vertices
// can be displaced, so a single painting can breathe, sway, nod and bob smoothly (GPU, WebGL).
// Warp.draw() returns false when WebGL is unavailable and the caller draws the frame flat.
window.Warp = (function () {
  const COLS = 10, ROWS = 26;
  let cv = null, gl = null, prog = null, pbuf, tbuf, tex, uRes, grids = {}, ready = false, failed = false;
  let pos = null, uv = null, U = {};
  let small = null, blurX = null, blurY = null, qbuf = null, scr1 = null, scr2 = null, shared = null; // the figure's shape (SHAPE below)
  // Lighting for painted figures: a surface direction is read off the silhouette, softened (the slope of the outline
  // blurred at two sizes, SHAPE below: the narrow one rounds the edges off, the wide one the whole body), then each
  // light shades the side facing it in its own colour, catches the rim when it's behind, and the room colour and fog
  // finish it. Nothing here may have a step in it: every step shows on the figure as a line following its outline.
  const HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const FS = HP + [
    'varying vec2 v;uniform sampler2D s,uN;',
    'uniform float uLit,uKeySide,uFeet,uFig;uniform vec2 uTex;uniform vec4 uShape;uniform vec3 uAmb;uniform vec4 uFog,uKey;',
    'uniform vec4 uLP[4];uniform vec3 uLC[4];',
    'float pos(float x){return 0.5*(x+sqrt(x*x+0.04));}', // max(0, x) without the corner
    // a light catching the surface: in its colour, stronger on what is painted light than on what is painted dark
    'vec3 caught(vec3 c,vec3 l){return l*min(vec3(1.0),0.55+0.9*c);}',
    'void main(){vec4 c=texture2D(s,v);',
    ' if(uLit<0.5||c.a<0.004){gl_FragColor=c;return;}',
    ' vec3 col=c.rgb/c.a;vec2 p=v*uTex;',
    ' vec4 e=(texture2D(uN,p*uShape.xy+uShape.zw)-0.502)*2.0;vec2 g=e.xy*0.5+e.zw*0.5;',
    ' vec3 N=normalize(vec3(-g*1.6,0.6));',
    ' float ao=1.0-0.13*smoothstep(uFeet-uFig*0.25,uFeet,p.y);',
    ' vec3 lit=col*uAmb*(0.92+0.14*N.z)*ao;',
    ' vec2 nd=N.xy/(length(N.xy)+0.08);float edge=pow(clamp(1.0-N.z,0.0,1.0),1.1);',
    ' for(int i=0;i<4;i++){float I=uLP[i].z;if(I<=0.0)continue;vec2 d=(uLP[i].xy-p)/uFig;', // (in figure heights)
    '  vec3 Ld=normalize(vec3(d,length(d)*0.5+0.25));float lam=pos(dot(N,Ld))*0.62+0.38;',
    '  lit+=col*uLC[i]*I*lam*ao;',
    '  float rim=edge*pos(dot(nd,d/sqrt(dot(d,d)+0.02)));', // (a light in front of the figure has no side: no seam round it)
    '  lit=mix(lit,caught(col,uLC[i]/max(0.001,max(uLC[i].r,max(uLC[i].g,uLC[i].b)))),clamp(uLP[i].w*(rim*1.25+0.06),0.0,0.6));}',
    ' if(uKey.a>0.0)lit=mix(lit,caught(col,uKey.rgb),uKey.a*(edge*pos(nd.x*uKeySide)*1.2+0.08));',
    ' lit=mix(lit,uFog.rgb,uFog.a);',
    ' gl_FragColor=vec4(clamp(lit,0.0,1.0)*c.a,c.a);}',
  ].join('');
  // SHAPE: the outline made small (a cell is 1/120 of the figure's height), then blurred at two sizes, across and down;
  // what is kept is its slope, across and down, at each size (1 on a straight edge, fading to 0 into the body). Read
  // smoothed. (It was four single readings of the outline at two fixed distances: a straight edge gave two flat bands
  // with a hard line where each ended, a second and third outline inside the figure, over the face and down the clothes.)
  const CELL = 1 / 120, PADC = 2, S1 = 2.2, S2 = 6.5;
  const SMALL = HP + 'varying vec2 v;uniform sampler2D s;uniform vec2 uT,uN,uS;uniform float uC;void main(){' + // uT texture px, uN cells, uS picture px
    'vec2 p=(v*uN-' + PADC + '.0)*uC;float a=0.0;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 q=p+(vec2(float(i),float(j))-1.5)*0.25*uC;' +
    'vec2 k=step(vec2(0.0),q)*step(q,uS);a+=texture2D(s,q/uT).a*k.x*k.y;}gl_FragColor=vec4(a/16.0);}';
  // (one line per reading, its weights worked out here: no exp() on the GPU)
  const BLUR = (() => {
    const f = n => n.toFixed(5), T = []; let w1 = 0, w2 = 0, d1 = 0, d2 = 0;
    for (let i = -6; i <= 6; i++) { const a = i * 0.9, b = i * 2.7, x = Math.exp(-a * a / (2 * S1 * S1)), y = Math.exp(-b * b / (2 * S2 * S2)); T.push([a, b, x, y]); w1 += x; w2 += y; d1 += x * Math.abs(a) / 2; d2 += y * Math.abs(b) / 2; }
    const pass = down => T.map(([a, b, x, y]) => `a=texture2D(s,v+uD*${f(a)});b=texture2D(s,v+uD*${f(b)});` + (down
      ? `o+=vec4((a.y-0.502)*${f(x / w1)},a.x*${f(x * a / d1)},(b.w-0.502)*${f(y / w2)},b.z*${f(y * b / d2)});`   // -> slope across, slope down, at each size
      : `o+=vec4(a.a*${f(x / w1)},a.a*${f(x * a / d1)},b.a*${f(y / w2)},b.a*${f(y * b / d2)});`)).join('');       // the outline -> blurred, slope, at each size
    const src = down => HP + 'varying vec2 v;uniform sampler2D s;uniform vec2 uD;void main(){vec4 o=vec4(0.0),a,b;' + pass(down) + (down
      ? 'gl_FragColor=vec4(o.x,o.y*0.5,o.z,o.w*0.5)+0.502;}' : 'gl_FragColor=vec4(o.x,o.y*0.5+0.502,o.z,o.w*0.5+0.502);}');
    return [src(false), src(true)];
  })();
  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  // a lost GL context is dropped and the next draw builds a fresh one (meanwhile the figures are drawn flat); a device
  // that keeps losing it stays flat
  let losses = 0;
  function lost(e) {
    e.preventDefault();
    if (e.target !== cv) return;
    ready = false; gl = null; cv = null; texVer = null; held.clear(); // (the kept textures went with the context)
    if (++losses >= 3) { failed = true; console.warn('Warp disabled: the GL context keeps being lost'); }
  }
  function init() {
    if (ready && gl.isContextLost()) return false;
    if (ready || failed) return ready;
    try {
      cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024;
      cv.addEventListener('webglcontextlost', lost);
      gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: false, depth: false, stencil: false });
      if (!gl) throw new Error('no webgl');
      const link = (vs, fs) => {
        const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
        gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
        return p;
      };
      const QUAD = 'attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}';
      const loc = (p, ...n) => Object.assign({ p }, ...n.map(k => ({ [k]: gl.getUniformLocation(p, k) })));
      small = loc(link(QUAD, SMALL), 'uT', 'uN', 'uS', 'uC'); blurX = loc(link(QUAD, BLUR[0]), 'uD'); blurY = loc(link(QUAD, BLUR[1]), 'uD');
      qbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qbuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      scr1 = null; scr2 = null; shared = null;
      prog = link('attribute vec2 p;attribute vec2 t;uniform vec2 r;varying vec2 v;void main(){v=t;gl_Position=vec4(p.x/r.x*2.0-1.0,1.0-p.y/r.y*2.0,0.0,1.0);}', FS);
      gl.useProgram(prog);
      uRes = gl.getUniformLocation(prog, 'r');
      for (const n of ['uLit', 'uN', 'uShape', 'uKeySide', 'uFeet', 'uFig', 'uTex', 'uAmb', 'uFog', 'uKey', 'uLP', 'uLC']) U[n] = gl.getUniformLocation(prog, n);
      gl.uniform1i(U.uN, 1);
      pbuf = gl.createBuffer(); tbuf = gl.createBuffer(); grids = {};
      const lp = gl.getAttribLocation(prog, 'p'), lt = gl.getAttribLocation(prog, 't');
      gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, tbuf); gl.enableVertexAttribArray(lt); gl.vertexAttribPointer(lt, 2, gl.FLOAT, false, 0, 0);
      tex = newTex();
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      ready = true;
    } catch (e) { failed = true; console.warn('Warp disabled:', e.message || e); }
    return ready;
  }
  // the grid a mesh is drawn on (its triangles, and room for its points): made once per size, then only bound
  function useGrid(cols, rows) {
    const k = cols + 'x' + rows; let q = grids[k];
    if (!q) {
      const idx = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
      const n = (cols + 1) * (rows + 1) * 2;
      q = grids[k] = { buf: gl.createBuffer(), n: idx.length, pos: new Float32Array(n), uv: new Float32Array(n) };
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.buf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    } else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.buf);
    pos = q.pos; uv = q.uv; return q.n;
  }
  function newTex() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  // Textures kept between frames (draw's `keep`: a figure standing in one painting, engine/actor.js): one per figure,
  // sent to the GPU again only when keep.ver has moved; the 16 used most recently are held, the rest deleted.
  const held = new Map(), HELD = 16;
  function heldTex(keep) {
    let r = held.get(keep);
    if (r) held.delete(keep); else r = { tex: newTex(), ver: -1 };
    held.set(keep, r);
    while (held.size > HELD) { const k = held.keys().next().value; const o = held.get(k); gl.deleteTexture(o.tex); if (o.shape) { gl.deleteTexture(o.shape.tex); gl.deleteFramebuffer(o.shape.fb); } held.delete(k); }
    return r;
  }
  // a small picture to draw into
  function target(t, w, h) {
    if (t && t.w === w && t.h === h) return t;
    if (!t) t = { tex: newTex(), fb: gl.createFramebuffer() };
    t.w = w; t.h = h;
    gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    return t;
  }
  // the shape of the picture in srcTex (tw x th px, the figure within sw x sh, fig px tall) into t; made once per picture
  function shapeOf(t, srcTex, tw, th, sw, sh, fig) {
    const c = Math.max(1, fig * CELL), cells = v => Math.min(512, Math.ceil((v / c + 2 * PADC) / 8) * 8), w = cells(sw), h = cells(sh); // (eights: few new sizes)
    scr1 = target(scr1, w, h); scr2 = target(scr2, w, h); t = target(t, w, h);
    const step = (P, to, from) => { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from); };
    gl.bindBuffer(gl.ARRAY_BUFFER, qbuf); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    step(small, scr1, srcTex); gl.uniform2f(small.uT, tw, th); gl.uniform2f(small.uN, w, h); gl.uniform2f(small.uS, sw, sh); gl.uniform1f(small.uC, c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    step(blurX, scr2, scr1.tex); gl.uniform2f(blurX.uD, 1 / w, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    step(blurY, t, scr2.tex); gl.uniform2f(blurY.uD, 0, 1 / h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(prog); gl.bindTexture(gl.TEXTURE_2D, srcTex);
    t.map = [1 / (c * w), 1 / (c * h), PADC / w, PADC / h]; // picture px -> where to read it
    return t;
  }
  // src: canvas holding the frame at (0,0)-(sw,sh). fn(x, y, i) -> [x', y'] in the same pixel space (i: which point of
  // the grid, row by row, for a caller that keeps something per point).
  // Drawn to g with the source origin at (dx, dy); pad is the room the displacement may need.
  // L (optional): lighting in source pixels { amb:[r,g,b], fog:[r,g,b,a], key:[r,g,b,a], keySide, feet, fig, lights:[{x,y,rgb:[r,g,b],I,rim}] }
  // keep (optional): an object with a `ver` that changes whenever src's picture does; its texture is kept (heldTex)
  // grid (optional): [columns, rows] of the mesh (10 x 26 when not given)
  function draw(g, src, sw, sh, dx, dy, fn, pad, L, keep, grid) {
    if (window.WARP === false || !init()) return false;
    pad = Math.ceil(pad);
    const W = Math.ceil(sw) + pad * 2, H = Math.ceil(sh) + pad * 2;
    if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
    let r = null;
    if (keep) {
      r = heldTex(keep); gl.bindTexture(gl.TEXTURE_2D, r.tex);
      if (r.ver !== keep.ver) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); r.ver = keep.ver; }
    } else {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); texVer = null;
    }
    const tw = src.width, th = src.height;
    if (L) {
      let S = r && r.shape;
      if (!S || r.shapeVer !== keep.ver || r.shapeFig !== L.fig) { S = shapeOf(r ? r.shape : shared, r ? r.tex : tex, tw, th, sw, sh, L.fig); if (r) { r.shape = S; r.shapeVer = keep.ver; r.shapeFig = L.fig; } else shared = S; }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.activeTexture(gl.TEXTURE0);
      gl.uniform4fv(U.uShape, S.map);
    }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uRes, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uLit, L ? 1 : 0);
    if (L) {
      gl.uniform2f(U.uTex, tw, th); gl.uniform1f(U.uFeet, L.feet); gl.uniform1f(U.uFig, L.fig);
      gl.uniform3fv(U.uAmb, L.amb);
      gl.uniform4fv(U.uFog, L.fog || [0, 0, 0, 0]);
      gl.uniform4fv(U.uKey, L.key || [0, 0, 0, 0]);
      gl.uniform1f(U.uKeySide, L.keySide || 1);
      const lp = new Float32Array(16), lc = new Float32Array(12);
      (L.lights || []).slice(0, 4).forEach((l, i) => { lp.set([l.x, l.y, l.I, l.rim], i * 4); lc.set(l.rgb, i * 3); });
      gl.uniform4fv(U.uLP, lp); gl.uniform3fv(U.uLC, lc);
    }
    const cols = grid ? grid[0] : COLS, rows = grid ? grid[1] : ROWS, nIdx = useGrid(cols, rows);
    let k = 0;
    for (let j = 0; j <= rows; j++) {
      const y = sh * j / rows;
      for (let i = 0; i <= cols; i++) {
        const x = sw * i / cols, q = fn(x, y, k >> 1);
        pos[k] = q[0] + pad; pos[k + 1] = q[1] + pad; uv[k] = x / tw; uv[k + 1] = y / th; k += 2;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, tbuf); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    g.drawImage(cv, 0, 0, W, H, dx - pad, dy - pad, W, H);
    return true;
  }
  // Several meshes from one texture in one pass (the skeletal rig's parts): the texture is uploaded only when its
  // version changes, the meshes are drawn in order (painter's), and the result is copied to g once.
  // meshes: [{ sx, sy, sw, sh (where the part sits in the texture), ox, oy (where its origin goes), fn }]
  let texVer = null;
  function drawMany(g, src, ver, meshes, W, H) {
    if (!init()) return false; // the rig is made of bends: it keeps them even where the figures' breathing is turned off for speed
    if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uRes, cv.width, cv.height);
    gl.uniform1f(U.uLit, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (texVer !== ver) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); texVer = ver; }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplied: each part over the ones before
    const tw = src.width, th = src.height, nIdx = useGrid(COLS, ROWS);
    for (const m of meshes) {
      let k = 0;
      for (let j = 0; j <= ROWS; j++) {
        const y = m.sh * j / ROWS;
        for (let i = 0; i <= COLS; i++) {
          const x = m.sw * i / COLS, q = m.fn(x, y);
          pos[k] = q[0] + m.ox; pos[k + 1] = q[1] + m.oy; uv[k] = (m.sx + x) / tw; uv[k + 1] = (m.sy + y) / th; k += 2;
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, tbuf); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.DYNAMIC_DRAW);
      gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    }
    gl.disable(gl.BLEND);
    g.drawImage(cv, 0, 0, W, H, 0, 0, W, H);
    return true;
  }
  return { draw, drawMany, get ok() { return init(); } };
})();
