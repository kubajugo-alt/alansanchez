// Usage: [SNAPS=<dir>] [SAVE=<save.json> START=<step> STOP=<step> SKIP=<n,n>] [LIST=1] node resume_play.mjs <url> : from a save on; the project's play.mjs, which also keeps the game's state after each step and every autosave written (with busy, cutscene, room at that moment)
// Full playthrough: starts a NEW game and plays it to the ending purely as a player would, then prints {"won":true}.
//
// usage: node scripts/tests/play.mjs [baseUrl]        (default http://localhost:8098/)
//   serve the repo root first: npx -y http-server -p 8098 -c-1 -s .
//   STEP_TIMEOUT=<ms> (default 90000) per step; VERBOSE=1 prints every step as it passes.
//
// Every step is one player action: Game.act(target, verb?, item?) on a hotspot (by name) or a character (by id),
// an exit hotspot to walk through a door / take the tram / pick a pin on the map, two inventory items combined by
// clicking their slots, or a mini-puzzle solved through its own DOM. Dialogue menus are answered by clicking the
// #dialog button whose visible text contains the given words. No story flag is ever set and no story function is
// called: flags are only READ, to check that each step did what it should (`expect`) and to report a failure.
// Exit code 1 and a report (step, room, Inês's hint, flags, inventory) if any step fails.
//
// Not quite a click on the screen, and why:
//  - window.FAST is on (as in smoke.mjs), so waits are short. FAST closes every close-up after 60 ms, which no
//    real click can beat: the drawer lock in Ferreira's workshop is therefore solved by dispatching the same click
//    events a player makes (wheel halves, then the knob) on its canvas the instant it opens (see `lock` below).
//  - FAST also makes the Sé key toss land at once (js/story/se.js tossGame), so its timing bar is never shown.
//  - Item-on-item uses the inventory slots' own click handlers (slot.click()), as the player clicks them.
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8098/';
const STEP_TIMEOUT = +process.env.STEP_TIMEOUT || 90000;
const VERBOSE = !!process.env.VERBOSE;

// ---------------------------------------------------------------- step builders
// act: Game.act(target, verb, item); `answers`: dialog buttons to click, in order (substring of their text)
const act = (name, target, verb, item, o = {}) => ({ name, kind: 'act', args: [target, verb || null, item || null], ...o });
const look = (name, target, o) => act(name, target, 'look', null, o);
const use = (name, target, item, o) => act(name, target, item ? null : 'use', item, o);
const take = (name, target, o) => act(name, target, 'take', null, o);
const talk = (name, target, answers, o = {}) => act(name, target, 'talk', null, { answers, ...o });
const go = (name, exitHotspot, room, o = {}) => act(name, exitHotspot, 'exit', null, { expect: `room === '${room}'`, ...o });
const combine = (name, a, b, o = {}) => ({ name, kind: 'combine', args: [a, b], ...o });

// walking between places: through the doors and the map, as the player does
const SHOP_TO_MAP = [go('shop: out to the street', 'Door to the street', 'street'), go('street: the tram stop', 'Tram 28 stop', 'map')];
const toMapFromStreet = [go('street: the tram stop', 'Tram 28 stop', 'map')];
const mapTo = (pin, room) => go(`map: ${pin}`, pin, room);
// ...always by way of the place's outside (js/story/outside.js), going in and coming out
const mapOut = (pin, out, door, room) => [mapTo(pin, out), go(`${out}: ${door}`, door, room)];
const outBy = (name, hotspot, out, o) => [go(name, hotspot, out, o), go(`${out}: back to the map`, 'Back to the map', 'map')];
const MAP_TO_SHOP = [mapTo('Alfama · Livraria Sanches', 'street'), go('street: into the bookshop', 'Livraria Sanches', 'shop')];

