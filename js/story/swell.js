// Waves on the cistern's water, and the bell's note in the air: not lines drawn on the picture but the picture bent by them.
// Each frame the scene so far (painting, filmed water, flood) goes to the GPU; every ring asked for this frame is a train of
// waves in the water's plane, and each pixel of water looks up the picture where its tilted surface would reflect it from:
// the torches' and the bell's own light break up on the crests, and the hollows go dark. The note in the air bends what's
// behind it the same way, faintly. Kept to the water by the films' masks (sea.js), so stone and pillars stay still.
//   S.swell.ring(x, y, r, amp, len)   a ring on the water: its front r px out (screen px across), amp 0 to 1, waves len px long
//   S.swell.air(x, y, r, amp)         the note: a front r px out round (x, y)
//   S.swell.draw(g, t, cover)         once a frame, under the figures; the rings last one frame, so ask again each frame
// S.swell.on() is false where there's no WebGL: the callers then draw their old lines (ch5.js ripple, softRing).
(function () {
  const S = window.S, W = 1280, H = 720, N = 14, M = 4;
  let gl = null, cv = null, src = null, sx = null, msk = null, mx = null, U = {}, tS, tM, dead = false, waves = [], airs = [], cost = 0, fine = 1;
  const FS = `precision highp float; varying vec2 v; uniform sampler2D uS, uM; uniform vec4 uW[${N}]; uniform float uL[${N}]; uniform vec4 uA[${M}]; uniform float uT;
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
  // the water's height at a point of the screen: the rows lie closer together the farther off they are
  float height(vec2 p){ float h=0.0;
    for(int i=0;i<${N};i++){ vec4 w=uW[i]; if(w.w<=0.0) break; float L=uL[i];
      vec2 q=vec2(p.x-w.x,(p.y-w.y)*(5.6-clamp((p.y-400.0)/320.0,0.0,1.0)*1.7)); float r=length(q);
      r+=(noise(q*0.018+vec2(uT*0.25,float(i)*7.0))-0.5)*L*0.9;                       // no ring is a perfect circle
      float u=r-w.z, wd=L*(1.1+w.z*0.0022);
      float env=exp(-(u*u)/(2.0*wd*wd))*(0.75+0.5*noise(q*0.03-vec2(0.0,uT*0.4)));
      h+=w.w*env*sin(u*6.2832/L)*L*0.16/sqrt(1.0+w.z/260.0); }
    return h; }
  void main(){ vec2 p=v*vec2(${W}.0,${H}.0); vec3 c=texture2D(uS,v).rgb, o=c; float a=0.0;
    float m=texture2D(uM,v).a;
    if(m>0.004){ float e=2.0, h=height(p); vec2 s=vec2(height(p+vec2(e,0.0))-h, (height(p+vec2(0.0,e))-h)*0.32)/e;
      float k=length(s); if(k>0.002){
        vec2 d=vec2(s.x*70.0, s.y*95.0);
        vec3 r=texture2D(uS,(p+d)/vec2(${W}.0,${H}.0)).rgb;
        vec2 up=vec2(p.x+s.x*260.0, 396.0-(p.y-396.0)*0.9-s.y*150.0);                 // what stands over the water, the way up it's mirrored
        vec3 sky=texture2D(uS,clamp(up/vec2(${W}.0,${H}.0),0.002,0.998)).rgb;
        float tilt=clamp(s.y*2.6+s.x*0.5,-1.0,1.0), lit=max(tilt,0.0), dim=max(-tilt,0.0);
        o=r*(1.0-0.55*dim)+(sky*1.15+vec3(0.030,0.075,0.050))*lit*0.55+pow(lit,4.0)*sky*0.9;
        a=m*smoothstep(0.002,0.06,k); } }
    vec2 dd=vec2(0.0); float br=0.0;
    for(int i=0;i<${M};i++){ vec4 w=uA[i]; if(w.w<=0.0) break; vec2 q=(p-w.xy)*vec2(1.0,1.18); float r=length(q)+(noise(p*0.012+uT*0.5)-0.5)*16.0, u=(r-w.z)/30.0;
      float env=exp(-u*u)*w.w*(1.0-0.92*smoothstep(330.0,420.0,p.y))*(0.55+0.7*noise(q*0.012+uT*0.3)); dd+=q/max(r,1.0)*(-u)*env*17.0; br+=env*(0.55-u*0.6); }
    float q=length(dd)+abs(br)*2.0;
    if(q>0.05){ float b=smoothstep(0.05,1.2,q); vec2 z=(p+dd)/vec2(${W}.0,${H}.0); vec3 n=vec3(texture2D(uS,z+dd*0.00012).r,texture2D(uS,z).g,texture2D(uS,z-dd*0.00012).b);
      n+=n*br*0.35+vec3(0.010,0.030,0.020)*max(br,0.0); o=mix(mix(c,o,a),n,b*0.95); a=max(a,b); if(a>0.0) o=mix(o,o,a); }
    gl_FragColor=vec4(o,1.0)*a; }`;
  function init() {
    if (gl || dead) return !dead;
    try {
      cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      cv.addEventListener('webglcontextlost', () => { dead = true; gl = null; }); // (the old lines take over)
      const G2 = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false });
      if (!G2) throw new Error('no webgl');
      const sh = (type, s) => { const o = G2.createShader(type); G2.shaderSource(o, s); G2.compileShader(o); if (!G2.getShaderParameter(o, G2.COMPILE_STATUS)) throw new Error(G2.getShaderInfoLog(o)); return o; };
      const p = G2.createProgram();
      G2.attachShader(p, sh(G2.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*0.5+0.5,0.5-p.y*0.5);gl_Position=vec4(p,0.0,1.0);}')); G2.attachShader(p, sh(G2.FRAGMENT_SHADER, FS));
      G2.bindAttribLocation(p, 0, 'p'); G2.linkProgram(p); if (!G2.getProgramParameter(p, G2.LINK_STATUS)) throw new Error('link');
      G2.useProgram(p); G2.bindBuffer(G2.ARRAY_BUFFER, G2.createBuffer()); G2.bufferData(G2.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), G2.STATIC_DRAW);
      G2.enableVertexAttribArray(0); G2.vertexAttribPointer(0, 2, G2.FLOAT, false, 0, 0);
      const tex = () => { const x = G2.createTexture(); G2.bindTexture(G2.TEXTURE_2D, x); for (const [k, q] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) G2.texParameteri(G2.TEXTURE_2D, G2['TEXTURE_' + k], G2[q]); return x; };
      tS = tex(); tM = tex(); for (const n of ['uS', 'uM', 'uW', 'uL', 'uA', 'uT']) U[n] = G2.getUniformLocation(p, n);
      G2.uniform1i(U.uS, 0); G2.uniform1i(U.uM, 1); G2.pixelStorei(G2.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); G2.viewport(0, 0, W, H);
      src = document.createElement('canvas'); src.width = W; src.height = H; sx = src.getContext('2d', { alpha: false });
      msk = document.createElement('canvas'); msk.width = W; msk.height = H; mx = msk.getContext('2d');
      gl = G2;
    } catch (e) { dead = true; console.warn('Swell disabled:', e.message || e); }
    return !dead;
  }
  const keep = (list, n, v) => { list.push(v); if (list.length > n) { list.sort((a, b) => b[3] - a[3]); list.length = n; } }; // the strongest, if too many
  S.swell = {
    on: () => !window.FAST && init(),
    ring(x, y, r, amp, len = 34) { if (amp > 0.01 && r > 2) keep(waves, N, [x, y, r, amp, len]); },
    air(x, y, r, amp) { if (amp > 0.01) keep(airs, M, [x, y, r, amp]); },
    draw(g, t, cover) {
      const w = waves, a = airs; waves = []; airs = [];
      if (!w.length && !a.length || !S.swell.on() || gl.isContextLost()) return false;
      // only the part of the picture a wave has reached is worked out
      let x0 = W, y0 = H, x1 = 0, y1 = 0; const box = (x, y, rx, ry) => { x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx); y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry); };
      for (const [x, y, r, , L] of w) { const R = r + L * (1.1 + r * 0.0022) * 2.6; box(x, y, R, R / 3.9); }
      if (w.length) y0 = Math.max(y0, 372);
      for (const [x, y, r] of a) box(x, y, r + 90, r + 90);
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return false;
      const T = g.getTransform(), begun = performance.now();
      sx.drawImage(g.canvas, T.e, T.f, W * T.a, H * T.d, 0, 0, W, H);
      mx.clearRect(0, 0, W, H); cover(mx);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tS); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tM); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, msk);
      const W4 = new Float32Array(N * 4), L = new Float32Array(N).fill(30), A4 = new Float32Array(M * 4);
      w.forEach((q, i) => { W4.set(q.slice(0, 4), i * 4); L[i] = q[4]; }); a.forEach((q, i) => A4.set(q, i * 4));
      gl.uniform4fv(U.uW, W4); gl.uniform1fv(U.uL, L); gl.uniform4fv(U.uA, A4); gl.uniform1f(U.uT, t % 1000);
      const k = fine; gl.viewport(0, H - H * k, W * k, H * k); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0 * k, H - y1 * k, (x1 - x0) * k, (y1 - y0) * k);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      g.drawImage(cv, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x0, y0, x1 - x0, y1 - y0);
      // too slow for this computer (no graphics chip): half as fine, and if that's still slow the old drawn rings, faintly (window.SWELL_ALWAYS keeps the waves, for filming on such a machine)
      cost = cost * 0.85 + (performance.now() - begun) * 0.15; if (cost > 26 && !window.SWELL_ALWAYS) { if (fine === 1) { fine = 0.5; cost = 0; } else dead = true; }
      return true;
    },
  };
})();
