// Close-up documents: the ledger, the 1955 file, the list, the tide card,
// Ferreira's repair book, the notebook, the tide clock, the photograph.
(function () {
  const { G, F, say } = window.S;
  const PAPER = 'close:paper_aged';
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const shift = (s, k) => s.replace(/[A-Z]/g, c => ABC[(ABC.indexOf(c) + k + 26) % 26]);
  S.cipher = { ABC, shift, PLAIN: 'THE BROTHERHOOD RANG THE DROWNED BELL' };
  const enc = s => shift(s.toUpperCase(), 7);

  const RITE = 'SHOULD THE TONGUE BE FOUND LET THE LAST OF THE BELL HAND RING IT BACKWARD AGAINST THE ORDER THE FOUNDERS RANG THE CITY LAST TO FIRST AT A TURNING OF THE TIDE WITH HIS OWN BLOOD ON THE BRONZE';
  const P1955 = 'AFONSO LACERDA DROWNED IN HIS OWN WATER I HAD THE TONGUE IN MY HAND AND THE BELL BEFORE ME AND I RAN HIS BOY WATCHED THE LACERDAS ARE PATIENT GOD FORGIVE ME SO AM I';

  const ledgerPages = () => {
    const d = F().decoded;
    const pages = [
      { img: PAPER, cls: 'doc-ledger', html: d
        ? `<h3>The Brotherhood rang the drowned bell</h3><p><i>Lisbon, 1756.</i> Set down by the four founders in the old cipher, the key cut in the weeping stone of the Carmo.</p><p class="cipher">${enc(S.cipher.PLAIN)}</p>`
        : `<h3>&nbsp;</h3><p class="cipher">${enc(S.cipher.PLAIN)}</p><p class="cipher">${enc('THE FOUR FOUNDERS SET THIS DOWN IN SEVENTEEN FIFTY SIX')}</p><p class="cipher">${enc('THE KEY IS CUT IN THE WEEPING STONE')}</p>` },
      { img: PAPER, cls: 'doc-ledger', html: d
        ? `<h3>The rite</h3><p>Should the tongue be found, let the last of the bell-hand ring it backward, against the order the founders rang the city: <b>last to first</b>, at a turning of the tide, with his own blood on the bronze.</p>`
        : `<p class="cipher">${enc(RITE)}</p>` },
      { img: PAPER, cls: 'doc-hand', html: d
        ? `<p>1955.</p><p>Afonso Lacerda drowned in his own water. I had the tongue in my hand and the bell before me, and I ran. His boy watched.</p><p>The Lacerdas are patient. God forgive me, so am I.</p><p style="text-align:right">J. S.</p>`
        : `<p class="cipher" style="font-family:'Homemade Apple',cursive">${enc(P1955)}</p>` },
    ];
    if (F().genealogy_read) pages.push(...S.genealogyPages());
    return pages;
  };
  S.readLedger = async function (quiet) { await G.closeup(ledgerPages()); if (!quiet) await say(F().genealogy_read ? 'alan_look_ledger_genealogy' : F().decoded ? 'alan_look_ledger_decoded' : 'alan_look_ledger'); };

  S.genealogyPages = () => [
    { img: PAPER, cls: 'doc-hand', html: `<p style="font-family:'IM Fell English',serif;text-align:center">The Founders · 1755</p>
      <p>Ferreira — … — Augusto Ferreira, clockmaker, Baixa. Never married. The last.</p><p>Bastos — … — Fernando Bastos, schoolmaster, retired, Graça. A daughter, d. 1971. The last.</p>
      <p>Coutinho — … — Maria Coutinho, fishwife, Madragoa. Her son, José. Father lost at sea, 1961. Fisherman, the <u>Maria Fé</u>, Cais do Sodré. I have told Maria. I have not told the boy. <i>J.S., 1994</i></p>
      <p>Sanches — … — Joaquim — Pedro, lost at sea 1962 — Alan. Raised by me. Knows nothing.</p><p style="margin-top:.8em"><i>Let him not know. Let him sleep.</i></p>` },
  ];

  S.readFile55 = async function (quiet) {
    await G.closeup([
      { img: PAPER, cls: 'doc-typed', html: `<div class="stamp">INEXPLICADO</div><p>POLÍCIA JUDICIÁRIA — LISBOA</p><p>PROCESSO 55/114 · NOVEMBRO 1955</p><p>Nevoeiro de nove dias. Dois afogamentos.</p>
        <p>1. Estivador, Alfama. Encontrado na cama, quarto fechado, pulmões com água do mar. Azulejo azul no quarto (sino sob ondas).</p>
        <p>2. A. Lacerda, antiquário. Encontrado na cisterna inundada sob o Convento do Carmo.</p>
        <p>Testemunhas: J. Sanches, livreiro, 43 anos ("encontrou o segundo corpo"). Um menor, acólito, sem nome. Uma lavadeira, recusou assinar.</p><p>Arquivado: INEXPLICADO.</p>` },
    ]);
    if (!quiet) await say('alan_look_file');
  };

  // Ferreira's table of turnings for the ten days of the fog. Novel I fixes these: Wed 8 at 03:14, Sat 11 at 13:30,
  // Wed 15 (today) at 06:03, 12:15 and 18:25, and tonight's 00:35. The rest are spread evenly between them (about
  // 6 h 20 min apart), so a day has three turnings or four. Each death comes two minutes before one.
  S.tideRows = () => {
    const at = (day, h, m) => (day - 1) * 1440 + h * 60 + m;
    const [ferreira, bastos, maria] = [at(2, 3, 14), at(5, 13, 30), at(9, 6, 3)];
    const turns = [];
    const spread = (from, to, n) => { for (let k = 0; k < n; k++) turns.push(Math.round(from + (to - from) * k / n)); };
    for (let t = ferreira - 380; t >= 0; t -= 380) turns.unshift(t);
    spread(ferreira, bastos, 13); spread(bastos, maria, 14);
    turns.push(maria, at(9, 12, 15), at(9, 18, 25), at(10, 0, 35), at(10, 6, 47), at(10, 12, 59), at(10, 19, 11));
    const rows = Array.from({ length: 10 }, () => []);
    for (const t of turns) rows[Math.floor(t / 1440)].push(t % 1440);
    return rows;
  };
  // the turning each death came just before: row (day - 1) -> [minutes, who, when]
  const DEATHS = { 1: [194, 'Ferreira', '03:12'], 4: [810, 'Bastos', '13:28'], 8: [363, 'M. Coutinho', '06:01'] };
  // a row's cells, padded to four; mark: ring the turning a death came before
  const tideCells = (r, i, mark) => [0, 1, 2, 3].map(k => `<td class="${mark && DEATHS[i] && DEATHS[i][0] === r[k] ? 'circled' : ''}">${r[k] === undefined ? '' : hm(r[k])}</td>`).join('');
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  S.readTideCard = async function (quiet) {
    const rows = S.tideRows().map((r, i) => `<tr><th>${i + FOG_DAY1}</th>${tideCells(r, i, F().ze_believes)}</tr>`).join('');
    await G.closeup([{ img: PAPER, cls: '', html: `<h3 style="font-family:'IM Fell English',serif">Viragens da maré</h3><table class="doc-table"><tr><th>Nov.</th><th colspan="4">turnings</th></tr>${rows}</table>
      <p class="doc-hand" style="margin-top:0.8em">The river keeps strange hours in fog. —&nbsp;F.</p>` }]);
    if (!quiet && !F().tidecard_looked) { F().tidecard_looked = true; await say('alan_look_tidecard'); }
  };

  S.readList = () => G.closeup([{ img: PAPER, cls: 'doc-hand', html: `<p>&nbsp;</p><p>Ferreira</p><p>Bastos</p><p>Coutinho</p><p>Sanches</p><p style="text-align:right;font-size:0.8em">— if anything happens to me —</p>` }]);
  S.readRepair = () => G.closeup([
    { img: PAPER, cls: 'doc-hand', html: `<p>Out. 1995 — Tide clock, for myself, because the river is keeping time and I want to see it.</p><p>Out. 1995 — Lacerda, vitrine lock, spare cut. (He asked twice.)</p>` },
    { img: PAPER, cls: 'doc-hand', html: `<p>1961 — note for the next man at this bench:</p><p>All my founder locks share one key-square. Ferreira, Bastos, Coutinho, Sanches. Old habit. Old families.</p>` },
  ]);
  // a list in the notebook, n entries to a page (late in the game one page doesn't hold them all)
  S.listPages = (title, items, n) => {
    const out = [];
    for (let i = 0; i < items.length; i += n) out.push({ img: PAPER, cls: 'doc-hand', html: `<p style="font-family:'IM Fell English',serif;text-align:center">${title}</p>` +
      items.slice(i, i + n).map(([, t]) => `<p style="font-size:0.85em">· ${t}</p>`).join('') });
    return out;
  };
  S.readNotebook = () => G.closeup([
    { img: PAPER, cls: 'doc-hand', html: `<p>milk · coffee · sardines (P.)</p><p><i>Sonnet XIV (unfinished)</i><br>The fog sits on the city like a cat…</p><p style="margin-top:2em">Mãe — 001 904 82? …</p>${F().vasco_thursday ? '<p>Dr. V. Teles — Sé, quintas (card)</p>' : ''}` },
    ...(F().sketched_tile ? [{ img: PAPER, cls: 'doc-hand', html: `<p>The tile: a bell in the waves. Blue on white.</p><svg viewBox="0 0 120 110" style="display:block;width:55%;margin:0.5em auto" fill="none" stroke="#2f3f78" stroke-width="2.4" stroke-linecap="round"><path d="M42 20 Q42 8 60 8 Q78 8 78 20 L86 58 L34 58 Z"/><path d="M30 58 L90 58"/><circle cx="60" cy="64" r="4"/><path d="M10 80 q10-8 20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M10 92 q10-8 20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M10 104 q10-8 20 0 t20 0 t20 0 t20 0 t20 0"/></svg>` }] : []),
    ...(F().tongue_sketched ? [{ img: PAPER, cls: 'doc-hand', html: `<p>Lacerda's glass case. 'Not for sale.'</p><svg viewBox="0 0 160 70" style="display:block;width:70%;margin:0.6em auto" fill="none" stroke="#3a3428" stroke-width="2.2" stroke-linecap="round"><circle cx="14" cy="35" r="6"/><path d="M20 35 L28 35"/><rect x="28" y="14" width="40" height="42" rx="7"/><path d="M36 15 L36 55 M60 15 L60 55"/><path d="M68 28 L78 30 L78 40 L68 42"/><path d="M78 32 L140 33 M78 38 L140 37"/><rect x="140" y="29" width="10" height="12" rx="4"/></svg><p>Loop, drum of a bob, collar, long shank, knob. Green in the dents.</p>${F().knows_twin ? '<p>A. says: <i>founders pour twice.</i> The twin is in the Sé reserve. Same pour, same marks. Never rung.</p>' : ''}` }] : []),
    // the two tongues, kept up to date: which is which, and where each one is now
    ...(F().knows_twin ? [{ img: PAPER, cls: 'doc-hand', html: `<p style="font-family:'IM Fell English',serif;text-align:center">Two tongues</p>
      <p><span style="font-family:'IM Fell English',serif">The bell's own.</span><br>Blessed, rung. The one that matters.<br>${F().twin_swapped ? 'With me now.' : "In Lacerda's glass case, on red velvet."}</p>
      <p><span style="font-family:'IM Fell English',serif">The twin.</span><br>Same pour, same marks, never rung. Good for nothing but looking the part.<br>${F().twin_swapped ? "On the red velvet, in the other one's dent. Lacerda thinks nothing has moved." : F().twin_lent ? 'Vasco lent it me. In my pocket.' : 'In the Sé reserve. Vasco has the key.'}</p>${F().twin_swapped ? '' : '<p>One for the other, and he never knows.</p>'}` }] : []),
    ...(F().founder_order ? [{ img: PAPER, cls: 'doc-hand', html: `<p>Ferreira 1611</p><p>Bastos 1648</p><p>Coutinho 1702</p><p>Sanches 1739</p><p>— ring last to first —</p>` }] : []),
    ...((F().lore || []).length ? S.listPages('The Bell', LORE.filter(([k]) => F().lore.includes(k)), 6) : []),
    ...(S.seaPages ? S.seaPages() : []), // Bastos's tapes (js/story/bastos.js)
  ]);
  // "The Bell": what Alan has pieced together, in the order the city told him
  const LORE = [
    ['irmandade', 'The Brotherhood: widows and shipowners. Wanted their drowned back.'],
    ['joaquim_card', 'Grandfather donated their things to a museum and told nobody. Family tradition.'],
    ['file1955', "It's happened before. 1955. Grandfather was there."],
    ['times', "Rui's times. Ferreira: Wednesday the 8th, 03:12. Bastos: Saturday the 11th, 13:28. Maria Coutinho: this morning, 06:01."],
    ['suit', "A man in a cream linen suit. Patient. Asking about Maria's son."],
    ['turnings', "They don't die at night. They die when the river turns. (Rui's times against the tide table.)"],
    ['celeste', 'Celeste: the river breathes. The tiles are bits of the sea. Bronze breaks them.'],
    ['reverse', "The bell was baptised in the sea. It doesn't send storms away. It invites them in."],
    ['godparents', "The Lacerdas were its godparents. That's why the water listens to them."],
    ['blood', 'Founders bled into the bronze. Only our blood makes it talk. Lucky us.'],
    ['order', 'Ring it backward, last to first: Sanches, Coutinho, Bastos, Ferreira. It renounces the sea.'],
    ['case', "Lacerda keeps a bell's tongue under glass. Not for sale. He'd notice a hair moved on the velvet."],
    ['twin', 'The founders cast two tongues from one pour. Only one was blessed and rung. The twin is in the Sé reserve. Grandfather put it there.'],
    ['father', 'Lacerda wants his father back. <s>So do I. Mine never came home either.</s>'],
  ];

  // Amália's fado as Duarte wrote it out: in Portuguese, and in English for the foreigner
  S.LYRICS_PT = `<h3 style="font-family:'Homemade Apple',cursive;font-size:1.05em;margin:0 0 .4em">O Sino Afogado</h3><p style="margin:0 0 .55em">Nove dias jaz a névoa<br>sobre o rio, sobre o cais;<br>nove noites dorme o bronze<br>onde não o ouvem mais.</p><p style="margin:0 0 .55em">Os fundidores, por medo,<br>cortaram-lhe a língua um dia,<br>e ataram-no com o sangue<br>que nas veias lhes corria.</p><p style="margin:0 0 .55em">Ai, meu amor de fundidor,<br>não me fales do teu sino;<br>que eu já sei que o mar é longo<br>e o teu sangue é teu destino.</p><p style="margin:0 0 .55em">Onde o Carmo reza sem tecto,<br>a pedra chora sal frio;<br>vira as letras sete vezes,<br>filho do bronze e do rio.</p><p style="margin:0 0 .55em">Se o medo te prender, amor,<br>como prendeu quem o fez,<br>o mar espera, o mar é longo:<br>toca-o ao contrário, de vez.</p><p style="margin:0 0 .55em">Ai, meu amor de fundidor,<br>não me fales do teu sino;<br>que eu já sei que o mar é longo<br>e o teu sangue é teu destino.</p>`;
  S.LYRICS_EN = `<h3 style="font-family:'Homemade Apple',cursive;font-size:1.05em;margin:0 0 .4em">The Drowned Bell</h3><p style="margin:0 0 .55em">Nine days the fog lies<br>over the river, over the quay;<br>nine nights the bronze sleeps<br>where no one hears it any more.</p><p style="margin:0 0 .55em">The founders, out of fear,<br>cut out its tongue one day,<br>and bound it with the blood<br>that ran in their veins.</p><p style="margin:0 0 .55em">Oh, my bell-founder love,<br>don't speak to me of your bell;<br>for I know the sea is long,<br>and your blood is your fate.</p><p style="margin:0 0 .55em">Where the Carmo prays without a roof,<br>the stone weeps cold salt;<br>turn the letters seven times,<br>son of the bronze and the river.</p><p style="margin:0 0 .55em">If fear holds you, love,<br>as it held those who made it,<br>the sea waits, the sea is long:<br>ring it backward, once and for all.</p><p style="margin:0 0 .55em">Oh, my bell-founder love,<br>don't speak to me of your bell;<br>for I know the sea is long,<br>and your blood is your fate.</p>`;
  const song = html => ({ img: PAPER, cls: 'doc-hand', html: `<div style="font-size:.92em;line-height:1.55">${html}</div>` });
  // a sheet's verses, n to a page and never one alone on the last (a whole song on one page was too small to read); end: signed at the foot of the last
  const songPages = (title, ps, n, end = '') => ps.reduce((out, v, i) => { if (i % n === 0 && !(i && i === ps.length - 1)) out.push([]); out[out.length - 1].push(v); return out; }, [])
    .map((l, i, all) => song((i ? '' : `<h3 style="font-family:'Homemade Apple',cursive;font-size:1.05em;margin:0 0 .4em">${title}</h3>`) + l.join('') + (i === all.length - 1 ? end : '')));
  const split = html => songSplit(html).slice(1), titleOf = html => html.match(/<h3[^>]*>(.*?)<\/h3>/)[1], songSplit = html => html.split(/(?=<p )/);
  const D = '<p style="text-align:right;margin-top:.6em">D.</p>';
  S.readSino = () => G.closeup([S.LYRICS_PT, S.LYRICS_EN].flatMap((h, i) => songPages(titleOf(h), split(h), 4, i ? D : '')));
  // and his own song, "Rima para Livreiro": the words he sings in Alan's room, the English from its captions (S.RIMA_LYRICS)
  S.RIMA_PT = [
    'Na loja onde a porta tem sino,|mora um rapaz que se esconde em papel.|Arruma os romances, mas foge ao destino|e guarda o coração num livro de cordel.',
    'Ai, meu lindo livreiro, disseste que não há rima:|achei cheiro, achei inteiro, na escada lá de cima;|achei primeiro e verdadeiro, entre o pó e o café;|volto à terça e à sexta, e o resto é questão de fé.',
    'Tem trinta e sete anos e pede andante,|faz de cada beijo uma graça a mais,|vai-se embora sempre um minuto antes,|com medo de ficar sozinho no cais.',
    'Eu trago doze cordas, nunca precisei de todas,|até o livreiro me pôr a afinar;|lá em baixo a Inês põe o rádio nas alturas|e o sino da cama começa a tocar.',
    'Dizem que há um sino afogado no rio|que toca p’ra quem não sabe ficar.|Não fujas, livreiro, que o Tejo é frio,|e eu tenho uma rima que é só p’ra te dar.',
    'Ai, meu lindo livreiro, já não digas que não há:|a rima era inteiro, e inteiro fico cá.|Fecha a loja devagar, deixa o sino por tocar,|que eu não vim comprar um livro: vim ensinar-te a ficar.',
    'Rima para livreiro? Há sempre.|É só continuar a procurar.',
  ];
  const verses = list => list.map(v => `<p style="margin:0 0 .55em">${v.split('|').map(x => `<span style="display:block;padding-left:1.2em;text-indent:-1.2em">${x}</span>`).join('')}</p>`);
  S.readLyrics = () => {
    if (G.flags.flauta_sung) return G.closeup([...songPages('A Flauta de Pé', verses(S.FLAUTA_PT), 2), ...songPages('The Standing Flute', verses(S.FLAUTA_EN), 2, D)]); // the song he sang him upstairs (duartesong.js)
    const en = S.RIMA_LYRICS.map(l => l[1]).filter(Boolean), of = [4, 4, 4, 4, 4, 5, 2]; let n = 0;
    const EN = of.map(k => en.slice(n, n += k).join('|'));
    return G.closeup([...songPages('Rima para Livreiro', verses(S.RIMA_PT), 2), ...songPages('A Rhyme for a Bookseller', verses(EN), 2, D)]);
  };
  // The fog came on the night of Monday 6 November 1995 (Novel I), so day 1 is Tuesday 7 and today, the ninth day,
  // is Wednesday 15 (the tenth dawn is Thursday 16)
  const FOG_DAY1 = 7;
  // the deduction, in Alan's notebook: the three deaths against the tide table
  S.deductionPage = () => {
    const rows = S.tideRows().slice(0, 9);
    const html = rows.map((r, i) => `<tr><th>${i + FOG_DAY1}</th>${tideCells(r, i, true)}<td style="font-family:'Homemade Apple',cursive;font-size:.8em">${DEATHS[i] ? `${DEATHS[i][1]} ${DEATHS[i][2]}` : ''}</td></tr>`).join('');
    return G.closeup([{ img: PAPER, cls: '', html: `<h3 class="doc-hand" style="margin:0">turnings vs. deaths</h3><table class="doc-table">${html}</table>
      <p class="doc-hand" style="margin-top:.6em">every one two minutes before a turning.</p>` }]);
  };
  // Ferreira's drawer: a brass four-wheel combination lock. Resolves true when it opens.
  S.drawerLock = function () {
    const code = F().lock_digits || (F().lock_digits = [0, 0, 0, 0]);
    let solved = false;
    if (window.FAST && code.join('') === '0312') { F().drawer_unlocked = true; return Promise.resolve(true); } // test hook: digits pre-set
    // the painted lock plate (art/closeups/close_drawerlock.jpg); only the wheels' numbers are drawn live
    return G.closeup([{ img: 'close:close_drawerlock', cls: 'land', canvas: { w: 1280, h: 720, draw(c) {
      const g = c.getContext('2d');
      const W = [315, 467, 625, 779], WY = 352, HW = 44, HH = 98, KNOB = [988, 356];
      const paint = () => {
        g.clearRect(0, 0, 1280, 720);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        W.forEach((x, i) => {
          g.save(); g.beginPath(); g.rect(x - HW, WY - HH, HW * 2, HH * 2); g.clip();
          g.fillStyle = 'rgba(60,38,14,0.32)'; g.font = '44px Georgia, serif';
          g.fillText((code[i] + 9) % 10, x, WY - 72); g.fillText((code[i] + 1) % 10, x, WY + 76);
          g.fillStyle = '#24170a'; g.font = 'bold 92px Georgia, serif'; g.fillText(code[i], x, WY + 4);
          // the wheel's curve: darker toward the top and bottom of the window
          const sh = g.createLinearGradient(0, WY - HH, 0, WY + HH);
          sh.addColorStop(0, 'rgba(40,24,6,0.55)');
          sh.addColorStop(0.28, 'rgba(40,24,6,0)');
          sh.addColorStop(0.72, 'rgba(40,24,6,0)');
          sh.addColorStop(1, 'rgba(40,24,6,0.6)');
          g.fillStyle = sh; g.fillRect(x - HW, WY - HH, HW * 2, HH * 2);
          g.restore();
        });
        if (solved) { // the latch gives: a warm glint on the knob
          const gl = g.createRadialGradient(KNOB[0], KNOB[1], 4, KNOB[0], KNOB[1], 90);
          gl.addColorStop(0, 'rgba(255,236,170,0.75)'); gl.addColorStop(1, 'rgba(255,220,140,0)');
          g.fillStyle = gl; g.beginPath(); g.arc(KNOB[0], KNOB[1], 90, 0, 7); g.fill();
        }
      };
      // the keys: left and right choose a wheel, up and down turn it (or the digit itself), Enter tries the knob
      let at = -1;
      const mark = () => { paint(); if (at >= 0 && !solved) { g.save(); g.strokeStyle = 'rgba(255,226,140,0.9)'; g.lineWidth = 4; g.strokeRect(W[at] - HW - 6, WY - HH - 6, HW * 2 + 12, HH * 2 + 12); g.restore(); } };
      const turn = (i, d) => { code[i] = (code[i] + d + 10) % 10; window.Sound && Sound.sfx('dial_click', 0.5, 0.9 + Math.random() * 0.2); at >= 0 ? mark() : paint(); };
      const onKey = e => {
        if (!c.isConnected) return document.removeEventListener('keydown', onKey, true);
        if (e.ctrlKey || e.metaKey || e.altKey || solved) return;
        const k = e.key;
        if (k === 'ArrowLeft' || k === 'ArrowRight') { at = at < 0 ? 0 : (at + (k === 'ArrowRight' ? 1 : 3)) % 4; mark(); }
        else if (k === 'ArrowUp' || k === 'ArrowDown') { if (at < 0) at = 0; turn(at, k === 'ArrowUp' ? 1 : 9); }
        else if (/^[0-9]$/.test(k)) { if (at < 0) at = 0; code[at] = +k; if (at < 3) at++; window.Sound && Sound.sfx('dial_click', 0.5); mark(); }
        else if (k === 'Enter' && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#closeup button'))) tryIt();
        else return;
        e.preventDefault(); e.stopImmediatePropagation();
      };
      document.addEventListener('keydown', onKey, true);
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'A lock of four wheels. Left and right choose a wheel, up and down turn it, Enter tries the drawer.');
      const tryIt = () => {
        if (solved) return;
        if (code.join('') === '0312') { solved = true; paint(); window.Sound && Sound.sfx('drawer_open', 0.6); F().drawer_unlocked = true;
          setTimeout(() => { const xb = document.querySelector('#closeup .x'); if (xb) xb.click(); else document.querySelector('#closeup').click(); }, 700); }
        else { window.Sound && Sound.sfx('drawer_rattle', 0.5); G.say('alan_wrong_code'); }
      };
      paint();
      c.style.cursor = 'pointer';
      c.onclick = async ev => {
        ev.stopPropagation();
        const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) * 1280 / r.width, y = (ev.clientY - r.top) * 720 / r.height;
        const i = W.findIndex(wx => Math.abs(x - wx) < HW + 14 && Math.abs(y - WY) < HH + 10);
        if (i >= 0) { at = -1; turn(i, y < WY ? 9 : 1); return; }
        if (Math.hypot(x - KNOB[0], y - KNOB[1]) < 80) tryIt();
      };
    } } }]).then(() => solved || !!F().drawer_unlocked);
  };
  // Tide clock face: the painted dial with hands drawn live
  S.showTideClock = (ticking) => G.closeup([{ img: 'close:close_tideclock', cls: 'square', canvas: { w: 600, h: 600, draw(c) {
    const g = c.getContext('2d'); let t0 = performance.now();
    const loop = now => {
      if (!c.isConnected) return;
      g.clearRect(0, 0, 600, 600);
      const s = ticking ? (now - t0) / 1000 : 0;
      const hand = (cx, cy, ang, len, w, col) => {
        g.save();
        g.translate(cx, cy);
        g.rotate(ang);
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, len * 0.15);
        g.lineTo(0, -len);
        g.stroke();
        g.restore();
      };
      hand(300, 270, (3 + 12 / 60) / 12 * Math.PI * 2 + s * 0.002, 110, 9, '#2a1a0a');
      hand(300, 270, (12 / 60) * Math.PI * 2 + s * 0.02, 170, 6, '#2a1a0a');
      hand(300, 270, s * Math.PI * 2 / 60, 180, 2, '#8a1a10');
      hand(300, 420, Math.sin(s * 0.6) * 0.9 * (ticking ? 1 : 0), 60, 5, '#1a2a4a');
      g.fillStyle = '#b8913f'; g.beginPath(); g.arc(300, 270, 10, 0, 7); g.fill(); g.beginPath(); g.arc(300, 420, 7, 0, 7); g.fill();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  } } }]);

  S.showPhoto = () => G.closeup([{ img: 'close:close_photo1934', cls: 'wide' }]);
  S.showPorthole = () => G.closeup([{ img: 'close:close_porthole', cls: 'square' }]);
  S.showClocks = () => G.closeup([{ img: 'close:close_clocks', cls: 'land', html: `<div class="doc-tags"><span style="left:11%;top:79%">F. 03:12</span><span style="left:33.5%;top:79%">B. 13:28</span><span style="left:56%;top:79%">C. 06:01</span><span style="left:79%;top:79%">J.C. 18:23</span></div>` }]);
  S.showBellMark = (text, id) => G.closeup([{ img: (window.CLOSEUPS || []).includes('close_bell_' + id) ? 'close:close_bell_' + id : 'close:close_bronze', cls: 'land', html: `<div class="doc-engrave">${text}</div>` }]);
})();