// ---------------------------------------------------------------- the walkthrough
const STEPS = [
  // ============================================================ CHAPTER I: The Fog
  { name: 'new game: the opening plays to the shop', kind: 'begin', expect: "room === 'shop' && f.ch === 1" },
  // Puzzle I-A: the machine, the sugar tin, the lamp (the cat moves off the desk), the drawer
  use('shop: play the answering machine', 'Answering machine', null, { expect: 'f.heard_machine' }),
  take('shop: the key in the sugar tin', 'Sugar tin', { expect: "has('key')" }),
  use("shop: switch off the banker's lamp", "Banker's lamp", null, { expect: 'f.lampOff' }),
  use("shop: the key on grandfather's desk", "Grandfather's desk", 'key', { expect: 'f.shop_drawer' }),
  take('shop: take the ledger', 'Ledger', { expect: "has('ledger')" }),
  take('shop: take the magnifying glass', 'Magnifying glass', { expect: "has('magnifier')" }),
  take('shop: coins from the register', 'Cash register', { expect: "has('coins') && f.coins === 3" }),
  go('shop: out to the street', 'Door to the street', 'street'),
  use('street: magnifier on the sea-monster tile (optional)', 'Sea-monster tile', 'magnifier', { expect: 'f.mag_monster' }),
  ...toMapFromStreet,
  ...mapOut('Polícia Judiciária', 'police_out', 'The door of the Judiciária', 'police'),
  // the drownings, then the list: Rui goes down to the coroner
  talk('police: Rui, the drownings and the list', 'rui', ['drownings', 'anything else'], { expect: 'f.saw_list && f.rui_out' }),
  // Puzzle I-C: Teixeira, three steps, then he turns to the wall
  talk('police: charm Teixeira', 'npc_phone', ['shoulders', 'oak bookcase', 'bicep'], { expect: 'f.teixeira_wall' }),
  use('police: notebook on the evidence bag', 'Evidence bag', 'notebook', { expect: "f.sketched_tile && has('sketch') && f.flirted_cop" }),
  ...outBy('police: out', 'Door', 'police_out'),
  ...MAP_TO_SHOP,
  use('shop: show Inês the sketch', 'ines', 'sketch', { expect: 'f.knows_brotherhood && f.ines_plan' }),
  ...SHOP_TO_MAP,
  // Puzzle I-D: the Sé
  ...mapOut('Sé de Lisboa', 'se_out', "The cathedral's door", 'se_museum'),
  look('museum: the panorama', 'Panorama of Lisbon, 1700'),
  look('museum: the gold', 'Gold of the fleets'),
  look('museum: the ex-votos', "Sailors' ex-votos"),
  look('museum: the shipwreck book', 'História Trágico-Marítima'),
  look('museum: the engraving', 'Engraving: 1 November 1755', { expect: '!f.se_plan_on' }),
  look('museum: the alminhas panel, the last of the six', 'Alminhas panel', { expect: 'f.se_exhibits >= 6 && f.se_plan_on' }),
  go('museum: into the cloister', 'Cloister', 'se_cloister'),
  look('cloister: the casting pit', 'Casting pit', { expect: 'f.saw_pit' }),
  look('cloister: the founder marks', 'Founder marks', { expect: 'f.saw_marks' }),
  look('cloister: the mould fragments', 'Mould fragments', { expect: 'f.saw_frags' }),
  talk('cloister: ask Vasco about the dig (he takes Alan into the pit)', 'vasco', ['pit, exactly', 'marks on the bricks', 'clay pieces'], { expect: 'f.in_pit' }),
  talk("cloister: fix Vasco's shirt (the key)", 'vasco', ['buttoned your shirt wrong'], { expect: "f.lanyard_taken && has('reserve_key')" }),
  // the inscription and the toss; then keep him talking: the warm reply each time
  talk('cloister: the inscription, the toss, keep him talking', 'vasco',
    ['little mark down there', 'Ask the cat', 'Who drops a coin', 'Why do you do this', 'It suits you'],
    { expect: "f.heist_done && f.vasco_thursday && has('brotherhood_charter') && has('vasco_card')" }),
  ...outBy('museum: out', 'Way out', 'se_out'),
  ...MAP_TO_SHOP.slice(0, 1),
  go('street: into the bookshop (Inês reads the register)', 'Livraria Sanches', 'shop', { expect: "room === 'shop' && f.reserve_raided" }),
  // Puzzle I-B: the song
  go('shop: out to the street', 'Door to the street', 'street'),
  go('street: into the Taberna', 'Taberna da Saudade', 'tavern'),
  take('tavern: the matches', 'Box of matches', { expect: "has('matches')" }),
  talk('tavern: Amália, Joaquim and the song', 'amalia', ['knew my grandfather', 'Sino Afogado', 'Goodbye'], { expect: 'f.saw_photo && f.askedSong' }),
  use('tavern: two coins to Lino', 'npc_lino', 'coins', { expect: "has('ginja') && f.coins === 1" }),
  talk('tavern: charm Duarte', 'npc_guitar', ['beautiful instrument', 'give lessons', 'Watch his hands'], { expect: 'f.duarte_flirt' }),
  use('tavern: a ginjinha for Amália (the song, end of Chapter I)', 'amalia', 'ginja', { expect: "f.heard_song && has('glass') && f.ch === 2" }),

  // ============================================================ CHAPTER II: The Unexplained Drawer
  go('tavern: out', 'Door', 'street'),
  ...toMapFromStreet,
  ...mapOut('Polícia Judiciária', 'police_out', 'The door of the Judiciária', 'police'),
  talk('police: ask Rui about 1955', 'rui', ['fifty-five', 'Goodbye'], { expect: 'f.askedDrawer' }),
  // Puzzle II-A: salt, coffee, the drawer
  use('police: magnifier on the drawer seam', 'Bottom drawer', 'magnifier', { expect: 'f.salt_seen' }),
  use('police: last coin in the coffee machine', 'Coffee machine', 'coins', { expect: "has('coffee')" }),
  use('police: coffee on the drawer (the 1955 file)', 'Bottom drawer', 'coffee', { expect: "f.drawer_open && has('file55') && f.deaths_known" }),
  ...outBy('police: out', 'Door', 'police_out'),
  // II.2 the lavadouro
  ...mapOut('Lavadouro do Alfama', 'lavadouro_out', 'The washhouse door', 'lavadouro'),
  talk('lavadouro: Celeste asks for a hand', 'celeste', [], { expect: 'f.twist_asked && !f.met_celeste' }),
  talk('lavadouro: help Celeste wring the sheet; the river, the tile, 1955', 'celeste', ['river', 'this tile', 'refused to sign', 'Goodbye'], { expect: 'f.met_celeste && f.lore_turnings && f.lore_bronze && f.knows_1955_boy' }),
  ...outBy('lavadouro: out', 'Way out', 'lavadouro_out'),
  // II.1a Teixeira's visit brings the Ferreira key (declined: the short way)
  ...MAP_TO_SHOP.slice(0, 1),
  go("street: into the bookshop (Teixeira's visit)", 'Livraria Sanches', 'shop', { answers: ['Just the key'], expect: "room === 'shop' && f.visit_cop && has('fkey')" }),
  ...SHOP_TO_MAP,
  // II.3 Relojoaria Ferreira
  ...mapOut('Relojoaria Ferreira · Baixa', 'ferreira_out', "Ferreira's door", 'ferreira'),
  use('ferreira: matches on the oil lamp', 'Oil lamp', 'matches', { expect: 'f.ferreira_lit' }),
  look('ferreira: read the repair book', 'Repair book', { expect: 'f.read_repair' }),
  use("ferreira: desk key on the tide clock", 'Tide clock', 'key', { expect: 'f.tide_wound && f.tide_known' }),
  { name: "ferreira: the drawer lock, 0312", kind: 'lock', target: 'Desk drawer', code: '0312', expect: "f.drawer_unlocked && has('tidecard')" },
  take('ferreira: the spares off the board (the vitrine, Prof. Bastos)', 'Key board', { expect: "has('vkey') && has('bkey')" }),
  ...outBy('ferreira: out', 'Door', 'ferreira_out'),
  // II.3b Prof. Bastos's flat (js/story/bastos.js): Ferreira's spare to the shop, Inês names him; the collection, the recorder, the last reel
  ...MAP_TO_SHOP.slice(0, 1),
  go('street: into the bookshop (Inês names Prof. Bastos)', 'Livraria Sanches', 'shop', { expect: "f.bastos_known && f.ch === 2 && room === 'shop'" }),
  ...SHOP_TO_MAP,
  // his building (js/story/graca.js): the street, the letter boxes, Dona Ofélia and her key
  mapTo('Graça · Prof. Bastos', 'bastos_out'),
  use("graça: ring the professor's bell", 'Bell-plate', null),
  go("graça: Ferreira's spare in the street door", 'Street door', 'bastos_stair', { expect: "room === 'bastos_stair' && f.bstreet_open" }),
  go('graça: up the stairs (Dona Ofélia)', 'Stairs up', 'bastos_landing', { expect: "room === 'bastos_landing' && f.ofelia_met" }),
  use('graça: the spare on the new lock (refused)', "Prof. Bastos's door", 'bkey', { expect: "has('bkey') && !f.bastos_entered" }),
  talk('graça: Dona Ofélia, every wrong answer, one of them twice', 'ofelia', ['from the police', 'family', 'Let Inês', 'from the police', 'Leave it'], { expect: "(f.of_tried || []).length === 3 && f.of_again && !f.ofelia_won" }),
  look('graça: the theatre photograph', 'Framed photograph', { expect: 'f.bphoto_seen' }),
  go('graça: down again', 'Stairs down', 'bastos_stair'),
  look("graça: the professor's drawings on the letter boxes", 'Letter boxes', { expect: 'f.bshell_seen' }),
  go('graça: up again', 'Stairs up', 'bastos_landing'),
  talk('graça: the shell, and the truth', 'ofelia', ['shell on her letter box'], { expect: "f.ofelia_won && has('bkey2') && !has('bkey')" }),
  talk('graça: Dona Ofélia afterwards (optional)', 'ofelia', ['anything, on Saturday', 'Leave it there']),
  go("graça: into the professor's flat", "Prof. Bastos's door", 'bastos', { expect: "room === 'bastos' && f.bastos_entered" }),
  { name: 'bastos: a wrong pair, then the eight objects with their books (the key drops out; the rules of the sea)', kind: 'bshelf', target: 'Bookshelves', wrongFirst: true, expect: "(f.bastos_m || []).length === 8 && has('ckey') && (f.sea || []).includes('rules')" },
  use('bastos: his key on the glass case', 'Display case', 'ckey', { expect: 'f.bastos_case_open' }),
  { name: 'bastos: Play with nothing threaded (refused, and the machine stays open)', kind: 'brec', target: 'Display case', seq: ['play'], stays: true, expect: '!f.bastos_lessons' },
  { name: 'bastos: thread lesson one and play it', kind: 'brec', target: 'Display case', seq: ['rack', 'left', 'head', 'right', 'play'], expect: 'f.bastos_lessons && (f.sea || []).length === 5' },
  { name: 'bastos: the empty box (a rose on the label)', kind: 'brec', target: 'Display case', seq: ['box'], expect: 'f.bastos_box_seen' },
  { name: "bastos: the last reel, in Iemanjá's boat", kind: 'bshelf', target: 'Bookshelves', look: 'iemanja', expect: 'f.bastos_reel_found' },
  { name: 'bastos: thread the last reel and play it', kind: 'brec', target: 'Display case', seq: ['left', 'head', 'right', 'play'], expect: "f.bastos_done && (f.sea || []).includes('collector')" },
  go('bastos: out to the landing (Dona Ofélia heard him)', 'Leave the flat', 'bastos_landing', { expect: "room === 'bastos_landing' && f.ofelia_after" }),
  go('graça: down again, done', 'Stairs down', 'bastos_stair', { expect: "room === 'bastos_stair' && !has('bkey2')" }),
  go('graça: out to the street', 'Street door', 'bastos_out'),
  go('graça: back to the city', 'Back to the city', 'map'),
  // II.3a Rui's news of the theft, and the two lists side by side
  ...mapOut('Polícia Judiciária', 'police_out', 'The door of the Judiciária', 'police'),
  talk('police: the news from the Sé', 'rui', ['break-in', 'Goodbye'], { expect: 'f.knows_withdrawn' }),
  combine('the tide table on the notebook (the turnings)', 'tidecard', 'notebook', { expect: 'f.turnings_deduced && f.ch2_ready' }),
  ...outBy('police: out', 'Door', 'police_out'),
  ...MAP_TO_SHOP.slice(0, 1),
  go('street: into the bookshop (Inês pulls it together, Chapter III)', 'Livraria Sanches', 'shop', { expect: 'f.ch2_done && f.ch === 3' }),

  // ============================================================ CHAPTER III: The Weeping Stone
  ...SHOP_TO_MAP,
  ...mapOut('Convento do Carmo', 'carmo_out', 'The great door', 'convent'),
  talk('convent: Tomás, who stood godparent (the charter; Bastos told the rest)', 'tomas', ['stood godparent', 'Goodbye'], { expect: 'f.heard_bells && f.charter_shown' }),
  // Puzzle III-A
  use('convent: glass in the holy-water stoup', 'Holy-water stoup', 'glass', { expect: 'f.glassHoly' }),
  use('convent: holy water on the weeping stone', 'Weeping stone', 'glass', { expect: 'f.stone_washed' }),
  use('convent: magnifier on the stone', 'Weeping stone', 'magnifier', { expect: 'f.stone_read' }),
  { name: 'convent: ledger on the stone, the cipher wheel turned 7', kind: 'cipher', target: 'Weeping stone', item: 'ledger', turns: 7, expect: 'f.decoded && f.chose_chiado' },
  ...outBy('convent: out', 'Way out', 'carmo_out'),
  // III.3 the antiques shop: see the case, the clocks, the box
  ...mapOut('Antiguidades Lacerda · Chiado', 'antiques_out', "Lacerda's door", 'antiques'),
  look('antiques: the display case (Alan sketches the tongue)', 'Display case', { expect: 'f.tongue_sketched' }),
  look('antiques: the tagged clocks', 'Tagged clocks', { expect: 'f.saw_jc_clock' }),
  look('antiques: the photograph', 'Photograph', { expect: 'f.saw_afonso' }),
  look('antiques: the music box', 'Music box', { expect: 'f.saw_box' }),
  ...outBy('antiques: out', 'Leave the shop', 'antiques_out'),
  // III.2 the Sé: Vasco on the way up, Abílio, the four bells
  ...mapOut('Sé de Lisboa', 'se_out', "The cathedral's door", 'se_museum'),
  go('museum: into the cloister (Vasco climbs out with the fragment)', 'Cloister', 'se_cloister', { expect: "room === 'se_cloister' && f.vasco_cameo && has('sanches_fragment')" }),
  use('cloister: up the stair to the bell tower', 'Stair to the bell tower', null, { expect: "room === 'se_tower'" }),
  use('tower: write to Abílio (Joaquim, the blood, the sketch)', 'abilio', 'notebook',
    { answers: ['Joaquim Sanches', "Founders' blood", 'This tongue', 'Goodbye'], expect: 'f.heard_blood && f.knows_twin' }),
  use('tower: magnifier on the great bell', 'Great bell', 'magnifier', { expect: 'f.bell_ferreira' }),
  use('tower: magnifier on the second bell', 'Second bell', 'magnifier', { expect: 'f.bell_bastos' }),
  use('tower: magnifier on the third bell', 'Third bell', 'magnifier', { expect: 'f.bell_coutinho' }),
  use('tower: magnifier on the small bell (the order)', 'Small bell', 'magnifier', { expect: 'f.bell_sanches && f.founder_order' }),
  go('tower: down, by the casting pit', 'Stairs down', 'se_cloister'),
  // III.3 step 3: Vasco lends the twin
  talk('cloister: ask Vasco for the clapper', 'vasco', ["come to ask you for something"], { expect: "has('twin') && f.twin_lent && room === 'se_museum'" }),
  ...outBy('museum: out', 'Way out', 'se_out'),
  // III.3 step 4: the swap
  ...mapOut('Antiguidades Lacerda · Chiado', 'antiques_out', "Lacerda's door", 'antiques'),
  talk('antiques: ask Lacerda about the music box (he goes for its key)', 'lacerda', ['music box'], { expect: 'f.lac_away' }),
  use('antiques: vitrine key on the case', 'Display case', 'vkey', { expect: 'f.case_open' }),
  use('antiques: the twin for the tongue (Lacerda comes back)', 'Display case', 'twin', { expect: "has('tongue') && f.twin_swapped && room === 'antiques_out'" }),
  go('antiques_out: back to the map', 'Back to the map', 'map'),
  // III.5 the shop: the chapter ends; Duarte's visit (declined)
  ...MAP_TO_SHOP.slice(0, 1),
  go("street: into the bookshop (end of Chapter III, Duarte's visit)", 'Livraria Sanches', 'shop',
    { answers: ['Another time'], expect: "f.ch3_done && f.ch === 4 && f.genealogy_read && room === 'shop'" }),

  // ============================================================ CHAPTER IV: The Founders' Blood
  ...SHOP_TO_MAP,
  mapTo('Cais do Sodré', 'cais'),
  go('cais: across the boats to the Maria Fé', 'Fishing boats', 'boat'),
  use('boat: knock on the hatch', 'Hatch', null, { expect: 'f.knocked' }),
  use('boat: the mooring line (the knot holds)', 'Mooring line', null, { expect: 'f.knot_tried' }),
  use('boat: the mooring line again (Zé bursts out)', 'Mooring line', null, { expect: 'f.ze_awake' }),
  talk('boat: show Zé the tide card (to the cabin)', 'ze', ['tide table'], { expect: "f.ze_believes && room === 'cabin'" }),
  use('cabin: the ladder (the hatch has slammed on them)', 'Ladder', null, { expect: "f.cabin_water >= 1 && room === 'cabin'" }),
  take('cabin: take the tile', 'Tile on the bunk', { expect: "has('bunktile')" }),
  use('cabin: the hammer on the tile (it bounces, the water rises)', 'Hammer', null, { expect: 'f.hammer_tried && f.cabin_water >= 2' }),
  combine('cabin: the tongue on the tile (18:25)', 'tongue', 'bunktile', { expect: "f.ze_saved && has('knife') && has('sardine')" }),
  go('cabin: up the ladder', 'Ladder', 'boat'),
  go('boat: back to the quay', 'Back to the quay', 'cais'),
  use('cais: ring the shop from the public telephone (Chapter V)', 'Public telephone', null, { expect: "f.ch4_done && f.ch === 5 && room === 'shop'" }),

  // ============================================================ CHAPTER V: The Drowned Bell
  use('shop: the sardine for Pessoa (the ledger)', 'pessoa', 'sardine', { expect: "f.ledger_found && has('ledger')" }),
  use("shop: play the machine (Lacerda's message)", 'Answering machine', null, { expect: 'f.heard_msg3' }),
  use('shop: ring Rui', 'Telephone', null, { expect: 'f.rui_called' }),
  use("shop: ring Vasco (his card on the phone)", 'Telephone', 'vasco_card', { expect: 'f.vasco_called' }),
  go('shop: out to the street', 'Door to the street', 'street'),
  go('street: the Taberna at night (optional)', 'Taberna da Saudade', 'tavern', { expect: "room === 'tavern' && f.amalia_night" }),
  go('tavern: out', 'Door', 'street'),
  ...toMapFromStreet,
  mapTo('Convento do Carmo · midnight', 'carmo_out'),
  talk('square: Rui, busy not being there', 'rui', ['fourth tile', 'out by dawn', 'Goodbye'], { expect: 'f.gag_rui && f.rui_sq_bye' }),
  go('square: the great door, open by the width of a priest', 'The great door', 'convent_night'),
  talk("convent: Tomás's confession (the lantern)", 'tomas', [], { expect: "f.confessed && has('lantern')" }),
  use('convent: down the open grate', 'Open grate', null, { expect: "room === 'pass_stair'" }),
  look('stair: the soot on the wall', 'Soot on the wall', { expect: 'f.saw_soot' }),
  go('stair: on into the passage', 'Into the passage', 'pass_gallery'),
  look('gallery: the bell in the rock', 'The bell in the rock', { expect: 'f.saw_wallbell' }),
  go('gallery: on, towards the light', 'On, towards the light', 'pass_gate'),
  use('gate: a push', 'Iron gate', null, { expect: 'f.gate_tried && !f.gate_oiled' }),
  use('gate: lamp oil on the hinge, and through', 'Iron gate', 'lantern', { expect: "room === 'cistern' && f.finaleIntro && has('lantern')" }),
  // Puzzle V-B: the rite
  use('cistern: offer Lacerda the ledger (he drops it in the water)', 'lacerda', 'ledger', { expect: "!has('ledger')" }),
  use("cistern: the knife on Inês's ropes", 'ines', 'knife', { expect: 'f.ines_free' }),
  use('cistern: the lantern to Inês', 'ines', 'lantern', { expect: 'f.bell_lit' }),
  use('cistern: the knife on Alan (blood on the tongue)', 'self', 'knife', { expect: 'f.blood' }),
  use('cistern: strike Sanches', 'Sanches mark', 'tongue', { expect: "(f.struck || []).length === 1 && f.water === 1" }),
  use('cistern: strike Coutinho (Lacerda comes for the hand)', 'Coutinho mark', 'tongue', { expect: "(f.struck || []).length === 2 && f.race" }),
  use('cistern: strike Bastos', 'Bastos mark', 'tongue', { expect: "(f.struck || []).length === 3" }),
  use('cistern: strike Ferreira (the bell un-rings; dawn; the epilogue)', 'Ferreira mark', 'tongue',
    { timeout: 240000, expect: "f.won && f.dawn && ending" }),
];

