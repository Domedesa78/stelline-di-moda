/* Stelline di Moda - bambine, vestiti, trucchi, sfondi e sfide */
(function (global) {
  'use strict';

  var GIRLS = [
    { id: 'sofia', name: 'Sofia', skin: '#ffe0cc', hairStyle: 'liscio', hairColor: '#f4c95d', eyes: '#4aa3ff', wear: ['sopra2','sotto0','scarpe0'] },
    { id: 'aisha', name: 'Aisha', skin: '#8d5a3b', hairStyle: 'ricci', hairColor: '#2b1b17', eyes: '#6b4226', wear: ['vestiti4','scarpe8'] },
    { id: 'giulia', name: 'Giulia', skin: '#f1c19e', hairStyle: 'coda', hairColor: '#7a4a2a', eyes: '#3f9e5a', wear: ['sopra1','sotto9','scarpe2'] },
    { id: 'mei', name: 'Mei', skin: '#ffe3c4', hairStyle: 'caschetto', hairColor: '#1e1a2e', eyes: '#5a3a22', wear: ['sopra13','sotto5','scarpe6'] },
    { id: 'aurora', name: 'Aurora', skin: '#ffd9c2', hairStyle: 'onde', hairColor: '#d9572b', eyes: '#4bb59a', freckles: true, wear: ['vestiti5','scarpe7'] },
    { id: 'amira', name: 'Amira', skin: '#c68a5e', hairStyle: 'trecce', hairColor: '#3b2416', eyes: '#8a5a2f', wear: ['sopra8','sotto6','scarpe3'] }
  ];

  var HAIR_STYLES = [
    { id: 'liscio', name: 'Lunghi lisci' }, { id: 'onde', name: 'Lunghi mossi' }, { id: 'caschetto', name: 'Caschetto' },
    { id: 'corti', name: 'Corti' }, { id: 'codini', name: 'Codini' }, { id: 'coda', name: 'Coda di cavallo' },
    { id: 'chignon', name: 'Chignon' }, { id: 'ricci', name: 'Ricci' }, { id: 'trecce', name: 'Trecce' }
  ];
  var HAIR_COLORS = [
    { c: '#f4c95d', name: 'Biondo' }, { c: '#f3e6c4', name: 'Platino' }, { c: '#a86b3c', name: 'Castano chiaro' }, { c: '#6b3e22', name: 'Castano' },
    { c: '#2b1b17', name: 'Nero' }, { c: '#d9572b', name: 'Rosso' }, { c: '#ff8fc7', name: 'Rosa' }, { c: '#6fc8ff', name: 'Azzurro' },
    { c: '#a77bff', name: 'Viola' }, { c: '#7fe0b8', name: 'Menta' }
  ];
  var EYE_COLORS = [
    { c: '#4aa3ff', name: 'Azzurri' }, { c: '#3f9e5a', name: 'Verdi' }, { c: '#6b4226', name: 'Marroni' },
    { c: '#9a6a2f', name: 'Nocciola' }, { c: '#8a5cf6', name: 'Viola' }, { c: '#7f8fa6', name: 'Grigi' }
  ];

  /* Trucco: ogni gruppo cambia una sola cosa del viso */
  var MAKEUP = [
    { key: 'ombretto', name: 'Ombretto', opts: [['#ff8fc7', 'Rosa'], ['#b07cff', 'Viola'], ['#6fc8ff', 'Azzurro'], ['#6fe0a0', 'Verde'], ['#f7c843', 'Oro'], ['#ffad7a', 'Pesca']] },
    { key: 'rossetto', name: 'Rossetto', opts: [['#ff5c9d', 'Rosa'], ['#e0303f', 'Rosso'], ['#ff7a5c', 'Corallo'], ['#c070e0', 'Lilla'], ['#ffb3c7', 'Lucidalabbra']] },
    { key: 'guance', name: 'Fard', opts: [['#ff7aa2', 'Rosa'], ['#ff9e7a', 'Pesca'], ['#d39aff', 'Lilla']] },
    { key: 'glitter', name: 'Brillantini', opts: [['#f7c843', 'Oro'], ['#e6ecf5', 'Argento'], ['arcobaleno', 'Arcobaleno']] },
    { key: 'adesivo', name: 'Adesivi', opts: [['cuore', 'Cuore'], ['stella', 'Stella'], ['arcobaleno', 'Arcobaleno'], ['farfalla', 'Farfalla'], ['luna', 'Luna']] },
    { key: 'lentiggini', name: 'Lentiggini', opts: [['si', 'Lentiggini']] }
  ];

  var BACKGROUNDS = [
    { id: 'passerella', name: 'Passerella' }, { id: 'cameretta', name: 'Cameretta' }, { id: 'spiaggia', name: 'Spiaggia' },
    { id: 'castello', name: 'Castello' }, { id: 'neve', name: 'Neve' }, { id: 'festa', name: 'Festa' }, { id: 'scuola', name: 'Scuola' },
    { id: 'halloween', name: 'Halloween' }, { id: 'natale', name: 'Natale' }, { id: 'palco', name: 'Teatro' }, { id: 'parco', name: 'Parco' }, { id: 'bosco', name: 'Bosco fatato' }
  ];

  /* Categorie mostrate nelle linguette */
  var CATS = [
    { id: 'capelli', icon: '💇‍♀️', name: 'Capelli' },
    { id: 'vestiti', icon: '👗', name: 'Vestiti' },
    { id: 'sopra', icon: '👚', name: 'Magliette' },
    { id: 'sotto', icon: '👖', name: 'Gonne e pantaloni' },
    { id: 'giacche', icon: '🧥', name: 'Giacche' },
    { id: 'scarpe', icon: '👟', name: 'Scarpe' },
    { id: 'testa', icon: '👑', name: 'Cappelli e corone' },
    { id: 'gioielli', icon: '💎', name: 'Gioielli e occhiali' },
    { id: 'extra', icon: '👜', name: 'Borse e magia' },
    { id: 'trucco', icon: '💄', name: 'Trucco' },
    { id: 'sfondi', icon: '🏞️', name: 'Sfondi' }
  ];

  /* [nome, forma, slot, colore, accento, motivo, tag, extra] */
  var RAW = {
    vestiti: [
      ['Abito da principessa rosa', 'principessa', 'dress', '#ff8fc7', '#ffd84d', 'stelle', 'principessa festa'],
      ['Abito da principessa azzurro', 'principessa', 'dress', '#8fd3ff', '#ffffff', null, 'principessa inverno'],
      ['Abito da principessa giallo', 'principessa', 'dress', '#ffd84d', '#ff8fc7', null, 'principessa'],
      ['Abito da principessa lilla', 'principessa', 'dress', '#c9a0ff', '#ffffff', 'stelle', 'principessa fata'],
      ['Vestitino a pois', 'estivo', 'dress', '#ff7b7b', '#ffffff', 'pois', 'mare festa'],
      ['Vestitino a fiori', 'estivo', 'dress', '#ffe066', '#ff8fc7', 'fiori', 'mare'],
      ['Vestitino a righe', 'estivo', 'dress', '#7fd1ff', '#ffffff', 'righe', 'mare scuola'],
      ['Tutù rosa', 'tutu', 'dress', '#ff8fc7', '#ffffff', null, 'danza festa'],
      ['Tutù viola', 'tutu', 'dress', '#b07cff', '#ffe066', null, 'danza fata'],
      ['Tutù azzurro', 'tutu', 'dress', '#7fd1ff', '#ffffff', null, 'danza'],
      ['Abito da sera rosso', 'sera', 'dress', '#e63950', '#ffd84d', null, 'festa natale'],
      ['Abito stellato', 'sera', 'dress', '#2c3e8f', '#ffe066', 'stelle', 'festa principessa'],
      ['Abito verde smeraldo', 'sera', 'dress', '#22a37a', '#ffffff', null, 'festa'],
      ['Vestito di Natale rosso', 'natale', 'dress', '#e0303f', '#ffffff', null, 'natale inverno'],
      ['Vestito di Natale verde', 'natale', 'dress', '#2fa86b', '#ffffff', 'pois', 'natale inverno'],
      ['Vestito da strega', 'strega', 'dress', '#7d3cc8', '#ff9f1c', null, 'halloween'],
      ['Vestito da strega nero', 'strega', 'dress', '#3a3a4a', '#ff8a00', 'stelle', 'halloween'],
      ['Costume da bagno a pois', 'costume', 'dress', '#ff8fc7', '#ffffff', 'pois', 'mare'],
      ['Costume da bagno stellato', 'costume', 'dress', '#6fc8ff', '#ffe066', 'stelle', 'mare'],
      ['Costume da bagno a righe', 'costume', 'dress', '#ff9f40', '#ffffff', 'righe', 'mare'],
      ['Vestito da fata verde', 'fata', 'dress', '#8ee6b5', '#ff8fc7', null, 'fata'],
      ['Vestito da fata lilla', 'fata', 'dress', '#d6b4ff', '#ffe066', null, 'fata'],
      ['Vestito da fata azzurro', 'fata', 'dress', '#a8e2ff', '#ffffff', 'stelle', 'fata inverno']
    ],
    sopra: [
      ['Maglietta con cuori', 'maglietta', 'top', '#ffffff', '#ff6b9a', 'cuori', 'scuola'],
      ['Maglietta a righe', 'maglietta', 'top', '#9ad7ff', '#ffffff', 'righe', 'mare scuola'],
      ['Maglietta con stella', 'maglietta', 'top', '#ff9ccc', '#ffe066', null, 'festa', { logo: 'stella' }],
      ['Maglietta arcobaleno', 'maglietta', 'top', '#ffffff', '#ffffff', null, 'scuola festa', { logo: 'arcobaleno' }],
      ['Maglia della squadra', 'maglietta', 'top', '#2f6fd6', '#ffffff', null, 'sport', { logo: 'numero' }],
      ['Maglietta zucca', 'maglietta', 'top', '#3a3a4a', '#ff8a00', null, 'halloween', { logo: 'zucca' }],
      ['Canottiera arancione', 'canotta', 'top', '#ffa94d', '#ffffff', null, 'mare sport'],
      ['Canottiera menta', 'canotta', 'top', '#7fe0b8', '#ffffff', null, 'mare', { logo: 'cuore' }],
      ['Felpa rosa', 'felpa', 'top', '#ff9ccc', '#ffffff', null, 'inverno scuola', { logo: 'cuore' }],
      ['Felpa stellata', 'felpa', 'top', '#8a5cf6', '#ffe066', 'stelle', 'inverno'],
      ['Felpa sportiva', 'felpa', 'top', '#9aa5b8', '#2f6fd6', null, 'sport inverno', { logo: 'stella' }],
      ['Maglione di Natale rosso', 'felpa', 'top', '#e0303f', '#ffffff', null, 'natale inverno', { logo: 'albero' }],
      ['Maglione di Natale verde', 'felpa', 'top', '#2fa86b', '#ffffff', 'stelle', 'natale inverno', { logo: 'fiocco' }],
      ['Camicetta con fiocco', 'camicetta', 'top', '#fff6e8', '#e0303f', null, 'scuola festa'],
      ['Camicetta azzurra', 'camicetta', 'top', '#bfe4ff', '#2f6fd6', null, 'scuola']
    ],
    sotto: [
      ['Gonna rosa a pois', 'gonnaruota', 'bottom', '#ff8fc7', '#ffffff', 'pois', 'festa scuola'],
      ['Gonna blu', 'gonnaruota', 'bottom', '#3a5bc8', '#ffd84d', null, 'scuola'],
      ['Gonna di Halloween', 'gonnaruota', 'bottom', '#3a3a4a', '#ff8a00', 'stelle', 'halloween'],
      ['Gonna glitter', 'gonnaruota', 'bottom', '#ffd84d', '#ffffff', 'stelle', 'festa principessa'],
      ['Gonna scozzese', 'gonnapieghe', 'bottom', '#d63a4a', '#2a3a8a', 'quadri', 'scuola natale'],
      ['Gonna a pieghe blu', 'gonnapieghe', 'bottom', '#2a3a8a', '#ffffff', null, 'scuola'],
      ['Jeans', 'pantaloni', 'bottom', '#4a78c2', '#ffffff', null, 'scuola inverno'],
      ['Pantaloni rosa', 'pantaloni', 'bottom', '#ff9ccc', '#ffffff', null, 'inverno'],
      ['Pantaloni della tuta', 'pantaloni', 'bottom', '#9aa5b8', '#ffffff', null, 'sport inverno'],
      ['Pantaloncini jeans', 'pantaloncini', 'bottom', '#5a8ad6', '#ffffff', null, 'mare'],
      ['Pantaloncini sportivi', 'pantaloncini', 'bottom', '#e0303f', '#ffffff', null, 'sport'],
      ['Pantaloncini a fiori', 'pantaloncini', 'bottom', '#ffe066', '#ff8fc7', 'fiori', 'mare'],
      ['Gonna lunga a fiori', 'gonnalunga', 'bottom', '#c9a0ff', '#ffffff', 'fiori', 'fata festa'],
      ['Gonna lunga verde', 'gonnalunga', 'bottom', '#2fa86b', '#ffd84d', null, 'fata'],
      ['Leggings neri', 'leggings', 'bottom', '#333344', '#ffffff', null, 'sport danza'],
      ['Leggings rosa', 'leggings', 'bottom', '#ff9ccc', '#ffffff', null, 'danza sport']
    ],
    giacche: [
      ['Giacca di jeans', 'giacca', 'jacket', '#4a78c2', '#ffd84d', null, 'scuola'],
      ['Giacca sportiva', 'giacca', 'jacket', '#e0303f', '#ffffff', null, 'sport'],
      ['Giacca rosa', 'giacca', 'jacket', '#ff8fc7', '#ffffff', null, 'festa'],
      ['Cappotto rosso', 'cappotto', 'jacket', '#e0303f', '#ffd84d', null, 'inverno natale', { fur: true }],
      ['Cappotto rosa', 'cappotto', 'jacket', '#ff9ccc', '#ffffff', null, 'inverno', { fur: true }],
      ['Cappotto a pois', 'cappotto', 'jacket', '#6fc8ff', '#ffffff', 'pois', 'inverno'],
      ['Mantello reale', 'mantello', 'jacket', '#c0204a', '#ffd84d', null, 'principessa'],
      ['Mantello di ghiaccio', 'mantello', 'jacket', '#8fd3ff', '#ffffff', 'stelle', 'principessa inverno'],
      ['Mantello da vampiro', 'mantello', 'jacket', '#2a2a3a', '#c0204a', null, 'halloween'],
      ['Cardigan giallo', 'cardigan', 'jacket', '#ffd84d', '#ffffff', null, 'scuola'],
      ['Cardigan lilla', 'cardigan', 'jacket', '#c9a0ff', '#ffffff', null, 'scuola festa danza']
    ],
    scarpe: [
      ['Ballerine rosa', 'ballerine', 'shoes', '#ff8fc7', '#ffffff', null, 'danza principessa festa'],
      ['Ballerine azzurre', 'ballerine', 'shoes', '#8fd3ff', '#ffffff', null, 'danza principessa'],
      ['Scarpe da ginnastica', 'ginnastica', 'shoes', '#ff6b9a', '#ffffff', null, 'sport scuola'],
      ['Scarpe da ginnastica blu', 'ginnastica', 'shoes', '#2f6fd6', '#ffd84d', null, 'sport scuola'],
      ['Stivali da neve', 'stivali', 'shoes', '#ff9ccc', '#ffffff', null, 'inverno natale', { fur: true }],
      ['Stivali neri', 'stivali', 'shoes', '#333344', '#ff8a00', null, 'halloween inverno'],
      ['Stivali marroni', 'stivali', 'shoes', '#9a6a3a', '#ffd84d', null, 'inverno scuola'],
      ['Sandali gialli', 'sandali', 'shoes', '#ffd84d', '#ff8fc7', null, 'mare'],
      ['Sandali rosa', 'sandali', 'shoes', '#ff8fc7', '#ffffff', null, 'mare'],
      ['Scarpe rosse lucide', 'festa', 'shoes', '#e0303f', '#ffd84d', null, 'festa natale'],
      ['Scarpe dorate', 'festa', 'shoes', '#f7c843', '#ffffff', null, 'principessa festa'],
      ['Scarpe viola', 'festa', 'shoes', '#8a5cf6', '#ff8a00', null, 'halloween fata']
    ],
    testa: [
      ['Corona d\'oro', 'corona', 'head', '#f7c843', '#e0303f', null, 'principessa'],
      ['Corona d\'argento', 'corona', 'head', '#dfe6f0', '#6fc8ff', null, 'principessa inverno'],
      ['Coroncina di fiori', 'coroncinafiori', 'head', '#ff8fc7', '#b07cff', null, 'fata festa'],
      ['Fiocco rosa', 'fiocco', 'head', '#ff8fc7', '#ffffff', null, 'danza festa'],
      ['Fiocco rosso', 'fiocco', 'head', '#e0303f', '#ffffff', null, 'natale scuola'],
      ['Cappello da sole', 'cappellosole', 'head', '#f2d08a', '#ff8fc7', null, 'mare'],
      ['Berretto di lana rosa', 'berretto', 'head', '#ff9ccc', '#ffffff', null, 'inverno'],
      ['Berretto di lana azzurro', 'berretto', 'head', '#6fc8ff', '#ffffff', null, 'inverno'],
      ['Orecchie da gatto', 'orecchiegatto', 'head', '#333344', '#ff8fc7', null, 'halloween'],
      ['Orecchie da gattina rosa', 'orecchiegatto', 'head', '#ffb3d9', '#ffffff', null, 'festa'],
      ['Cappello da strega', 'cappellostrega', 'head', '#3a2a5a', '#ff8a00', null, 'halloween'],
      ['Cappello di Babbo Natale', 'cappellonatale', 'head', '#e0303f', '#ffffff', null, 'natale inverno'],
      ['Corno da unicorno', 'unicorno', 'head', '#ffe9a8', '#ffffff', null, 'fata'],
      ['Cerchietto con fiore', 'cerchietto', 'head', '#ff6b9a', '#ffd84d', null, 'scuola festa danza'],
      ['Cappellino sportivo', 'cappellino', 'head', '#2f6fd6', '#ffd84d', null, 'sport'],
      ['Cappellino da festa', 'cappellofesta', 'head', '#6fc8ff', '#ff5c9d', 'pois', 'festa']
    ],
    gioielli: [
      ['Collana di perle', 'perle', 'neck', '#fff8ec', '#ffffff', null, 'principessa festa'],
      ['Collana col cuore', 'collanacuore', 'neck', '#ff4f8b', '#d9b44a', null, 'festa scuola danza'],
      ['Collana di conchiglie', 'conchiglie', 'neck', '#ffc2a8', '#6fc8ff', null, 'mare'],
      ['Sciarpa rossa', 'sciarpa', 'neck', '#e0303f', '#ffffff', 'righe', 'inverno natale'],
      ['Sciarpa rosa', 'sciarpa', 'neck', '#ff9ccc', '#ffffff', 'pois', 'inverno'],
      ['Medaglia d\'oro', 'medaglia', 'neck', '#f7c843', '#2f6fd6', null, 'sport'],
      ['Orecchini di perla', 'orecchini', 'ears', '#fff8ec', '#ffffff', null, 'principessa', { kind: 'perla' }],
      ['Orecchini a cuore', 'orecchini', 'ears', '#ff4f8b', '#ffffff', null, 'festa danza', { kind: 'cuore' }],
      ['Orecchini a stella', 'orecchini', 'ears', '#ffd84d', '#ffffff', null, 'festa', { kind: 'stella' }],
      ['Orecchini a fiore', 'orecchini', 'ears', '#ff8fc7', '#ffffff', null, 'fata mare', { kind: 'fiore' }],
      ['Orecchini zucca', 'orecchini', 'ears', '#ff8a00', '#ffffff', null, 'halloween', { kind: 'zucca' }],
      ['Orecchini di Natale', 'orecchini', 'ears', '#e0303f', '#ffffff', null, 'natale', { kind: 'pallina' }],
      ['Occhiali da sole', 'occhiali', 'glasses', '#ff5c9d', '#333344', null, 'mare'],
      ['Occhiali a cuore', 'occhiali', 'glasses', '#ff4f8b', '#ff8fc7', null, 'festa mare', { kind: 'cuore' }],
      ['Occhiali a stella', 'occhiali', 'glasses', '#f7c843', '#fff3b0', null, 'festa', { kind: 'stella' }],
      ['Occhiali tondi', 'occhiali', 'glasses', '#8a5cf6', '#ffffff', null, 'scuola', { kind: 'tondi' }],
      ['Mascherina', 'occhiali', 'glasses', '#2a2a3a', '#ff8a00', null, 'halloween festa', { kind: 'maschera' }]
    ],
    extra: [
      ['Borsetta rosa', 'borsetta', 'hand', '#ff8fc7', '#ffd84d', 'cuori', 'festa'],
      ['Borsetta dorata', 'borsetta', 'hand', '#f7c843', '#ffffff', 'stelle', 'principessa festa'],
      ['Borsa da mare', 'borsamare', 'hand', '#ff8fc7', '#ffffff', null, 'mare'],
      ['Cestino zucca', 'zucca', 'hand', '#ff8a00', '#ffffff', null, 'halloween'],
      ['Racchetta da tennis', 'racchetta', 'hand', '#2f6fd6', '#ffffff', null, 'sport'],
      ['Regalo', 'regalo', 'hand', '#6fc8ff', '#ff5c9d', null, 'natale festa'],
      ['Libro di favole', 'libro', 'hand', '#8a5cf6', '#ffd84d', null, 'scuola'],
      ['Bacchetta magica', 'bacchetta', 'wand', '#ffd84d', '#ff8fc7', null, 'fata principessa'],
      ['Palloncino', 'palloncino', 'wand', '#ff5c9d', '#ffffff', null, 'festa'],
      ['Palloncino a cuore', 'palloncino', 'wand', '#e0303f', '#ffffff', null, 'festa', { kind: 'cuore' }],
      ['Scopa da strega', 'scopa', 'wand', '#e0b050', '#ffffff', null, 'halloween'],
      ['Bastoncino di zucchero', 'bastoncino', 'wand', '#e0303f', '#ffffff', null, 'natale'],
      ['Pallone', 'pallone', 'wand', '#ffffff', '#333333', null, 'sport'],
      ['Ali da fata lilla', 'ali', 'back', '#d6b4ff', '#ff8fc7', null, 'fata'],
      ['Ali da fata azzurre', 'ali', 'back', '#a8e2ff', '#ffffff', null, 'fata'],
      ['Ali da fata rosa', 'ali', 'back', '#ffb3d9', '#ffe066', null, 'fata'],
      ['Ali da pipistrello', 'alipipistrello', 'back', '#3a2a5a', '#ffffff', null, 'halloween'],
      ['Zainetto', 'zaino', 'back', '#ff6b9a', '#2f6fd6', 'stelle', 'scuola']
    ]
  };

  var ITEMS = [], BY_ID = {};
  Object.keys(RAW).forEach(function (cat) {
    RAW[cat].forEach(function (r, i) {
      var it = { id: cat + i, cat: cat, name: r[0], shape: r[1], slot: r[2], c: r[3], a: r[4], p: r[5], tags: r[6].split(' ') };
      if (r[7]) Object.keys(r[7]).forEach(function (k) { it[k] = r[7][k]; });
      ITEMS.push(it);
      BY_ID[it.id] = it;
    });
  });

  var CHALLENGES = [
    { id: 'mare', title: 'Una giornata al mare', bg: 'spiaggia', icon: '🏖️', tag: 'mare', avoid: ['inverno'],
      text: 'Che caldo! Oggi andiamo al mare. Scegli vestiti leggeri, un cappello e gli occhiali da sole.' },
    { id: 'ballo', title: 'Il ballo del castello', bg: 'castello', icon: '🏰', tag: 'principessa', avoid: ['sport', 'halloween'],
      text: 'Stasera c\'è il gran ballo al castello. Diventa una principessa con un abito lungo e una corona!' },
    { id: 'neve', title: 'Giochiamo sulla neve', bg: 'neve', icon: '⛄', tag: 'inverno', avoid: ['mare'],
      text: 'Fuori nevica! Mettiti vestiti caldi: cappotto, sciarpa, berretto e stivali.' },
    { id: 'compleanno', title: 'Festa di compleanno', bg: 'festa', icon: '🎂', tag: 'festa', avoid: [],
      text: 'È la festa di compleanno della tua amica. Scegli un vestito elegante e un palloncino!' },
    { id: 'scuola', title: 'Primo giorno di scuola', bg: 'scuola', icon: '🎒', tag: 'scuola', avoid: ['halloween'],
      text: 'Domani si torna a scuola! Prepara un look comodo con lo zainetto.' },
    { id: 'halloween', title: 'La notte di Halloween', bg: 'halloween', icon: '🎃', tag: 'halloween', avoid: [],
      text: 'Dolcetto o scherzetto? Travestiti da strega o da vampiro per la notte di Halloween!' },
    { id: 'natale', title: 'Aspettando Natale', bg: 'natale', icon: '🎄', tag: 'natale', avoid: ['mare'],
      text: 'Arriva Natale! Vestiti di rosso e di verde per aprire i regali.' },
    { id: 'danza', title: 'Il saggio di danza', bg: 'palco', icon: '🩰', tag: 'danza', avoid: [],
      text: 'Oggi balli sul palco del teatro. Metti il tutù, le ballerine e un bel fiocco!' },
    { id: 'sport', title: 'Partita al parco', bg: 'parco', icon: '⚽', tag: 'sport', avoid: [],
      text: 'Al parco si gioca a pallone. Scegli vestiti sportivi e scarpe da ginnastica.' },
    { id: 'fata', title: 'La fatina del bosco', bg: 'bosco', icon: '🧚', tag: 'fata', avoid: [],
      text: 'Nel bosco magico vive una fatina. Mettile le ali, la bacchetta e una coroncina di fiori!' }
  ];

  global.GameData = {
    GIRLS: GIRLS, HAIR_STYLES: HAIR_STYLES, HAIR_COLORS: HAIR_COLORS, EYE_COLORS: EYE_COLORS, MAKEUP: MAKEUP,
    BACKGROUNDS: BACKGROUNDS, CATS: CATS, ITEMS: ITEMS, BY_ID: BY_ID, CHALLENGES: CHALLENGES
  };
})(window);
