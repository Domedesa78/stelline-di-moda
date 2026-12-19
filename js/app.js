/* Stelline di Moda - logica del gioco (ES5, compatibile con iOS 12) */
(function () {
  'use strict';

  var D = window.GameData, A = window.Art;
  var app = document.getElementById('app');
  var overlay = document.getElementById('overlay');
  var STORE = 'stelline-di-moda-v1';

  /* ---------- Salvataggio ---------- */
  var save = { current: null, mode: null, stars: {}, looks: [] };
  try { var raw = localStorage.getItem(STORE); if (raw) save = JSON.parse(raw); } catch (e) { }
  save.stars = save.stars || {}; save.looks = save.looks || [];
  function persist() { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch (e) { } }

  /* ---------- Utilità ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function girlById(id) { for (var i = 0; i < D.GIRLS.length; i++) if (D.GIRLS[i].id === id) return D.GIRLS[i]; return D.GIRLS[0]; }
  function challengeById(id) { for (var i = 0; i < D.CHALLENGES.length; i++) if (D.CHALLENGES[i].id === id) return D.CHALLENGES[i]; return null; }
  function on(el, fn) { if (el) el.addEventListener('click', function (ev) { unlockAudio(); fn(ev); }); }

  /* ---------- Suoni (Web Audio, nessun file) ---------- */
  var actx = null;
  function unlockAudio() {
    if (actx) { if (actx.state === 'suspended' && actx.resume) actx.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    try { actx = new C(); var b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(0); } catch (e) { actx = null; }
  }
  function tone(freq, start, dur, type, vol) {
    if (!actx) return;
    var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + start;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  var sfx = {
    pop: function () { tone(660, 0, 0.12, 'sine', 0.1); tone(990, 0.05, 0.12, 'sine', 0.08); },
    off: function () { tone(500, 0, 0.12, 'triangle', 0.08); tone(350, 0.06, 0.14, 'triangle', 0.07); },
    magic: function () { [880, 1100, 1320, 1760].forEach(function (f, i) { tone(f, i * 0.07, 0.2, 'sine', 0.07); }); },
    win: function () { [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { tone(f, i * 0.12, 0.25, 'triangle', 0.1); }); },
    click: function () { tone(1200, 0, 0.05, 'square', 0.03); }
  };

  /* ---------- Voce che legge ---------- */
  var itVoice = null;
  function findVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices() || [];
    for (var i = 0; i < vs.length; i++) if (/^it/i.test(vs[i].lang)) { itVoice = vs[i]; if (/alice|federica|paola|elsa/i.test(vs[i].name)) break; }
  }
  if (window.speechSynthesis) { findVoice(); if ('onvoiceschanged' in speechSynthesis) speechSynthesis.onvoiceschanged = findVoice; }
  function speak(text) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/[^\w\s.,!?;:'àèéìòùÀÈÉÌÒÙ«»-]/g, ' '));
      u.lang = 'it-IT'; if (itVoice) u.voice = itVoice; u.rate = 0.95; u.pitch = 1.1;
      speechSynthesis.speak(u);
    } catch (e) { }
  }

  /* ---------- Avvisi e coriandoli ---------- */
  var toastTimer = null;
  function toast(text) {
    var t = document.getElementById('toast');
    t.textContent = text; t.className = 'toast';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.className = 'toast hidden'; }, 1600);
  }
  function confetti() {
    var box = document.getElementById('confetti'), cols = ['#ff5c9d', '#ffd84d', '#6fc8ff', '#7fe0b8', '#b07cff'], i, d;
    for (i = 0; i < 60; i++) {
      d = document.createElement('div'); d.className = 'cf';
      d.style.left = Math.random() * 100 + '%'; d.style.background = pick(cols);
      d.style.animationDelay = d.style.webkitAnimationDelay = (Math.random() * 0.9) + 's';
      d.style.animationDuration = d.style.webkitAnimationDuration = (1.8 + Math.random() * 1.4) + 's';
      box.appendChild(d);
    }
    setTimeout(function () { box.innerHTML = ''; }, 3600);
  }

  /* ---------- Il look ---------- */
  function newLook(girl) {
    var w = {};
    (girl.wear || []).forEach(function (id) { var it = D.BY_ID[id]; if (it) w[it.slot] = id; });
    return { girl: girl.id, skin: girl.skin, hairStyle: girl.hairStyle, hairColor: girl.hairColor, eyes: girl.eyes,
      makeup: girl.freckles ? { lentiggini: 'si' } : {}, wear: w, bg: 'passerella' };
  }
  function resolve(look) {
    var w = {}, k;
    for (k in look.wear) if (look.wear.hasOwnProperty(k) && D.BY_ID[look.wear[k]]) w[k] = D.BY_ID[look.wear[k]];
    return { skin: look.skin, hairStyle: look.hairStyle, hairColor: look.hairColor, eyes: look.eyes, makeup: look.makeup || {}, wear: w, bg: look.bg };
  }
  function girlSVG(look, opts) { return A.girlSVG(resolve(look), opts); }

  /* ---------- Navigazione ---------- */
  var screen = 'home';
  function go(name, arg) {
    screen = name;
    overlay.className = 'overlay hidden';
    if (window.speechSynthesis) speechSynthesis.cancel();
    ({ home: showHome, girls: showGirls, challenges: showChallenges, closet: showCloset, play: showPlay })[name](arg);
  }
  function bgLayer(name) { return '<div class="bgfill">' + A.bgPreview(name).replace('viewBox="0 200 400 500"', 'viewBox="0 0 400 700"') + '</div>'; }
  function topbar(title, extra) {
    return '<div class="topbar"><button class="round" data-act="home" aria-label="Casa">🏠</button><div class="title">' + esc(title) + '</div>' + (extra || '<span style="width:50px"></span>') + '</div>';
  }

  /* ---------- Schermata iniziale ---------- */
  function showHome() {
    var girls = '', ids = ['sofia', 'aisha', 'aurora'];
    ids.forEach(function (id) { girls += girlSVG(newLook(girlById(id)), { noBg: true, view: '40 -20 320 720' }); });
    app.innerHTML = '<div class="screen">' + bgLayer('passerella') +
      '<div class="home-inner"><div class="home-girls">' + girls + '</div>' +
      '<div class="logo">Stelline<br>di Moda</div><div class="subtitle">⭐ Vesti e trucca le tue bambine ⭐</div>' +
      '<button class="bigbtn" data-go="free"><span class="em">👗</span>Gioca</button>' +
      '<button class="bigbtn viola" data-go="challenges"><span class="em">⭐</span>Sfide</button>' +
      '<button class="bigbtn azzurro" data-go="closet"><span class="em">🚪</span>Il mio armadio</button></div></div>';
    on($('[data-go="free"]'), function () { sfx.click(); go('girls', { mode: 'free' }); });
    on($('[data-go="challenges"]'), function () { sfx.click(); go('challenges'); });
    on($('[data-go="closet"]'), function () { sfx.click(); go('closet'); });
  }

  /* ---------- Scelta della bambina ---------- */
  function showGirls(opt) {
    opt = opt || {};
    var ch = opt.challenge ? challengeById(opt.challenge) : null;
    var html = '<div class="screen">' + bgLayer(ch ? ch.bg : 'cameretta') + topbar(ch ? ch.title : 'Scegli la bambina') +
      '<div class="below-top scroll"><div class="heading">Chi vuoi vestire?</div><div class="grid">';
    D.GIRLS.forEach(function (g) {
      html += '<div class="card" data-girl="' + g.id + '"><div class="pic">' + girlSVG(newLook(g), { noBg: true, view: '30 -30 340 730' }) + '</div><div class="name">' + g.name + '</div></div>';
    });
    if (save.current && !ch) html += '<div class="card" data-girl="__last"><div class="pic">' + girlSVG(save.current, { view: '30 -30 340 730' }) + '</div><div class="name">Continua</div></div>';
    app.innerHTML = html + '</div></div></div>';
    on($('[data-act="home"]'), function () { go('home'); });
    Array.prototype.forEach.call(app.querySelectorAll('[data-girl]'), function (el) {
      on(el, function () {
        sfx.pop();
        var id = el.getAttribute('data-girl');
        if (id === '__last') { go('play', { look: save.current, challenge: null }); return; }
        var look = newLook(girlById(id));
        if (ch) { look.bg = ch.bg; look.wear = {}; }
        go('play', { look: look, challenge: ch ? ch.id : null });
      });
    });
  }

  /* ---------- Elenco sfide ---------- */
  function starsHTML(n) { var s = '', i; for (i = 0; i < 3; i++) s += i < n ? '★' : '<span class="off">★</span>'; return '<span class="stars">' + s + '</span>'; }
  function showChallenges() {
    var tot = 0, html = '';
    D.CHALLENGES.forEach(function (c) {
      var n = save.stars[c.id] || 0; tot += n;
      html += '<div class="card chall" data-ch="' + c.id + '"><div class="ic">' + c.icon + '</div><div class="txt"><b>' + esc(c.title) + '</b>' + starsHTML(n) + '</div></div>';
    });
    app.innerHTML = '<div class="screen">' + bgLayer('passerella') + topbar('Sfide di moda', '<button class="round" data-act="speak">🔊</button>') +
      '<div class="below-top scroll"><div class="heading">Hai ' + tot + ' stelline su ' + (D.CHALLENGES.length * 3) + ' ⭐</div><div class="grid">' + html + '</div></div></div>';
    on($('[data-act="home"]'), function () { go('home'); });
    on($('[data-act="speak"]'), function () { speak('Scegli una sfida. Vesti la bambina nel modo giusto e vinci fino a tre stelline!'); });
    Array.prototype.forEach.call(app.querySelectorAll('[data-ch]'), function (el) {
      on(el, function () { sfx.pop(); go('girls', { challenge: el.getAttribute('data-ch') }); });
    });
  }

  /* ---------- Armadio (look salvati) ---------- */
  function showCloset() {
    var html = '';
    save.looks.forEach(function (l, i) {
      html += '<div class="card" data-look="' + i + '"><div class="pic">' + girlSVG(l.look, { view: '30 -30 340 730' }) + '</div><div class="name">' + esc(girlById(l.look.girl).name) + '</div>' +
        '<button class="del" data-del="' + i + '">✖</button></div>';
    });
    if (!html) html = '<div class="empty">L\'armadio è vuoto.<br>Mentre giochi, tocca 💾 <b>Salva</b> per mettere qui i tuoi look preferiti!</div>';
    app.innerHTML = '<div class="screen">' + bgLayer('cameretta') + topbar('Il mio armadio') + '<div class="below-top scroll"><div class="heading">I miei look</div><div class="grid">' + html + '</div></div></div>';
    on($('[data-act="home"]'), function () { go('home'); });
    Array.prototype.forEach.call(app.querySelectorAll('[data-look]'), function (el) {
      on(el, function (ev) {
        var del = ev.target.getAttribute && ev.target.getAttribute('data-del');
        if (del !== null && del !== undefined) {
          ev.stopPropagation();
          if (ev.target.className.indexOf('sure') < 0) { ev.target.className = 'del sure'; ev.target.textContent = 'Butto via?'; sfx.click(); return; }
          save.looks.splice(+del, 1); persist(); sfx.off(); showCloset(); return;
        }
        sfx.pop();
        go('play', { look: clone(save.looks[+el.getAttribute('data-look')].look), challenge: null });
      });
    });
  }

  /* ---------- Il gioco ---------- */
  var P = null; // stato della partita: { look, challenge, cat, history }
  var EXCLUDE = { dress: ['top', 'bottom'], top: ['dress'], bottom: ['dress'] };

  function showPlay(opt) {
    P = { look: clone(opt.look), challenge: opt.challenge ? challengeById(opt.challenge) : null, cat: 'vestiti', history: [] };
    save.current = P.look; save.mode = P.challenge ? P.challenge.id : null; persist();
    var ch = P.challenge;
    app.innerHTML = '<div class="screen" style="background:#fff">' +
      topbar(ch ? ch.icon + ' ' + ch.title : 'Vesti ' + girlById(P.look.girl).name, '<button class="round" data-act="speak" aria-label="Leggi">🔊</button>') +
      '<div class="play-main"><div class="stagecol"><div class="stage" id="stage"></div><div class="actions">' +
      '<button class="act" data-act="magic"><span class="em">🎲</span>Magia</button>' +
      '<button class="act" data-act="undo"><span class="em">↩️</span>Indietro</button>' +
      '<button class="act" data-act="save"><span class="em">💾</span>Salva</button>' +
      '<button class="act" data-act="photo"><span class="em">📸</span>Foto</button>' +
      (ch ? '<button class="act done" data-act="check"><span class="em">✅</span>Ho finito!</button>' : '') +
      '</div></div><div class="panel"><div class="tabs" id="tabs"></div><div class="catname" id="catname"></div><div class="hint" id="hint"></div><div class="items scroll" id="items"></div></div></div></div>';

    var tabs = '';
    D.CATS.forEach(function (c) { tabs += '<button class="tab" data-cat="' + c.id + '" aria-label="' + esc(c.name) + '">' + c.icon + '</button>'; });
    $('#tabs').innerHTML = tabs;
    Array.prototype.forEach.call(app.querySelectorAll('[data-cat]'), function (el) {
      on(el, function () { sfx.click(); P.cat = el.getAttribute('data-cat'); renderPanel(); });
    });
    on($('[data-act="home"]'), function () { go('home'); });
    on($('[data-act="speak"]'), function () { speak(ch ? ch.title + '. ' + ch.text : 'Tocca i vestiti per provarli. Tocca di nuovo per toglierli.'); });
    on($('[data-act="magic"]'), magic);
    on($('[data-act="undo"]'), undo);
    on($('[data-act="save"]'), saveLook);
    on($('[data-act="photo"]'), photo);
    on($('[data-act="check"]'), check);
    renderStage(); renderPanel();
    if (ch) setTimeout(function () { showIntro(ch); }, 50);
  }

  function renderStage(anim) {
    var st = $('#stage');
    if (!st) return;
    st.innerHTML = girlSVG(P.look);
    if (anim) { st.className = 'stage'; void st.offsetWidth; st.className = 'stage pop'; }
    save.current = P.look; persist();
  }

  function remember() { P.history.push(clone(P.look)); if (P.history.length > 40) P.history.shift(); }
  function undo() {
    if (!P.history.length) { toast('Non c\'è niente da annullare'); return; }
    P.look = P.history.pop(); sfx.off(); renderStage(true); renderPanel();
  }

  function wearItem(id) {
    var it = D.BY_ID[id], w = P.look.wear;
    remember();
    if (w[it.slot] === id) { delete w[it.slot]; sfx.off(); toast('Tolto: ' + it.name); }
    else {
      w[it.slot] = id;
      (EXCLUDE[it.slot] || []).forEach(function (s) { delete w[s]; });
      sfx.pop(); toast(it.name);
    }
    renderStage(true); markSelected();
  }

  /* --- pannello dei vestiti --- */
  function catInfo(id) { for (var i = 0; i < D.CATS.length; i++) if (D.CATS[i].id === id) return D.CATS[i]; }
  function itemTile(it) { return '<button class="tile" data-item="' + it.id + '" aria-label="' + esc(it.name) + '"><svg xmlns="http://www.w3.org/2000/svg"><g class="c">' + A.itemPreview(it) + '</g></svg></button>'; }

  function fitThumbs(root) {
    Array.prototype.forEach.call(root.querySelectorAll('svg'), function (svg) {
      var g = svg.querySelector('g.c');
      if (!g) return;
      try {
        var b = g.getBBox(), pad = Math.max(b.width, b.height) * 0.08 + 4;
        svg.setAttribute('viewBox', (b.x - pad) + ' ' + (b.y - pad) + ' ' + (b.width + pad * 2) + ' ' + (b.height + pad * 2));
      } catch (e) { svg.setAttribute('viewBox', A.VIEW); }
    });
  }

  function renderPanel() {
    Array.prototype.forEach.call(app.querySelectorAll('[data-cat]'), function (el) { el.className = 'tab' + (el.getAttribute('data-cat') === P.cat ? ' on' : ''); });
    var c = catInfo(P.cat), box = $('#items'), html = '';
    $('#catname').textContent = c.icon + ' ' + c.name;
    var hint = 'Tocca per provare, tocca di nuovo per togliere';
    if (P.cat === 'capelli') {
      hint = 'Scegli pettinatura e colore';
      html += '<div class="sec">Pettinatura</div><div class="itemgrid">';
      D.HAIR_STYLES.forEach(function (h) {
        html += '<button class="tile" data-hair="' + h.id + '" aria-label="' + esc(h.name) + '"><svg xmlns="http://www.w3.org/2000/svg"><g class="c">' + A.hairPreview(h.id, P.look.hairColor, P.look.skin) + '</g></svg></button>';
      });
      html += '</div><div class="sec">Colore</div><div class="itemgrid">';
      D.HAIR_COLORS.forEach(function (h) { html += '<button class="swatch" data-hcol="' + h.c + '" aria-label="' + esc(h.name) + '" style="background:' + h.c + '"></button>'; });
      html += '</div>';
    } else if (P.cat === 'trucco') {
      hint = 'Tocca un colore per truccare';
      html += '<div class="sec">👀 Colore degli occhi</div><div class="itemgrid">';
      D.EYE_COLORS.forEach(function (e) { html += '<button class="swatch" data-eye="' + e.c + '" aria-label="Occhi ' + esc(e.name) + '" style="background:radial-gradient(circle,#2b1a1a 0,#2b1a1a 30%,' + e.c + ' 32%,' + e.c + ' 100%)"></button>'; });
      html += '</div>';
      D.MAKEUP.forEach(function (g) {
        html += '<div class="sec">' + g.name + '</div><div class="itemgrid">';
        g.opts.forEach(function (o) { html += '<button class="tile" data-mk="' + g.key + '" data-val="' + o[0] + '" aria-label="' + esc(g.name + ' ' + o[1]) + '"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + makeupIcon(g.key, o[0]) + '</svg></button>'; });
        html += '</div>';
      });
      html += '<button class="smallbtn" data-act="clean">🧼 Togli tutto il trucco</button>';
    } else if (P.cat === 'sfondi') {
      hint = 'Dove si trova la tua bambina?';
      html += '<div class="itemgrid">';
      D.BACKGROUNDS.forEach(function (b) { html += '<button class="tile wide" data-bg="' + b.id + '" aria-label="' + esc(b.name) + '">' + A.bgPreview(b.id) + '<span class="lbl">' + esc(b.name) + '</span></button>'; });
      html += '</div>';
    } else {
      html += '<div class="itemgrid">';
      D.ITEMS.forEach(function (it) { if (it.cat === P.cat) html += itemTile(it); });
      html += '</div>';
    }
    $('#hint').textContent = hint;
    box.innerHTML = html;
    box.scrollTop = 0;
    fitThumbs(box);
    markSelected();

    Array.prototype.forEach.call(box.querySelectorAll('[data-item]'), function (el) { on(el, function () { wearItem(el.getAttribute('data-item')); }); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-hair]'), function (el) {
      on(el, function () { remember(); P.look.hairStyle = el.getAttribute('data-hair'); sfx.pop(); toast(el.getAttribute('aria-label')); renderStage(true); markSelected(); });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-hcol]'), function (el) {
      on(el, function () { remember(); P.look.hairColor = el.getAttribute('data-hcol'); sfx.magic(); toast('Capelli ' + el.getAttribute('aria-label').toLowerCase()); renderStage(true); renderPanel(); });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-eye]'), function (el) {
      on(el, function () { remember(); P.look.eyes = el.getAttribute('data-eye'); sfx.pop(); toast(el.getAttribute('aria-label')); renderStage(true); markSelected(); });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-mk]'), function (el) {
      on(el, function () {
        var k = el.getAttribute('data-mk'), v = el.getAttribute('data-val'), m = P.look.makeup = P.look.makeup || {};
        remember();
        if (m[k] === v) { delete m[k]; sfx.off(); toast('Tolto'); } else { m[k] = v; sfx.magic(); toast(el.getAttribute('aria-label')); }
        renderStage(true); markSelected();
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-bg]'), function (el) {
      on(el, function () { remember(); P.look.bg = el.getAttribute('data-bg'); sfx.magic(); toast(el.getAttribute('aria-label')); renderStage(true); markSelected(); });
    });
    on(box.querySelector('[data-act="clean"]'), function () { remember(); P.look.makeup = {}; sfx.off(); toast('Viso pulito!'); renderStage(true); markSelected(); });
  }

  function markSelected() {
    var box = $('#items'), L = P.look, wornIds = {}, k;
    if (!box) return;
    for (k in L.wear) if (L.wear.hasOwnProperty(k)) wornIds[L.wear[k]] = 1;
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (el) {
      var sel = false, a;
      if ((a = el.getAttribute('data-item'))) sel = !!wornIds[a];
      else if ((a = el.getAttribute('data-hair'))) sel = a === L.hairStyle;
      else if ((a = el.getAttribute('data-hcol'))) sel = a === L.hairColor;
      else if ((a = el.getAttribute('data-eye'))) sel = a === L.eyes;
      else if ((a = el.getAttribute('data-mk'))) sel = (L.makeup || {})[a] === el.getAttribute('data-val');
      else if ((a = el.getAttribute('data-bg'))) sel = a === L.bg;
      else return;
      var base = el.className.replace(/\s*sel\b/g, '');
      el.className = base + (sel ? ' sel' : '');
    });
  }

  function makeupIcon(key, v) {
    var h = A.helpers;
    switch (key) {
      case 'ombretto': return h.circ(50, 50, 40, '#3a3a4a') + h.circ(50, 50, 32, v) + h.ell(40, 40, 10, 6, '#ffffff', ' opacity=".5"');
      case 'rossetto': return '<rect x="34" y="52" width="32" height="40" rx="5" fill="#d9b44a"/><rect x="38" y="30" width="24" height="26" fill="' + v + '"/>' + h.path('M38,30 L62,16 L62,30Z', v);
      case 'guance': return h.circ(50, 56, 34, v, ' opacity=".8"') + h.line('M50,40 L80,8', '#c98a5a', 8) + h.ell(48, 48, 16, 10, '#ffffff', ' opacity=".35"');
      case 'glitter':
        var c = v === 'arcobaleno' ? ['#ff5c9d', '#ffd84d', '#6fc8ff'] : [v, v, v];
        return h.sparkle(34, 36, 20, c[0]) + h.sparkle(70, 50, 16, c[1]) + h.sparkle(42, 74, 14, c[2]) + h.circ(70, 80, 4, c[0]) + (v === '#e6ecf5' ? h.circ(50, 50, 46, 'none', ' stroke="#c8d0e0" stroke-width="3"') : '');
      case 'adesivo': return A.STICKERS[v](50, 50, 3);
      case 'lentiggini': return h.circ(50, 50, 40, '#ffd9c2') + h.circ(36, 44, 4, '#b8734a') + h.circ(50, 54, 4, '#b8734a') + h.circ(62, 42, 4, '#b8734a') + h.circ(42, 62, 3.5, '#b8734a') + h.circ(64, 60, 3.5, '#b8734a');
    }
    return '';
  }

  /* --- Magia: look a sorpresa --- */
  function itemsOf(slot) { return D.ITEMS.filter(function (i) { return i.slot === slot; }); }
  function magic() {
    remember();
    var w = {}, L = P.look;
    if (Math.random() < 0.5) w.dress = pick(itemsOf('dress')).id;
    else { w.top = pick(itemsOf('top')).id; w.bottom = pick(itemsOf('bottom')).id; }
    w.shoes = pick(itemsOf('shoes')).id;
    [['head', 0.6], ['neck', 0.4], ['ears', 0.4], ['glasses', 0.2], ['hand', 0.3], ['wand', 0.3], ['back', 0.2], ['jacket', 0.25]].forEach(function (r) {
      if (Math.random() < r[1]) w[r[0]] = pick(itemsOf(r[0])).id;
    });
    L.wear = w;
    if (Math.random() < 0.5) L.hairStyle = pick(D.HAIR_STYLES).id;
    if (Math.random() < 0.4) L.hairColor = pick(D.HAIR_COLORS).c;
    var m = {};
    if (L.makeup && L.makeup.lentiggini) m.lentiggini = 'si';
    D.MAKEUP.forEach(function (g) { if (g.key !== 'lentiggini' && Math.random() < 0.35) m[g.key] = pick(g.opts)[0]; });
    L.makeup = m;
    if (!P.challenge && Math.random() < 0.5) L.bg = pick(D.BACKGROUNDS).id;
    sfx.magic(); toast('✨ Magia! ✨');
    renderStage(true);
    if (P.cat === 'capelli') renderPanel(); else markSelected();
  }

  /* --- Salva look nell'armadio --- */
  function saveLook() {
    save.looks.unshift({ look: clone(P.look), t: Date.now() });
    if (save.looks.length > 40) save.looks.length = 40;
    persist(); sfx.magic(); toast('💾 Salvato nell\'armadio!');
  }

  /* --- Foto finale --- */
  function photo() {
    sfx.click();
    var W = 600, H = 1040, GH = 940;
    var svg = girlSVG(P.look, { view: '-20 -30 440 730', attrs: ' width="' + W + '" height="' + GH + '"' });
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    var img = new Image();
    img.onload = function () {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var c = cv.getContext('2d');
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
      c.drawImage(img, 0, 0, W, GH);
      var grd = c.createLinearGradient(0, GH, 0, H); grd.addColorStop(0, '#ff8fc7'); grd.addColorStop(1, '#b07cff');
      c.fillStyle = grd; c.fillRect(0, GH, W, H - GH);
      c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = 'bold 40px "Avenir Next", Arial, sans-serif';
      var name = girlById(P.look.girl).name;
      c.fillText('⭐ ' + name + (P.challenge ? ' - ' + P.challenge.title : ' alla moda') + ' ⭐', W / 2, GH + 52);
      c.font = 'bold 22px "Avenir Next", Arial, sans-serif';
      var d = new Date();
      c.fillText('Stelline di Moda  ·  ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(), W / 2, GH + 86);
      var out;
      try { out = cv.toDataURL('image/png'); } catch (e) { out = url; }
      showPhoto(out, name);
    };
    img.onerror = function () { showPhoto(url, ''); };
    img.src = url;
  }
  function showPhoto(src, name) {
    sfx.magic();
    overlay.innerHTML = '<div class="box"><h2>📸 Che bella foto!</h2><img class="photo" src="' + src + '" alt="Foto">' +
      '<p>Per tenerla, <b>tieni il dito sulla foto</b> e scegli <b>«Salva immagine»</b>.</p>' +
      '<button class="bigbtn" data-x="close">Continua</button></div>';
    overlay.className = 'overlay';
    speak('Che bella foto! Per tenerla, tieni il dito sulla foto e scegli salva immagine.');
    on(overlay.querySelector('[data-x="close"]'), function () { overlay.className = 'overlay hidden'; if (window.speechSynthesis) speechSynthesis.cancel(); });
  }

  /* --- Sfide --- */
  function showIntro(ch) {
    overlay.innerHTML = '<div class="box"><div style="font-size:64px">' + ch.icon + '</div><h2>' + esc(ch.title) + '</h2><p>' + esc(ch.text) + '</p>' +
      '<button class="round speak" data-x="speak">🔊</button><button class="bigbtn" data-x="go">Iniziamo!</button>' +
      '<p style="font-size:16px;color:#a070b8">Quando hai finito, tocca ✅ <b>Ho finito!</b></p></div>';
    overlay.className = 'overlay';
    speak(ch.title + '. ' + ch.text);
    on(overlay.querySelector('[data-x="speak"]'), function () { speak(ch.title + '. ' + ch.text); });
    on(overlay.querySelector('[data-x="go"]'), function () { sfx.pop(); overlay.className = 'overlay hidden'; if (window.speechSynthesis) speechSynthesis.cancel(); });
  }

  function check() {
    var ch = P.challenge, w = P.look.wear, k, it, match = 0, wrong = [];
    for (k in w) {
      if (!w.hasOwnProperty(k) || !(it = D.BY_ID[w[k]])) continue;
      if (it.tags.indexOf(ch.tag) >= 0) match++;
      else if (ch.avoid.some(function (t) { return it.tags.indexOf(t) >= 0; })) wrong.push(it);
    }
    var score = match - wrong.length;
    var stars = score >= 4 ? 3 : score >= 2 ? 2 : score >= 1 ? 1 : 0;
    var best = save.stars[ch.id] || 0;
    if (stars > best) { save.stars[ch.id] = stars; persist(); }

    var msg, say;
    if (stars === 3) { msg = 'Fantastico! Sei una vera stilista!'; }
    else if (stars === 2) { msg = 'Bravissima! Manca poco per la terza stellina.'; }
    else if (stars === 1) { msg = 'Brava! Aggiungi altre cose adatte per vincere più stelline.'; }
    else { msg = 'Mmm... questo look non è ancora adatto. Prova ancora!'; }
    say = msg;
    var extra = '';
    if (wrong.length) {
      extra += '<p style="color:#e0303f">Attenzione: «' + esc(wrong[0].name) + '» non va bene per questa sfida!</p>';
      say += ' Attenzione: ' + wrong[0].name + ' non va bene per questa sfida.';
    }
    if (stars < 3) {
      var worn = {}; for (k in w) if (w.hasOwnProperty(k)) worn[w[k]] = 1;
      var opts = D.ITEMS.filter(function (i) { return i.tags.indexOf(ch.tag) >= 0 && !worn[i.id] && !(w[i.slot] && D.BY_ID[w[i.slot]].tags.indexOf(ch.tag) >= 0); });
      var sug = [], used = {};
      while (opts.length && sug.length < 3) { var o = opts.splice(Math.floor(Math.random() * opts.length), 1)[0]; if (!used[o.slot]) { used[o.slot] = 1; sug.push(o); } }
      if (sug.length) {
        extra += '<p style="font-size:17px">Idee per te:</p><div class="sugg">';
        sug.forEach(function (s) { extra += '<button class="tile" data-sug="' + s.id + '" aria-label="' + esc(s.name) + '"><svg xmlns="http://www.w3.org/2000/svg"><g class="c">' + A.itemPreview(s) + '</g></svg></button>'; });
        extra += '</div>';
      }
    }
    overlay.innerHTML = '<div class="box"><h2>' + esc(ch.title) + '</h2><div class="bigstars">' +
      [0, 1, 2].map(function (i) { return i < stars ? '★' : '<span class="off">★</span>'; }).join('') + '</div><p>' + esc(msg) + '</p>' + extra +
      '<button class="bigbtn" data-x="close">' + (stars === 3 ? 'Continua a giocare' : 'Riprova') + '</button>' +
      '<button class="bigbtn viola" data-x="photo">📸 Fai la foto</button>' +
      '<button class="bigbtn azzurro" data-x="list">⭐ Altre sfide</button></div>';
    overlay.className = 'overlay';
    fitThumbs(overlay);
    if (stars === 3) { sfx.win(); confetti(); } else if (stars > 0) sfx.magic(); else sfx.off();
    speak(say);
    Array.prototype.forEach.call(overlay.querySelectorAll('[data-sug]'), function (el) {
      on(el, function () { overlay.className = 'overlay hidden'; wearItem(el.getAttribute('data-sug')); P.cat = D.BY_ID[el.getAttribute('data-sug')].cat; renderPanel(); });
    });
    on(overlay.querySelector('[data-x="close"]'), function () { overlay.className = 'overlay hidden'; if (window.speechSynthesis) speechSynthesis.cancel(); });
    on(overlay.querySelector('[data-x="photo"]'), function () { overlay.className = 'overlay hidden'; photo(); });
    on(overlay.querySelector('[data-x="list"]'), function () { go('challenges'); });
  }

  /* ---------- Avvio ---------- */
  document.addEventListener('touchstart', unlockAudio, { passive: true });
  // niente zoom con doppio tocco o pizzico su iOS
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  go('home');

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
})();