// ACCEPT=1: Teixeira and Duarte are taken upstairs instead of declined
if (process.env.ACCEPT) for (const s of STEPS) if (s.answers) s.answers = s.answers.map(a => /Another time/.test(a) ? 'Show him the piano' : /Just the key/.test(a) ? 'oak monographs' : a);
// ---------------------------------------------------------------- the runner
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text()) && VERBOSE) console.log('  console error:', m.text()); });
await page.addInitScript(() => { window.FAST = true; window.__writes = []; const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/save-v3$/.test(k) && window.Engine) { const E = window.Engine; window.__writes.push({ busy: E.busy, cut: E.cutscene, room: E.room && E.room.id, dlg: !!E.dialogResolve, v }); } return o.call(this, k, v); }; });
if (process.env.AUDIT) await page.addInitScript({ path: new URL('./lip_probe.js', import.meta.url).pathname });
const audit = async () => { if (process.env.AUDIT) { const L = await page.evaluate(() => window.__LIPS).catch(() => null); if (L) (await import('fs')).appendFileSync(process.env.AUDIT, JSON.stringify(L) + '\n'); } };
const t0 = Date.now();
if (process.env.SAVE) await page.addInitScript(v => { if (!sessionStorage.getItem('qa')) { sessionStorage.setItem('qa', '1'); localStorage.setItem('drowned-bell-save-v3', v); } }, (await import('fs')).readFileSync(process.env.SAVE, 'utf8'));
await page.goto(base, { waitUntil: 'load' });
await page.waitForSelector('#title.ready', { timeout: 120000 });
if (process.env.SAVE) { await page.click('#btn-continue'); await page.waitForFunction(() => window.Game && Game.room); await page.waitForTimeout(1500); }

