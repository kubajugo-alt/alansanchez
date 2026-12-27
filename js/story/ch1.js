// Chapter I — The Fog: shop, street, map, police, tavern (also used later).
(function () {
  const { G, F, say, ROOMS, posed, joke, give, spendCoin, sfx } = window.S;

  // Bystanders react to what's said near them: S.REACT[line id] = [[npc id, pose], ...]. A listener
  // already holding a pose (or speaking) is left alone; the reaction ends with the line.
  window.S.REACT = window.S.REACT || {};
  window.S.listeners.push(id => {
    const list = window.S.REACT[id]; if (!list) return null;
    const done = [];
    for (const [who, pose] of list) {
      const a = G.npc(who); if (!a || !a.visible || a.pose || a.talking) continue;
      a.pose = pose; done.push([a, pose]);
    }
    return done.length ? () => done.forEach(([a, pose]) => { if (a.pose === pose) a.pose = null; }) : null;
  });

  // ================================================================ BOOKSHOP
  const PESSOA_AT = S.PESSOA_AT = { desk: [250, 452, 'w'], radiator: [765, 362, 'e'], machine: [1030, 387, 'w'], floor: [700, 600, 'e'] };
  const MAG_RECT = [278, 414, 62, 32]; // the brass magnifying glass on the desk, right of where Pessoa sleeps
  // the ledger comes out of grandfather's open drawer only when Alan takes it; then the drawer shuts
  async function takeLedger() {
    if (F().got_ledger) return say('alan_drawer_empty');
    const p = G.player; p.pose = window.Engine.reachPose ? 'stoop' : 'reach'; await G.wait(window.FAST ? 20 : 700);
    F().got_ledger = true; give('ledger'); p.pose = null;
    await G.wait(window.FAST ? 20 : 300);
    sfx('drawer_scrape', 0.5); await joke('alan_take_ledger');
  }
  // she is in one place at a time: at the Sé for the heist, at Prof. Bastos's flat until his tape is heard, taken in Chapter V
  S.inesGone = () => F().ch >= 5 || (F().ch === 4 && !!F().ze_saved) || !!(S.inesAtSe && S.inesAtSe() && F().se_visited) || !!(F().ines_back || F().ines_museum) || (F().ch === 2 && !!F().bastos_entered && !F().bastos_done);
  const blink = () => (!F().heard_machine || (F().ch >= 5 && !F().heard_msg3)) && Math.floor(window.Engine.time * 2) % 2 === 0; // the machine's red light
  const pessoaSpot = () => F().ch >= 5 && !F().ledger_found ? 'machine' : F().lampOff ? 'radiator' : 'desk';
  ROOMS.shop = {
    door: 'shop_bell', // the sound between rooms (engine/rooms.js passSound)
    name: 'Livraria Sanches', bg: 'shop', bgs: ['shop_night', 'shop_nomag', 'shop_drawer', 'shop_drawer_nomag'],
    // day variants: grandfather's drawer pulled open on the ledger (from the key until Alan takes it), and the
    // desk without the magnifying glass once he has it
    bgFn: () => F().ch >= 5 ? 'shop_night' : 'shop' + (F().shop_drawer && !F().got_ledger ? '_drawer' : '') + (F().magTaken ? '_nomag' : ''),
    music: () => S.inesGone() ? 'shop_night' : 'shop_day', // Chapter V, and whenever Inês is away: the empty shop
    ambience: () => F().ch >= 5 ? 'shop_night' : 'shop', floor: 'wood',
    walk: [[345, 535], [792, 535], [1004, 716], [215, 716]],
    scale: [535, 362, 716, 482],
    // the grandfather desk: whoever stands behind it (Inês shelving books at 345, 550) is hidden by its right pedestal
    // and the hutch's side; its front sits on the floor at y 560 (Alan at the desk, 380, 600, stands in front)
    occluders: [{ y: 560, get draw() { return F().ch < 5 && F().lampOff ? S.lampOut : null; }, polys: [[[0, 300], [240, 300], [245, 350], [275, 385], [300, 410], [336, 418], [336, 556], [320, 562], [0, 580]]] },
      // the counter and what stands on it, for whoever goes round behind it to the door (js/story/doors.js)
      { base: [[787, 485], [1115, 643], [1280, 650]], get draw() { return blink() ? g => FX.glow(g, 1054, 393, 10, '255,40,20', 0.9) : null; }, polys: [[[785, 359], [874, 357], [880, 300], [882, 262], [925, 262], [925, 300], [952, 300], [979, 330], [984, 366], [1001, 379], [1025, 376], [1060, 383], [1061, 354], [1070, 345], [1100, 343], [1122, 352], [1127, 367], [1119, 370], [1125, 394], [1280, 422], [1280, 720], [1115, 720], [1115, 643], [787, 485]]] }],
    light: () => F().ch >= 5 ? { ambient: 'rgb(120,140,180)', base: 0.62 } : { ambient: 'rgb(214,192,165)', base: 0.86, rim: 'rgba(210,225,240,0.22)', rimSide: -1 },
    lights: () => F().ch >= 5 ? [
      { x: 171, y: 350, rgb: '200,255,190', glow: 80, ga: 0.22, power: 0.5, reach: 700, floor: [178, 600], height: 420 },
      { x: 1130, y: 200, rgb: '150,175,230', power: 0.3, reach: 1000, rim: 0.35, floor: [1100, 560], height: 700 }, // open door, night
    ] : [
      { x: 630, y: 170, rgb: '215,225,235', power: 0.32, reach: 1200, rim: 0.5, shadow: 0.55, floor: [630, 470], height: 900 },
      { x: 171, y: 350, rgb: '255,215,140', kind: 'gas', seed: 1, glow: 66, ga: 0.16, power: 0.3, reach: 650, floor: [178, 600], height: 420, when: () => !F().lampOff },
    ],
    entries: { default: [400, 600, 'w'], street: [850, 604, 'w'], map: [850, 604, 'w'] },
    layers: [{ img: 'shop_night_nomag', x: 256, y: 410, k: 0.5, when: () => F().ch >= 5 && !!F().magTaken }],
    animBack(g, t) {
      if (F().ch < 5) S.windowFog(g, t, [430, 32, 410, 282], '235,238,240', 0.16);
      else S.windowFog(g, t, [430, 32, 410, 282], '120,130,165', 0.12); // night: the fog still at the glass
      if (S.shopSideboard) S.shopSideboard(g); // the kettle on the sideboard (in Inês's hand while she makes coffee), her book while it's put down
      if (F().ch < 5) {
        g.save();
        g.beginPath();
        g.rect(430, 32, 410, 282);
        g.clip();
        FX.birds(g, t + 4, { y0: 70, y1: 200, n: 2, period: 19, color: 'rgba(90,92,98,0.5)', size: 7, x0: 400, x1: 870 });
        g.restore();
        FX.wisps(g, t + 1, 618, 390, { n: 4, rise: 34, spread: 5, a: 0.07, size: 4, speed: 0.22 }); // the blue coffee mug on the desk
        FX.trickles(g, t, [432, 222, 404, 88], 5, '235,240,245', 0.3); // condensation running down the lower panes
        FX.passer(g, t, [1068, 140, 124, 176], 37); // now and then someone passing behind the door's frosted glass
      }
    },
    anim(g, t) {
      if (F().ch >= 5) FX.moth(g, t, 170, 362, 26, 9, 2); // night: a moth round the green lamp
      if (F().ch < 5 && F().lampOff) S.lampOut(g);
      if (F().ch < 5) { FX.shaft(g, [[420, 30], [850, 30], [860, 716], [380, 716]], '210,220,230', 0.05); FX.motes(g, t, 420, 60, 430, 520, 40, '255,240,210'); }
      if (F().ch === 3 && F().steaming && !(S.kettleHeld && S.kettleHeld())) FX.wisps(g, t, 520, 345, { n: 6, rise: 80, spread: 10, a: 0.14, size: 10 }); // the kettle in Inês's hand steams in her painting
    },
    npcs: [
      { id: 'ines', x: 610, y: 590, dir: 'w', name: 'Inês', when: () => !S.inesGone(), look: 'narr_look_ines', talk: () => S.talkInes(),
        items: { sketch: () => S.inesSketch(), notebook: () => S.inesSketch(), ledger: () => S.inesLedger(), tongue: () => say(F().twin_swapped ? 'ines_vandal2' : 'ines_vandal'), twin: () => say('ines_hint_swap'), ...S.INES_ITEMS, any: 'alan_fail_ines_item' } },
      // sortY: on the desk (or the radiator, the machine) he lies on top of the furniture, so the desk cut out in front of
      // whoever stands behind it (Inês) is never drawn over him (it hid him from 21 Oct)
      { id: 'pessoa', h: 46, hitW: 74, x: 0, y: 0, dir: 'w', fixedDir: true, sortY: 565, name: 'Pessoa', when: () => !(F().ch >= 5 && F().pessoa_fed), init: a => {
        const p = PESSOA_AT[pessoaSpot()];
        a.x = p[0];
        a.y = p[1];
        a.dir = p[2];
      },
        look: () => say(pessoaSpot() === 'machine' ? 'alan_look_pessoa_machine' : pessoaSpot() === 'radiator' ? 'alan_look_pessoa_radiator' : 'alan_look_pessoa'),
        talk: () => (sfx('cat_purr', 0.5), say(pessoaSpot() === 'desk' ? 'alan_talk_pessoa' : pessoaSpot() === 'radiator' ? 'alan_look_pessoa_radiator' : 'alan_take_pessoa_machine')), take: () => pessoaSpot() === 'machine' ? (F().pessoa_tried ? say('alan_hint_bribe') : (F().pessoa_tried = true, say('alan_take_pessoa_machine'))) : say('alan_take_pessoa'), use: 'alan_push_pessoa',
        items: { sardine: () => S.feedPessoa(), any: 'alan_fail_09' } },
    ],
    hotspots: [
      { name: 'Bookshelves', rect: [0, 0, 290, 300], look: () => S.shelfLook() },
      { name: "Grandfather's desk", rect: [40, 330, 300, 280], at: [380, 600], face: 'w', look: () => say(F().got_ledger ? 'narr_look_desk_open' : 'narr_look_desk'),
        use: () => F().got_ledger ? say('alan_drawer_empty') : F().shop_drawer ? takeLedger() : pessoaSpot() === 'desk' ? say('alan_desk_cat') : G.has('key') ? say('alan_desk_usekey') : say('alan_drawer_locked'),
        items: { key: async () => {
          if (F().got_ledger) return say('alan_drawer_empty');
          if (F().shop_drawer) return takeLedger();
          if (pessoaSpot() === 'desk') return say('alan_desk_cat');
          // the drawer opens on the ledger and stays open until he takes it
          sfx('drawer_open'); F().shop_drawer = true;
          await say('alan_unlock');
        }, any: 'alan_fail_02' } },
      { name: 'Ledger', rect: [212, 472, 72, 30], at: [380, 600], face: 'w', when: () => F().shop_drawer && !F().got_ledger && F().ch < 5, look: 'narr_look_ledger_drawer', take: () => takeLedger(), use: () => takeLedger() },
      { name: "Banker's lamp", rect: [134, 324, 74, 126], at: [380, 600], face: 'w', look: () => say(!F().lampOff ? 'narr_look_lamp_banker' : F().ch < 5 ? 'narr_look_lamp_off' : 'narr_look_lamp_ch5'),
        use: async () => {
          if (F().ch >= 5) { sfx('lamp_switch'); return say('alan_lamp_machine'); }
          if (F().lampOff) return say('alan_lamp_again');
          sfx('lamp_switch');
          F().lampOff = true;
          S.lampOffAt = performance.now();
          S.pessoaToRadiator().catch(() => {}); // not awaited: the walk never holds up the player
          await joke('alan_lamp_off');
        } },
      { name: 'Window', rect: [412, 22, 445, 288], look: 'narr_look_window' },
      { name: 'Magnifying glass', rect: MAG_RECT, at: [404, 640], face: 'w', when: () => !F().magTaken && F().ch < 5, look: 'narr_look_magnifier_desk',
        take: async () => {
          const p = G.player;
          p.pose = window.Engine.reachPose ? 'table' : 'reach'; // (still bent over the desk from reaching for it)
          await G.wait(window.FAST ? 20 : 150);
          F().magTaken = true;
          give('magnifier');
          p.pose = null;
          await say('alan_take_magnifier');
        } },
      { name: 'Kettle', rect: [480, 366, 50, 48], look: async () => {
        if (F().ch < 5) return say('narr_look_kettle');
        await say('narr_look_kettle_dry');
        // the first time: Inês rang the quay twice while he was busy (no joke)
        if (!F().kettle_rang_seen) { F().kettle_rang_seen = true; await say(F().ze_romance ? 'alan_kettle_rang' : 'alan_kettle_rang_b'); }
      } },
      { name: 'Sugar tin', rect: [638, 380, 36, 38], at: [735, 562], face: 'n', look: 'narr_look_tin',
        take: async () => { if (F().tinTaken) return say('alan_fail_take'); F().tinTaken = true; give('key'); await say('alan_sugar_tin'); } },
      { name: 'Radiator', rect: [736, 352, 58, 150], at: [760, 560], face: 'n', look: 'narr_look_radiator' },
      { name: 'Cash register', rect: [872, 256, 116, 126], at: [820, 566], face: 'e', look: () => say(F().coinsTaken ? 'alan_register_empty' : 'alan_look_register'),
        take: async () => {
          if (F().coinsTaken) return say('alan_register_empty');
          F().coinsTaken = true;
          give('coins', 3);
          await say('alan_take_coins');
        } },
      { name: 'Answering machine', rect: [980, 374, 80, 36], at: [830, 570], face: 'e', look: () => say(F().ch >= 5 && !F().heard_msg3 ? 'narr_look_machine' : F().heard_machine ? 'narr_look_machine_heard' : 'narr_look_machine'), use: () => S.playMachine() }, // blinking again in Chapter V, until message 3
      { name: 'Telephone', rect: [1062, 340, 66, 58], at: [830, 570], face: 'e', look: 'narr_look_phone', use: () => S.usePhone(), items: { vasco_card: () => S.callVasco() } },
      { name: 'Newspaper', rect: [1078, 408, 142, 46], at: [880, 610], face: 'e', look: () => S.readPaper() },
      { name: 'Salt on the floor', rect: [500, 578, 520, 18], when: () => F().ch >= 5, look: 'narr_look_salt_line' },
      { name: 'Door to the street', rect: [1025, 10, 205, 390], at: [900, 590], exit: 'street', entry: 'shop', locked: () => !F().heard_machine || (F().ch >= 5 && !F().heard_msg3) || (F().ch >= 5 && F().ines_plan && !F().rui_called) || S.vascoCallDue(), lockedLine: () => F().ch >= 5 ? (!F().ledger_found ? 'alan_ch5_hint_cat' : !F().heard_msg3 ? 'alan_ch5_hint_machine' : F().rui_called ? 'alan_call_vasco_first' : 'alan_call_rui_first') : 'alan_door_first' }, // Chapter V: the machine (it names the Carmo), then Rui
    ],
    async enter() { if (F().ch >= 5 && !F().ines_gone_seen) { F().ines_gone_seen = true; await say('alan_ines_gone'); G.tip('ch5'); } }, // (the notebook is the hint now: S.ch5Hint)
  };

  // Senhor Armando means well: the kind of advice that tells Alan what the street says behind his back
  // he sits up for the conversation (the 'awake' set) and dozes off again afterwards
  S.LINE_POSE.bench_wake = ['npc_bench', 'wake']; S.LINE_POSE.bench_advice_1 = ['npc_bench', 'confide'];
  S.LINE_POSE.bench_advice_2 = ['npc_bench', 'wistful']; S.LINE_POSE.bench_again = ['npc_bench', 'drowsy'];
  S.benchTalk = async function () {
    const b = G.npc('npc_bench');
    if (b) b.set = 'awake';
    try { await benchTalk(b); } finally { if (b) b.set = null; }
  };
  async function benchTalk(b) {
    if (F().bench_advice) return say('bench_again');
    F().bench_advice = true;
    const p = G.player;
    await say('bench_wake', 'bench_advice_1');
    await G.wait(window.FAST ? 20 : 900);
    await say('alan_bench_1');
    await say('bench_advice_2');
    await G.wait(window.FAST ? 20 : 700);
    if (b) p.dir = b.x < p.x ? 'e' : 'w';    // he turns away before he says it
    await G.wait(window.FAST ? 20 : 600);
    await say('alan_bench_2');
  }
  S.pessoaToRadiator = async function () {
    const p = G.npc('pessoa'); if (!p) return;
    const w = ms => G.wait(window.FAST ? 20 : ms), r = PESSOA_AT.radiator;
    p.pose = 'sit'; await w(1100); // awake, up, a look at the dark lamp
    p.dir = 'e'; await catLeap(p, 350, 560, 40); // down beside the desk, not inside it
    p.pose = null; await p.walkTo(735, 545);
    p.pose = 'sit'; await w(450);
    await catLeap(p, r[0], r[1], 46);
    p.pose = 'sit'; await w(700); p.pose = null; // (and down to sleep)
  };
  // one leap: stretched out the whole way, along an arc; the paws land, and only then does the painting change
  async function catLeap(p, x, y, h) {
    p.crossFade(0.05); p.pose = 'jump';
    const run = ((S.CHARS.pessoa.frames.inbetween || {})['pessoa_sit>pessoa_jump'] || []).length;
    if (run) await G.wait(window.FAST ? 0 : run / 16 * 1000);
    const x0 = p.x, y0 = p.y, h0 = p.h, up = 26 + Math.max(0, y0 - y) * 0.12, t0 = performance.now(), ms = window.FAST ? 20 : 260 + Math.hypot(x - x0, y - y0) * 0.6;
    await new Promise(done => { const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); p.x = x0 + (x - x0) * k; p.y = y0 + (y - y0) * k - Math.sin(k * Math.PI) * up; p.h = h0 + (h - h0) * k; if (k < 1) requestAnimationFrame(step); else done(); }; step(); });
    sfx('cat_land', 0.6); p.crossFade(0.01); // (a cut as the paws touch down)
  }
  S.feedPessoa = async function () {
    if (F().ch < 5) return say('alan_fail_09');
    const p = G.npc('pessoa'); G.takeItem('sardine');
    sfx('cat_chirp'); p.pose = 'sit'; await G.wait(window.FAST ? 20 : 900);
    p.dir = 'w'; await catLeap(p, 900, 640, 58); p.pose = 'eat'; sfx('cat_eat'); // on the floor in front of the counter
    F().ledger_found = true; give('ledger');
    await say('alan_pessoa');
    // Inês left it open at the last page: Afonso Lacerda's last words (it pays off in the cistern)
    await posed('read', () => say('alan_read_last')); // he reads it aloud
    F().pessoa_fed = true;
  };
  S.playMachine = async function () {
    if (F().ch >= 5) {
      if (!F().ledger_found) return say('alan_take_pessoa_machine'); // the cat is still on it
      if (F().heard_msg3) return say('alan_machine_once');
      Sound.cue('lacerda_theme'); // Lacerda, on the tape
      sfx('beep');
      await G.say('lacerda_msg3', { offscreen: true, label: 'Answering machine' });
      F().heard_msg3 = true;
      await say('alan_msg3_tongue');
      await joke('alan_queue'); await say('alan_alone');
      await say('narr_msg2_again'); sfx('drip_hangup'); await G.wait(window.FAST ? 20 : 1500);
      await say('alan_hangup_reveal');
      Sound.cue(null);
      return;
    }
    if (F().heard_machine) return say('alan_machine_again');
    sfx('beep');
    await G.say('rui_msg_2', { offscreen: true, label: 'Answering machine' }); // a warning to a friend (rui_msg_1 retired)
    sfx('beep');
    await say('narr_msg_2'); sfx('drip_hangup'); await G.wait(window.FAST ? 20 : 2500);
    await say('alan_hangup');
    F().heard_machine = true;
    await say('alan_after_msg');
  };
  S.usePhone = async function () {
    if (F().ch >= 5) {
      if (F().rui_called) return S.vascoCallDue() ? say('alan_ch5_hint_vasco') : S.done();
      if (!F().heard_msg3) return say('alan_phone_ch5_early');
      await posed('phone', async () => {
        sfx('phone_pickup'); sfx('phone_dial_long'); await G.wait(window.FAST ? 20 : 2600);
        await say('alan_call_rui', 'rui_gate');
        if (F().amalia_box) await say('alan_box_tell', 'rui_murder');
        await say('alan_obituary');
        if (F().vasco_thursday && !F().knows_withdrawn) { F().knows_withdrawn = true; await say('rui_withdrawn', 'alan_knew'); } // (saves that never heard it in Chapter II)
      });
      F().rui_called = true; return;
    }
    return say(F().ch >= 2 ? 'alan_phone_later' : F().heard_machine ? 'alan_phone_ch1' : 'alan_phone_ch1_early'); // he can't ring Rui back before he knows Rui rang
  };

  // Chapter V, after the call to Rui: Dr. Teles's card on the shop phone. Alan may not come back
  // from the cistern, and he wants to hear Vasco's voice; he doesn't say so. Vasco hangs up first.
  // ([pause] in the script is a held silent beat: a wait, not a line.)
  S.vascoCallDue = () => F().ch >= 5 && !!F().rui_called && !!F().vasco_thursday && G.has('vasco_card') && !F().vasco_called;
  S.callVasco = async function () {
    if (F().ch < 5) return say('alan_two_numbers');
    if (F().vasco_called) return S.done();
    if (!F().rui_called) return say('alan_call_rui_first');
    F().vasco_called = true;
    const hold = ms => G.wait(window.FAST ? 20 : ms);
    Sound.cue('vasco_theme');
    await posed('phone', async () => {
      sfx('phone_pickup'); sfx('phone_dial_long'); await hold(2600);
      await say('alan_fcall_1');
      await hold(1100);
      await say('vasco_fcall_1', 'alan_fcall_2');
      await hold(900);
      await say('vasco_fcall_2', 'alan_fcall_3', 'vasco_fcall_3');
      await hold(1100);
      await say('alan_fcall_4');
      await hold(1200);
      await say('vasco_fcall_4', 'alan_fcall_5', 'vasco_fcall_5', 'alan_vcall_5');
      await hold(1300);
      await say('vasco_vcall_5');
      // he hangs up first; Alan stays on the line a moment
      const tone = sfx('dial_tone', 0.5);
      await hold(2600);
      if (tone && tone.stop) try { tone.stop(0.15); } catch (e) { /* ignore */ }
      sfx('phone_hangup', 0.6); await hold(500);
    });
    Sound.cue(null);
  };
  // Chapter II, the first time Alan is back at the station after the heist: Rui tells him the curator
  // withdrew the complaint. (Face to face, Alan brings it up with Vasco in the museum store room.)
  // B7: the curator's withdrawn complaint, asked about rather than announced (sets knows_withdrawn,
  // which the Chapter III store-room scene picks up; the Chapter V phone call is the last fallback)
  S.theftDue = () => !F().knows_withdrawn && F().ch >= 2 && F().ch < 5 && !!(F().vasco_thursday || F().heist_done);
  S.theftTalk = async function (asked) {
    F().knows_withdrawn = true;
    if (!asked) await say('alan_ask_theft');
    await say('rui_withdrawn_2', 'alan_covered');
  };
  S.ruiReveal = async function () { // (no longer called: kept for old references)
    if (F().knows_withdrawn || F().ch < 2 || F().ch >= 5 || !(F().vasco_thursday || F().heist_done)) return;
    const rui = G.npc('rui'); if (!rui || !rui.visible) return;
    F().knows_withdrawn = true;
    G.player.dir = rui.x < G.player.x ? 'w' : 'e';
    await say('rui_withdrawn', 'alan_knew');
  };

  // ---------------------------------------------------------------- Inês
  const INES_HI = ['ines_hello_2', 'ines_hello_3', 'ines_hello_4'];
  // the shelves: the narrator first, once; then one of Alan's twenty books at a time, at random,
  // none again until all twenty have been heard; nothing in Chapter V
  S.shelfLook = async function () {
    if (F().ch >= 5) return say('alan_shelf_dark');
    if (!F().shelves_seen) { F().shelves_seen = true; return say('narr_look_shelves'); }
    let left = (F().shelf_left || []).filter(n => n >= 1 && n <= 20);
    if (!left.length) left = Array.from({ length: 20 }, (_, i) => i + 1);
    const n = left.splice(Math.floor(Math.random() * left.length), 1)[0];
    F().shelf_left = left;
    await say('alan_shelf_' + n);
  };
  S.talkInes = async function () {
    await say(F().ines_greeted ? INES_HI[(F().ines_greeted++) % INES_HI.length] : (F().ines_greeted = 1, 'ines_hello'));
    await S.gossip('ines');
    await G.dialog([
      { line: 'alan_ask_ines_now', run: () => say(S.hint()) },
      { line: 'alan_ask_ines_drowned', once: true, run: () => say('ines_drowned') },
      { line: 'alan_ask_ines_fog', once: true, run: async () => {
        await say('ines_fog'); F().ines_fog_heard = true;
        if (F().ch >= 2 && !F().ines_iemanja) { F().ines_iemanja = true; await say('ines_iemanja'); }
      } },
      // the follow-up, if he asked about the fog back in Chapter I
      { label: 'What would they do about a fog like this, back home?', once: true, when: () => F().ch >= 2 && F().ines_fog_heard && !F().ines_iemanja,
        run: async () => { F().ines_iemanja = true; await say('ines_iemanja'); } },
      { label: 'Bells rung backward. Is that even a thing?', once: true, when: () => F().decoded && F().ch === 3, run: () => say('ines_backward_bells') },
      { line: 'alan_ask_ines_shop', once: true, run: () => say('ines_shop') },
      { line: 'alan_ask_ines_work', once: true, run: () => say('ines_work') },
      // bells only once the sketch has put them on the table
      { line: 'alan_ask_ines_grandpa', once: true, when: () => F().knows_brotherhood, run: () => say('ines_grandpa') },
      { line: 'alan_ask_ines_fate', once: true, when: () => F().deaths_known && F().ines_plan, run: () => say('ines_fate') },
      { label: 'Goodbye.', bye: true, run: () => say(S.inesAtSe && S.inesAtSe() ? 'ines_bye_se' : 'ines_bye') },
    ]);
  };
  S.LINE_POSE.alan_show_sketch = ['ines', 'think'];
  S.LINE_POSE.ines_sketch_founders = ['ines', 'teasing']; // finger raised: the lesson, not a gasp
  S.LINE_POSE.ines_bye_se = ['ines', 'point'];
  S.inesSketch = async function () {
    if (!F().sketched_tile) return say('alan_fail_ines_item');
    if (F().knows_brotherhood) return say(S.hint());
    await say('alan_show_sketch', 'ines_sketch_1', 'ines_sketch_2');
    if (F().saw_list) { await say('ines_sketch_founders'); await joke('alan_founders'); await say('ines_danger_1', 'alan_danger_1', 'ines_danger_2', 'alan_danger_2', 'ines_danger_3'); }
    if (F().mag_monster) await say('ines_monster');
    await say('ines_reserve', 'ines_plan', 'alan_why', 'ines_why_2');
    await S.posed('fluster', () => say('alan_deny_why_2'));
    await say('ines_coward', 'alan_coward');
    F().knows_brotherhood = true; F().ines_plan = true; // ines_sketch_3 (the fado lead) now plays when she reads the register
    G.refreshNpcs();
  };
  S.inesLedger = async function () {
    if (F().ch === 3 && F().has_tongue && F().founder_order) return S.ch3End();
    return say(F().decoded ? 'alan_look_ledger_decoded' : 'alan_fail_ines_item');
  };

  // ================================================================ STREET
  // once Alan is back from the docks (the quay, Zé's boat) it is night in the Alfama
  S.streetNight = () => !!(F().ch4_done || F().ch >= 5);
  ROOMS.street = {
    name: 'Alfama', bg: 'street', bgs: ['street_night'],
    bgFn: () => S.streetNight() ? 'street_night' : 'street',
    music: () => S.streetNight() ? 'alfama_night' : 'alfama_day', ambience: () => S.streetNight() ? 'street_night' : 'street', floor: 'cobble',
    fog: () => S.streetNight() ? 0.22 : 0.32, get fogRGB() { return S.streetNight() ? '70,80,105' : '214,218,216'; },
    // in front of the bench, not among its legs; while a tram goes by, only the side it leaves free
    get walk() { return tramX != null ? [[0, 578], [800, 593], [810, 612], [940, 612], [950, 595], [1280, 600], [1280, 640], [960, 628], [640, 621], [0, 618]] : [[0, 578], [800, 593], [810, 612], [940, 612], [950, 595], [1280, 600], [1280, 716], [0, 716]]; },
    scale: [578, 196, 716, 250],
    light: () => S.streetNight() ? { ambient: 'rgb(105,115,150)', base: 0.55 } : { ambient: 'rgb(214,214,214)', base: 0.9 },
    lights: () => S.streetNight() ? [
      { x: 522, y: 190, rgb: '255,200,130', kind: 'gas', seed: 2, glow: 90, ga: 0.45, power: 0.75, reach: 700, rim: 0.6, floor: [500, 560], height: 380 },
      { x: 1136, y: 318, rgb: '255,190,110', kind: 'flame', seed: 5, glow: 75, ga: 0.45, power: 0.75, reach: 620, rim: 0.6, floor: [1136, 590], height: 300 },
      { x: 130, y: 430, rgb: '255,200,130', glow: 60, ga: 0.15, power: 0.3, reach: 420, shadow: false },
      { x: 720, y: 60, rgb: '140,160,210', power: 0.15, reach: 1400, rim: 0.25, shadow: 0.2, floor: [720, 420], height: 1200 },
    ] : [
      { x: 522, y: 190, rgb: '255,220,150', kind: 'gas', seed: 2, glow: 70, ga: 0.35, power: 0.45, reach: 650, floor: [500, 560], height: 380 },
      { x: 1136, y: 318, rgb: '255,200,120', kind: 'flame', seed: 5, glow: 60, ga: 0.35, power: 0.5, reach: 600, floor: [1136, 590], height: 300 },
      { x: 240, y: 430, rgb: '255,210,140', glow: 70, ga: 0.12, power: 0.15, reach: 400, shadow: false },
      { x: 720, y: 60, rgb: '225,228,232', power: 0.2, reach: 1400, rim: 0.3, shadow: 0.3, floor: [720, 420], height: 1200 },
    ],
    entries: { default: [545, 612, 's'], shop: [250, 604, 's'], tavern: [1075, 628, 's'], map: [545, 612, 's'] }, // behind the rails
    // the shop sign and the bracket lantern stir on their hooks (scripts/swing_cut.py)
    layers: [
      ...['', '_night'].map(n => ({ when: () => S.streetNight() === !!n, n })).flatMap(({ when, n }) => [
        { img: 'street_sign' + n + '_under', x: 1139, y: 255, k: 0.5, when }, { img: 'street_lantern' + n + '_under', x: 1104, y: n ? 279 : 296, k: 0.5, when },
        { img: 'street_sign' + n, x: 1147, y: 263, k: 0.5, when, pivot: [1190, 266], swing: t => 1.6 * Math.sin(t * 0.8) },
        { img: 'street_lantern' + n, x: 1112, y: n ? 287 : 304, k: 0.5, when, pivot: [1132, n ? 287 : 304], swing: t => 1.2 * Math.sin(t * 0.9 + 0.6) },
      ]),
    ],
    animBack(g, t) {
      const im = G.bgImage();
      [[598, 188, 34, 62, 0], [632, 192, 38, 82, 1.3], [672, 195, 52, 70, 2.1], [726, 190, 72, 66, 0.7], [806, 168, 54, 76, 2.8], [866, 152, 54, 74, 1.9], [926, 120, 46, 86, 3.4]]
        .forEach(([x, y, w, h, ph]) => FX.sway(g, im, [x, y, w, h], t, 0.9, ph)); // laundry, barely stirring
      g.save(); g.beginPath(); g.rect(470, 0, 470, 150); g.clip();
      FX.birds(g, t, { y0: 30, y1: 120, n: 2, period: 21, color: 'rgba(70,72,78,0.55)', size: 9, x0: 440, x1: 980 });
      g.restore();
      FX.leaves(g, t, 600, 700, 17);
      FX.wisps(g, t, 557, 42, { n: 6, rise: 55, spread: 14, rgb: S.streetNight() ? '35,40,55' : '125,127,132', a: 0.1, size: 7, speed: 0.12, dark: true }); // chimney smoke
      FX.sway(g, im, [334, 164, 78, 26], t, 0.7, 0.5, true); // the geraniums in the window box
    },
    anim(g, t) { FX.wisps(g, t, 725, 320, { n: 4, rise: -150, spread: 50, rgb: S.streetNight() ? '90,100,125' : '228,230,232', a: 0.05, size: 46, speed: 0.04 }); }, // mist sliding down the stairs
    animFg(g, t) { S.drawTram(g, t); },
    ambient: [
      { id: 'npc_bench', name: 'Old man on the bench', anim: { wide: false }, frames: ['npc_bench', 'npc_bench_doze2', 'npc_bench_doze2', 'npc_bench_b'], idleHold: [9, 18], variantHold: [2.2, 4], x: 870, y: 592, h: 150, look: 'alan_npc_bench', talkFrames: ['npc_bench_talk1', 'npc_bench_talk2', 'npc_bench_talk3'], talk: () => S.benchTalk(), when: () => F().ch <= 4, // dozes (head lolling one way, then the other), now and then wakes with a start
        sets: { awake: { idle: ['npc_bench_awake', 'npc_bench_greet'], talk: ['npc_bench_talk1', 'npc_bench_talk2', 'npc_bench_talk3'], poses: { wake: 'npc_bench_b', confide: 'npc_bench_confide', wistful: 'npc_bench_wistful', drowsy: 'npc_bench_drowsy' } } } },
    ],
    occluders: [{ y: 206, poly: [[60, 150], [215, 150], [215, 215], [60, 215]] }], // balcony railing in front of the laundry woman
    hotspots: [
      { name: 'Old azulejos', rect: [0, 0, 440, 140], look: 'narr_look_azulejo' },
      { name: 'Sea-monster tile', rect: [316, 219, 97, 99], at: [360, 600], face: 'n', look: () => say('narr_look_azulejo', 'alan_look_monster'),
        items: { magnifier: async () => { F().mag_monster = true; await joke('alan_mag_monster'); } } },
      { name: 'Bookshop window', rect: [30, 320, 160, 230], look: 'narr_look_shopwindow' },
      { name: 'Street lamp', rect: [455, 140, 95, 410], look: () => say(S.streetNight() || F().ch >= 4 ? 'narr_look_lamp_night' : 'narr_look_lamp') },
      { name: 'The Alfama', rect: [600, 90, 300, 440], look: 'narr_look_street' },
      { name: 'Tram', get rect() { return S.tramRect(); }, when: () => S.tramVisible(), look: 'alan_npc_tram' },
      { name: 'House door', rect: [322, 335, 95, 205], at: [368, 595], face: 'n', look: 'narr_look_housedoor' },
      { name: 'Livraria Sanches', rect: [196, 318, 82, 238], at: [240, 594], exit: 'shop', entry: 'street' },
      { name: 'Taberna da Saudade', rect: [1035, 280, 90, 270], at: [1078, 612], exit: 'tavern', entry: 'street', look: 'narr_look_tavern_door', locked: () => !F().heard_song && !(F().reserve_raided || (F().knows_brotherhood && !F().ines_plan)), lockedLine: 'alan_tavern_shut' },
      { name: 'Tram 28 stop', rect: [515, 255, 55, 280], at: [548, 612], exit: 'map', entry: 'street', locked: () => F().ch >= 5 && !F().amalia_night, lockedLine: 'alan_call_amalia_first', // Chapter V: Amália first, then the Carmo
        look: 'narr_look_tram' },
    ],
  };
  // the two rails as painted, y at x; the car's near wheels stand on the front one
  const RAIL = [[0, 660], [320, 662], [640, 668], [960, 683], [1280, 703]], RAIL_BACK = [[0, 631], [320, 632], [640, 636], [960, 645], [1280, 658]];
  const on = (R, x) => { let i = 1; while (i < R.length - 1 && x > R[i][0]) i++; const [x0, y0] = R[i - 1], [x1, y1] = R[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); };
  // no car sets off while Alan is on the rails, in front of them, or on his way across
  const railsClear = () => { const p = G.player; return !!p && p.visible && !p.walking && p.y < on(RAIL_BACK, p.x) - 5; };
  // the tram passes along the foreground rails now and then, bell ringing
  let tramNext = 20, tramX = null, tramW = 0, tramT = 0, tramNight = null;
  // where the car is (its click area goes with it; the ground beside it stays free to walk on)
  S.tramRect = () => { const x = Math.max(0, tramX || 0); return [x, 130, Math.max(1, Math.min(1280, (tramX || 0) + tramW) - x), 584]; };
  S.tramVisible = () => tramX != null;
  S.tramNow = () => { tramNext = 0; }; // test hook: the next car comes now
  // the overhead contact wire over the front rails: hung from span wires every few metres, sagging a
  // little between them; the passing car's trolley pole presses it up where its wheel runs
  const WIRE_Y = 47, WIRE_SAG = 6, WIRE_SPAN = 520, WIRE_X0 = -120;
  const POLE_TIP = [1315, 10]; // the trolley wheel's top, in prop_tram sprite px
  S.drawWire = function (g, tip) {
    const base = x => { const u = ((x - WIRE_X0) % WIRE_SPAN + WIRE_SPAN) % WIRE_SPAN / WIRE_SPAN; return WIRE_Y + WIRE_SAG * 4 * u * (1 - u); };
    const lift = tip ? tip[1] - base(tip[0]) : 0;
    const y = x => { let v = base(x); if (tip) { const d = (x - tip[0]) / 260; v += lift * Math.exp(-d * d * 3); } return v; };
    const night = S.streetNight && S.streetNight();
    g.save(); g.lineCap = 'round';
    // span wires: from the hanger up and out of frame, toward the façades on either side
    g.strokeStyle = night ? 'rgba(12,14,20,0.75)' : 'rgba(42,44,48,0.6)'; g.lineWidth = 1.2;
    for (let hx = WIRE_X0; hx < 1400; hx += WIRE_SPAN) { g.beginPath(); g.moveTo(hx - 70, -2); g.lineTo(hx, WIRE_Y); g.lineTo(hx + 70, -2); g.stroke(); }
    g.strokeStyle = night ? 'rgba(8,9,14,0.9)' : 'rgba(30,31,35,0.85)'; g.lineWidth = 2.2;
    g.beginPath(); for (let x = -10; x <= 1290; x += 10) { if (x === -10) g.moveTo(x, y(x)); else g.lineTo(x, y(x)); } g.stroke();
    // a faint highlight along the top of the copper
    g.strokeStyle = night ? 'rgba(120,130,150,0.18)' : 'rgba(210,205,190,0.25)'; g.lineWidth = 0.8;
    g.beginPath(); for (let x = -10; x <= 1290; x += 10) { if (x === -10) g.moveTo(x, y(x) - 1); else g.lineTo(x, y(x) - 1); } g.stroke();
    g.restore();
  };
  // the same car after dark: the street's blue over it, its windows lit from inside
  const nightTram = im => {
    if (tramNight) return tramNight;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(96,106,142)'; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    return (tramNight = c);
  };
  S.drawTram = function (g, t) {
    const im = G.image('spr:prop_tram') || G.image('lay:prop_tram');
    // full size: a Remodelado car is about 1.8 people tall at the body, and runs on the front rails
    const h = 636, w = im ? im.width * h / im.height : 0, k = im ? h / im.height : 1;
    // (no car until its painting is here: it is fetched as soon as Alan is in the street)
    if (!im) { tramX = null; if (window.Engine.want) window.Engine.want('spr:prop_tram', true); }
    tramW = w;
    if (im && !window.FAST && tramX == null && t > tramNext && !G.isBusy && railsClear()) { tramX = 1500; tramT = t; Sound.sfx('tram', 0.85, 0.95 + Math.random() * 0.1); }
    if (window.FAST || tramX == null || !im) { S.drawWire(g, null); return; }
    tramX -= 520 * Math.max(0, Math.min(0.1, t - tramT)); tramT = t; // by the clock, not by the picture
    // on its wheels: the front and back ones on the near rail, wherever that is there (the line falls a little to the right)
    const xa = tramX + w * 0.3, xb = tramX + w * 0.7, ya = on(RAIL, xa), yb = on(RAIL, xb), a = Math.atan2(yb - ya, xb - xa), cx = tramX + w / 2, cy = (ya + yb) / 2 + 3;
    g.save(); g.translate(cx, cy); g.rotate(a);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0, -6, w * 0.48, 14, 0, 0, 7); g.fill();
    g.drawImage(S.streetNight && S.streetNight() ? nightTram(im) : im, -w / 2, -h, w, h); g.restore();
    // the wire goes over the pole's wheel, which runs pressed up against it
    const tx = POLE_TIP[0] * k - w / 2, ty = POLE_TIP[1] * k - h;
    S.drawWire(g, [cx + tx * Math.cos(a) - ty * Math.sin(a), cy + tx * Math.sin(a) + ty * Math.cos(a)]);
    if (tramX < -w) { tramX = null; tramNext = t + 45 + Math.random() * 25; }
  };

  // ================================================================ MAP
  ROOMS.map = {
    name: 'Lisbon', bg: 'map', bgs: ['map_night'], bgFn: () => F().ch >= 5 ? 'map_night' : 'map', parallax: false, player: false, vignette: 0.3, noSave: true,
    music: 'map_lisbon',
    anim(g, t) {
      const night = F().ch >= 5; // the last night: the same city, dark (art/bg/map_night)
      if (night || !S.seaLoop(g, 'map')) { // the river's loop, if it has one (js/story/sea.js; the map has no parallax, so it goes here), else the light below
      g.save(); g.beginPath(); [[180, 610], [300, 580], [490, 555], [740, 535], [1000, 525], [1200, 475], [1210, 560], [1100, 640], [900, 672], [600, 680], [300, 662], [150, 620]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.clip(); g.globalAlpha = night ? 0.16 : 0.5; FX.water(g, t * 0.5, 150, 480, 1060, 200, night ? '170,190,225' : '230,240,250'); g.restore(); } // light on the river
      FX.wisps(g, t, 449, 598, { n: 4, rise: 22, spread: 12, rgb: night ? '120,130,150' : '235,235,230', a: 0.16, size: 5, speed: 0.25 }); // the steamer's funnel
      FX.drawClouds(g, S.dayClouds, t, 4, 60, night ? 0.04 : 0.15); // haze drifting over the city
      for (const m of S.PINS) {
        const open = m.open(), seen = F()['seen_' + m.id] || (m.waiting && m.waiting());
        if (!open && !seen) continue;
        const p = 0.5 + 0.5 * Math.sin(t * 3 + m.x);
        if (open) FX.glow(g, m.x, m.y, 40 + p * 14, '255,120,60', 0.45);
        if (open && S.pinNext && S.pinNext() === m.id) { // the next place to go: a brighter glow and a ring
          FX.glow(g, m.x, m.y, 60 + p * 20, '255,170,80', 0.5);
          g.save(); g.strokeStyle = `rgba(255,210,122,${0.45 + 0.4 * p})`; g.lineWidth = 2.5;
          g.beginPath(); g.arc(m.x, m.y, 18 + p * 5, 0, 7); g.stroke(); g.restore();
        }
        g.fillStyle = open ? '#7a1408' : '#4a4038'; g.strokeStyle = '#2a0a04'; g.lineWidth = 3;
        g.beginPath(); g.arc(m.x, m.y, 11, 0, 7); g.fill(); g.stroke();
        g.fillStyle = open ? '#ffd27a' : '#8a8070'; g.beginPath(); g.arc(m.x, m.y, 4.5, 0, 7); g.fill();
      }
      if (F().clock) {
        g.font = "700 26px 'Cinzel', serif";
        g.fillStyle = night ? 'rgba(236,214,170,0.9)' : 'rgba(40,24,10,0.85)';
        g.textAlign = 'right';
        g.fillText(F().clock, 1240, 690);
        g.textAlign = 'left';
      }
    },
    hotspots: S.PINS.filter(m => m.waiting).map(m => ({ name: m.text + ' (' + m.waitText + ')', rect: [m.x - 30, m.y - 60, 60, 80], when: m.waiting,
      look: () => G.toast(m.waitText), use: () => G.toast(m.waitText) })).concat(S.PINS.map(m => ({ name: m.text, rect: [m.x - 30, m.y - 60, 60, 80], when: m.open,
      exit: m.go || (m.id === 'convent' ? (() => F().ch >= 5 ? 'convent_night' : 'convent') : m.id), entry: 'map', look: () => G.goRoom(m.go ? m.go() : m.id === 'convent' && F().ch >= 5 ? 'convent_night' : m.id, 'map') }))),
    labels: S.PINS.map(m => ({ x: m.x, y: m.y - 14, text: m.text, when: m.open })).concat(S.PINS.filter(m => m.waiting).map(m => ({ x: m.x, y: m.y - 14, text: m.text.replace(/ · .*/, '') + ' · ' + m.waitText /* (without the district: it would lie over the Sé's pin) */, when: m.waiting }))),
    enter() { for (const m of S.PINS) if (m.open()) F()['seen_' + m.id] = true; },
  };

  // ================================================================ POLICE
  // Rui behind the desk by his chair; his way out runs behind the desk to its left end, then
  // round that end to the door (the last step is taken in front of the desk, clear of it).
  // Teixeira stands at the other end, in front, on the desk phone.
  S.RUI_DESK = [540, 562];
  S.RUI_EXIT = [[285, 562], [225, 560]]; // (he crosses the desk's front line already clear of its end)
  S.COP_AT = [950, 672];
  const COP_WALK = [[60, 620], [776, 620], [812, 694], [1040, 694], [1052, 620], [1220, 620], [1280, 716], [0, 716]];
  // Teixeira at the desk phone. The set (approved) all faces the door: the phone at his ear (Canva) and, by Gemini from
  // it, twirling the cord, a look at his watch, his weight on the other hip, talking. ?copdoor=old brings back the old
  // set, which mixed front views with frames writing in a notepad held in the air.
  const COP_DOOR = !/[?&]copdoor=old\b/.test(location.search);
  // his reactions to Alan: shocked, embarrassed, blushing (the door set); the old set only had the blush
  const REACT = { shock: 'npc_phone_door_shock', embarrassed: 'npc_phone_door_embarrassed', blush: 'npc_phone_door_blush' };
  S.copReact = k => (!COP_DOOR ? 'npc_phone_blush' : window.SPRITES[REACT[k]] ? REACT[k] : REACT.blush);
  S.copStationFrames = () => COP_DOOR
    ? { frames: ['npc_phone_door1', ['npc_phone_door2', 'npc_phone_door1', 'npc_phone_door3', 'npc_phone_door1', 'npc_phone_door4']], talkFrames: ['npc_phone_door_talk', 'npc_phone_door1', 'npc_phone_door_talk', 'npc_phone_door4'],
        poses: { blush: 'npc_phone_door_blush', firm: 'npc_phone_door4' } }
    : { frames: ['npc_phone', ['npc_phone_b', 'npc_phone_b2', 'npc_phone_b3', 'npc_phone_b2', 'npc_phone_b']], talkFrames: ['npc_phone_b_talk', 'npc_phone_b2', 'npc_phone_b_talk', 'npc_phone_b3', 'npc_phone_talk'], poses: { blush: 'npc_phone_blush', firm: 'npc_phone_proud' } };
  ROOMS.police = {
    door: 'door_police', // the sound between rooms (engine/rooms.js passSound)
    name: 'Polícia Judiciária', bg: 'police', music: 'police_station', ambience: 'office', floor: 'tile',
    // round the front of Teixeira while he is on the desk phone: behind him is the telephone's cord
    get walk() { return S.copOnDuty() ? COP_WALK : [[60, 620], [1220, 620], [1280, 716], [0, 716]]; },
    scale: [606, 440, 716, 490],
    light: { ambient: 'rgb(206,220,196)', base: 0.8, flickerShade: 0.22 },
    lights: [
      { x: 720, y: 18, rgb: '235,248,225', kind: 'tube', seed: 3, glow: 260, ga: 0.09, power: 0.45, reach: 1100, rim: 0.45, floor: [720, 470], height: 900 },
      { x: 915, y: 265, rgb: '205,220,238', power: 0.28, reach: 800, rim: 0.6, shadow: 0.45, floor: [915, 500], height: 600 },
    ],
    entries: { default: [160, 655, 'e'], map: [160, 655, 'e'] },
    async enter() { S.copFace(); }, // (the curator's withdrawn complaint is now Alan's question: alan_ask_theft)
    layers: [{ img: 'police_drawer', x: 1006, y: 452, k: 0.5, when: () => F().drawer_open }, { img: 'police_cradle', x: 763, y: 339, k: 0.5, when: () => S.copOnDuty() }], // the desk phone with its receiver lifted: Teixeira has it
    // Rui and the officer stand behind the desk: the desk and what's on it are traced
    occluders: [{ y: 600, polys: [
      [[320, 397], [945, 397], [945, 426], [930, 428], [930, 606], [336, 606], [336, 428], [320, 426]],
      // the typewriter (paper, platen knobs, carriage), the file stack, the evidence bag on its papers, the mug
      [[387, 313], [451, 313], [453, 333], [468, 333], [478, 336], [485, 340], [484, 350], [477, 353], [472, 360], [479, 374], [485, 378], [485, 390], [468, 403], [370, 403], [366, 399], [366, 391], [371, 357], [367, 351], [359, 349], [358, 338], [366, 334], [388, 334]],
      [[497, 376], [521, 366], [571, 367], [575, 371], [577, 387], [575, 399], [561, 401], [497, 401], [494, 391], [495, 378]],
      [[616, 344], [680, 343], [680, 381], [697, 381], [699, 403], [580, 403], [581, 394], [597, 383], [615, 381]],
      [[723, 368], [733, 366], [733, 362], [740, 360], [767, 360], [770, 364], [770, 404], [734, 404], [733, 392], [724, 390]], [[806, 372], [811, 357], [834, 350], [871, 350], [890, 357], [894, 371], [886, 381], [891, 408], [776, 408], [776, 391], [812, 386], [818, 381]], // the desk phone, traced
    ], draw: g => S.copCordDesk(g) }], // the receiver's cord, where it lies across the desk
    animBack(g, t) {
      S.windowFog(g, t, [780, 202, 276, 126], '230,232,236', 0.22); if (S.copOnDuty()) { S.copFace(); S.copCordDesk(g); }
      FX.fan(g, t, 1180, 100, 21, 27); // the desk fan on the filing cabinet, running
      FX.glow(g, 1095, 293, 6, '255,140,60', 0.4 + 0.05 * Math.sin(t * 3)); // the coffee machine's pilot light
    },
    // the cord to the receiver when Alan has Teixeira in a pair frame (Teixeira himself draws it otherwise)
    animFg(g) { const cop = G.npc('npc_phone'), p = G.player; if (S.copOnDuty() && cop && !cop.visible && p.visible && S.CORD_AT[p.pose]) S.copCord(g, p); },
    anim(g, t) {
      FX.wisps(g, t, 751, 362, { n: 5, rise: 55, spread: 9, a: 0.12, size: 7, speed: 0.3 });
      FX.shaft(g, [[790, 205], [1050, 205], [1000, 716], [640, 716]], '225,232,236', 0.035);
      FX.motes(g, t, 700, 220, 340, 420, 22, '235,238,240');
      FX.moth(g, t, 720, 42, 80, 16, 4, 'rgba(20,20,18,0.8)'); // a fly round the fluorescent tube
    },
    npcs: [
      { id: 'rui', x: S.RUI_DESK[0], y: S.RUI_DESK[1], h: 365, dir: 'e', at: [690, 645], face: 'w', name: 'Inspector Mendonça', look: 'narr_look_rui', talk: () => S.talkRui(), when: () => !F().rui_out && F().ch !== 4, // (Chapter IV: Inês is ringing him, and he isn't at his desk)
        items: { coffee: () => say('rui_coffee'), file55: () => F().rui_times_said ? S.done() : say('rui_times'), any: 'alan_fail_rui_item' } },
    ],
    ambient: [
      { id: 'npc_phone', name: 'Officer Teixeira', ...S.copStationFrames(), x: S.COP_AT[0], y: S.COP_AT[1], dir: 'w', at: [S.COP_AT[0] + 105, S.COP_AT[1] + 33], face: 'w', look: 'alan_npc_phone', talk: () => S.flirtCop(), when: () => S.copOnDuty(), variantHold: [3, 6], overlay: (g, a) => S.copCord(g, a), items: { any: 'alan_fail_rui_item' } }, // front right, at the end of the desk, on the desk phone (the Inspector keeps to the other end)
    ],
    hotspots: [
      { name: 'Corkboard', rect: [275, 95, 355, 230], look: 'narr_look_board' },
      { name: 'Filing cabinet', rect: [1105, 180, 95, 285], look: () => say(F().drawer_open ? 'narr_look_cabinet_open' : 'narr_look_cabinet') },
      { name: () => F().drawer_open ? 'Open drawer' : 'Bottom drawer', rect: [1108, 465, 90, 115], at: [1065, 650], face: 'n',
        look: () => F().ch >= 2 ? joke('alan_look_drawer') : say('narr_look_cabinet'),
        use: () => F().drawer_open ? S.takeFile() : say(F().ch < 2 ? 'alan_drawer_ch1' : F().salt_seen ? 'alan_drawer_pull' : 'alan_drawer_stuck'),
        items: {
          magnifier: async () => { if (F().ch < 2) return say('alan_drawer_ch1'); F().salt_seen = true; await say('alan_salted'); },
          coffee: async () => {
            if (!F().salt_seen) return say('alan_drawer_stuck');
            G.takeItem('coffee'); sfx('salt_fizz'); await G.wait(window.FAST ? 20 : 900);
            await say('rui_coffee', 'alan_coffee');
            sfx('drawer_scrape'); F().drawer_open = true; await say('narr_drawer_open');
            await S.takeFile();
          },
          any: 'alan_fail_05',
        } },
      { name: 'Coffee machine', rect: [1032, 245, 80, 300], at: [1080, 642], face: 'n', look: 'narr_look_machine_coffee',
        use: () => say(F().ch >= 2 ? 'alan_machine_coin' : 'alan_coffee_ch1'),
        items: { coins: async () => {
          if (F().ch < 2 || !(F().askedDrawer || F().salt_seen)) return say('alan_coffee_ch1');
          if (G.has('coffee') || F().drawer_open) return S.done();
          spendCoin(1); sfx('coffee_machine'); await G.wait(window.FAST ? 20 : 1800); give('coffee'); await say('alan_coin_machine');
        }, any: 'alan_fail_02' } },
      { name: 'Evidence bag', rect: [610, 340, 76, 64], at: [532, 640], face: 'n', look: 'narr_look_evidence',
        take: () => say(!F().ruiMurders ? 'rui_hands_off' : F().sketched_tile ? 'alan_have_sketch' : F().ch === 1 && !F().rui_out && !F().teixeira_flirt ? 'rui_hands_off_after' : F().nodraw_heard && !F().teixeira_wall ? 'teixeira_nodraw_2' : 'alan_bag_draw'), // the loophole joke only while nobody has said no
        items: { notebook: async () => {
          if (!F().ruiMurders) return say('rui_hands_off');
          if (F().sketched_tile) return say('alan_have_sketch');
          // Teixeira guards the bag while the Inspector is out, until he's looking at the wall
          if (F().ch === 1 && !F().teixeira_flirt) {
            if (!F().rui_out) return say('rui_hands_off_after'); // they've talked: now it's 'not while I'm here'
            if (!F().teixeira_wall) { const again = F().nodraw_heard || (F().teixeira_step || 0) >= 1; F().nodraw_heard = true; return say(again ? 'teixeira_nodraw_2' : 'teixeira_nodraw'); } // polite, firm: not even a picture
          }
          await posed('write', async () => { await G.wait(window.FAST ? 20 : 900); await joke('alan_sketch'); });
          F().sketched_tile = true; give('sketch');
          if (F().rui_out) await S.ruiReturns();
        }, any: 'alan_fail_rui_item' } },
      { name: "Rui's coffee", rect: [724, 356, 56, 50], look: 'narr_look_coffee' },
      // today's Diário de Notícias on the front desk: weather, football, and the tides
      { name: 'Newspaper', rect: [491, 365, 90, 38], reach: false, at: [640, 645], face: 'n', look: 'alan_paper', take: 'alan_paper_wait' },
      { name: 'Door', rect: [70, 40, 120, 510], at: [235, 622], exit: 'police_out', entry: 'police' },
    ],
  };
  // the newspaper on the shop's counter: the front page, and on page six the advertisement that says where Lacerda's shop is
  // (nothing else does: the map opens it once this is read)
  S.readPaper = async function () {
    if (F().ch >= 4 || F().read_ad || (F().ch < 2 && !F().read_news)) { F().read_news = true; return say('narr_look_news', 'alan_news'); }
    sfx('page', 0.5); await say('narr_ad'); F().read_ad = true;
    await say(F().chose_chiado ? 'alan_ad_found' : F().rui_times_said ? 'alan_ad_known' : 'alan_ad_unknown');
  };
  S.takeFile = async function () {
    if (G.has('file55')) return say('alan_look_file');
    give('file55');
    await S.readFile55();
    await posed('read', () => say('alan_read_file'));
    await say('alan_lacerda_name_2'); // no suspect named over a surname (alan_lacerda_name retired)
    // the key to Ferreira's comes round later with Teixeira (rui_key no longer plays);
    // saves from before the flirt became a puzzle get it straight away, as before
    F().rui_times_said = true;
    // the same case, forty years on: so the times of his three, his mother, and the key that comes round with Teixeira (unannounced)
    await say('alan_rui_same', 'rui_same', 'rui_times'); S.lore && S.lore('times');
    await say('alan_ask_washer', 'rui_mae');
    if (F().flirted_cop) await say('rui_key_shop');
    else { await say('rui_key'); give('fkey'); await say('alan_accident'); }
    F().deaths_known = true; S.lore && S.lore('file1955');
  };
  S.talkRui = async function () {
    if (!F().metRui) { F().metRui = true; await say('rui_hello'); await joke('alan_rui_hello'); }
    await S.gossip('rui');
    await G.dialog([
      { line: 'alan_ask_murders', once: true, run: async () => {
        await say('rui_murders_1', 'rui_murders_2');
        if (!F().ruiMurders) await joke('alan_rui_locked');
        F().ruiMurders = true;
      } },
      { line: 'alan_ask_victims', when: () => F().ruiMurders, once: true, run: () => say('rui_victims_1', 'rui_victims_2') },
      { line: 'alan_ask_list', when: () => F().ruiMurders && !F().saw_list, run: async () => {
        await say('rui_list_1b');
        await S.readList(); // (rui_list_1 had 'old spelling')
        await say('alan_list_hand', 'rui_water');
        await joke('alan_water');
        F().saw_list = true;
        if (F().ch === 1 && !F().teixeira_flirt) await S.ruiLeaves();
      }, get bye() { return !!F().rui_out; } },
      { line: 'alan_ask_strange', when: () => F().ch === 1, once: true, run: () => say('rui_drawer_1', 'rui_drawer_2') },
      { line: 'alan_ask_1955', when: () => F().ch >= 2 && !F().askedDrawer, run: async () => { await say('rui_1955', 'rui_drawer_crowbars'); F().askedDrawer = true; } },
      { line: 'alan_ask_fog', once: true, run: async () => { await say('rui_fog'); F().rui_fog_heard = true; } },
      { line: 'alan_what_now', once: true, when: () => !!F().rui_fog_heard, run: () => say('rui_mother_2') }, // his mother's message, again
      { line: 'alan_ask_theft', when: () => S.theftDue(), run: () => S.theftTalk(true) },
      { label: 'Goodbye.', bye: true, run: () => say('rui_bye') },
    ]);
  };

  // ================================================================ TAVERN
  ROOMS.tavern = {
    door: 'door_tavern', // the sound between rooms (engine/rooms.js passSound)
    name: 'Taberna da Saudade', bg: 'tavern', bgs: ['tavern_night'],
    bgFn: () => F().ch >= 5 ? 'tavern_night' : 'tavern',
    music: () => F().ch >= 5 ? 'tavern_night' : 'tavern_day', ambience: () => F().ch >= 5 ? null : 'tavern', floor: 'wood',
    walk: [[0, 614], [1280, 614], [1280, 716], [0, 716]],
    scale: [568, 385, 716, 450],
    light: () => F().ch >= 5 ? { ambient: 'rgb(110,105,140)', base: 0.5, flickerShade: 0.25 } : { ambient: 'rgb(200,142,98)', base: 0.72, flickerShade: 0.3 },
    lights: () => F().ch >= 5 ? [
      { x: 985, y: 152, rgb: '255,180,90', kind: 'flame', seed: 3, glow: 120, ga: 0.3, power: 0.65, reach: 800, floor: [985, 590], height: 460 }, // the lantern by the bar, as by day
    ] : [
      { x: 453, y: 180, rgb: '255,180,90', kind: 'flame', seed: 1, glow: 120, ga: 0.28, power: 0.6, reach: 800, floor: [453, 560], height: 420 },
      { x: 985, y: 152, rgb: '255,180,90', kind: 'flame', seed: 3, glow: 120, ga: 0.28, power: 0.6, reach: 800, floor: [985, 590], height: 460 },
      { x: 770, y: 448, rgb: '255,190,100', kind: 'candle', seed: 7, glow: 50, ga: 0.3, power: 0.16, rim: 0, reach: 320, floor: [770, 610], height: 160, shadow: false, when: () => false }, // the couple's candle (couple retired)
    ],
    entries: { default: [140, 650, 'e'], street: [140, 650, 'e'] },
    // the two hanging lanterns sway a little on their chains, their flames with them (scripts/swing_cut.py)
    // (cut from the day and the night paintings; at night the left lantern is out)
    layers: [
      ...['', '_night'].map(n => ({ when: () => (F().ch >= 5) === !!n, n })).flatMap(({ when, n }) => [
        { img: 'tavern_lantern_l' + n + '_under', x: 416, y: 45, k: 0.5, when }, { img: 'tavern_lantern_r' + n + '_under', x: n ? 945 : 946, y: 55, k: 0.5, when },
        { img: 'tavern_lantern_l' + n, x: 427, y: 56, k: 0.5, when, pivot: [453, 58], swing: t => 1.3 * Math.sin(t * 1.05), over: n ? null : (g, t) => FX.flame(g, t, 452, 195, 16, 1) },
        { img: 'tavern_lantern_r' + n, x: n ? 956 : 957, y: 66, k: 0.5, when, pivot: [985, 68], swing: t => 1.1 * Math.sin(t * 0.9 + 1.7), over: (g, t) => FX.flame(g, t, 983, 176, 17, 3) },
      ]),
      // closing time: the card table with its two chairs upside down on it, and Duarte's stool, empty as soon as he is gone
      // for good (scripts/tavern_night_furniture.py; the floor starts at 614, so everyone passes in front)
      { img: 'tavern_door_day', x: 22, y: 120, k: 0.5, when: () => !S.streetNight() }, // the street past the open door by day (the painting has the night there)
      { img: 'tav_table_night', x: 227.5, y: 365, k: 0.5, when: () => F().ch >= 5 },
      { img: 'prop_matches', x: 0, y: 0, k: 0.5, when: () => false }, { img: 'prop_glass', x: 0, y: 0, k: 0.5, when: () => false }, // (loaded here, drawn by S.drawMatches and S.drawGlass)
      { img: 'tav_stool_night', x: 626.5, y: 446, k: 0.5, when: () => F().ch >= 5 },
      { img: 'tav_stool', x: 626.5, y: 446, k: 0.5, when: () => F().ch < 5 && F().duarte_scene },
    ],
    animBack(g, t) {
      if (S.streetNight()) { S.windowFog(g, t, [28, 135, 50, 395], '120,130,170', 0.16); FX.glow(g, 50, 268, 16, '255,200,130', 0.22 * FX.flicker(t, 4)); } else S.windowFog(g, t, [28, 135, 50, 395], '226,230,232', 0.12); // the street through the open door
    },
    anim(g, t) {
      if (F().ch < 5) FX.moth(g, t, 453, 180, 40, 22, 1); // round the left lantern
      if (F().ch < 5) FX.wisps(g, t + 2, 420, 400, { n: 5, rise: 90, spread: 14, rgb: '215,205,190', a: 0.05, size: 10, speed: 0.12 }); // pipe smoke over the cards
      if (F().ch < 5) { FX.motes(g, t, 360, 120, 700, 300, 26, '255,210,150'); }
      if (S.glassFloor) S.drawGlass(g, S.GLASS_FLOOR[0], S.GLASS_FLOOR[1]); // Amália's glass, set down on the floor in front of her
    },
    npcs: [
      { id: 'amalia', x: 1000, y: 618, dir: 'w', name: 'Dona Amália', look: 'narr_look_amalia', talk: () => S.talkAmalia(),
        items: { ginja: () => S.giveGinja(), sino_sheet: 'amalia_item_song', ledger: 'amalia_item_ledger', any: 'alan_fail_08' } },
    ],
    ambient: [
      { id: 'npc_lino', name: 'Senhor Lino', frames: ['npc_lino', 'npc_lino_b'], talkFrames: ['npc_lino_talkr', 'npc_lino_b'], talk: () => S.talkLino(), items: { coins: () => S.buyGinja() }, x: 1160, y: 520, h: 360, dir: 'w', at: [1226, 655], face: 'w', look: 'alan_npc_lino', when: () => F().ch < 5, idleHold: [2.5, 5], variantHold: [2.6, 3.4] },
      { id: 'npc_cards', name: 'Sueca players', anim: { seated: true }, frames: ['npc_cards', 'npc_cards_b'], talkFrames: ['npc_cards_b', 'npc_cards'], talk: S.chat('chat_cards', ['cards_talk_1', 'alan_cards_1'], ['cards_talk_2']), x: 355, y: 610, h: 292, look: 'alan_npc_cards', when: () => F().ch < 5, variantHold: [0.9, 1.5] },
      { id: 'npc_guitar', name: 'Duarte', loop: 'play', anim: { seated: true }, frames: ['npc_guitar', 'npc_guitar_b'], talkFrames: ['npc_guitar_talk1', 'npc_guitar_talk2', 'npc_guitar_talk3'], x: 676, y: 606, h: 326, at: [812, 648], face: 'w', look: 'alan_npc_guitar', talk: () => S.flirtGuitar(), when: () => F().ch < 5 && !F().duarte_scene }, // gone for good once he has visited Alan
      { id: 'npc_couple', name: 'A couple', frames: ['npc_couple', 'npc_couple_b'], x: 770, y: 610, h: 285, look: 'alan_npc_couple', when: () => false }, // retired: Alan and Duarte need the room
    ],
    occluders: [{ y: 600, polys: [[[880, 365], [1280, 365], [1280, 590], [880, 590]]], draw: g => {
      if (!F().matchesTaken) S.drawMatches(g, 912, 370); // (on the bar's top: they stood on its front edge)
      if (S.glassOnBar()) S.drawGlass(g, 1086, 371);
    } }, // the bar, in front of Lino (Amália's glass sits on it); and what of the two stands above its edge
    { y: 600.1, when: () => !F().matchesTaken, poly: [[898, 366], [898, 363], [904, 361], [925, 362], [925, 366]], draw: g => S.drawMatches(g, 912, 370) },
    { y: 600.1, when: () => S.glassOnBar(), poly: [[1079.5, 366], [1078, 350], [1093.5, 350], [1091.5, 366]], draw: g => S.drawGlass(g, 1086, 371) }],
    hotspots: [
      { name: 'Door', rect: [20, 100, 215, 450], at: [140, 640], exit: 'street', entry: 'tavern' },
      { name: 'Fado poster', rect: [265, 130, 135, 210], look: 'narr_look_poster' },
      { name: 'Old photograph', rect: [548, 178, 103, 100], at: [600, 625], face: 'n', look: async () => {
        await say('narr_look_photo');
        await S.showPhoto();
        await say('alan_photo');
        F().saw_photo = true;
      } },
      { name: 'Guitarra portuguesa', rect: [722, 135, 80, 210], look: 'narr_look_guitar' },
      { name: 'Box of matches', rect: [890, 350, 46, 28], at: [775, 650], face: 'n', when: () => F().ch < 5 && !F().matchesTaken, look: 'narr_look_candle',
        take: async () => {
          if (F().matchesTaken) return say('alan_fail_take');
          F().matchesTaken = true;
          give('matches');
          await say('amalia_matches');
          await say('alan_matches');
        } },
      { name: 'Bottles of ginjinha', rect: [960, 100, 320, 260], at: [1150, 660], face: 'n', look: 'narr_look_bottles',
        take: () => say(F().ch < 5 ? 'alan_take_bottle' : 'alan_fail_take'), items: { coins: () => S.buyGinja() } },
      { name: 'Bar', rect: [880, 362, 400, 220], at: [1150, 660], face: 'n', look: 'narr_look_bottles', items: { coins: () => S.buyGinja(), any: 'alan_fail_03' } },
      { name: 'Empty glass', rect: [1066, 342, 42, 36], at: [1225, 660], face: 'n', when: () => S.glassOnBar(), look: 'alan_look_glass',
        take: async () => { give('glass'); await say('alan_take_glass'); } },
    ],
    async enter() {
      if (F().ch >= 5 && !F().amalia_night) {
        F().amalia_night = true;
        await say('narr_tavern_night');
        const am = G.npc('amalia'); if (am) am.set = 'sing';
        await say('amalia_night_sing');
        if (am) am.set = null;
        await say('amalia_alone', 'alan_amalia_thanks');
      }
    },
  };
  S.buyGinja = async function () {
    if (F().ch >= 5) return say('alan_fail_take');
    if (G.has('ginja') || F().heard_song) return say('alan_have_ginja');
    if ((F().coins || 0) < 2) return say('alan_take_bottle');
    const lino = G.npc('npc_lino');
    if (lino) await say('lino_sell');
    spendCoin(2); sfx('coin');
    if (lino) {
      lino.idleIdx = 1;
      sfx('pour');
      await G.wait(window.FAST ? 20 : 1100);
      await say('lino_poured');
      lino.idleIdx = 0;
      if (!F().gag_lino && !F().visit_guitar) { F().gag_lino = true; await say('gag_lino', 'gag_alan_lino'); }
    }
    else sfx('pour');
    give('ginja', 2);
    await joke('alan_ginjinhas');
  };
  // "O Sino Afogado": Amália's fado, sung in Portuguese; the captions translate it
  S.SINO_SONG = Sound.playSong ? 'audio/music/o_sino_afogado.mp3' : null;
  S.SINO_LYRICS = [
    [19.5, "Nine days the fog lies over the river, over the quay;"],
    [27.2, "nine nights the bronze sleeps where no one hears it any more."],
    [35.8, "The founders, out of fear, cut out its tongue one day,"],
    [42.8, "and bound it with the blood that ran in their veins."],
    [50.0, "Oh, my bell-founder love, don't speak to me of your bell;"],
    [66.5, "for I know the sea is long, and your blood is your fate."],
    [79.5, "Where the Carmo prays without a roof, the stone weeps cold salt;"],
    [101.5, "turn the letters seven times, son of the bronze and the river."],
    [108.5, "If fear holds you, love, as it held those who made it,"],
    [115.5, "the sea waits, the sea is long: ring it backward, once and for all."],
    [125.5, "Oh, my bell-founder love, don't speak to me of your bell;"],
    [138.5, "for I know the sea is long, and your blood is your fate."],
    [159, ''],
  ];
  S.giveGinja = async function () {
    if (!F().askedSong) return say('alan_fail_08');
    if (!F().duarte_flirt) return say('amalia_conditions'); // sober, not alone, and never without Duarte
    const am = G.npc('amalia');
    await say('alan_give_ginja');
    F().ginja = 1; G.renderInv();
    sfx('glass_clink');
    am.idleIdx = 1; am.idleT = 30; await G.wait(window.FAST ? 20 : 700); // (from the stance the toast starts in)
    am.pose = 'toast'; G.player.pose = 'drink';
    await say('amalia_toast', 'alan_toast');
    am.pose = null; G.player.pose = null; G.takeItem('ginja');
    await G.wait(window.FAST ? 20 : 800);
    if (!G.has('glass') && !F().glassUsed) S.glassFloor = true; // she sets her glass down at her feet to sing
    // the song: the room freezes, the guitarist plays, Amália sings
    G.cutscene = true;
    try {
      const gui = G.npc('npc_guitar'); if (gui) gui.idleIdx = 1;
      if (!S.SINO_SONG) Sound.playMusic('fado');
      if (!S.SINO_SONG) am.set = 'sing';
      // the whole room plays its part (js/story/fado.js): Lino's bass, Duarte, the card players, Alan;
      // the recorded fado with English captions, the old spoken verses as the fallback
      await S.fadoPerformance(am, S.SINO_SONG ? Sound.playSong(S.SINO_SONG) : null);
      Sound.playMusic(G.room.music);
    } finally { am.set = null; G.cutscene = false; }
    await say('amalia_menino');
    await say('alan_song_back'); // 'ring it backward': the song's own word, and the final puzzle's
    await say('amalia_baptised', 'amalia_after_song');
    await joke('alan_ringer'); await say('amalia_called'); // 'a ringer' answers 'the last of the bell-hands'
    await say('amalia_face');
    await say('amalia_1955');
    F().heard_song = true;
    if (!G.has('glass') && !F().glassUsed) {
      // Alan crouches for the glass on the floor in front of Amália: his fingers close on it
      const p = G.player; S.glassFloor = true;
      await p.walkTo(S.GLASS_FLOOR[0] - 27, S.GLASS_FLOOR[1] + 4); p.dir = 'e';
      p.pose = 'pickup'; await G.wait(window.FAST ? 20 : 450); S.glassFloor = false; give('glass'); await G.wait(window.FAST ? 20 : 300); p.pose = null;
      await say('alan_take_glass');
    }
    S.glassFloor = false;
    await S.ch1End();
  };
  S.talkAmalia = async function () {
    if (F().ch >= 5) return S.done(); // (she said it as he came in)
    if (!F().amalia_hello_2) { F().amalia_hello_2 = true; await say('amalia_hello'); await say('amalia_hello_2'); } // the first time only
    await S.gossip('amalia');
    await G.dialog([
      { line: 'alan_ask_amalia_who', once: true, run: async () => {
        await say('amalia_who');
        const sh = S.showPhoto();
        await say('amalia_photo');
        await sh;
        F().saw_photo = true;
      } }, // the photograph opens on its own: it's the key to the box
      { line: 'alan_ask_amalia_fog', once: true, run: () => say('amalia_fog') },
      { line: 'alan_ask_amalia_photo', once: true, when: () => false, run: () => say('amalia_photo') }, // folded into the Joaquim topic
      { line: 'alan_ask_amalia_song', when: () => F().knows_brotherhood && F().saw_photo && !F().heard_song && !F().askedSong, run: async () => { await say('amalia_conditions'); F().askedSong = true; } },
      { label: 'Offer her a ginjinha.', when: () => G.has('ginja') && F().askedSong && !F().heard_song, get bye() { return !!F().duarte_flirt; }, run: () => S.giveGinja() },
      { line: 'alan_ask_amalia_box', once: true, when: () => F().saw_box && F().saw_photo && !F().amalia_box, run: async () => { await say('amalia_box_mine', 'alan_proof'); F().amalia_box = true; } },
      { label: 'Could you sing it again?', when: () => F().heard_song, once: true, run: () => say('amalia_sung') },
      { label: 'Goodbye.', bye: true, run: () => say('amalia_bye') },
    ]);
  };
  // Puzzle I-C: Rui leaves Teixeira to guard the evidence; Alan has to turn his head
  // (the officer faces the desk while he guards it, the wall once Alan has worked on him)
  S.copFace = function () {
    const cop = G.npc('npc_phone'); if (!cop) return;
    const wall = !!F().teixeira_wall && !F().teixeira_flirt; // scarlet, he turns his back on the room
    cop.def.flip = wall;
    // his back to Alan, whichever side Alan is on
    cop.dir = wall && G.player.x < cop.x ? 'e' : 'w';
    if (S.copTalk && !wall && G.player.x > cop.x) { cop.def.flip = true; cop.dir = 'e'; } // talking: he turns from the door to Alan
  };
  // Rui on his feet: standing straight (no coffee mid-stride)
  const ruiWalk = async (rui, pts) => {
    rui.idleIdx = 0; rui.idleT = 30; rui.h = 365;
    try { for (const [x, y] of pts) await rui.walkTo(x, y); } finally { rui.idleT = 4; }
  };
  S.ruiLeaves = async function () {
    await say('rui_leave'); // the coroner is waiting downstairs
    await say('rui_watch');
    const rui = G.npc('rui');
    if (rui) { await ruiWalk(rui, S.RUI_EXIT); await S.leaveBy(rui, 'corridor', { sound: 'door' }); } // behind the desk and round its end, not through it
    F().rui_out = true; S.copFace();
  };
  // Alan has his sketch and goes back to thank his distraction; the Inspector walks in on the two
  // of them. They spring apart; Rui is mildly surprised (he was out: he didn't see the flirting)
  S.ruiReturns = async function () {
    let rui = G.npc('rui'); const cop = G.npc('npc_phone'), p = G.player, T = ms => G.wait(window.FAST ? 20 : ms);
    let paired = false;
    if (cop) {
      await S.toCop(p, cop); p.dir = 'w';
      F().teixeira_wall = false; S.copFace(); // he turns back to Alan
      if (window.SPRITES.pair_cop_chest) paired = await S.pairIn(cop, 'pair_cop_chest');
    }
    await say('alan_cop_thanks');
    F().rui_out = false;
    if (!rui) { G.refreshNpcs(); rui = G.npc('rui'); } // (Alan left the room and came back: the Inspector wasn't there)
    let inside = null;
    if (rui) { rui.h = 365; rui.idleIdx = 0; rui.idleT = 30; inside = S.comeInBy(rui, 'corridor', [], { sound: 'door' }).then(() => { rui.dir = 'e'; }); } // the door opens on them
    else sfx('door');
    await T(500);
    // caught: both step smartly apart
    if (cop) {
      if (paired) await S.pairOut(cop, { dir: 'w' });
      cop.pose = S.copReact('shock');
      await Promise.all([p.walkTo(cop.x + 205, cop.y + 8), cop.walkTo(cop.x - 18, cop.y)]); // Alan one way, Teixeira (a half-step, the receiver to his ear) the other
      p.dir = 'w'; p.pose = 'fluster';
    }
    if (rui) {
      await inside; // a few steps in, and he stops: what's this?
      rui.dir = 'e';
    }
    await say('rui_back_1');
    await say('teixeira_back');
    await say('alan_back');
    if (cop) cop.pose = null; p.pose = null;
    if (rui) { const back = S.RUI_EXIT.slice(0, -1).reverse().concat([S.RUI_DESK]); await ruiWalk(rui, back); rui.dir = 'e'; }
    await say('rui_back_3'); // a friend's warning ('rui_back_2' no longer plays)
    F().teixeira_flirt = true; F().flirted_cop = true; S.copFace();
  };
  // into and out of the two paintings with Alan in one frame: he is in them himself, and a dissolve showed two of him
  { const AF = S.CHARS.alan.frames; AF.pairCut = Object.assign(AF.pairCut || {}, { pair_cop_chest: 1, pair_cop_arm: 1 }); }
  S.flirtCop = async () => { S.copTalk = true; try { await flirtCop(); } finally { S.copTalk = false; S.copFace(); } };
  // back at the station (Chapter II), his mother still on the line: something else each time, then round again
  const COP_AGAIN = [['teixeira_again_1', 'alan_teixeira_again_1'], ['teixeira_again_2'], ['teixeira_again_3', 'alan_teixeira_again_3'], ['teixeira_again_4'], ['teixeira_again_5']];
  const flirtCop = async function () {
    const cop = G.npc('npc_phone'), p = G.player, T = ms => G.wait(window.FAST ? 20 : ms);
    const copPose = k => { if (cop) cop.pose = k; };
    if (F().ch >= 2 && F().teixeira_flirt) { const n = F().cop_again || 0; F().cop_again = n + 1; copPose(S.copReact('blush')); await say(...COP_AGAIN[n % COP_AGAIN.length]); copPose(null); return; }
    // before the Inspector leaves, and after the sketch: just a blush
    if (!F().rui_out || F().teixeira_wall) { copPose(S.copReact('blush')); if (F().cop_flirt_said) await G.wait(window.FAST ? 20 : 1600); else { F().cop_flirt_said = true; await say('phone_flirt_1'); } copPose(null); return; }
    // the pair frames: Alan steps to the spot where the painting leaves Teixeira exactly where he stands
    const pairUp = async k => !!(cop && window.SPRITES[k]) && S.pairIn(cop, k);
    const unpair = () => (p.pairKey ? S.pairOut(cop, { dir: 'w' }) : null); // facing him again
    const close = async () => { if (cop && Math.abs(p.x - (cop.x + 105)) > 8) await S.toCop(p, cop); p.dir = 'w'; };
    const step = () => F().teixeira_step || 0;
    await G.dialog([
      { line: 'alan_flirt_cop_1', when: () => step() === 0, run: async () => {
        p.pose = 'wink'; await T(200); p.pose = null; copPose(S.copReact('shock')); await say('teixeira_mae1'); copPose(null); F().teixeira_step = 1;
      } },
      { line: 'alan_flirt_cop_2', silent: true, when: () => step() === 1, run: async () => {
        if (!await pairUp('pair_cop_chest')) { await close(); p.pose = 'flirt'; copPose(S.copReact('embarrassed')); } // (the pair walks him to its own spot)
        await say('alan_flirt_cop_2'); // the hand goes to his chest as Alan says it
        await T(500); await unpair(); copPose(null); F().teixeira_step = 2;
      } },
      { line: 'alan_flirt_cop_3', silent: true, when: () => step() === 2, bye: true, run: async () => {
        if (!await pairUp('pair_cop_arm')) { await close(); p.pose = 'flirt'; copPose(COP_DOOR ? 'npc_phone_door4' : 'npc_phone_proud'); } // (npc_phone_proud is another uniform: long sleeves, a tie, a notebook)
        await say('alan_flirt_cop_3'); // ...and to his arm on the bicep line
        await say('phone_flirt_3'); await say('alan_flirt_cop_4');
        await unpair(); copPose(S.copReact('blush'));
        p.dir = 'w'; p.pose = 'swoon'; await T(600); p.pose = null; // where he stands, still facing him (stepping back turned him away and back)
        await say('teixeira_fine'); copPose(null); // (blushing through it)
        F().teixeira_step = 3; F().teixeira_wall = true; S.copFace(); // he turns to the wall, scarlet
      } },
      { label: 'Goodbye.', bye: true, run: () => {} },
    ]);
  };
  // Lino notices where Alan's eyes go
  S.talkLino = async function () {
    if (F().lino_teased) return say('lino_talk_2');
    F().lino_teased = true;
    if (F().duarte_scene) await say('lino_talk_1b', 'alan_lino_1b', 'lino_talk_3b'); // Duarte's stool is empty now
    else await say('lino_talk_1', 'alan_lino_1', 'lino_talk_3');
  };
  // Officer Teixeira mans the station phone in the early chapters, until he has visited Alan
  S.copOnDuty = () => F().ch <= 2 && !F().teixeira_scene; // declined, he's back on the station phone
  // Puzzle I (song): Duarte plays only for people who listen; Alan listens very closely
  S.flirtGuitar = async function () {
    const gt = G.npc('npc_guitar'), p = G.player;
    const gPose = k => { if (gt) gt.pose = k; };
    if (F().duarte_flirt) { gPose('npc_guitar_wink'); await G.wait(window.FAST ? 20 : 1600); gPose(null); return; } // (a wink: his line was said the first time)
    if (!F().askedSong) { gPose('npc_guitar_lean'); await say('duarte_listen'); gPose(null); return; }
    const talking = window.SPRITES.npc_guitar_talk1 ? null : 'npc_guitar_lean';
    const step = () => F().duarte_step || 0;
    await G.dialog([
      { line: 'alan_flirt_guitar_1', when: () => step() === 0, run: async () => {
        gPose('npc_guitar_flourish'); await G.wait(window.FAST ? 20 : 300); gPose(talking); await say('guitar_flirt_1'); gPose(null); F().duarte_step = 1;
      } },
      { line: 'alan_flirt_guitar_2', when: () => step() === 1, run: async () => {
        gPose('npc_guitar_wink'); await say('guitar_flirt_2'); gPose(null); F().duarte_step = 2;
      } },
      { label: 'Watch his hands.', when: () => step() === 2, bye: true, run: async () => {
        gPose(talking); await say('guitar_flirt_3');
        p.pose = 'fluster'; gPose('npc_guitar_lean'); await say('alan_flirt_guitar_3'); p.pose = null;
        // the lesson: his hand over Alan's on the neck of the guitar
        if (gt && window.SPRITES.pair_guitar_lesson) {
          await S.pairIn(gt, 'pair_guitar_lesson');
          await say('guitar_flirt_4', 'alan_flirt_guitar_4');
          await S.pairOut(gt, { dir: 'w' });
        } else await say('guitar_flirt_4', 'alan_flirt_guitar_4');
        gPose('npc_guitar_serenade'); await say('duarte_agree'); gPose(null);
        F().duarte_step = 3; F().duarte_flirt = true; F().flirted_guitar = true;
        if (G.npc('amalia')) await say('gag_amalia', 'gag_alan_amalia');
      } },
      { label: 'Goodbye.', bye: true, run: () => {} },
    ]);
  };
  // The receiver's coiled cord. The desk phone (layer police_cradle) has its receiver off; the cord
  // leaves the base, lies across the front of the desk and rises to the receiver in Teixeira's hand
  // (or in the pair frame when Alan is with him). CORD_AT: where the cord meets the receiver in
  // each frame, as fractions of the painting (unmirrored).
  S.CORD_AT = { npc_phone_door1: [0.286, 0.176], npc_phone_door2: [0.306, 0.178], npc_phone_door3: [0.30, 0.157], npc_phone_door4: [0.306, 0.178], npc_phone_door_talk: [0.306, 0.178], npc_phone_door_blush: [0.315, 0.232], npc_phone_door_shock: [0.30, 0.24], npc_phone_door_embarrassed: [0.56, 0.52],
    npc_phone: [0.3088, 0.1887], npc_phone_b: [0.5327, 0.2045], npc_phone_blush: [0.3351, 0.2503], npc_phone_proud: [0.6652, 0.5268],
    pair_cop_chest: [0.2225, 0.3719], pair_cop_arm: [0.2154, 0.1873],
    pair_lu_cop_in_chest_a01: [0.254, 0.223], pair_lu_cop_in_chest_a02: [0.239, 0.230], pair_lu_cop_in_chest_a03: [0.248, 0.280], pair_lu_cop_in_chest_a04: [0.225, 0.314], pair_lu_cop_in_chest_a05: [0.225, 0.332],
    pair_lu_cop_in_chest_a06: [0.192, 0.351], pair_lu_cop_in_chest_a07: [0.208, 0.351], pair_lu_cop_in_chest_a08: [0.214, 0.353], pair_lu_cop_in_chest_a09: [0.214, 0.354],
    npc_phone_talk: [0.3088, 0.1887], npc_phone_b_talk: [0.5327, 0.2045], npc_phone_b2: [0.5327, 0.2045], npc_phone_b3: [0.5327, 0.2045] };
  // the frames between two of Teixeira's paintings: the receiver goes from one's place to the other's (told from his feet)
  S.cordFrames = () => {
    const F = (S.CHARS.npc_phone || {}).frames || {}, P = window.SPRITES, C = S.CORD_AT;
    for (const [k, run] of Object.entries(F.inbetween || {})) {
      const [a, b] = k.split('>'), at = s => { const m = P[s]; return [(C[s][0] * m.w - m.ax) / m.h, (C[s][1] * m.hh - m.fy) / m.h]; };
      if (!C[a] || !C[b]) continue;
      const A = at(a), B = at(b);
      run.forEach((f, i) => { const u = (i + 1) / (run.length + 1), m = P[f]; if (m && !C[f]) C[f] = [((A[0] + (B[0] - A[0]) * u) * m.h + m.ax) / m.w, ((A[1] + (B[1] - A[1]) * u) * m.h + m.fy) / m.hh]; });
    }
  };
  // Alan goes round the front of the officer to his right-hand side, never behind his back (A22)
  S.toCop = async function (p, cop) {
    if (p.x < cop.x + 60) await p.walkTo(Math.max(cop.x - 40, Math.min(p.x, cop.x + 40)), Math.min(712, cop.y + 36)); // (along his front)
    await p.walkTo(cop.x + 105, cop.y);
  };
  // his gestures follow what he says: scarlet on the flustered lines, squared up on the refusal's second go
  Object.assign(S.LINE_POSE, { phone_flirt_1: ['npc_phone', 'blush'], teixeira_mae1: ['npc_phone', 'blush'], teixeira_nodraw_2: ['npc_phone', 'blush'] });
  S.CORD_DESK = [[803, 392], [808, 403], [822, 410], [872, 412], [916, 411]]; // from the base to the desk's front corner
  S.coilPath = function (g, pts, amp) {
    // a coiled cord: little loops along the path, a dark line and a faint highlight
    const seg = []; let L = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    const n = Math.max(8, Math.round(L / 1.2)), out = [];
    for (let k = 0; k <= n; k++) {
      let d = k / n * L, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const u = seg[i] ? d / seg[i] : 0, [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const tx = (x1 - x0) / (seg[i] || 1), ty = (y1 - y0) / (seg[i] || 1), a = k / n * L / 3.1 * Math.PI;
      out.push([x0 + (x1 - x0) * u - ty * Math.cos(a) * amp + tx * Math.sin(a) * amp * 0.5, y0 + (y1 - y0) * u + tx * Math.cos(a) * amp + ty * Math.sin(a) * amp * 0.5]);
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(8,9,11,0.95)'; g.lineWidth = 1.9; g.beginPath(); out.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.strokeStyle = 'rgba(120,128,134,0.35)';
    g.lineWidth = 0.7;
    g.beginPath();
    out.forEach(([x, y], i) => i ? g.lineTo(x + 0.4, y - 0.5) : g.moveTo(x + 0.4, y - 0.5));
    g.stroke();
  };
  S.copCordDesk = function (g) { if (!S.copOnDuty()) return; g.save(); S.coilPath(g, S.CORD_DESK, 2.1); g.restore(); };
  // where the receiver is: Teixeira's hand, or his hand in the pair frame
  S.cordEnd = function (a) {
    const key = a.cur || a.frameKey(), at = S.CORD_AT[key]; if (!at) return null;
    const A = a.place(key, a.lastFlip); if (!A) return null;
    const u = A.flipped ? 1 - at[0] : at[0];
    return [a.x + A.x + u * A.w, a.y + A.y + at[1] * A.h];
  };
  S.copCord = function (g, a) {
    const end = S.cordEnd(a); if (!end) return;
    // it meets the cord on the desk at the desk's corner, or, when he stands in front of the corner, where that cord goes behind him
    let [x0, y0] = S.CORD_DESK[S.CORD_DESK.length - 1]; const [x1, y1] = end;
    for (let i = 0; i < 20 && x0 > 846 && a.opaqueAt(x0, y0); i++) x0 -= 4;
    // slack: the cord drops from the receiver in a loose hanging loop, then climbs to the desk's corner
    const drop = Math.max(40, Math.min(150, (y0 - y1) * 0.9 + 40));
    const c1 = [x1 - (x1 - x0) * 0.1, y1 + drop], c2 = [x0 + (x1 - x0) * 0.15, y0 + 30];
    const pts = []; for (let i = 0; i <= 24; i++) { const u = 1 - i / 24, v = 1 - u;
      pts.push([v * v * v * x0 + 3 * v * v * u * c2[0] + 3 * v * u * u * c1[0] + u * u * u * x1, v * v * v * y0 + 3 * v * v * u * c2[1] + 3 * v * u * u * c1[1] + u * u * u * y1]); }
    g.save(); S.coilPath(g, pts, 2.3); g.restore();
  };
  // a matchbox with a sailing ship on the lid, at the near end of the bar
  S.drawMatches = function (g, x, y) {
    const im = window.Engine.IMG['lay:prop_matches']; if (im) return g.drawImage(im, x - 17, y + 1 - im.height / 2, im.width / 2, im.height / 2); // the painted one; below, what stands in if it's missing
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(1, 2.5, 15, 3.2, 0, 0, 7); g.fill();
    // side with the striking strip, then the blue lid with its little sailing ship
    g.fillStyle = '#d8c8a0'; g.fillRect(-12, -5, 24, 6);
    g.fillStyle = '#6a4a2a'; g.fillRect(-12, -3.5, 24, 3);
    const lid = g.createLinearGradient(-12, -10, 12, -5); lid.addColorStop(0, '#3e68b4'); lid.addColorStop(1, '#1c3462');
    g.fillStyle = lid; g.beginPath(); g.moveTo(-12, -5); g.lineTo(-10, -10); g.lineTo(14, -10); g.lineTo(12, -5); g.closePath(); g.fill();
    g.fillStyle = '#f3e6c4'; g.beginPath(); g.moveTo(-3, -6.2); g.lineTo(5, -6.2); g.lineTo(4, -5.4); g.lineTo(-2, -5.4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0.6, -9.4); g.lineTo(0.6, -6.4); g.lineTo(-2.4, -6.4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(1.4, -9); g.lineTo(1.4, -6.4); g.lineTo(3.8, -6.4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,25,15,0.85)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-12, 1);
    g.lineTo(-12, -5);
    g.lineTo(-10, -10);
    g.lineTo(14, -10);
    g.lineTo(14, -4);
    g.lineTo(12, 1);
    g.closePath();
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(-9.5, -9.4); g.lineTo(13, -9.4); g.stroke();
    g.restore();
  };
  S.glassOnBar = () => F().heard_song && !G.has('glass') && !F().glassUsed && !S.glassFloor;
  S.GLASS_FLOOR = [940, 642]; // on the boards just in front of Amália (she stands at 1000, 618)
  // a small ginjinha glass left on the bar, with a red dreg and a highlight
  S.drawGlass = function (g, x, y) {
    const im = window.Engine.IMG['lay:prop_glass']; if (im) return g.drawImage(im, x - 10, y + 1 - im.height / 2, im.width / 2, im.height / 2);
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(0, 1, 9, 2.5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(220,230,235,0.28)'; g.strokeStyle = 'rgba(255,245,230,0.75)'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(-7, -22); g.lineTo(-5, 0); g.lineTo(5, 0); g.lineTo(7, -22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(150,20,30,0.85)'; g.beginPath(); g.moveTo(-5.4, -5); g.lineTo(-5, 0); g.lineTo(5, 0); g.lineTo(5.4, -5); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.moveTo(-4, -19); g.lineTo(-3, -4); g.stroke();
    g.restore();
  };
  S.ch1End = async function () {
    await G.say('narr_ch1_end', { offscreen: true });
    await S.chapter(2, 'narr_ch2_card');
    await say('alan_time_2'); // what moves the clock on: the answers, not the walking
  };
})();
