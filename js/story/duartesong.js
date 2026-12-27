// Duarte's visit, accept: "A Flauta de Pé", a fado he sings about the bookseller, played over 22 paintings in place of the
// conversation upstairs (handoff 187). The paintings, their order and the English lines are the user's, from the love
// scene board; the song is the user's (Suno), its long guitar breaks shortened. ?duarte=talk plays the scene as it was.
(function () {
  const S = window.S;
  // [seconds of the song at which the line is sung, its English]: one painting each, still_flauta_01..22
  const LINES_EN = [
    [6.14, "I came in with my guitar, a book in hand,"],
    [13.14, "asked for his fingers: \"It's only a lesson.\""],
    [18.4, "But fado singers lie, and the kiss didn't,"],
    [25.52, "my shirt slipped, and the bookseller saw."],
    [32.2, "I pulled off his t-shirt, he got lost inside,"],
    [35.82, "and when I found his lips, all thinking stopped."],
    [39.48, "The stubborn buckle wouldn't help,"],
    [42.42, "so he pinned my wrists to teach me to wait."],
    [46.42, "I gave him a push, he fell on the bed laughing,"],
    [52.84, "I went right after him, I never give up."],
    [58.34, "I looked down on him like a lord,"],
    [63.26, "and he, on the pillow: \"Well, my singer?\""],
    [75.5, "Let me look at you, there's no hurry,"],
    [78.74, "I stopped a finger from his mouth to show him who rules"],
    [81.84, "Only to go down, to play his instrument with skill"],
    [85.3, "and he gave me the music of moans of pleasure"],
    [88.78, "But when I finished the song, he turned the game and caught me on the bed,"],
    [95.5, "rose up, showing off, and my flute on fire."],
    [102.62, "From up there he smiled, master of it all,"],
    [109.5, "then laid his face down to play my instrument too"],
    [116.42, "Legs tangled, no telling whose is whose,"],
    [123.26, "I'll leave his beautiful back for some other time"]
  ];
  // the sheet he gives Alan afterwards (S.readLyrics, docs.js): the words as sung, and the English of the captions
  S.FLAUTA_PT = [
    'Cheguei de guitarra, com um livro na mão,|pedi-lhe os seus dedos: “É só uma lição.”|Mas mente o fadista, e o beijo não mentiu,|caiu-me a camisa, e o livreiro bem viu.|Despi-lhe a camisola, perdeu-se no linho,|e ao achar-lhe a boca, perdi o caminho.',
    'Teimosa, a fivela não quis ajudar,|e ele prendeu-me os pulsos: “Aprende a esperar.”|Num leve empurrão, tombou a rir no leito,|e eu fui atrás dele, que a desistir não me ajeito.|Olhei-o do alto, qual rei ao seu chão,|e ele, na almofada: “Cantor, e então?”',
    'Deixa-me olhar-te, que a noite é vagar,|neguei-lhe a minha boca, p’ra ver quem vai mandar.|Desci, p’ra tocar-lhe o instrumento a preceito,|e ele deu-me por música gemidos do peito.|Mal finda a cantiga, virou-se a maré,|apanhou-me na cama, e a flauta de pé.',
    'Lá do alto sorria, senhor da canção,|e tocou-me a flauta com alma e com mão.|Pernas enleadas, não sei qual é qual,|e as costas tão belas... ficam p’ra outro final.',
  ];
  S.FLAUTA_EN = [[0, 6], [6, 12], [12, 18], [18, 22]].map(([a, b]) => LINES_EN.slice(a, b).map(l => l[1]).join('|'));
  const still = i => 'still_flauta_' + String(i + 1).padStart(2, '0');
  S.FLAUTA = LINES_EN.map((l, i) => still(i));
  S.DUARTE_SONG = !/[?&]duarte=(talk|old)\b/.test(location.search);
  window.EXTRA_STILLS = (window.EXTRA_STILLS || []).concat(S.FLAUTA);

  S.flauta = async function () {
    const { G } = S, E = window.Engine;
    // the camera: slowly in on one painting, slowly out on the next
    const cam = i => ({ zoom: i % 2 ? [1.08, 1.01] : [1.01, 1.08], pan: [[0.5, 0.5], [0.5, 0.44]] });
    const fetch = i => { if (E.want && !window.FAST) S.FLAUTA.slice(i, i + 4).reverse().forEach(n => E.stillKeys(n).forEach(k => E.want(k, true))); };
    const len = i => (i + 1 < LINES_EN.length ? LINES_EN[i + 1][0] : LINES_EN[i][0] + 8) - (i ? LINES_EN[i][0] : 0);
    fetch(1);
    if (E.ensure && !window.FAST) await E.ensure(E.stillKeys(still(0)));
    Sound.cue(null); // the song is the only music
    // the title over black, on the guitar; the first painting rises from the black once the title has gone (he sings at
    // 6.14 s). The painting used to be up already, and showed through the title as it came and went (user, 26 Dec).
    await G.fade(true);
    const song = Sound.playSong(Sound.trackUrl('a_flauta_de_pe'), 1.5);
    const title = G.card('A Flauta de Pé', 'Duarte', 4200).then(() => { G.stillTo(still(0), Object.assign({ dur: len(0) - 3 }, cam(0))); return G.fade(false); });
    let on = 0;
    const turn = setInterval(() => {
      if (!E.still) return; // (the title is still up)
      const t = song.el.currentTime; let k = 0;
      LINES_EN.forEach(([at], i) => { if (t >= at - 0.35) k = i; });
      if (k !== on) { on = k; G.stillTo(still(k), Object.assign({ cross: true, dur: len(k) + 1 }, cam(k))); fetch(k + 1); }
    }, 80);
    try { await G.lyrics(song, LINES_EN, 'guitar'); }
    finally { clearInterval(turn); await title; }
    await G.wait(window.FAST ? 20 : 900);
  };
})();