// what the page looks like right now (read only)
const snapshot = () => page.evaluate(() => {
  const vis = sel => { const e = document.querySelector(sel); return !!e && !e.classList.contains('hidden'); };
  const dlg = document.querySelector('#dialog.open');
  return {
    busy: !!(window.Game && Game.isBusy), room: Game.room ? Game.room.id : null,
    dialog: dlg ? [...dlg.querySelectorAll('button')].map(b => b.textContent.replace(/^\d+/, '').trim()) : null,
    closeup: vis('#closeup'), cipher: vis('#cipher'), bshelf: vis('#bshelf'), brec: vis('#brec'), death: vis('#death'), ending: vis('#ending'),
    done: window.__step ? window.__step.done : true, err: window.__step ? window.__step.err : null,
  };
});
// the state a step's `expect` is checked against: f = flags, has(item), room, ending
const check = expr => page.evaluate(expr => {
  const f = Game.flags, has = id => Game.has(id), room = Game.room && Game.room.id;
  const ending = !document.querySelector('#ending').classList.contains('hidden');
  try { return !!(new Function('f', 'has', 'room', 'ending', 'return (' + expr + ')'))(f, has, room, ending); } catch (e) { return 'error: ' + e.message; }
}, expr);

async function report(step, i, why) {
  const info = await page.evaluate(names => {
    const f = Game.flags || {}, h = window.S && S.hint ? S.hint() : null, h5 = window.S && S.ch5Hint ? S.ch5Hint() : null;
    const txt = id => id && window.LINES && LINES[id] ? LINES[id][1] : '';
    const rel = {}; for (const n of names) rel[n] = f[n];
    return { room: Game.room && Game.room.id, hint: h && h + ': ' + txt(h), ch5Hint: h5 && h5 + ': ' + txt(h5), inv: Game.state.inv, relevant: rel,
      flags: Object.fromEntries(Object.entries(f).filter(([k, v]) => !k.startsWith('_') && v !== false && v !== 0 && typeof v !== 'object')) };
  }, [...new Set(((step.expect || '') + ' ch').match(/\bf\.(\w+)/g)?.map(s => s.slice(2)) || []).add('ch')]).catch(e => ({ evalError: e.message }));
  console.log(`FAIL at step ${i + 1}/${STEPS.length}: "${step.name}"\n  why: ${why}`);
  console.log('  room:', info.room, '\n  hint (S.hint):', info.hint, info.ch5Hint ? '\n  Chapter V hint (S.ch5Hint): ' + info.ch5Hint : '');
  console.log('  step flags:', JSON.stringify(info.relevant), '\n  inventory:', JSON.stringify(info.inv));
  console.log('  all set flags:', JSON.stringify(info.flags));
  if (pageErrors.length) console.log('  page errors:', pageErrors.join(' | '));
  console.log(JSON.stringify({ won: false, step: i + 1, name: step.name }));
  await audit(); await browser.close();
  process.exit(1);
}

