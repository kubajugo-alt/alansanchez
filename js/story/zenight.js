// Chapter IV, the night on the Maria Fé: the paintings between the embrace and getting dressed (played by S.romance, ch4.js).
// The pictures, their order and the story are the user's (handoff 180). Zé stands on the left and Alan on the right all the
// way through. The slaps are heard, never seen; the rest is the boat from outside, and what the quay can hear of it.
(function () {
  const S = window.S;
  // [painting, camera [zoom from, to, pan from, pan to], what happens: a line's id, a number (a pause, ms), [sound, volume],
  //  or 'cut' (the next painting comes on this very moment: a slap)]
  const mid = [0.5, 0.45], P = (z0, z1, a, b) => [z0, z1, a || mid, b || [0.5, 0.42]];
  const NIGHT = [
    ['wall', P(1, 1.06, [0.45, 0.5], [0.48, 0.42]), ['timber_creak', 0.3], 'ze_night_1'],
    ['ask', P(1.06, 1), 'alan_night_1'],
    ['arm', P(1, 1.05), 'ze_night_2', 'alan_night_2'],
    ['sins', P(1.05, 1), 'ze_night_3', 'alan_night_3'],
    ['handsup', P(1, 1.05), 'ze_night_4', 'alan_night_4'],
    ['shaking', P(1, 1.07, mid, [0.5, 0.36]), 'ze_night_5', 'alan_night_5', ['boat_creak', 0.25], 'ze_night_6'],
    ['boxers', P(1.05, 1), 'ze_night_7', 'alan_night_6'],
    ['fine', P(1, 1.05), 'ze_night_8'],
    ['hand', P(1, 1.08), 'ze_night_9', 'alan_night_7'],
    ['ready', P(1.05, 1), 'alan_night_8', 350, 'cut'],
    ['slap1', P(1.08, 1.02), ['cabin_smack_a', 0.95], 'alan_night_9', 'ze_night_10'],
    ['sting', P(1, 1.05), 'narr_night_1'],
    ['mercy', P(1.05, 1), 'alan_night_10'],
    ['proud', P(1, 1.05), 'ze_night_11', 250, 'cut'],
    ['thanks', P(1.08, 1.02), ['cabin_smack_b', 0.95], 250, 'alan_night_11'],
    ['slap3', P(1, 1.05), 'ze_night_12', 250, ['cabin_smack_d', 0.95], 'alan_night_12'],
    ['more', P(1.05, 1), 'alan_night_13'],
    ['captain', P(1, 1.05), 'ze_night_13', 'alan_night_14'],
    ['chin', P(1, 1.07, mid, [0.56, 0.4]), 'ze_night_14', 'alan_night_15'],
    ['lift', P(1.04, 1), ['timber_creak_2', 0.4], 'ze_night_15', 'alan_night_16'],
    ['carry', P(1, 1.05), 'ze_night_16', 'alan_night_17', ['floor_creak', 0.35], 'ze_night_17'],
    ['monster', P(1, 1.08, mid, [0.5, 0.4]), 'ze_night_18', 'alan_night_18', 'ze_night_19'],
    ['hurt', P(1.06, 1), 'ze_night_20', 'alan_night_19'],
    ['trousers', P(1, 1.05), 'ze_night_21'],
    ['aye', P(1, 1.08), 'alan_night_20'],
    ['look', P(1.06, 1, [0.5, 0.4], mid), 'ze_night_22', 'alan_night_21', 'ze_night_23'],
    ['please', P(1, 1.06), 'alan_night_22'],
    ['turn', P(1.05, 1), 'ze_night_24'],
    ['yes', P(1, 1.06), 'alan_night_23'],
    ['nomercy', P(1, 1.08), 'ze_night_25', 'alan_night_24'],
    ['hold', P(1, 1.06), 'ze_night_26', ['net_rope_creak', 0.5], 'alan_night_25'],
    ['boat', P(1.05, 1.08, [0.52, 0.5], [0.52, 0.5]), ['cabin_cut_boat', 0.8], 900, 'ze_night_27', 'alan_night_26', ['timber_creak_4', 0.45], 'ze_night_28', 'alan_night_27',
      ['net_rope_creak_4', 0.45], 'ze_night_29', 'alan_night_28', ['timber_creak_5', 0.5], 700, ['cabin_cut_gulls', 0.5], 'narr_night_2', 500],
    ['after', P(1, 1.08, mid, [0.45, 0.42]), 1000, 'alan_night_29', 'ze_night_30', 1300],
  ];
  const still = n => 'still_ze_' + n;
  S.ZE_NIGHT = ['kiss'].concat(NIGHT.map(n => n[0])).map(still);

  // ---------------------------------------------------------------- the boat rocking
  // The painting bent on the GPU: the boat turns about its waterline and bobs, harder and harder, and rings run out from it.
  // Without WebGL, or with calm motion on, the painting stays as it is.
  const FS = `precision highp float; varying vec2 v; uniform sampler2D u; uniform float t, g;
  void main(){ vec2 p=v*vec2(1920.0,1080.0), c=vec2(1235.0,585.0), r=p-c;
    float dx=max(abs(p.x-1220.0)-370.0,0.0), dy=max(p.y-600.0,0.0)*1.6, M=1.0-smoothstep(0.0,330.0,length(vec2(dx,dy)));
    float w=clamp((p.y-430.0)/200.0,0.0,1.0), a=0.0454*g*sin(6.2832*t/1.7), b=7.0*g*sin(6.2832*t/0.85+0.6);
    vec2 q=p+M*vec2(a*r.y,-a*r.x+b);
    q.y+=w*(1.0-M*0.8)*3.2*g*sin(length(r*vec2(1.0,3.0))/38.0-6.2832*t/0.85); q.x+=w*2.2*sin(p.y/13.0+t*3.1);
    gl_FragColor=vec4(texture2D(u,clamp(q/vec2(1920.0,1080.0),0.001,0.999)).rgb,1.0); }`;
  let R = null;
  function rocker(im) {
    if (R) return R.im === im && !R.dead ? R : null;
    R = { im, dead: true };
    try {
      const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080;
      const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false }); if (!gl) return null;
      const p = gl.createProgram();
      for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*0.5+0.5,0.5-p.y*0.5);gl_Position=vec4(p,0.0,1.0);}'], [gl.FRAGMENT_SHADER, FS]]) {
        const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o);
      }
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      cv.addEventListener('webglcontextlost', () => { if (R) R.dead = true; });
      Object.assign(R, { cv, gl, t: gl.getUniformLocation(p, 't'), g: gl.getUniformLocation(p, 'g'), dead: false });
    } catch (e) { console.warn('the boat stays still', e.message); }
    return R.dead ? null : R;
  }
  function rock(g, t, im) {
    if (window.CALM) return;
    const r = rocker(im); if (!r) return;
    r.gl.uniform1f(r.t, t); r.gl.uniform1f(r.g, 0.35 + 0.65 * Math.min(1, t / 16)); r.gl.drawArrays(r.gl.TRIANGLE_STRIP, 0, 4);
    g.drawImage(r.cv, 0, 0, im.width, im.height);
  }
  const rockEnd = () => { const x = R && R.gl && R.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); R = null; };

  // ---------------------------------------------------------------- the paintings, one after another (over the kiss, already up)
  S.zeNight = async function () {
    const { G, sfx } = S, E = window.Engine, T = ms => G.wait(window.FAST ? 20 : ms);
    let cut = false;
    for (let i = 0; i < NIGHT.length; i++) {
      const [name, cam, ...what] = NIGHT[i];
      if (E.want && !window.FAST) NIGHT.slice(i + 1, i + 5).reverse().forEach(n => E.stillKeys(still(n[0])).forEach(k => E.want(k, true)));
      if (E.ensure && !window.FAST) await E.ensure(E.stillKeys(still(name)));
      const lines = what.filter(w => typeof w === 'string' && w !== 'cut').length;
      G.stillTo(still(name), { cross: true, rate: /boat|after/.test(name) ? 2.5 : 1000, dur: 4 + lines * 4, zoom: [cam[0], cam[1]], pan: [cam[2], cam[3]] });
      if (name === 'boat') E.still.over = rock;
      if (!cut) await T(/boat|after/.test(name) ? 900 : 350);
      cut = false;
      for (const w of what) {
        if (w === 'cut') cut = true;
        else if (typeof w === 'number') await T(w);
        else if (Array.isArray(w)) { sfx(w[0], w[1]); if (/smack/.test(w[0])) await T(160); }
        else await G.say(w, { offscreen: true });
      }
      if (!cut) await T(280);
      if (name === 'after') rockEnd();
    }
  };
})();
