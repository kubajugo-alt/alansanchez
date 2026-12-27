// Two love scenes told in paintings, as the user cut them on the love scene board (handoff 188): the night on the Maria Fé
// (56 paintings, played by S.romance in ch4.js from the middle of the kiss) and Teixeira upstairs (31, played by S.visitCop in
// visits.js from "Senhor..."). The pictures, their order, crops and words are the user's. What a painting is doing is heard, never seen.
(function () {
  const S = window.S;
  // each painting: [its own effects (one file) and their volume, how long it stays at least (ms), then what happens in order:
  //  a line's id, a number (a pause, ms), [sound, volume] (a slap)]
  const BOAT = [
    [['scene_ze_01', 1.0], 4841, 'narr_boat_1'],
    [['scene_ze_02', 1.0], 2987, 'ze_boat_1'],
    [['scene_ze_03', 1.0], 2523, 'alan_boat_1', 'ze_boat_2'],
    [['scene_ze_04', 1.0], 2200, 'ze_boat_3'],
    [null, 2373, 'alan_boat_2'],
    [['scene_ze_06', 1.0], 2200, 'ze_boat_4'],
    [null, 5052, 'ze_boat_5', 'ze_boat_6'],
    [['scene_ze_08', 1.0], 4374, 'ze_boat_7'],
    [['scene_ze_09', 1.0], 2879, 'ze_boat_8', 'alan_boat_3'],
    [['scene_ze_10', 1.0], 2509, 'ze_boat_9'],
    [null, 2200, 'alan_boat_4'],
    [['scene_ze_12', 1.0], 2200, 'ze_boat_10'],
    [null, 4774, 'ze_boat_11'],
    [null, 2200, 'alan_boat_5'],
    [['scene_ze_15', 1.0], 2200, 'ze_boat_12'],
    [null, 2961, ['cabin_smack_b', 0.86], 'alan_boat_6'],
    [null, 2200, 'narr_boat_2'],
    [null, 2924, ['cabin_smack_a', 0.92], 'alan_boat_7'],
    [null, 4397, 'alan_boat_8'],
    [null, 3770, 'alan_boat_9'],
    [null, 3091, 'ze_boat_13', 'alan_boat_10'],
    [['scene_ze_22', 1.0], 3161, ['cabin_smack_b', 0.86], 'alan_boat_11'],
    [null, 2200, 'alan_boat_12'],
    [['scene_ze_24', 1.0], 3273, 'ze_boat_14'],
    [null, 2926, 'alan_boat_13'],
    [null, 2200, 'ze_boat_15'],
    [null, 2548, 'ze_boat_16', 'alan_boat_14'],
    [['scene_ze_28', 1.0], 2200, 'ze_boat_17'],
    [['scene_ze_29', 1.0], 3253, 'alan_boat_15', 'ze_boat_18'],
    [['scene_ze_30', 1.0], 2200, 'ze_boat_19'],
    [['scene_ze_31', 1.0], 2200, 'alan_boat_16'],
    [['scene_ze_32', 1.0], 2200, 'ze_boat_20'],
    [['scene_ze_33', 1.0], 2585, 'alan_boat_17', 400],
    [null, 2200, 'ze_boat_21'],
    [null, 2226, 'alan_boat_18'],
    [['scene_ze_36', 1.0], 2200, 'alan_boat_19'],
    [['scene_ze_37', 1.0], 3302, 'ze_boat_22', 'alan_boat_20'],
    [['scene_ze_38', 1.0], 2725, 'ze_boat_23'],
    [['scene_ze_39', 1.0], 2200, 'ze_boat_24'],
    [['scene_ze_40', 1.0], 3241, 'ze_boat_25'],
    [null, 2200, 'ze_boat_26'],
    [null, 2200, 'alan_boat_21'],
    [['scene_ze_43', 1.0], 2200, 'ze_boat_27', 'alan_boat_22'],
    [['scene_ze_44', 1.0], 2200, 'ze_boat_28'],
    [['scene_ze_45', 1.0], 2200, 'ze_boat_29'],
    [['scene_ze_46', 1.0], 2200, 'alan_boat_23'],
    [null, 2663, 'ze_boat_30', 'alan_boat_24'],
    [['scene_ze_48', 1.0], 4470, 'ze_boat_31', 'alan_boat_25'],
    [['scene_ze_49', 1.0], 2200, 'alan_boat_26'],
    [null, 8272, 400, 'alan_boat_27', 'ze_boat_32', 200],
    [['scene_ze_51', 1.0], 3164, 'alan_boat_28'],
    [['scene_ze_52', 1.0], 8588, 400, 'alan_boat_29', 'ze_boat_33', 200],
    [null, 2200, 'alan_boat_30'],
    [null, 2742, 'alan_boat_31'],
    [['scene_ze_55', 1.0], 19352, 'narr_boat_3', 200, 'ze_boat_34', 100, 'alan_boat_32', 'alan_boat_33', 300],
    [['scene_ze_56', 1.0], 3605, 'alan_boat_34', 'ze_boat_35'],
  ];
  // the bunk's rhythm, under the lines and across the paintings: [from painting, to painting, its file, volume]. It used to
  // be part of each painting's own sound, so it broke off at every change, just as somebody spoke (user, 27 Dec). From outside it is
  // the hull knocking on the quay, and it ends with the line named last: Zé's long groan over the boat
  const BUNK = [[37, 42, 'scene_ze_beat_slow', 1], [49, 53, 'scene_ze_beat', 1], [54, 55, 'scene_ze_knock', 1, 'ze_boat_34']];
  const CUFFS = [
    [['scene_cop_01', 1.01], 5851, 'narr_cuffs_1'],
    [['scene_cop_02', 1.0], 2485, 'alan_cuffs_1'],
    [['scene_cop_03', 1.0], 2757, 'alan_cuffs_2'],
    [['scene_cop_04', 1.0], 4402, 'phone_cuffs_1', 'alan_cuffs_3'],
    [['scene_cop_05', 1.0], 3822, 'phone_cuffs_2', 'alan_cuffs_4'],
    [['scene_cop_06', 1.0], 3670, 'alan_cuffs_5'],
    [['scene_cop_07', 1.01], 5042, 'phone_cuffs_3', 'alan_cuffs_6'],
    [['scene_cop_08', 1.0], 2400, 'phone_cuffs_4'],
    [['scene_cop_09', 1.06], 3615, 'alan_cuffs_7'],
    [['scene_cop_10', 1.0], 4234, 'phone_cuffs_5', 'alan_cuffs_8'],
    [['scene_cop_11', 1.0], 3856, 'alan_cuffs_9'],
    [['scene_cop_12', 1.0], 4152, 'phone_cuffs_6'],
    [['scene_cop_13', 1.0], 4333, 'narr_cuffs_2'],
    [['scene_cop_14', 1.14], 3477, 'alan_cuffs_10'],
    [['scene_cop_15', 1.22], 3968, 'alan_cuffs_11', 'phone_cuffs_7'],
    [['scene_cop_16', 1.0], 3747, 'phone_cuffs_8'],
    [['scene_cop_17', 1.0], 5209, 'alan_cuffs_12', 'phone_cuffs_9'],
    [['scene_cop_18', 1.0], 4936, 'alan_cuffs_13'],
    [['scene_cop_19', 1.0], 2400, 'alan_cuffs_14'],
    [['scene_cop_20', 1.0], 5324, 'phone_cuffs_10', 'alan_cuffs_15'],
    [['scene_cop_21', 1.0], 2895, 'phone_cuffs_11'],
    [['scene_cop_22', 1.0], 6504, 'alan_cuffs_16'],
    [['scene_cop_23', 1.0], 5632, 'phone_cuffs_12', 'alan_cuffs_17'],
    [['scene_cop_24', 1.0], 8223, 'alan_cuffs_18', 'phone_cuffs_13'],
    [['scene_cop_25', 1.0], 6313, 'alan_cuffs_19'],
    [['scene_cop_26', 1.06], 8403, 'alan_cuffs_20', 'phone_cuffs_14'],
    [['scene_cop_27', 1.0], 11745, 'alan_cuffs_21', 'phone_cuffs_15', 'alan_cuffs_22'],
    [['scene_cop_28', 1.22], 5092, 'phone_cuffs_16', 'alan_cuffs_23'],
    [['scene_cop_29', 1.0], 9704, 'alan_cuffs_24', 'phone_cuffs_17'],
    [['scene_cop_30', 1.0], 4000, 'alan_cuffs_25'],
    [['scene_cop_31', 1.0], 4682, 'phone_cuffs_18'],
  ];
  const names = (who, list) => list.map((_, i) => 'still_' + who + '_' + String(i + 1).padStart(2, '0'));
  S.ZE_NIGHT = names('ze', BOAT); S.COP_NIGHT = names('cop', CUFFS);
  window.EXTRA_STILLS = (window.EXTRA_STILLS || []).concat(S.ZE_NIGHT, S.COP_NIGHT);
  const ROCKS = 'still_ze_55', SLOW = ['still_ze_55', 'still_ze_56']; // the boat from outside, and the two of them asleep: these come up slowly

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

  // ---------------------------------------------------------------- the paintings, one after another
  // The next one comes on as the last word (or sound) of this one ends, and its own line starts with it. The first is already up.
  const cam = i => ({ zoom: i % 2 ? [1.06, 1.01] : [1.01, 1.06], pan: [[0.5, 0.5], [0.5, 0.45]] });
  async function play(names, list, under) {
    let beat = null;
    const { G, sfx } = S, E = window.Engine, T = ms => G.wait(window.FAST ? 20 : ms);
    for (let i = 0; i < list.length; i++) {
      const [own, least, ...what] = list[i], name = names[i];
      if (!window.FAST) {
        if (E.want) names.slice(i + 1, i + 6).reverse().forEach(n => E.stillKeys(n).forEach(k => E.want(k, true)));
        if (E.ensure) await E.ensure(E.stillKeys(name));
        if (Sound.preloadVoice) list.slice(i, i + 3).flatMap(l => l.slice(2)).filter(w => typeof w === 'string').forEach(w => Sound.preloadVoice(w));
      }
      if (i) G.stillTo(name, Object.assign({ cross: true, rate: SLOW.includes(name) ? 2.5 : 1000, dur: least / 1000 + 2 }, cam(i)));
      if (name === ROCKS) E.still.over = rock;
      const now = (under || []).find(u => i + 1 >= u[0] && i + 1 <= u[1]);
      if (beat && beat.of !== now) { if (beat.h) beat.h.stop(0.35); beat = null; }
      if (now && !beat) beat = { of: now, h: sfx(now[2], now[3], 1) };
      const t0 = performance.now(), heard = own && sfx(own[0], own[1], 1);
      for (const w of what) {
        if (typeof w === 'number') await T(w);
        else if (Array.isArray(w)) { sfx(w[0], w[1]); await T(450); }
        else { if (beat && beat.of[4] === w && beat.h) { beat.h.stop(0.7); beat.h = null; } await G.say(w, { offscreen: true }); }
      }
      if (!window.FAST) await T(Math.max(0, least - (performance.now() - t0)));
      if (heard && heard.stop) heard.stop(0.2);
      if (name === ROCKS) setTimeout(rockEnd, 1500); // (once the next painting covers it)
    }
  }
  S.zeNight = () => play(S.ZE_NIGHT, BOAT, BUNK);
  S.copNight = () => play(S.COP_NIGHT, CUFFS);
  S.nightCam = cam;
})();