// start a step's action in the page without waiting for it (it may stop in a dialog)
async function start(step) {
  await page.evaluate(step => {
    const s = window.__step = { done: false, err: null };
    const run = async () => {
      if (step.kind === 'begin') return Game.begin(true);
      if (step.kind === 'act') return Game.act(...step.args.map(a => a === null ? undefined : a));
      if (step.kind === 'combine') { // click the first item's slot, then the second's
        const slots = document.querySelectorAll('#inventory .slot'), inv = Game.state.inv;
        const a = slots[inv.indexOf(step.args[0])], b = slots[inv.indexOf(step.args[1])];
        if (!a || !b) throw new Error('not in the inventory: ' + step.args.filter(id => !inv.includes(id)).join(', '));
        a.click(); document.querySelectorAll('#inventory .slot')[inv.indexOf(step.args[1])].click();
        return;
      }
      if (step.kind === 'lock') {
        // the lock opens as a close-up with a canvas; FAST closes close-ups after 60 ms, so the player's clicks
        // (lower half of a wheel: +1; then the knob) are dispatched the moment the canvas is in the page
        const W = [315, 467, 625, 779], WY = 352, KNOB = [988, 356];
        const obs = new MutationObserver(() => {
          const c = document.querySelector('#closeup:not(.hidden) canvas.draw'); if (!c) return;
          obs.disconnect();
          const r = c.getBoundingClientRect(), at = (x, y) => ({ clientX: r.left + x * r.width / 1280, clientY: r.top + y * r.height / 720 });
          const click = (x, y) => c.dispatchEvent(new MouseEvent('click', { bubbles: true, ...at(x, y) }));
          const now = (Game.flags.lock_digits || [0, 0, 0, 0]).slice();
          step.code.split('').map(Number).forEach((d, i) => { for (let n = (d - now[i] + 10) % 10; n > 0; n--) click(W[i], WY + 50); });
          click(KNOB[0], KNOB[1]);
        });
        obs.observe(document.querySelector('#closeup'), { childList: true, subtree: true, attributes: true });
        return Game.act(step.target, 'use');
      }
      if (step.kind === 'cipher') { // the wheel is a modal: the test clicks its buttons from outside (below)
        return Game.act(step.target, undefined, step.item);
      }
      if (step.kind === 'bshelf' || step.kind === 'brec') return Game.act(step.target, 'use'); // Bastos's close-ups: clicked below
    };
    run().then(() => { s.done = true; }, e => { s.done = true; s.err = String(e && e.message || e); });
  }, step);
}

