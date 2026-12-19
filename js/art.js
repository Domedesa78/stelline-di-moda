/* Stelline di Moda - disegni (SVG) della bambina, dei vestiti e degli sfondi.
   Scritto in JavaScript semplice (ES5) per funzionare anche su iPad con iOS 12. */
(function (global) {
  'use strict';

  var VIEW = '0 -30 400 730';

  function shade(hex, p) {
    var n = parseInt(hex.slice(1), 16);
    var r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(x) { return Math.max(0, Math.min(255, Math.round(p < 0 ? x * (1 + p) : x + (255 - x) * p))); }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }

  function mir(s) { return '<g transform="matrix(-1 0 0 1 400 0)">' + s + '</g>'; }
  function both(s) { return s + mir(s); }
  function path(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function line(d, color, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }
  function circ(cx, cy, r, fill, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function ell(cx, cy, rx, ry, fill, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function stroke(c) { return ' stroke="' + shade(c, -0.3) + '" stroke-width="2.5" stroke-linejoin="round"'; }

  function starPath(cx, cy, R, r) {
    var d = '', i, a, rad;
    for (i = 0; i < 10; i++) {
      a = -Math.PI / 2 + i * Math.PI / 5;
      rad = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rad).toFixed(1) + ',' + (cy + Math.sin(a) * rad).toFixed(1);
    }
    return d + 'Z';
  }
  function heartPath(cx, cy, s) {
    return 'M' + cx + ',' + (cy + s * 0.9) +
      ' C' + (cx - s * 1.4) + ',' + (cy - s * 0.1) + ' ' + (cx - s * 0.6) + ',' + (cy - s * 1.1) + ' ' + cx + ',' + (cy - s * 0.35) +
      ' C' + (cx + s * 0.6) + ',' + (cy - s * 1.1) + ' ' + (cx + s * 1.4) + ',' + (cy - s * 0.1) + ' ' + cx + ',' + (cy + s * 0.9) + 'Z';
  }
  function flower(cx, cy, r, petal, center) {
    var s = '', i, a;
    for (i = 0; i < 5; i++) {
      a = i * Math.PI * 2 / 5 - Math.PI / 2;
      s += circ((cx + Math.cos(a) * r).toFixed(1), (cy + Math.sin(a) * r).toFixed(1), r * 0.85, petal);
    }
    return s + circ(cx, cy, r * 0.7, center);
  }
  function sparkle(cx, cy, s, fill) {
    return path('M' + cx + ',' + (cy - s) + ' Q' + cx + ',' + cy + ' ' + (cx + s) + ',' + cy + ' Q' + cx + ',' + cy + ' ' + cx + ',' + (cy + s) +
      ' Q' + cx + ',' + cy + ' ' + (cx - s) + ',' + cy + ' Q' + cx + ',' + cy + ' ' + cx + ',' + (cy - s) + 'Z', fill);
  }

  /* ---------- Contesto: raccoglie i <defs> (motivi) con id unici ---------- */
  var uidCounter = 0;
  function Ctx() { this.defs = []; }
  Ctx.prototype.pattern = function (type, a, base) {
    var id = 'p' + (++uidCounter), body;
    switch (type) {
      case 'pois': body = '<pattern id="' + id + '" width="24" height="24" patternUnits="userSpaceOnUse">' + circ(6, 6, 4, a) + circ(18, 18, 4, a) + '</pattern>'; break;
      case 'righe': body = '<pattern id="' + id + '" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="8" fill="' + a + '"/></pattern>'; break;
      case 'righev': body = '<pattern id="' + id + '" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="9" height="22" fill="' + a + '"/></pattern>'; break;
      case 'stelle': body = '<pattern id="' + id + '" width="34" height="34" patternUnits="userSpaceOnUse">' + path(starPath(9, 9, 6, 2.6), a) + path(starPath(26, 25, 5, 2.2), a) + '</pattern>'; break;
      case 'cuori': body = '<pattern id="' + id + '" width="30" height="30" patternUnits="userSpaceOnUse">' + path(heartPath(8, 8, 5), a) + path(heartPath(23, 23, 5), a) + '</pattern>'; break;
      case 'fiori': body = '<pattern id="' + id + '" width="36" height="36" patternUnits="userSpaceOnUse">' + flower(10, 10, 4, a, '#ffe066') + flower(27, 27, 4, a, '#ffffff') + '</pattern>'; break;
      case 'quadri': body = '<pattern id="' + id + '" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="12" height="28" fill="' + a + '" opacity=".45"/><rect width="28" height="12" fill="' + a + '" opacity=".45"/><rect x="18" width="2" height="28" fill="' + shade(base || a, -0.4) + '" opacity=".5"/></pattern>'; break;
      default: return null;
    }
    this.defs.push(body);
    return id;
  };
  Ctx.prototype.defsString = function () { return this.defs.length ? '<defs>' + this.defs.join('') + '</defs>' : ''; };

  /* riempie una forma col colore e (se c'è) col motivo sopra */
  function cloth(d, o, ctx, noStroke) {
    var s = path(d, o.c, noStroke ? '' : stroke(o.c));
    if (o.p) {
      var id = ctx.pattern(o.p, o.a, o.c);
      if (id) s += path(d, 'url(#' + id + ')') + (noStroke ? '' : path(d, 'none', stroke(o.c)));
    }
    return s;
  }

  /* ---------- Capelli ---------- */
  var BANGS = 'M112,172 C102,82 168,58 205,62 C262,64 302,104 288,176 C282,142 264,120 242,110 C226,134 182,140 150,128 C134,140 120,156 112,172Z';
  var HAIR = {
    liscio: {
      back: function (c) { return path('M106,160 C94,52 306,52 294,160 L302,402 Q250,416 200,406 Q150,416 98,402Z', c); },
      front: function (c) { return path(BANGS, c) + line('M150,128 C138,100 160,80 190,72', shade(c, -0.2), 3) + line('M242,110 C250,95 245,82 235,76', shade(c, -0.2), 3); }
    },
    onde: {
      back: function (c) { return path('M106,160 C90,50 310,50 294,160 C312,220 280,262 302,312 C322,362 282,392 292,432 Q200,448 108,432 C118,392 78,362 98,312 C120,262 88,220 106,160Z', c) + line('M110,240 C130,290 96,330 112,380', shade(c, -0.2), 3) + line('M290,240 C270,290 304,330 288,380', shade(c, -0.2), 3); },
      front: function (c) { return path(BANGS, c) + line('M150,128 C138,100 160,80 190,72', shade(c, -0.2), 3); }
    },
    caschetto: {
      back: function (c) { return path('M104,165 C94,55 306,55 296,165 L300,264 Q200,286 100,264Z', c); },
      front: function (c) { return path('M108,172 C102,70 298,70 292,172 L286,132 Q244,120 200,123 Q156,120 114,132Z', c) + line('M160,124 L158,100 M200,123 L200,96 M240,124 L242,100', shade(c, -0.2), 3); }
    },
    corti: {
      back: function (c) { return path('M106,170 C94,58 306,58 294,170 L290,218 Q200,232 110,218Z', c); },
      front: function (c) { return path('M110,168 C100,76 166,56 205,60 C262,62 304,100 290,168 C284,128 262,112 236,104 C220,122 172,124 140,116 C126,130 116,148 110,168Z', c); }
    },
    codini: {
      back: function (c, a) {
        var t = path('M120,118 C58,132 44,262 78,338 C96,300 94,236 122,186Z', c) + line('M88,190 C78,240 84,290 86,310', shade(c, -0.2), 3);
        return both(t) + both(circ(116, 126, 11, a || '#ff5c9d'));
      },
      front: function (c) { return path(BANGS, c); }
    },
    coda: {
      back: function (c, a) {
        return path('M246,82 C352,86 352,262 312,366 C304,286 292,192 232,118Z', c) + line('M300,150 C318,210 312,270 306,320', shade(c, -0.2), 3) + circ(250, 88, 12, a || '#ff5c9d');
      },
      front: function (c) { return path('M114,162 C104,70 296,70 286,162 C276,122 250,108 226,108 C200,126 160,126 140,118 C126,130 118,146 114,162Z', c) + line('M140,118 C150,95 175,80 205,76', shade(c, -0.2), 3); }
    },
    chignon: {
      back: function (c) { return circ(200, 66, 42, c) + line('M170,60 C185,40 215,40 230,62 M178,82 C195,92 215,88 226,76', shade(c, -0.2), 3); },
      front: function (c) { return path('M112,172 C104,72 296,72 288,172 C280,132 262,112 240,106 C224,120 176,120 160,106 C138,112 118,132 112,172Z', c) + line('M160,106 C170,92 186,86 200,84 C214,86 230,92 240,106', shade(c, -0.2), 3); }
    },
    ricci: {
      back: function (c) {
        var s = ell(200, 185, 122, 128, c), i, a;
        for (i = 0; i <= 16; i++) {
          a = Math.PI * (0.85 + i * 1.3 / 16);
          s += circ((200 + Math.cos(a) * 122).toFixed(1), (195 + Math.sin(a) * 128).toFixed(1), 30, c);
        }
        for (i = 0; i < 6; i++) { s += circ(92 + (i % 2) * 6, 250 + i * 26, 26, c) + circ(308 - (i % 2) * 6, 250 + i * 26, 26, c); }
        return s;
      },
      front: function (c) {
        var s = '', i;
        for (i = 0; i < 7; i++) { s += circ(122 + i * 26, 100 + Math.abs(3 - i) * 8 - (i % 2) * 6, 24, c); }
        return path('M110,170 C104,80 296,80 290,170 C280,140 260,120 200,116 C140,120 120,140 110,170Z', c) + s;
      }
    },
    trecce: {
      back: function (c, a) {
        var t = '', i;
        for (i = 0; i < 7; i++) { t += ell(116 - (i % 2) * 2, 228 + i * 26, 19, 16, c, stroke(c)); }
        t += circ(116, 412, 9, a || '#ff5c9d') + path('M108,420 L124,420 L128,446 L104,446Z', c);
        return path('M106,160 C94,58 306,58 294,160 L294,220 L106,220Z', c) + both(t);
      },
      front: function (c) { return path('M112,174 C100,72 198,62 200,90 C202,62 300,72 288,174 C280,122 240,98 200,100 C160,98 120,122 112,174Z', c); }
    }
  };

  /* ---------- Corpo e viso ---------- */
  function drawBody(skin) {
    var d = shade(skin, -0.12);
    return line('M178,430 L180,648', skin, 34) + line('M222,430 L220,648', skin, 34) +
      ell(174, 654, 20, 10, skin) + ell(226, 654, 20, 10, skin) +
      path('M152,292 C170,282 230,282 248,292 L243,380 C242,400 250,420 254,445 L146,445 C150,420 158,400 157,380Z', skin) +
      '<rect x="186" y="232" width="28" height="64" rx="11" fill="' + skin + '"/>' +
      path('M186,258 Q200,274 214,258 L214,268 Q200,284 186,268Z', d, ' opacity=".6"');
  }
  function drawBaseTop() {
    return path('M160,300 Q200,310 240,300 L246,402 Q200,410 154,402Z', '#ffffff', stroke('#e8e0f0')) + line('M166,302 L164,290 M234,302 L236,290', '#ffffff', 6);
  }
  function drawBaseBottom() {
    return path('M150,396 L250,396 L254,466 L205,466 L200,452 L195,466 L146,466Z', '#ffffff', stroke('#e8e0f0'));
  }
  function drawArms(skin) {
    return line('M154,300 Q132,370 128,458', skin, 24) + line('M246,300 Q268,370 272,458', skin, 24);
  }
  function drawHands(skin) {
    return circ(127, 466, 13, skin) + circ(273, 466, 13, skin);
  }

  function drawHead(look) {
    var skin = look.skin, d = shade(skin, -0.15), m = look.makeup || {}, s = '';
    s += both(circ(113, 180, 15, skin) + circ(115, 181, 8, d, ' opacity=".5"'));
    s += ell(200, 165, 88, 92, skin);
    // guance
    s += both(ell(140, 214, 17, 10, m.guance || '#ff8fa3', ' opacity="' + (m.guance ? 0.55 : 0.25) + '"'));
    // lentiggini
    if (m.lentiggini) {
      s += both(circ(138, 205, 2.4, '#b8734a') + circ(148, 212, 2.4, '#b8734a') + circ(132, 214, 2.2, '#b8734a') + circ(152, 202, 2, '#b8734a') + circ(142, 220, 2, '#b8734a'));
    }
    // ombretto
    if (m.ombretto) s += both(ell(163, 168, 25, 19, m.ombretto, ' opacity=".6"'));
    // occhi
    var eye = look.eyes || '#4aa3ff';
    var e = ell(163, 180, 17, 20, '#ffffff') + ell(163, 182, 13, 16, eye) + ell(163, 188, 13, 9, shade(eye, -0.25), ' opacity=".45"') +
      ell(163, 183, 6, 8, '#2b1a1a') + circ(168, 175, 5, '#ffffff') + circ(158, 189, 2.5, '#ffffff') +
      line('M144,174 Q163,152 182,174', '#3a2020', 4) + line('M145,173 L137,166', '#3a2020', 3.5) + line('M149,166 L143,158', '#3a2020', 3);
    s += both(e);
    // sopracciglia
    var hc = shade(look.hairColor || '#6b3e22', -0.25);
    s += both(line('M148,142 Q163,134 178,141', hc, 4.5));
    // naso
    s += line('M195,207 Q200,212 205,207', d, 3);
    // bocca
    if (m.rossetto) {
      s += path('M181,226 Q191,219 200,223 Q209,219 219,226 Q200,246 181,226Z', m.rossetto, stroke(m.rossetto)) +
        ell(194, 233, 5, 2.2, '#ffffff', ' opacity=".55"');
    } else {
      s += path('M184,226 Q200,242 216,226 Q200,232 184,226Z', '#c0565b') + line('M184,226 Q200,240 216,226', '#a8464b', 3);
    }
    // brillantini
    if (m.glitter) {
      var gc = m.glitter === 'arcobaleno' ? ['#ff5c9d', '#ffd84d', '#6fc8ff', '#7fe0b8'] : [m.glitter, m.glitter, '#ffffff', m.glitter];
      s += sparkle(128, 196, 7, gc[0]) + sparkle(142, 230, 5, gc[1]) + sparkle(272, 196, 7, gc[2]) + sparkle(258, 230, 5, gc[3]) +
        sparkle(186, 150, 4, gc[1]) + sparkle(214, 150, 4, gc[0]) + circ(150, 240, 2, gc[2]) + circ(250, 240, 2, gc[3]);
    }
    // adesivo sul viso
    if (m.adesivo) s += STICKERS[m.adesivo](258, 210, 1);
    return s;
  }

  var STICKERS = {
    cuore: function (x, y, k) { return path(heartPath(x, y, 9 * k), '#ff4f8b', ' stroke="#fff" stroke-width="2"'); },
    stella: function (x, y, k) { return path(starPath(x, y, 11 * k, 5 * k), '#ffd84d', ' stroke="#fff" stroke-width="2"'); },
    arcobaleno: function (x, y, k) {
      return line('M' + (x - 12 * k) + ',' + (y + 4 * k) + ' A' + 12 * k + ',' + 12 * k + ' 0 0 1 ' + (x + 12 * k) + ',' + (y + 4 * k), '#ff5c5c', 4 * k) +
        line('M' + (x - 8 * k) + ',' + (y + 4 * k) + ' A' + 8 * k + ',' + 8 * k + ' 0 0 1 ' + (x + 8 * k) + ',' + (y + 4 * k), '#ffd84d', 4 * k) +
        line('M' + (x - 4 * k) + ',' + (y + 4 * k) + ' A' + 4 * k + ',' + 4 * k + ' 0 0 1 ' + (x + 4 * k) + ',' + (y + 4 * k), '#6fc8ff', 4 * k);
    },
    farfalla: function (x, y, k) {
      return ell(x - 6 * k, y - 4 * k, 7 * k, 6 * k, '#b07cff') + ell(x + 6 * k, y - 4 * k, 7 * k, 6 * k, '#b07cff') +
        ell(x - 5 * k, y + 5 * k, 5 * k, 4 * k, '#ff8fc7') + ell(x + 5 * k, y + 5 * k, 5 * k, 4 * k, '#ff8fc7') + line('M' + x + ',' + (y - 8 * k) + ' L' + x + ',' + (y + 8 * k), '#5a3a7a', 2.5 * k);
    },
    luna: function (x, y, k) { return path('M' + (x + 4 * k) + ',' + (y - 11 * k) + ' A11,11 0 1 0 ' + (x + 4 * k) + ',' + (y + 11 * k) + ' A8,8 0 1 1 ' + (x + 4 * k) + ',' + (y - 11 * k) + 'Z', '#ffe066', ' stroke="#fff" stroke-width="2"'); }
  };

  /* ---------- Forme dei vestiti ----------
     Ogni forma può avere: back (dietro al corpo), main (sul corpo), over (sopra le braccia). */
  var SLEEVE_SHORT = 'M154,288 C140,294 130,306 127,340 L156,346 L162,312Z';
  function longSleeves(c, cuff) {
    return line('M154,298 Q132,370 128,446', shade(c, -0.3), 33) + line('M154,298 Q132,370 128,446', c, 28) +
      line('M246,298 Q268,370 272,446', shade(c, -0.3), 33) + line('M246,298 Q268,370 272,446', c, 28) +
      (cuff ? line('M128,440 L128,450', cuff, 30) + line('M272,440 L272,450', cuff, 30) : '');
  }
  var TORSO_TOP = 'M150,290 C172,282 228,282 250,290 L248,408 Q200,416 152,408Z';

  var SHAPES = {
    /* --- abiti --- */
    principessa: {
      main: function (o, x) {
        return cloth('M160,388 L240,388 C270,450 330,545 348,640 Q300,664 200,664 Q100,664 52,640 C70,545 130,450 160,388Z', o, x) +
          line('M200,394 L200,660 M182,394 Q150,520 128,656 M218,394 Q250,520 272,656', shade(o.c, -0.18), 2.5) +
          line('M54,640 Q100,662 200,662 Q300,662 346,640', o.a, 7) +
          cloth('M158,305 Q179,296 200,306 Q221,296 242,305 L240,392 L160,392Z', o, x) +
          '<rect x="157" y="382" width="86" height="13" rx="6" fill="' + o.a + '"/>' + path(starPath(200, 388, 9, 4), '#fff6c2');
      },
      over: function (o) { return both(ell(150, 316, 21, 16, o.c, stroke(o.c)) + line('M136,322 Q150,330 165,322', shade(o.c, -0.2), 2)); }
    },
    estivo: {
      main: function (o, x) {
        return cloth('M157,380 L243,380 L282,525 Q200,542 118,525Z', o, x) + line('M120,525 Q200,541 280,525', o.a, 6) +
          cloth('M158,300 Q200,309 242,300 L243,385 L157,385Z', o, x) + line('M167,302 L163,288 M233,302 L237,288', o.c, 7) +
          path('M200,384 L182,374 L182,394Z M200,384 L218,374 L218,394Z', o.a) + circ(200, 384, 5, shade(o.a, -0.2));
      }
    },
    tutu: {
      main: function (o, x) {
        return cloth('M156,292 C176,285 224,285 244,292 L244,410 L156,410Z', o, x) + line('M178,290 Q200,304 222,290', o.a, 3) +
          path('M150,398 Q200,390 250,398 L318,446 L300,452 L312,462 Q200,480 88,462 L100,452 L82,446Z', shade(o.c, 0.45), stroke(o.c)) +
          path('M152,400 Q200,393 248,400 L296,440 L282,446 L290,454 Q200,470 110,454 L118,446 L104,440Z', shade(o.c, 0.2)) +
          sparkle(150, 440, 5, '#fff') + sparkle(250, 445, 6, '#fff') + sparkle(200, 452, 5, '#fff') + sparkle(120, 452, 4, '#fff') + sparkle(282, 456, 4, '#fff');
      }
    },
    sera: {
      main: function (o, x) {
        return cloth('M156,292 C176,285 224,285 244,292 L244,380 C250,460 262,560 292,654 Q200,670 108,654 C138,560 150,460 156,380Z', o, x) +
          line('M200,392 Q196,520 200,660 M180,392 Q160,520 140,650', shade(o.c, -0.18), 2.5) +
          line('M178,290 Q200,306 222,290', o.a, 3) +
          '<rect x="154" y="374" width="92" height="12" rx="6" fill="' + o.a + '"/>' + flower(232, 380, 5, o.a, '#ffffff');
      }
    },
    natale: {
      main: function (o, x) {
        return cloth('M157,380 L243,380 L280,515 Q200,532 120,515Z', o, x) + line('M122,515 Q200,530 278,515', '#ffffff', 12) +
          cloth(TORSO_TOP.replace('L248,408 Q200,416 152,408', 'L243,385 L157,385'), o, x) +
          path('M176,288 Q200,312 224,288 Q200,300 176,288Z', '#ffffff') + circ(200, 330, 5, '#ffd84d') + circ(200, 352, 5, '#ffd84d');
      },
      over: function (o) { return longSleeves(o.c, '#ffffff'); }
    },
    strega: {
      main: function (o, x) {
        return cloth('M157,380 L243,380 L285,520 L262,505 L245,532 L222,508 L200,536 L178,508 L155,532 L138,505 L115,520Z', o, x) +
          cloth('M156,292 C176,285 224,285 244,292 L243,385 L157,385Z', o, x) +
          line('M178,290 L200,318 L222,290', o.a, 4) + '<rect x="156" y="374" width="88" height="12" fill="' + o.a + '"/>';
      },
      over: function (o) {
        return longSleeves(o.c) + both(path('M114,432 L144,432 L150,462 L104,462Z', o.c, stroke(o.c)));
      }
    },
    costume: {
      main: function (o, x) {
        return cloth('M158,300 Q200,312 242,300 L244,400 C246,425 230,440 214,462 L186,462 C170,440 154,425 156,400Z', o, x) +
          line('M167,302 L163,288 M233,302 L237,288', o.c, 7) + line('M160,300 Q200,312 240,300', o.a, 4);
      }
    },
    fata: {
      main: function (o, x) {
        return cloth('M157,382 L243,382 L276,474 L248,458 L232,506 L200,472 L168,506 L152,458 L124,474Z', o, x) +
          cloth('M158,300 Q179,292 200,302 Q221,292 242,300 L243,388 L157,388Z', o, x) +
          line('M167,302 L163,288 M233,302 L237,288', o.c, 6) + flower(200, 386, 6, o.a, '#ffffff') +
          sparkle(170, 440, 5, '#fff') + sparkle(232, 450, 5, '#fff');
      }
    },

    /* --- sopra --- */
    maglietta: {
      main: function (o, x) { return cloth(TORSO_TOP, o, x) + line('M180,287 Q200,302 220,287', shade(o.c, -0.3), 3) + (o.logo ? LOGOS[o.logo](o) : ''); },
      over: function (o, x) { return both(cloth(SLEEVE_SHORT, o, x)); }
    },
    canotta: {
      main: function (o, x) { return cloth('M160,298 Q200,310 240,298 L248,408 Q200,416 152,408Z', o, x) + line('M166,300 L164,288 M234,300 L236,288', o.c, 8) + (o.logo ? LOGOS[o.logo](o) : ''); }
    },
    felpa: {
      main: function (o, x) {
        return cloth('M150,290 C172,282 228,282 250,290 L250,418 Q200,426 150,418Z', o, x) +
          line('M151,410 Q200,420 249,410', o.a, 9) + path('M176,288 Q200,306 224,288 Q200,296 176,288Z', o.a) + (o.logo ? LOGOS[o.logo](o) : '');
      },
      over: function (o) { return longSleeves(o.c, o.a); }
    },
    camicetta: {
      main: function (o, x) {
        return cloth(TORSO_TOP, o, x) + path('M200,296 L170,286 L176,312Z', '#ffffff', stroke('#dddddd')) + path('M200,296 L230,286 L224,312Z', '#ffffff', stroke('#dddddd')) +
          path('M200,300 L184,290 L184,312Z M200,300 L216,290 L216,312Z', o.a) + circ(200, 301, 5, shade(o.a, -0.2)) +
          circ(200, 340, 3.5, '#ffffff') + circ(200, 365, 3.5, '#ffffff') + circ(200, 390, 3.5, '#ffffff');
      },
      over: function (o) { return both(ell(150, 314, 21, 17, o.c, stroke(o.c))); }
    },

    /* --- sotto --- */
    gonnaruota: {
      main: function (o, x) { return cloth('M154,392 L246,392 L282,494 Q200,508 118,494Z', o, x) + '<rect x="153" y="388" width="94" height="12" rx="5" fill="' + o.a + '"/>'; }
    },
    gonnapieghe: {
      main: function (o, x) {
        return cloth('M154,392 L246,392 L264,464 L136,464Z', o, x) + line('M170,400 L160,462 M190,400 L186,462 M210,400 L214,462 M230,400 L240,462', shade(o.c, -0.3), 2.5) +
          '<rect x="153" y="388" width="94" height="11" rx="5" fill="' + shade(o.c, -0.25) + '"/>';
      }
    },
    pantaloni: {
      main: function (o, x) {
        return cloth('M152,392 L248,392 L245,646 L204,646 L201,470 L199,470 L196,646 L155,646Z', o, x) +
          line('M156,640 L196,640 M204,640 L244,640', shade(o.c, -0.25), 5) + line('M200,400 L200,452', shade(o.c, -0.3), 2.5);
      }
    },
    pantaloncini: {
      main: function (o, x) { return cloth('M152,392 L248,392 L256,474 L204,474 L200,452 L196,474 L144,474Z', o, x) + line('M200,400 L200,446', shade(o.c, -0.3), 2.5); }
    },
    gonnalunga: {
      main: function (o, x) { return cloth('M154,392 L246,392 L274,640 Q200,654 126,640Z', o, x) + line('M128,640 Q200,652 272,640', o.a, 6) + '<rect x="153" y="388" width="94" height="11" rx="5" fill="' + o.a + '"/>'; }
    },
    leggings: {
      main: function (o, x) { return cloth('M154,392 L246,392 L240,640 L206,640 L201,470 L199,470 L194,640 L160,640Z', o, x); }
    },

    /* --- giacche --- */
    giacca: {
      main: function (o, x) {
        var half = 'M150,290 C164,284 182,284 192,288 L190,412 L150,412Z';
        return both(cloth(half, o, x) + path('M192,288 L172,300 L186,330Z', shade(o.c, -0.15), stroke(o.c)) + circ(180, 360, 3.5, o.a) + circ(180, 390, 3.5, o.a));
      },
      over: function (o) { return longSleeves(o.c, shade(o.c, -0.15)); }
    },
    cappotto: {
      main: function (o, x) {
        var half = 'M148,290 C164,284 182,284 194,288 L198,524 L138,524Z';
        return both(cloth(half, o, x) + path('M194,288 L170,300 L188,334Z', shade(o.c, -0.15), stroke(o.c)) + circ(182, 360, 5, o.a) + circ(182, 400, 5, o.a) + circ(182, 440, 5, o.a)) +
          (o.fur ? line('M140,520 L260,520', '#ffffff', 10) : '');
      },
      over: function (o) { return longSleeves(o.c, o.fur ? '#ffffff' : shade(o.c, -0.15)); }
    },
    mantello: {
      back: function (o, x) { return cloth('M162,288 L238,288 L316,652 Q200,672 84,652Z', o, x) + path('M170,292 L230,292 L296,640 Q200,656 104,640Z', o.a, ' opacity=".35"'); },
      main: function (o) { return path('M168,282 Q200,300 232,282 L236,296 Q200,312 164,296Z', o.c, stroke(o.c)) + circ(200, 300, 7, '#ffd84d', stroke('#ffd84d')); }
    },
    cardigan: {
      main: function (o, x) {
        var half = 'M150,290 C164,284 180,284 188,290 L194,410 L150,410Z';
        return both(cloth(half, o, x) + circ(186, 330, 3.5, '#ffffff') + circ(188, 360, 3.5, '#ffffff') + circ(190, 390, 3.5, '#ffffff'));
      },
      over: function (o) { return longSleeves(o.c, shade(o.c, -0.15)); }
    },

    /* --- scarpe (disegno la sinistra e la specchio) --- */
    ballerine: { main: function (o) { return both(path('M155,648 Q174,638 194,648 Q196,664 174,665 Q153,664 155,648Z', o.c, stroke(o.c)) + path('M174,644 L166,638 L166,650Z M174,644 L182,638 L182,650Z', o.a)); } },
    ginnastica: {
      main: function (o) {
        return both(path('M156,638 L193,638 Q199,652 198,664 L152,664 Q150,650 156,638Z', o.c, stroke(o.c)) + path('M151,657 L198,657 L198,666 L151,666Z', '#ffffff', stroke('#ffffff')) +
          line('M164,644 L184,644 M164,650 L184,650', o.a, 2.5));
      }
    },
    stivali: {
      main: function (o) {
        return both(path('M158,555 L197,555 L197,650 Q199,665 190,666 L151,666 Q149,652 158,640Z', o.c, stroke(o.c)) +
          (o.fur ? '<rect x="154" y="548" width="47" height="16" rx="8" fill="#ffffff"/>' : line('M160,560 L195,560', o.a, 5)));
      }
    },
    sandali: { main: function (o) { return both(ell(174, 662, 23, 5, shade(o.c, -0.2)) + line('M157,652 L191,652', o.c, 5) + line('M174,640 L174,660', o.c, 4) + circ(174, 646, 4, o.a)); } },
    festa: {
      main: function (o) {
        return both(path('M155,646 Q174,636 194,646 Q197,663 174,665 Q153,663 155,646Z', o.c, stroke(o.c)) + line('M160,642 L188,642', o.a, 4) + ell(166, 652, 5, 2.5, '#ffffff', ' opacity=".6"'));
      }
    },

    /* --- testa --- */
    corona: {
      main: function (o) {
        return path('M152,92 L162,44 L182,72 L200,30 L218,72 L238,44 L248,92Z', o.c, stroke(o.c)) + line('M154,86 L246,86', shade(o.c, -0.2), 4) +
          circ(200, 66, 7, o.a) + circ(170, 76, 5, '#ff5c9d') + circ(230, 76, 5, '#6fc8ff') + circ(162, 44, 5, o.c) + circ(200, 30, 6, o.c) + circ(238, 44, 5, o.c);
      }
    },
    coroncinafiori: {
      main: function (o) {
        var s = line('M112,140 C130,70 270,70 288,140', '#5fae5f', 5), i, a, cols = [o.c, o.a, '#ffffff', o.c, o.a, '#ffffff', o.c];
        for (i = 0; i < 7; i++) { a = Math.PI * (1.08 + i * 0.84 / 6); s += flower(Math.round(200 + Math.cos(a) * 96), Math.round(148 + Math.sin(a) * 78), 8, cols[i], '#ffe066'); }
        return s;
      }
    },
    fiocco: {
      main: function (o) {
        return path('M252,88 L214,58 Q206,92 214,118Z', o.c, stroke(o.c)) + path('M252,88 L292,62 Q300,96 290,118Z', o.c, stroke(o.c)) + circ(252, 88, 11, shade(o.c, -0.15), stroke(o.c)) +
          (o.a ? circ(226, 80, 3, o.a) + circ(280, 82, 3, o.a) + circ(222, 100, 3, o.a) + circ(284, 102, 3, o.a) : '');
      }
    },
    cappellosole: {
      main: function (o) {
        return ell(200, 100, 145, 30, o.c, stroke(o.c)) + path('M136,100 C134,28 266,28 264,100Z', o.c, stroke(o.c)) +
          path('M136,92 Q200,104 264,92 L264,80 Q200,92 136,80Z', o.a) + flower(250, 86, 8, '#ffffff', '#ffe066');
      }
    },
    berretto: {
      main: function (o) {
        return path('M112,132 C108,32 292,32 288,132Z', o.c, stroke(o.c)) + '<rect x="108" y="112" width="184" height="28" rx="14" fill="' + o.a + '"' + stroke(o.a) + '/>' +
          line('M150,60 L148,110 M200,44 L200,110 M250,60 L252,110', shade(o.c, -0.2), 3) + circ(200, 36, 22, o.a, stroke(o.a));
      }
    },
    orecchiegatto: {
      main: function (o) {
        return line('M116,132 C128,64 272,64 284,132', o.c, 9) + path('M126,96 L134,40 L170,78Z', o.c, stroke(o.c)) + path('M274,96 L266,40 L230,78Z', o.c, stroke(o.c)) +
          path('M134,86 L138,56 L158,78Z', o.a) + path('M266,86 L262,56 L242,78Z', o.a);
      }
    },
    cappellostrega: {
      main: function (o) {
        return ell(200, 94, 132, 24, o.c, stroke(o.c)) + path('M136,92 Q182,40 214,-26 Q226,30 264,92Z', o.c, stroke(o.c)) +
          path('M140,84 Q200,96 260,84 L256,68 Q200,80 146,68Z', o.a) + path(starPath(222, 20, 9, 4), '#ffe066');
      }
    },
    cappellonatale: {
      main: function (o) {
        return path('M118,110 C124,40 220,10 296,60 L276,72 C250,60 240,70 282,104Z', o.c, stroke(o.c)) + circ(300, 66, 16, '#ffffff') +
          '<rect x="108" y="94" width="184" height="30" rx="15" fill="#ffffff"/>';
      }
    },
    unicorno: {
      main: function (o) {
        return line('M116,132 C128,64 272,64 284,132', o.a, 8) + path('M184,76 L200,4 L216,76Z', o.c, stroke(o.c)) + line('M188,62 L210,54 M192,44 L207,38 M195,28 L204,24', shade(o.c, -0.25), 2.5) +
          flower(160, 84, 7, '#ff8fc7', '#ffe066') + flower(240, 84, 7, '#b07cff', '#ffe066') + flower(136, 104, 6, '#6fc8ff', '#ffffff');
      }
    },
    cerchietto: { main: function (o) { return line('M114,134 C126,62 274,62 286,134', shade(o.c, -0.3), 13) + line('M114,134 C126,62 274,62 286,134', o.c, 9) + (o.a ? flower(150, 82, 7, o.a, '#ffffff') : ''); } },
    cappellino: {
      main: function (o) {
        return path('M116,112 C114,36 286,36 284,112Z', o.c, stroke(o.c)) + path('M116,108 Q200,122 284,108 Q300,124 296,132 Q200,138 110,124Z', o.a, stroke(o.a)) +
          circ(200, 42, 6, o.a) + path(starPath(200, 82, 13, 6), '#ffffff');
      }
    },
    cappellofesta: {
      main: function (o, x) {
        return cloth('M222,84 L252,-4 L282,84Z', o, x) + ell(252, 84, 32, 8, o.a) + circ(252, -6, 10, o.a);
      }
    },

    /* --- collo --- */
    perle: {
      main: function (o) {
        var s = '', i, t, px, py;
        for (i = 0; i <= 10; i++) { t = i / 10; px = 172 * (1 - t) * (1 - t) + 2 * 200 * t * (1 - t) + 228 * t * t; py = 286 * (1 - t) * (1 - t) + 2 * 340 * t * (1 - t) + 286 * t * t; s += circ(px.toFixed(1), py.toFixed(1), 5, o.c, stroke(o.c)); }
        return s;
      }
    },
    collanacuore: { main: function (o) { return line('M176,286 Q200,330 224,286', o.a, 2) + path(heartPath(200, 316, 9), o.c, stroke(o.c)); } },
    sciarpa: {
      main: function (o, x) {
        return cloth('M158,282 Q200,306 242,282 L244,302 Q200,328 156,302Z', o, x) + cloth('M212,302 L232,300 L238,392 L214,396Z', o, x) + line('M216,392 L216,404 M224,392 L224,404 M232,390 L232,402', o.a, 3);
      }
    },
    conchiglie: {
      main: function (o) {
        return line('M174,288 Q200,330 226,288', '#c8a46a', 2) + path('M188,314 L200,302 L212,314 Q200,330 188,314Z', o.c, stroke(o.c)) + circ(182, 306, 4, o.a) + circ(218, 306, 4, o.a);
      }
    },
    medaglia: { main: function (o) { return path('M180,286 L196,326 L204,326 L220,286 L210,286 L200,312 L190,286Z', o.a) + circ(200, 338, 14, o.c, stroke(o.c)) + path(starPath(200, 338, 8, 3.5), shade(o.c, -0.2)); } },

    /* --- orecchie --- */
    orecchini: {
      main: function (o) {
        var g = o.kind === 'cuore' ? path(heartPath(113, 206, 7), o.c, stroke(o.c)) :
          o.kind === 'stella' ? path(starPath(113, 206, 9, 4), o.c, stroke(o.c)) :
          o.kind === 'zucca' ? ell(113, 207, 9, 7, '#ff8a00', stroke('#ff8a00')) + line('M113,199 L114,196', '#3c8a3c', 3) :
          o.kind === 'pallina' ? circ(113, 207, 8, o.c, stroke(o.c)) + '<rect x="109" y="196" width="8" height="5" fill="#ffd84d"/>' :
          o.kind === 'fiore' ? flower(113, 206, 4, o.c, '#ffe066') :
          circ(113, 204, 6, o.c, stroke(o.c));
        var one = line('M113,192 L113,198', '#d9b44a', 2) + g;
        return o.single ? one : both(one);
      }
    },

    /* --- occhiali --- */
    occhiali: {
      main: function (o) {
        var lens = o.kind === 'cuore' ? function (cx) { return path(heartPath(cx, 182, 20), o.a, ' opacity=".8" stroke="' + o.c + '" stroke-width="5"'); } :
          o.kind === 'stella' ? function (cx) { return path(starPath(cx, 180, 27, 14), o.a, ' opacity=".8" stroke="' + o.c + '" stroke-width="4"'); } :
          o.kind === 'tondi' ? function (cx) { return circ(cx, 180, 22, '#ffffff', ' fill-opacity=".15" stroke="' + o.c + '" stroke-width="5"'); } :
          o.kind === 'maschera' ? null :
          function (cx) { return '<rect x="' + (cx - 25) + '" y="160" width="50" height="38" rx="14" fill="' + o.a + '" opacity=".85" stroke="' + o.c + '" stroke-width="5"/>'; };
        if (!lens) {
          return path('M120,170 Q160,148 200,170 Q240,148 280,170 Q284,200 250,204 Q224,206 200,188 Q176,206 150,204 Q116,200 120,170Z', o.c, stroke(o.c)) +
            ell(163, 180, 15, 10, '#2b1a1a', ' opacity=".2"') + ell(237, 180, 15, 10, '#2b1a1a', ' opacity=".2"') + sparkle(128, 166, 6, o.a) + sparkle(272, 166, 6, o.a);
        }
        return lens(163) + lens(237) + line('M186,178 Q200,170 214,178', o.c, 4) + line('M138,174 L116,170 M262,174 L284,170', o.c, 4);
      }
    },

    /* --- mano destra --- */
    borsetta: {
      main: function (o, x) {
        return line('M258,478 Q273,436 288,478', shade(o.c, -0.3), 4) + cloth('M248,478 L298,478 L304,524 Q273,532 242,524Z', o, x) + circ(273, 490, 5, o.a);
      }
    },
    borsamare: {
      main: function (o) {
        return line('M254,476 Q273,430 292,476', '#b98a4a', 5) + path('M242,476 L304,476 L298,530 L248,530Z', '#e8c27a', stroke('#e8c27a')) +
          line('M244,490 L302,490 M246,504 L300,504 M247,518 L299,518', '#c99a52', 2) + flower(273, 486, 6, o.c, '#ffe066');
      }
    },
    zucca: {
      main: function (o) {
        return line('M254,480 Q273,436 292,480', '#333333', 4) + ell(273, 506, 32, 26, '#ff8a00', stroke('#ff8a00')) + line('M260,484 Q256,506 262,528 M286,484 Q290,506 284,528', '#e07000', 2.5) +
          path('M258,498 L266,492 L268,502Z M288,498 L280,492 L278,502Z M258,514 Q273,526 288,514 Q273,520 258,514Z', '#4a2a00');
      }
    },
    racchetta: {
      main: function (o) { return line('M273,470 L300,400', '#8a5a2a', 6) + ell(316, 366, 26, 34, '#ffffff', ' fill-opacity=".3" stroke="' + o.c + '" stroke-width="6" transform="rotate(22 316 366)"') + circ(330, 420, 10, '#d8f05a', stroke('#d8f05a')); }
    },
    regalo: {
      main: function (o) {
        return '<rect x="244" y="460" width="58" height="50" rx="4" fill="' + o.c + '"' + stroke(o.c) + '/>' + '<rect x="267" y="460" width="12" height="50" fill="' + o.a + '"/>' +
          '<rect x="244" y="478" width="58" height="12" fill="' + o.a + '"/>' + path('M273,460 L256,446 L258,462Z M273,460 L290,446 L288,462Z', o.a);
      }
    },
    libro: {
      main: function (o) { return '<rect x="250" y="440" width="46" height="60" rx="4" fill="' + o.c + '"' + stroke(o.c) + '/>' + '<rect x="290" y="442" width="6" height="56" fill="#ffffff"/>' + path(starPath(270, 468, 10, 4.5), o.a); }
    },

    /* --- mano sinistra --- */
    bacchetta: { main: function (o) { return line('M127,466 L96,388', '#ffffff', 6) + line('M127,466 L96,388', o.a, 3) + path(starPath(94, 380, 18, 8), o.c, stroke(o.c)) + sparkle(70, 362, 6, '#ffffff') + sparkle(118, 352, 5, '#ffffff'); } },
    palloncino: {
      main: function (o) {
        var b = o.kind === 'cuore' ? path(heartPath(84, 250, 34), o.c, stroke(o.c)) : ell(84, 240, 34, 42, o.c, stroke(o.c)) + path('M80,282 L88,282 L84,276Z', o.c);
        return line('M127,466 Q100,380 84,282', '#888888', 1.5) + b + ell(72, 226, 7, 12, '#ffffff', ' opacity=".5"');
      }
    },
    scopa: { main: function (o) { return line('M150,380 L80,600', '#8a5a2a', 7) + path('M80,590 L104,612 L80,660 L46,640Z', o.c, stroke(o.c)) + line('M86,608 L66,648 M94,612 L78,654', shade(o.c, -0.3), 2); } },
    bastoncino: { main: function (o) { return line('M127,480 L112,380 Q108,350 86,356 Q74,362 80,376', '#ffffff', 10) + line('M127,480 L112,380 Q108,350 86,356 Q74,362 80,376', o.c, 10, ' stroke-dasharray="10 10"'); } },
    pallone: {
      main: function () {
        return circ(118, 512, 30, '#ffffff', stroke('#888888')) + path(starPath(118, 512, 12, 9), '#333333') + line('M118,500 L118,482 M129,516 L146,522 M107,516 L90,522 M125,525 L134,540 M111,525 L102,540', '#333333', 2.5);
      }
    },

    /* --- schiena --- */
    ali: {
      back: function (o) {
        return both('<ellipse cx="118" cy="284" rx="72" ry="44" fill="' + o.c + '" opacity=".75" stroke="' + shade(o.c, -0.2) + '" stroke-width="3" transform="rotate(-28 118 284)"/>' +
          '<ellipse cx="132" cy="372" rx="48" ry="30" fill="' + o.a + '" opacity=".75" stroke="' + shade(o.a, -0.2) + '" stroke-width="3" transform="rotate(28 132 372)"/>' +
          sparkle(98, 270, 6, '#ffffff') + sparkle(126, 380, 5, '#ffffff'));
      }
    },
    alipipistrello: {
      back: function (o) {
        return both(path('M180,320 L90,250 Q60,240 40,270 Q60,290 54,320 Q76,312 88,340 Q104,322 124,346 Q140,326 180,350Z', o.c, stroke(o.c)));
      }
    },
    zaino: {
      back: function (o, x) { return cloth('M138,300 Q138,290 150,290 L250,290 Q262,290 262,300 L262,420 Q262,430 250,430 L150,430 Q138,430 138,420Z', o, x); },
      main: function (o) { return line('M166,292 L164,392 M234,292 L236,392', o.a, 9); }
    }
  };

  var LOGOS = {
    stella: function (o) { return path(starPath(200, 350, 22, 10), o.a); },
    cuore: function (o) { return path(heartPath(200, 348, 18), o.a); },
    numero: function (o) { return '<text x="200" y="372" font-family="Arial Black, Arial, sans-serif" font-weight="bold" font-size="50" text-anchor="middle" fill="' + o.a + '">10</text>'; },
    zucca: function () {
      return ell(200, 350, 26, 21, '#ff8a00', stroke('#ff8a00')) + line('M200,329 L203,322', '#3c8a3c', 4) +
        path('M188,344 L195,338 L196,348Z M212,344 L205,338 L204,348Z M186,356 Q200,368 214,356 Q200,362 186,356Z', '#4a2a00');
    },
    albero: function () { return path('M200,320 L224,368 L176,368Z', '#2fa86b') + '<rect x="195" y="368" width="10" height="10" fill="#8a5a2a"/>' + path(starPath(200, 320, 8, 3.5), '#ffd84d') + circ(193, 352, 3, '#e0303f') + circ(208, 346, 3, '#ffd84d'); },
    fiocco: function () { return path(starPath(200, 350, 20, 7), '#ffffff'); },
    arcobaleno: function () { return STICKERS.arcobaleno(200, 352, 2.2); }
  };

  /* ---------- Sfondi ---------- */
  function sky(top, bottom, id) {
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + top + '"/><stop offset="1" stop-color="' + bottom + '"/></linearGradient></defs>' +
      '<rect x="-700" y="-500" width="1800" height="1700" fill="url(#' + id + ')"/>';
  }
  function floor(y, c) { return '<rect x="-700" y="' + y + '" width="1800" height="900" fill="' + c + '"/>'; }
  function cloud(x, y, k) { return ell(x, y, 40 * k, 20 * k, '#ffffff', ' opacity=".9"') + ell(x - 28 * k, y + 6 * k, 26 * k, 15 * k, '#ffffff', ' opacity=".9"') + ell(x + 30 * k, y + 6 * k, 28 * k, 15 * k, '#ffffff', ' opacity=".9"'); }
  function tree(x, y, k) { return '<rect x="' + (x - 8 * k) + '" y="' + y + '" width="' + 16 * k + '" height="' + 60 * k + '" fill="#9a6a3a"/>' + circ(x, y - 10 * k, 42 * k, '#5fbf6a') + circ(x - 30 * k, y + 10 * k, 30 * k, '#4fae5c') + circ(x + 30 * k, y + 10 * k, 30 * k, '#4fae5c'); }
  function bgId() { return 'g' + (++uidCounter); }

  var BACKGROUNDS = {
    passerella: function () {
      var s = sky('#ffb3d9', '#c9a0ff', bgId()), i;
      for (i = -6; i < 12; i++) s += circ(i * 70 + 20, -10 + (i % 2) * 30, 10, '#ffffff', ' opacity=".7"');
      for (i = -4; i < 9; i++) s += path(starPath(i * 90 + 40, 120 + (i % 3) * 40, 10, 4), '#fff6c2', ' opacity=".8"');
      return s + floor(560, '#8a5cd6') + path('M120,560 L280,560 L420,1100 L-20,1100Z', '#ff8fc7') + line('M120,560 L-20,1100 M280,560 L420,1100', '#ffe066', 4) +
        '<rect x="-700" y="540" width="1800" height="22" fill="#6a3cb6"/>';
    },
    cameretta: function () {
      var s = '<rect x="-700" y="-500" width="1800" height="1100" fill="#ffd6e8"/>', i;
      for (i = -8; i < 16; i++) s += '<rect x="' + (i * 50) + '" y="-500" width="22" height="1100" fill="#ffc2dc"/>';
      s += '<rect x="250" y="40" width="160" height="170" rx="10" fill="#bfe8ff" stroke="#ffffff" stroke-width="12"/>' + line('M330,40 L330,210 M250,125 L410,125', '#ffffff', 8) + cloud(300, 90, 0.6);
      s += '<rect x="-60" y="110" width="140" height="10" fill="#c98a5a"/>' + path(heartPath(0, 90, 14), '#ff5c9d') + path(starPath(40, 90, 14, 6), '#ffd84d');
      return s + floor(560, '#f7c6a3') + line('M-700,600 L1100,600 M-700,660 L1100,660', '#eab48d', 3) + ell(200, 640, 160, 34, '#c9a0ff', ' opacity=".8"');
    },
    spiaggia: function () {
      return sky('#7fd3ff', '#d8f3ff', bgId()) + circ(330, 40, 42, '#ffe066') + cloud(90, 80, 0.9) + cloud(-120, 140, 0.8) +
        '<rect x="-700" y="400" width="1800" height="170" fill="#3fb8e8"/>' + line('M-700,430 Q-650,420 -600,430 T-500,430 T-400,430 T-300,430 T-200,430 T-100,430 T0,430 T100,430 T200,430 T300,430 T400,430 T500,430 T600,430 T700,430 T800,430 T900,430', '#ffffff', 4, ' opacity=".7"') +
        floor(560, '#ffe3a3') + path('M-700,560 Q200,540 1100,560 L1100,580 L-700,580Z', '#ffffff', ' opacity=".5"') +
        line('M-40,620 L-20,420', '#9a6a3a', 6) + path('M-20,420 Q-80,420 -110,470 Q-20,440 -20,420 Q60,430 70,480 Q-10,430 -20,420Z', '#ff6b6b') + circ(330, 640, 16, '#ff8fc7') + circ(360, 650, 6, '#ffffff');
    },
    castello: function () {
      var s = sky('#2c2a6b', '#8a5cd6', bgId()), i;
      for (i = 0; i < 18; i++) s += circ((i * 97) % 1000 - 300, (i * 53) % 300 - 20, 2.5, '#ffffff');
      s += '<rect x="-700" y="-500" width="1800" height="80" fill="#5a2a8a"/>';
      for (i = -5; i < 10; i++) s += '<rect x="' + (i * 120 - 40) + '" y="80" width="70" height="480" rx="35" fill="#ffffff" opacity=".12"/>';
      s += path('M-700,-420 Q-300,-300 -100,-420 Q50,-280 200,-420 Q350,-280 500,-420 Q700,-300 1100,-420 L1100,-500 L-700,-500Z', '#c0305a');
      s += ell(200, 20, 70, 18, '#ffe066', ' opacity=".9"') + line('M200,-40 L200,4', '#ffe066', 3);
      for (i = 0; i < 7; i++) s += circ(146 + i * 18, 26 + (i % 2) * 6, 5, '#fff6c2');
      return s + floor(560, '#f2d0a0') + path('M110,560 L290,560 L400,1100 L0,1100Z', '#d62f5a') + line('M110,560 L0,1100 M290,560 L400,1100', '#ffd84d', 5);
    },
    neve: function () {
      var s = sky('#9fd4ff', '#eaf6ff', bgId()), i;
      s += path('M-700,560 L-300,260 L-50,560Z', '#c8def5') + path('M-120,560 L120,300 L360,560Z', '#d6e8fb') + path('M200,560 L520,240 L900,560Z', '#c8def5');
      s += path('M60,346 L120,300 L180,346 Q120,330 60,346Z', '#ffffff') + path('M440,300 L520,240 L600,300Z', '#ffffff');
      s += floor(560, '#ffffff') + ell(330, 600, 50, 12, '#dfefff');
      s += circ(330, 560, 34, '#ffffff', stroke('#dddddd')) + circ(330, 504, 26, '#ffffff', stroke('#dddddd')) + circ(322, 498, 3, '#333') + circ(338, 498, 3, '#333') + path('M330,506 L350,510 L330,512Z', '#ff8a00');
      for (i = 0; i < 40; i++) s += circ((i * 73) % 1400 - 500, (i * 131) % 700 - 20, 3 + i % 3, '#ffffff', ' opacity=".9"');
      return s;
    },
    festa: function () {
      var s = sky('#ffe0f0', '#ffc2e0', bgId()), i, cols = ['#ff5c9d', '#ffd84d', '#6fc8ff', '#7fe0b8', '#b07cff'];
      s += line('M-700,20 Q-450,90 -200,20 Q50,90 300,20 Q550,90 800,20 Q1000,90 1100,20', '#ffffff', 3);
      for (i = 0; i < 24; i++) s += path('M' + (-680 + i * 75) + ',' + (40 + (i % 2) * 10) + ' l24,0 l-12,30Z', cols[i % 5]);
      s += ell(-20, 200, 30, 38, '#ff5c9d') + ell(30, 170, 30, 38, '#6fc8ff') + ell(380, 190, 30, 38, '#ffd84d') + ell(430, 230, 30, 38, '#7fe0b8');
      s += line('M-20,238 L0,560 M30,208 L10,560 M380,228 L360,560 M430,268 L400,560', '#999999', 1.5);
      for (i = 0; i < 30; i++) s += '<rect x="' + ((i * 89) % 1200 - 400) + '" y="' + ((i * 57) % 500) + '" width="8" height="4" fill="' + cols[i % 5] + '" transform="rotate(' + (i * 37) + ' ' + ((i * 89) % 1200 - 400) + ' ' + ((i * 57) % 500) + ')"/>';
      s += floor(560, '#ffd0e6') + '<rect x="290" y="500" width="90" height="60" rx="8" fill="#ffffff"/>' + '<rect x="290" y="500" width="90" height="16" rx="8" fill="#ff8fc7"/>';
      return s + line('M312,500 L312,482 M335,500 L335,480 M358,500 L358,482', '#6fc8ff', 4) + circ(312, 478, 4, '#ffd84d') + circ(335, 476, 4, '#ffd84d') + circ(358, 478, 4, '#ffd84d');
    },
    scuola: function () {
      var s = '<rect x="-700" y="-500" width="1800" height="1100" fill="#fff3c4"/>';
      s += '<rect x="-20" y="40" width="440" height="230" rx="8" fill="#3a7a5a" stroke="#c98a5a" stroke-width="14"/>';
      s += '<text x="200" y="130" font-family="Arial, sans-serif" font-size="46" fill="#ffffff" text-anchor="middle">A B C</text>' + '<text x="200" y="210" font-family="Arial, sans-serif" font-size="46" fill="#ffffff" text-anchor="middle">1 + 2 = 3</text>';
      s += '<rect x="-300" y="60" width="200" height="150" rx="10" fill="#9fdcff" stroke="#ffffff" stroke-width="10"/>' + '<rect x="500" y="60" width="200" height="150" rx="10" fill="#9fdcff" stroke="#ffffff" stroke-width="10"/>';
      return s + floor(560, '#c98a5a') + line('M-700,600 L1100,600 M-700,650 L1100,650', '#b0764a', 3);
    },
    halloween: function () {
      var s = sky('#1e1040', '#5a2a8a', bgId()), i;
      s += circ(320, 50, 50, '#fff3b0') + circ(340, 40, 44, '#2d1a55', ' opacity="0"');
      for (i = 0; i < 20; i++) s += circ((i * 97) % 1200 - 400, (i * 61) % 400 - 20, 2, '#ffffff');
      s += path('M-700,560 L-700,420 Q-500,380 -300,440 Q-100,360 100,450 Q300,380 500,440 Q800,380 1100,430 L1100,560Z', '#2a1848');
      s += path('M40,120 Q60,104 80,120 Q70,112 60,124 Q50,112 40,120Z', '#111111') + path('M120,160 Q140,144 160,160 Q150,152 140,164 Q130,152 120,160Z', '#111111');
      s += floor(560, '#3a2a5a');
      s += ell(330, 620, 38, 30, '#ff8a00') + path('M314,612 L322,604 L326,616Z M346,612 L338,604 L334,616Z M314,630 Q330,642 346,630 Q330,636 314,630Z', '#2a1000') + line('M330,592 L334,584', '#3c8a3c', 5);
      return s + ell(60, 630, 26, 20, '#ff8a00') + line('M60,612 L62,606', '#3c8a3c', 4);
    },
    natale: function () {
      var s = '<rect x="-700" y="-500" width="1800" height="1100" fill="#7a1e2e"/>', i;
      for (i = -8; i < 16; i++) s += '<rect x="' + (i * 60) + '" y="-500" width="10" height="1100" fill="#8c2a3a"/>';
      s += '<rect x="230" y="60" width="150" height="150" rx="8" fill="#1e2a5a" stroke="#ffffff" stroke-width="10"/>';
      for (i = 0; i < 10; i++) s += circ(240 + (i * 37) % 130, 70 + (i * 53) % 130, 3, '#ffffff');
      s += path('M-10,560 L70,330 L150,560Z', '#2fa86b') + path('M10,470 L70,270 L130,470Z', '#38b878') + path('M25,380 L70,220 L115,380Z', '#45c886') + path(starPath(70, 214, 18, 8), '#ffd84d');
      s += circ(50, 420, 7, '#e0303f') + circ(95, 450, 7, '#ffd84d') + circ(60, 500, 7, '#6fc8ff') + circ(110, 520, 7, '#e0303f') + circ(80, 340, 6, '#ffd84d');
      s += floor(560, '#c98a5a') + '<rect x="20" y="540" width="44" height="40" fill="#6fc8ff"/><rect x="38" y="540" width="8" height="40" fill="#ffffff"/>' + '<rect x="80" y="550" width="40" height="30" fill="#ffd84d"/><rect x="96" y="550" width="8" height="30" fill="#e0303f"/>';
      return s;
    },
    palco: function () {
      var s = '<rect x="-700" y="-500" width="1800" height="1100" fill="#2a1030"/>', i;
      s += path('M100,-40 L300,-40 L420,560 L-20,560Z', '#ffffff', ' opacity=".12"');
      s += path('M-700,-500 L-40,-500 Q-80,200 20,560 L-700,560Z', '#c0204a') + path('M1100,-500 L440,-500 Q480,200 380,560 L1100,560Z', '#c0204a');
      for (i = 0; i < 5; i++) s += line('M' + (-200 + i * 40) + ',-500 Q' + (-220 + i * 40) + ',100 ' + (-180 + i * 40) + ',560', '#9a1838', 4) + line('M' + (600 - i * 40) + ',-500 Q' + (620 - i * 40) + ',100 ' + (580 - i * 40) + ',560', '#9a1838', 4);
      s += path('M-700,-500 L1100,-500 L1100,-10 Q200,60 -700,-10Z', '#d82a58');
      return s + floor(560, '#8a5a3a') + line('M-700,590 L1100,590 M-700,630 L1100,630 M-700,680 L1100,680', '#734a2e', 3) + ell(200, 640, 150, 24, '#ffffff', ' opacity=".15"');
    },
    parco: function () {
      var s = sky('#8fd8ff', '#e0f7ff', bgId());
      s += circ(-80, 30, 40, '#ffe066') + cloud(260, 60, 1) + cloud(-200, 120, 0.7);
      s += path('M-700,560 Q-300,420 100,520 Q400,440 1100,520 L1100,560Z', '#7fd17f');
      s += tree(-60, 440, 1.2) + tree(400, 450, 1.1);
      s += floor(560, '#6cc46c') + ell(200, 640, 180, 30, '#e8d6a8') + line('M-40,600 L40,600', '#ffffff', 3);
      return s + flower(-20, 650, 7, '#ff8fc7', '#ffe066') + flower(380, 620, 7, '#ffffff', '#ffe066') + flower(420, 680, 7, '#b07cff', '#ffe066');
    },
    bosco: function () {
      var s = sky('#3a2a6a', '#7a5ab0', bgId()), i;
      s += circ(300, 40, 30, '#fff6c2', ' opacity=".9"');
      s += tree(-80, 400, 1.6) + tree(470, 380, 1.7) + tree(-200, 440, 1.3);
      s += floor(560, '#3f8a5a');
      s += '<rect x="316" y="590" width="10" height="26" fill="#fff3e0"/>' + path('M296,594 Q321,556 346,594Z', '#e0303f') + circ(312, 584, 4, '#ffffff') + circ(330, 580, 4, '#ffffff');
      for (i = 0; i < 26; i++) s += circ((i * 83) % 1200 - 400, (i * 47) % 560 + 20, 3 + i % 3, '#fff36b', ' opacity=".8"');
      return s + flower(40, 640, 7, '#ff8fc7', '#ffe066') + flower(90, 670, 6, '#6fc8ff', '#ffffff');
    }
  };

  /* ---------- Bambina completa ---------- */
  // look = { skin, hairStyle, hairColor, eyes, makeup:{}, wear:{slot: item}, bg }
  // le "item" qui sono già risolte (oggetti con shape, c, a, p...)
  function drawGirl(look, ctx) {
    var w = look.wear || {}, s = '', h = HAIR[look.hairStyle] || HAIR.liscio, accent = '#ff5c9d';
    function part(slot, which) {
      var it = w[slot];
      if (!it) return '';
      var sh = SHAPES[it.shape];
      return sh && sh[which] ? sh[which](it, ctx) : '';
    }
    var order = ['back', 'jacket', 'dress', 'top', 'bottom', 'shoes', 'neck', 'hand', 'wand'];
    for (var i = 0; i < order.length; i++) s += part(order[i], 'back');
    s += h.back(look.hairColor, accent);
    s += drawBody(look.skin);
    s += part('shoes', 'main');
    if (!w.dress && !w.bottom) s += drawBaseBottom();
    s += part('bottom', 'main');
    if (!w.dress && !w.top) s += drawBaseTop();
    s += part('dress', 'main') + part('top', 'main');
    s += part('back', 'main') + part('jacket', 'main') + part('neck', 'main');
    s += drawArms(look.skin);
    s += part('dress', 'over') + part('top', 'over') + part('jacket', 'over');
    s += drawHands(look.skin);
    s += part('hand', 'main') + part('wand', 'main');
    s += drawHead(look);
    s += h.front(look.hairColor, accent);
    s += part('glasses', 'main') + part('ears', 'main') + part('head', 'main');
    return s;
  }

  function girlSVG(look, opts) {
    opts = opts || {};
    var ctx = new Ctx();
    var bg = opts.noBg ? '' : (BACKGROUNDS[look.bg] || BACKGROUNDS.passerella)();
    var body = drawGirl(look, ctx);
    var view = opts.view || VIEW;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + view + '" preserveAspectRatio="' + (opts.par || 'xMidYMid meet') + '"' +
      (opts.attrs || '') + '>' + ctx.defsString() + bg + (opts.floorShadow === false ? '' : ell(200, 664, 70, 10, '#000000', ' opacity=".15"')) + body + '</svg>';
  }

  /* anteprima di un solo vestito: restituisce il contenuto e il riquadro da mostrare */
  function itemPreview(item) {
    var ctx = new Ctx(), sh = SHAPES[item.shape], s = '';
    if (item.slot === 'ears') { item = Object.create(item); item.single = true; }
    if (sh.back) s += sh.back(item, ctx);
    if (sh.main) s += sh.main(item, ctx);
    if (sh.over) s += sh.over(item, ctx);
    return ctx.defsString() + s;
  }

  function hairPreview(style, color, skin) {
    var h = HAIR[style];
    return h.back(color) + ell(200, 165, 88, 92, skin) + both(circ(163, 182, 9, '#3a2020') + circ(166, 178, 3, '#ffffff')) +
      line('M184,226 Q200,240 216,226', '#a8464b', 4) + h.front(color);
  }

  function bgPreview(name) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 200 400 500" preserveAspectRatio="xMidYMid slice">' + BACKGROUNDS[name]() + '</svg>';
  }

  global.Art = {
    VIEW: VIEW, shade: shade, girlSVG: girlSVG, itemPreview: itemPreview, hairPreview: hairPreview, bgPreview: bgPreview,
    STICKERS: STICKERS, BACKGROUNDS: BACKGROUNDS, HAIR: HAIR, SHAPES: SHAPES,
    helpers: { path: path, line: line, circ: circ, ell: ell, starPath: starPath, heartPath: heartPath, sparkle: sparkle, flower: flower }
  };
})(window);