async function runStep(step, i) {
  const answers = (step.answers || []).slice();
  const deadline = Date.now() + (step.timeout || STEP_TIMEOUT);
  await start(step);
  let quiet = 0, closeupSeen = 0, cipherDone = false;
  while (Date.now() < deadline) {
    await page.waitForTimeout(100);
    if (pageErrors.length) return report(step, i, 'page error: ' + pageErrors.join(' | '));
    const s = await snapshot();
    if (s.err) return report(step, i, 'the action threw: ' + s.err);
    if (s.death) return report(step, i, 'Alan drowned (the death screen is up)');
    if (s.cipher && step.kind === 'cipher' && !cipherDone) {
      cipherDone = true;
      await page.evaluate(n => { const m = document.querySelector('#cipher'); for (let k = 0; k < n; k++) m.querySelector('.right').click(); m.querySelector('.done').click(); }, step.turns);
      quiet = 0; continue;
    }
    if (s.cipher) return report(step, i, 'the cipher wheel opened unexpectedly');
    // Bastos's collection: each time it opens, one pair (an object, then the book with its motif), or the boat looked at
    if (s.bshelf && step.kind === 'bshelf') {
      const r = await page.evaluate(([look, wrong]) => {
        const m = document.querySelector('#bshelf');
        if (look) { const b = m.querySelector(`.onshelf[data-k="${look}"]`); if (!b) return 'not on the shelf: ' + look; b.click(); return 'ok'; }
        const PAIR = { canaria: 'seal', ys: 'bell', ran: 'net', jewels: 'jewels', gilgamesh: 'boat', matsya: 'fish', deucalion: 'trident', iemanja: 'rose' };
        const o = m.querySelector('.obj'); if (!o) { m.querySelector('.cancel').click(); return 'ok'; }
        const book = wrong ? Object.values(PAIR).find(b => b !== PAIR[o.dataset.k]) : PAIR[o.dataset.k];
        o.click(); m.querySelector(`.spine[data-b="${book}"]`).click(); return 'ok';
      }, [step.look || null, !!step.wrongFirst && !step._wrongDone]);
      if (r !== 'ok') return report(step, i, r);
      step._wrongDone = true;
      quiet = 0; continue;
    }
    if (s.bshelf) return report(step, i, "Bastos's collection opened unexpectedly");
    // Bastos's recorder: the step's clicks, in order, once
    if (s.brec && step.kind === 'brec') {
      if (step._clicked && step.stays && !step._left) { step._left = true; await page.evaluate(() => document.querySelector('#brec .cancel').click()); quiet = 0; continue; }
      if (step._clicked) return report(step, i, 'the recorder opened again');
      step._clicked = true;
      await page.evaluate(seq => { const m = document.querySelector('#brec'); for (const k of seq) m.querySelector(`[data-s="${k}"]`).click(); }, step.seq);
      quiet = 0; continue;
    }
    if (s.brec) return report(step, i, 'the recorder opened unexpectedly');
    if (s.dialog) {
      quiet = 0;
      const want = answers.shift();
      if (!want) return report(step, i, 'a dialog menu opened that the step has no answer for: [' + s.dialog.join(' | ') + ']');
      // (the buttons show the gist, S.LABELS; the steps name the line itself, so its label is looked up)
      const said = await page.evaluate(w => { const L = window.LINES, B = window.S.LABELS || {}; return Object.keys(B).filter(id => L[id] && L[id][1].toLowerCase().includes(w.toLowerCase())).map(id => B[id]); }, want);
      let k = s.dialog.findIndex(t => t.toLowerCase().includes(want.toLowerCase()));
      if (k < 0) k = s.dialog.findIndex(t => said.includes(t));
      if (k < 0) return report(step, i, `no dialog option containing "${want}": [${s.dialog.join(' | ')}]`);
      await page.evaluate(k => document.querySelectorAll('#dialog.open button')[k].click(), k);
      continue;
    }
    // a close-up left open (FAST closes them itself): close it as the player does
    if (s.closeup) { if (++closeupSeen > 20) await page.evaluate(() => document.querySelector('#closeup .x').click()); quiet = 0; continue; }
    closeupSeen = 0;
    if (s.done && !s.busy) quiet++; else quiet = 0;
    if (quiet >= 5 || (s.ending && s.done)) break;
  }
  if (Date.now() >= deadline) return report(step, i, `timed out after ${(step.timeout || STEP_TIMEOUT) / 1000} s (busy or waiting)`);
  if (answers.length) return report(step, i, 'dialog option(s) never offered: ' + answers.join(', '));
  if (step.expect) {
    const ok = await check(step.expect);
    if (ok !== true) return report(step, i, `expected ${step.expect}` + (typeof ok === 'string' ? ' (' + ok + ')' : ' but it is false'));
  }
  if (process.env.SNAPS) { const r = await page.evaluate(() => { const w = window.__writes.splice(0); return { state: JSON.stringify(Object.assign({}, Game.state, { v: 2, px: Game.player.x, py: Game.player.y, dir: Game.player.dir, music: null, savedAt: Date.now() })), auto: localStorage.getItem('drowned-bell-save-v3'), writes: w, room: Game.room.id }; });
    (await import('fs')).writeFileSync(process.env.SNAPS + '/' + String(i + 1).padStart(3, '0') + '.json', JSON.stringify({ step: step.name, ...r })); }
  if (VERBOSE) console.log(`ok ${String(i + 1).padStart(3)} ${step.name}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

if (process.env.LIST) { STEPS.forEach((s, i) => console.log(i + 1, s.name)); process.exit(0); }
for (let i = (+process.env.START || 1) - 1; i < Math.min(STEPS.length, +process.env.STOP || 999); i++) { if ((process.env.SKIP || '').split(',').includes(String(i + 1))) continue; await runStep(STEPS[i], i); }
console.error(`${STEPS.length} steps, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
await audit();
console.log(JSON.stringify({ won: !process.env.STOP, played: true }));
await browser.close();
process.exit(0);
