/*!
 * traco.js · núcleo de desenho à mão · v0.1.0
 * Desenho de linha que "se faz" na tela: primitivas, boneco palito, câmera e legenda.
 * Sem dependências. Sem relógio e sem aleatório: tudo é função do tempo t (em segundos),
 * então o mesmo código serve a página HTML e o vídeo renderizado quadro a quadro.
 */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var FONT = '"Patrick Hand","Marker Felt","Bradley Hand","Comic Sans MS",cursive';

  // ---------- tokens ----------
  var TOKENS = {
    ink: '#151515', paper: '#ffffff', muted: '#8a8a8a', grid: '#e7ecf3',
    ok: '#16a34a', wip: '#d97706', you: '#dc2626', info: '#2563eb', mark: '#fde047',
    font: FONT, stroke: 3, wobble: 5.5, wobbleFreq: 0.022, seed: 7,
    speed: 1.0,      // fração da largura da vista desenhada por segundo
    textSpeed: 26,   // letras por segundo
    gap: 0.06,       // pausa entre um item e o próximo (s)
    boil: 0,         // troca do tremido por segundo (0 = parado; 8 dá vida no vídeo)
    bg: 'liso'       // 'liso' | 'grade' | 'pauta'
  };
  var THEMES = {
    papel: {},
    lousa: { ink: '#f4f1e8', paper: '#1f2a24', muted: '#9aa59f', grid: '#2b3a32', ok: '#4ade80', wip: '#fbbf24', you: '#f87171', info: '#93c5fd', mark: '#a3e635' },
    caderno: { paper: '#fbf8f1', grid: '#dfe6f0', bg: 'pauta' }
  };

  // ---------- util ----------
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function ease3(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function f(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function lines(t) { return Array.isArray(t) ? t : String(t).split('\n'); }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // "aleatório" determinístico: depende só da semente
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  var _measurePath = null, _ctx = null;
  function pathLength(d) {
    if (typeof document === 'undefined') return 100;
    if (!_measurePath) {
      var s = el('svg', { width: 0, height: 0, style: 'position:absolute;left:-9999px' });
      (document.body || document.documentElement).appendChild(s);
      _measurePath = el('path', {}, s);
    }
    _measurePath.setAttribute('d', d);
    try { return _measurePath.getTotalLength() || 1; } catch (e) { return 100; }
  }
  function measure(text, size, font) {
    if (typeof document === 'undefined') return String(text).length * size * 0.48;
    if (!_ctx) _ctx = document.createElement('canvas').getContext('2d');
    _ctx.font = size + 'px ' + (font || FONT);
    return _ctx.measureText(String(text)).width + 0.03 * size * String(text).length;
  }

  // ---------- geometria ----------
  var G = {
    rr: function (x, y, w, h, r) {
      r = Math.min(r == null ? 8 : r, w / 2, h / 2);
      return 'M' + f(x + r) + ',' + f(y) + ' H' + f(x + w - r) + ' Q' + f(x + w) + ',' + f(y) + ' ' + f(x + w) + ',' + f(y + r) +
        ' V' + f(y + h - r) + ' Q' + f(x + w) + ',' + f(y + h) + ' ' + f(x + w - r) + ',' + f(y + h) +
        ' H' + f(x + r) + ' Q' + f(x) + ',' + f(y + h) + ' ' + f(x) + ',' + f(y + h - r) + ' V' + f(y + r) + ' Q' + f(x) + ',' + f(y) + ' ' + f(x + r) + ',' + f(y) + ' Z';
    },
    circ: function (cx, cy, r) { return 'M' + f(cx - r) + ',' + f(cy) + ' a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(2 * r) + ',0 a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(-2 * r) + ',0 Z'; },
    ell: function (cx, cy, rx, ry) { return 'M' + f(cx - rx) + ',' + f(cy) + ' a' + f(rx) + ',' + f(ry) + ' 0 1,0 ' + f(2 * rx) + ',0 a' + f(rx) + ',' + f(ry) + ' 0 1,0 ' + f(-2 * rx) + ',0 Z'; },
    poly: function (pts, close) { return 'M' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' L') + (close ? ' Z' : ''); },
    // curva suave (Catmull-Rom) passando pelos pontos
    smooth: function (pts) {
      if (pts.length < 3) return G.poly(pts);
      var d = 'M' + f(pts[0][0]) + ',' + f(pts[0][1]);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += ' C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ',' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
          f(p2[0] - (p3[0] - p1[0]) / 6) + ',' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ',' + f(p2[1]);
      }
      return d;
    },
    head: function (x, y, ang, len) {
      var a1 = ang + Math.PI - 0.5, a2 = ang + Math.PI + 0.5;
      return 'M' + f(x + len * Math.cos(a1)) + ',' + f(y + len * Math.sin(a1)) + ' L' + f(x) + ',' + f(y) + ' L' + f(x + len * Math.cos(a2)) + ',' + f(y + len * Math.sin(a2));
    }
  };

  // ---------- boneco palito ----------
  // Origem nos pés (chão). Unidades para s = 1: altura ~120.
  var J = { hip: [0, -48], neck: [0, -90], sh: [0, -82], head: [0, -106], hr: 15 };
  var POSES = {
    //        braço esq: cotovelo, mão        braço dir: cotovelo, mão          perna esq: joelho, pé      perna dir: joelho, pé
    em_pe:    { la: [-11, -62, -17, -42], ra: [11, -62, 17, -42], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0] },
    aponta:   { la: [-11, -62, -16, -42], ra: [21, -86, 43, -92], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0] },
    apresenta:{ la: [-11, -62, -16, -42], ra: [20, -72, 40, -64], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0] },
    acena:    { la: [-11, -62, -16, -42], ra: [19, -96, 25, -118], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0], wave: 1 },
    comemora: { la: [-17, -98, -27, -118], ra: [17, -98, 27, -118], ll: [-8, -24, -17, 0], rl: [8, -24, 17, 0] },
    pensa:    { la: [-9, -62, 9, -60], ra: [15, -66, 5, -93], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0], look: -1 },
    duvida:   { la: [-20, -76, -33, -88], ra: [20, -76, 33, -88], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0] },
    maos_na_cintura: { la: [-24, -66, -9, -52], ra: [24, -66, 9, -52], ll: [-9, -24, -17, 0], rl: [9, -24, 17, 0] },
    segura:   { la: [-14, -64, 4, -70], ra: [14, -64, 4, -74], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0] },
    anda:     { la: [-11, -62, -17, -42], ra: [11, -62, 17, -42], ll: [-6, -24, -13, 0], rl: [6, -24, 13, 0], walk: 1 }
  };
  POSES.stand = POSES.em_pe; POSES.point = POSES.aponta; POSES.wave = POSES.acena; POSES.cheer = POSES.comemora;
  POSES.think = POSES.pensa; POSES.shrug = POSES.duvida; POSES.walk = POSES.anda; POSES.present = POSES.apresenta;
  var FACES = ['feliz', 'neutro', 'triste', 'surpreso', 'pensativo', 'bravo'];

  function poseAt(keys, t) {
    // keys: [[t, nome]] em ordem; transição de 0.35 s ao chegar em cada pose
    var k = 0;
    for (var i = 1; i < keys.length; i++) if (t >= keys[i][0]) k = i;
    var cur = POSES[keys[k][1]] || POSES.em_pe, prev = k ? (POSES[keys[k - 1][1]] || POSES.em_pe) : cur;
    var p = k ? ease(clamp((t - keys[k][0]) / 0.35, 0, 1)) : 1;
    var out = {};
    ['la', 'ra', 'll', 'rl'].forEach(function (n) { out[n] = cur[n].map(function (v, j) { return lerp(prev[n][j], v, p); }); });
    out.wave = cur.wave; out.walk = cur.walk; out.look = cur.look || 0; out.since = t - keys[k][0];
    return out;
  }
  function stepAt(keys, t) { var v = keys[0][1]; for (var i = 1; i < keys.length; i++) if (t >= keys[i][0]) v = keys[i][1]; return v; }
  function moveAt(keys, t) {
    if (!keys || !keys.length) return null;
    if (t <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], moving: false, dist: 0 };
    var dist = 0;
    for (var i = 1; i < keys.length; i++) {
      var a = keys[i - 1], b = keys[i], seg = Math.hypot(b[1] - a[1], (b[2] || 0) - (a[2] || 0));
      if (t < b[0]) {
        var p = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), pe = p;
        return { x: lerp(a[1], b[1], pe), y: lerp(a[2], b[2], pe), moving: true, dist: dist + seg * pe, dir: Math.sign(b[1] - a[1]) };
      }
      dist += seg;
    }
    var l = keys[keys.length - 1];
    return { x: l[1], y: l[2], moving: false, dist: dist };
  }

  function stickStrokes(o, t) {
    var s = o.s || 1, fx = o.flip ? -1 : 1;
    var pos = moveAt(o.moves, t) || { x: o.x, y: o.y, moving: false };
    var po = poseAt(o.poses, t);
    if (pos.moving && pos.dir) fx = pos.dir;
    var X = function (v) { return pos.x + v * s * fx; }, Y = function (v) { return pos.y + v * s; };
    var ra = po.ra.slice(), la = po.la.slice(), ll = po.ll.slice(), rl = po.rl.slice();
    if (po.wave) { var w = Math.sin(po.since * 2 * Math.PI * 2.2) * 7; ra[2] += w; ra[0] += w * 0.3; }
    var bob = 0;
    if (pos.moving || po.walk) {
      var ph = pos.moving ? pos.dist / (22 * s) : po.since * 5;
      var sw = Math.sin(ph);
      ll = [-2 + 7 * sw, -24, -2 + 16 * sw, 0]; rl = [2 - 7 * sw, -24, 2 - 16 * sw, 0];
      la = [-11 - 3 * sw, -62, -17 - 7 * sw, -42]; ra = [11 - 3 * sw, -62, 17 - 7 * sw, -42];
      bob = -Math.abs(Math.cos(ph)) * 2;
    }
    var hx = J.head[0] + (po.look ? 0 : 0), hy = J.head[1] + bob, hr = J.hr;
    var limb = function (a, from) { return G.poly([[X(from[0]), Y(from[1] + bob)], [X(a[0]), Y(a[1] + bob * (from === J.hip ? 0.5 : 1))], [X(a[2]), Y(a[3] + (from === J.hip ? 0 : bob))]]); };
    var st = [];
    st.push({ d: G.circ(X(hx), Y(hy), hr * s) });
    st.push({ d: G.poly([[X(J.neck[0]), Y(J.neck[1] + bob)], [X(J.hip[0]), Y(J.hip[1] + bob)]]) });
    st.push({ d: limb(la, J.sh) }); st.push({ d: limb(ra, J.sh) });
    st.push({ d: limb(ll, J.hip) }); st.push({ d: limb(rl, J.hip) });
    // rosto
    var face = stepAt(o.faces, t), lk = (po.look || 0), ex = 5, eyY = hy - 3 + (face === 'pensativo' ? -2 : 0);
    var look = face === 'pensativo' ? -2 : 1.5;
    var talking = false;
    if (o.talk) for (var i = 0; i < o.talk.length; i++) if (t >= o.talk[i][0] && t < o.talk[i][1]) { talking = Math.floor((t - o.talk[i][0]) * 7) % 2 === 0; break; }
    var dot = function (x, y) { return G.circ(X(x), Y(y), 1.7 * s); };
    st.push({ d: dot(-ex + look, eyY) + ' ' + dot(ex + look, eyY), fill: true, w: 2 });
    var my = hy + 6, mx = look;
    var m;
    if (talking) m = G.ell(X(mx), Y(my), 3.6 * s, 2.8 * s);
    else if (face === 'triste') m = 'M' + f(X(mx - 5)) + ',' + f(Y(my + 2)) + ' Q' + f(X(mx)) + ',' + f(Y(my - 3)) + ' ' + f(X(mx + 5)) + ',' + f(Y(my + 2));
    else if (face === 'surpreso') m = G.circ(X(mx), Y(my), 3 * s);
    else if (face === 'neutro' || face === 'pensativo') m = 'M' + f(X(mx - 4)) + ',' + f(Y(my)) + ' L' + f(X(mx + 4)) + ',' + f(Y(my));
    else if (face === 'bravo') m = 'M' + f(X(mx - 5)) + ',' + f(Y(my + 1)) + ' Q' + f(X(mx)) + ',' + f(Y(my - 2)) + ' ' + f(X(mx + 5)) + ',' + f(Y(my + 1)) + ' M' + f(X(-8)) + ',' + f(Y(eyY - 6)) + ' L' + f(X(-2)) + ',' + f(Y(eyY - 3)) + ' M' + f(X(8)) + ',' + f(Y(eyY - 6)) + ' L' + f(X(2)) + ',' + f(Y(eyY - 3));
    else m = 'M' + f(X(mx - 6)) + ',' + f(Y(my - 1)) + ' Q' + f(X(mx)) + ',' + f(Y(my + 5)) + ' ' + f(X(mx + 6)) + ',' + f(Y(my - 1));
    st.push({ d: m, w: 2.4 });
    // acessórios
    if (o.cabelo === 'espetado') st.push({ d: 'M' + f(X(-10)) + ',' + f(Y(hy - 10)) + ' l-3,-8 M' + f(X(-4)) + ',' + f(Y(hy - 14)) + ' l-1,-9 M' + f(X(3)) + ',' + f(Y(hy - 14)) + ' l1,-9 M' + f(X(9)) + ',' + f(Y(hy - 10)) + ' l3,-8', w: 2.4 });
    if (o.cabelo === 'rabo') st.push({ d: 'M' + f(X(-12)) + ',' + f(Y(hy - 9)) + ' Q' + f(X(-26)) + ',' + f(Y(hy - 10)) + ' ' + f(X(-24)) + ',' + f(Y(hy + 10)) + ' M' + f(X(-12)) + ',' + f(Y(hy - 9)) + ' Q' + f(X(0)) + ',' + f(Y(hy - 22)) + ' ' + f(X(13)) + ',' + f(Y(hy - 8)), w: 2.4 });
    if (o.oculos) st.push({ d: G.circ(X(-ex + look), Y(eyY), 4.2 * s) + ' ' + G.circ(X(ex + look), Y(eyY), 4.2 * s) + ' M' + f(X(-ex + look + 4.2)) + ',' + f(Y(eyY)) + ' L' + f(X(ex + look - 4.2)) + ',' + f(Y(eyY)), w: 1.8 });
    if (o.chapeu) st.push({ d: 'M' + f(X(-20)) + ',' + f(Y(hy - 11)) + ' H' + f(X(20)) + ' M' + f(X(-11)) + ',' + f(Y(hy - 11)) + ' V' + f(Y(hy - 27)) + ' H' + f(X(11)) + ' V' + f(Y(hy - 11)), w: 2.6 });
    return st;
  }

  // ---------- Board ----------
  var uid = 0;
  function Board(w, h, opts) {
    opts = opts || {};
    this.w = w; this.h = h;
    this.o = Object.assign({}, TOKENS, THEMES[opts.theme || opts.tema] || {}, opts);
    this.view = opts.view || { w: w, h: h };
    this.items = []; this.cursor = opts.start || 0; this.marks = {};
    this._grp = null; this.cams = []; this.id = 'tr' + (++uid);
    this._speedMul = 1;
  }
  var B = Board.prototype;
  B.c = function (c) { return c == null ? this.o.ink : (this.o[c] || c); };
  // --- tempo ---
  B.at = function (t) { this.cursor = t; return this; };
  B.wait = function (s) { this.cursor += s; return this; };
  B.mark = function (name) { this.marks[name] = this.cursor; return this; };
  B.tempo = function (mul) { this._speedMul = mul; return this; };
  B.together = function (fn) {
    var g = { start: this.cursor, end: this.cursor }, old = this._grp;
    this._grp = g; fn(this); this._grp = old;
    this.cursor = g.end + this.o.gap; return this;
  };
  // Encaixa tudo o que fn desenhar entre t0 e t1 (ex.: entre duas palavras da narração).
  // Só comprime; se sobrar tempo, o desenho termina antes e o quadro segura.
  B.within = function (t0, t1, fn, o) {
    o = o || {};
    var i0 = this.items.length; this.cursor = t0; fn(this);
    var end = t0, its = this.items.slice(i0);
    its.forEach(function (it) { end = Math.max(end, it.start + it.dur); });
    var k = end > t1 || o.stretch ? (t1 - t0) / Math.max(end - t0, 1e-6) : 1;
    its.forEach(function (it) { it.start = t0 + (it.start - t0) * k; it.dur *= k; });
    this.cursor = Math.max(t0 + (end - t0) * k, t0) + this.o.gap;
    return this;
  };
  B.cam = function (t, rect, dur) { this.cams.push({ t: t, r: rect, d: dur == null ? 0.9 : dur }); this.cams.sort(function (a, b) { return a.t - b.t; }); return this; };
  Object.defineProperty(B, 'duration', { get: function () { var m = 0; this.items.forEach(function (i) { m = Math.max(m, i.start + i.dur); }); this.cams.forEach(function (c) { m = Math.max(m, c.t + c.d); }); return m; } });

  // item: { strokes:[{d,color,w,dash,fill,behind,op}], texts:[{x,y,s,size,anchor,rot,color}] }
  B.add = function (strokes, texts, o) {
    o = o || {};
    var self = this, vw = this.view.w, sp = vw * this.o.speed * this._speedMul * (o.speed || 1);
    var L = 0, chars = 0;
    strokes.forEach(function (s) { s.len = s.dyn ? s.len : pathLength(s.d); L += s.len; });
    texts.forEach(function (t) { chars += String(t.s).length; });
    var tS = L / sp, tT = chars / (this.o.textSpeed * this._speedMul * (o.speed || 1));
    var dur = o.instant ? 0 : (o.dur != null ? o.dur : clamp(tS + tT, 0.15, 4.5));
    var start = o.at != null ? o.at : (this._grp ? this._grp.start : this.cursor);
    if (o.delay) start += o.delay;
    var it = { strokes: strokes, texts: texts, start: start, dur: dur, share: (tS + tT) ? tS / (tS + tT) : 1, L: L, chars: chars, o: o };
    this.items.push(it);
    if (this._grp) this._grp.end = Math.max(this._grp.end, start + dur);
    else if (o.at == null) this.cursor = start + dur + this.o.gap;
    return it;
  };
  function S(d, o, extra) { o = o || {}; var s = { d: d, color: o.color, w: o.sw, dash: o.dash, fill: o.fill, op: o.op }; if (extra) Object.assign(s, extra); return s; }
  function Tx(x, y, s, o) { o = o || {}; return { x: x, y: y, s: s, size: o.size || 18, anchor: o.anchor || 'middle', rot: o.rot || 0, rotC: o.rotC, color: o.color }; }
  function textBlock(x, y, txt, o) {
    var ls = lines(txt), size = o.size || 18, lh = size * (o.lh || 1.15), out = [];
    var y0 = o.vcenter ? y - (ls.length - 1) * lh / 2 + size * 0.34 : y;
    ls.forEach(function (l, i) { out.push(Tx(x, y0 + i * lh, l, Object.assign({}, o, { size: size }))); });
    return out;
  }

  // --- primitivas ---
  B.path = function (d, o) { return this.add([S(d, o)], [], o); };
  B.line = function (x1, y1, x2, y2, o) { return this.add([S(G.poly([[x1, y1], [x2, y2]]), o)], [], o); };
  B.text = function (x, y, txt, o) { o = o || {}; return this.add([], textBlock(x, y, txt, o), o); };
  B.title = function (x, y, txt, o) {
    o = Object.assign({ size: 44 }, o || {});
    var w = measure(lines(txt)[0], o.size) + 20, a = o.anchor || 'middle', x1 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x - 10;
    var ts = textBlock(x, y, txt, o), yy = y + (lines(txt).length - 1) * o.size * 1.15 + o.size * 0.32;
    return this.add([S('M' + f(x1) + ',' + f(yy) + ' Q' + f(x1 + w / 2) + ',' + f(yy + 5) + ' ' + f(x1 + w) + ',' + f(yy - 1), Object.assign({}, o, { sw: (this.o.stroke * 1.2) }))], ts, Object.assign({ textFirst: true }, o));
  };
  B.box = function (x, y, w, h, o) {
    o = o || {}; var st = [S(G.rr(x, y, w, h, o.r == null ? 8 : o.r), o)];
    return this.add(st, o.label ? textBlock(x + w / 2, y + h / 2, o.label, Object.assign({ vcenter: true }, o, { color: o.labelColor || o.color })) : [], o);
  };
  B.circle = function (cx, cy, r, o) { o = o || {}; return this.add([S(G.circ(cx, cy, r), o)], o.label ? textBlock(cx, cy, o.label, Object.assign({ vcenter: true }, o)) : [], o); };
  B.ellipse = function (cx, cy, rx, ry, o) { return this.add([S(G.ell(cx, cy, rx, ry), o)], [], o); };
  // laço "circulei" com volta a mais, como caneta
  B.ring = function (cx, cy, rx, ry, o) {
    o = o || {}; var pts = [], n = 30, a0 = -2.4, seed = (o.seed || 3);
    for (var i = 0; i <= n; i++) {
      var a = a0 + (i / n) * (Math.PI * 2 + 0.55), k = 1 + 0.05 * Math.sin(i * 0.9 + seed) + (i / n) * 0.06;
      pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
    }
    return this.add([S(G.smooth(pts), Object.assign({ color: 'you' }, o))], [], o);
  };
  B.arrow = function (x1, y1, x2, y2, o) {
    o = o || {}; var d, ang, bend = o.bend || 0;
    if (bend) {
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, Ln = Math.hypot(dx, dy);
      var qx = mx - dy / Ln * bend, qy = my + dx / Ln * bend;
      d = 'M' + f(x1) + ',' + f(y1) + ' Q' + f(qx) + ',' + f(qy) + ' ' + f(x2) + ',' + f(y2); ang = Math.atan2(y2 - qy, x2 - qx);
    } else { d = G.poly([[x1, y1], [x2, y2]]); ang = Math.atan2(y2 - y1, x2 - x1); }
    var hl = o.headLen || (12 + (o.sw || 3) * 1.2) * this.o.stroke / 3;
    var st = [S(d, o), S(G.head(x2, y2, ang, hl), Object.assign({}, o, { dash: false }))];
    if (o.both) { var a2 = bend ? Math.atan2(y1 - (qy), x1 - (qx)) : ang + Math.PI; st.push(S(G.head(x1, y1, a2, hl), Object.assign({}, o, { dash: false }))); }
    var tx = o.label ? textBlock((x1 + x2) / 2 + (o.lx || 0), (y1 + y2) / 2 - 10 + (o.ly || 0), o.label, Object.assign({ size: 15 }, o, { color: o.labelColor })) : [];
    return this.add(st, tx, o);
  };
  B.underline = function (x1, x2, y, o) { return this.path('M' + f(x1) + ',' + f(y) + ' Q' + f((x1 + x2) / 2) + ',' + f(y + 5) + ' ' + f(x2) + ',' + f(y - 1), Object.assign({ sw: 2.5 }, o || {})); };
  // marca-texto atrás do texto
  B.highlight = function (x1, x2, y, o) {
    o = o || {}; var h = o.h || 22;
    return this.add([S('M' + f(x1) + ',' + f(y) + ' L' + f(x2) + ',' + f(y - 2), { color: o.color || 'mark', sw: h, op: o.op || 0.55 }, { behind: true, cap: 'butt' })], [], Object.assign({ speed: 1.6 }, o));
  };
  B.cloud = function (x, y, w, h, o) {
    o = o || {}; var n = o.n || 9, cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2, pts = [], d;
    for (var i = 0; i < n; i++) pts.push([cx + rx * Math.cos(2 * Math.PI * i / n + .3), cy + ry * Math.sin(2 * Math.PI * i / n + .3)]);
    d = 'M' + f(pts[0][0]) + ',' + f(pts[0][1]);
    for (i = 0; i < n; i++) { var a = 2 * Math.PI * (i + .5) / n + .3, q = pts[(i + 1) % n]; d += ' Q' + f(cx + rx * 1.3 * Math.cos(a)) + ',' + f(cy + ry * 1.3 * Math.sin(a)) + ' ' + f(q[0]) + ',' + f(q[1]); }
    return this.add([S(d + ' Z', o)], o.label ? textBlock(cx, cy, o.label, Object.assign({ vcenter: true }, o)) : [], o);
  };
  B.envelope = function (x, y, w, h, o) { o = o || {}; w = w || 80; h = h || 54; return this.add([S(G.rr(x, y, w, h, 5), o), S('M' + f(x + 3) + ',' + f(y + 5) + ' L' + f(x + w / 2) + ',' + f(y + h * 0.6) + ' L' + f(x + w - 3) + ',' + f(y + 5), o)], [], o); };
  B.browser = function (x, y, w, h, o) {
    o = o || {}; var st = [S(G.rr(x, y, w, h, 8), o), S(G.poly([[x, y + 22], [x + w, y + 22]]), Object.assign({}, o, { sw: 2 }))];
    for (var i = 0; i < 3; i++) st.push(S(G.circ(x + 13 + i * 12, y + 11, 3.5), Object.assign({}, o, { sw: 2 })));
    if (o.lines !== false) st.push(S('M' + f(x + 16) + ',' + f(y + 44) + ' h' + f(w * 0.62) + ' M' + f(x + 16) + ',' + f(y + 60) + ' h' + f(w * 0.42), Object.assign({}, o, { sw: 2 })));
    return this.add(st, o.label ? textBlock(x + w / 2, y + h * 0.66, o.label, Object.assign({ vcenter: true }, o)) : [], o);
  };
  B.phone = function (x, y, w, h, o) {
    o = o || {}; var st = [S(G.rr(x, y, w, h, 14), o), S(G.poly([[x + w * 0.38, y + 12], [x + w * 0.62, y + 12]]), Object.assign({}, o, { sw: 2.5 })), S(G.circ(x + w / 2, y + h - 14, 4), Object.assign({}, o, { sw: 2 }))];
    return this.add(st, o.label ? textBlock(x + w / 2, y + h / 2, o.label, Object.assign({ vcenter: true }, o)) : [], o);
  };
  B.button = function (x, y, w, h, label, o) { o = o || {}; return this.add([S(G.rr(x, y, w, h, h / 2), o)], textBlock(x + w / 2, y + h / 2, label, Object.assign({ vcenter: true, size: 15 }, o)), o); };
  B.input = function (x, y, w, h, label, o) { o = o || {}; return this.add([S(G.rr(x, y, w, h, 4), Object.assign({ sw: 2 }, o))], [Tx(x + 8, y + h / 2 + (o.size || 13) * 0.34, label, Object.assign({ size: 13, anchor: 'start' }, o))], o); };
  B.burst = function (cx, cy, r, o) {
    o = o || {}; var n = o.n || 11, pts = [];
    for (var i = 0; i < 2 * n; i++) { var rr = i % 2 === 0 ? r : r * 0.7, a = Math.PI * i / n - Math.PI / 2; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    var lab = o.label == null ? '$' : o.label;
    return this.add([S(G.poly(pts, true), o)], lab ? textBlock(cx, cy, lab, Object.assign({ vcenter: true, size: r * 0.9 }, o)) : [], o);
  };
  B.check = function (x, y, k, o) { k = k || 1; o = o || {}; return this.add([S('M' + f(x) + ',' + f(y) + ' l' + f(12 * k) + ',' + f(14 * k) + ' l' + f(24 * k) + ',' + f(-30 * k), Object.assign({ sw: 4, color: 'ok' }, o))], [], o); };
  B.cross = function (x, y, k, o) { k = k || 1; o = o || {}; var a = 13 * k; return this.add([S('M' + f(x - a) + ',' + f(y - a) + ' L' + f(x + a) + ',' + f(y + a), Object.assign({ sw: 4, color: 'you' }, o)), S('M' + f(x + a) + ',' + f(y - a) + ' L' + f(x - a) + ',' + f(y + a), Object.assign({ sw: 4, color: 'you' }, o))], [], o); };
  // balão de fala: caixa arredondada + rabicho apontando para (tx,ty)
  B.say = function (x, y, w, h, txt, o) {
    o = o || {}; var tx = o.to ? o.to[0] : x + 20, ty = o.to ? o.to[1] : y + h + 26;
    var bx = clamp(tx, x + 18, x + w - 40), by = ty > y + h / 2 ? y + h : y;
    var tail = 'M' + f(bx) + ',' + f(by) + ' L' + f(tx) + ',' + f(ty) + ' L' + f(bx + 22) + ',' + f(by);
    return this.add([S(G.rr(x, y, w, h, Math.min(22, h / 2)), o), S(tail, o)], textBlock(x + w / 2, y + h / 2, txt, Object.assign({ vcenter: true }, o)), o);
  };
  B.think = function (x, y, w, h, txt, o) {
    o = o || {}; var to = o.to || [x + 20, y + h + 40];
    this.cloud(x, y, w, h, Object.assign({}, o, { label: txt, n: o.n || 10 }));
    var ax = x + w * 0.35, ay = y + h + 4;
    return this.add([S(G.circ(lerp(ax, to[0], 0.35), lerp(ay, to[1], 0.35), 7), o), S(G.circ(lerp(ax, to[0], 0.75), lerp(ay, to[1], 0.75), 4.5), o)], [], o);
  };
  B.brace = function (x1, x2, y, o) { var m = (x1 + x2) / 2; return this.path('M' + f(x1) + ',' + f(y) + ' q0,12 12,12 H' + f(m - 12) + ' q12,0 12,12 q0,-12 12,-12 H' + f(x2 - 12) + ' q12,0 12,-12', o); };
  B.vbrace = function (x, y1, y2, o) { var m = (y1 + y2) / 2; return this.path('M' + f(x) + ',' + f(y1) + ' q12,0 12,12 V' + f(m - 12) + ' q0,12 12,12 q-12,0 -12,12 V' + f(y2 - 12) + ' q0,12 -12,12', o); };
  B.stamp = function (cx, cy, txt, o) {
    o = o || {}; var size = o.size || 20, w = o.w || measure(txt, size) + 36, h = o.h || size * 2, rot = o.rot == null ? -3 : o.rot;
    var c = o.color || 'ok';
    return this.add([S(G.rr(cx - w / 2, cy - h / 2, w, h, 10), { color: c, sw: o.sw }, { rot: [rot, cx, cy] })], [Tx(cx, cy + size * 0.34, txt, { size: size, rot: rot, color: c, rotC: [cx, cy] })], o);
  };
  B.doc = function (x, y, w, h, o) {
    o = o || {}; var k = Math.min(18, w * 0.25);
    var st = [S('M' + f(x) + ',' + f(y) + ' H' + f(x + w - k) + ' L' + f(x + w) + ',' + f(y + k) + ' V' + f(y + h) + ' H' + f(x) + ' Z', o), S('M' + f(x + w - k) + ',' + f(y) + ' V' + f(y + k) + ' H' + f(x + w), Object.assign({}, o, { sw: 2 }))];
    var ln = ''; for (var i = 0; i < 4; i++) ln += ' M' + f(x + 10) + ',' + f(y + k + 10 + i * (h - k - 20) / 4) + ' h' + f((w - 20) * (i === 3 ? 0.6 : 1));
    st.push(S(ln, Object.assign({}, o, { sw: 2 })));
    return this.add(st, [], o);
  };
  B.key = function (x, y, s, o) { s = s || 1; o = o || {}; return this.add([S(G.circ(x, y, 12 * s), o), S('M' + f(x + 12 * s) + ',' + f(y) + ' H' + f(x + 46 * s) + ' M' + f(x + 36 * s) + ',' + f(y) + ' v' + f(10 * s) + ' M' + f(x + 44 * s) + ',' + f(y) + ' v' + f(8 * s), o)], [], o); };
  B.bulb = function (x, y, s, o) {
    s = s || 1; o = o || {}; var r = 18 * s;
    var d = 'M' + f(x - 8 * s) + ',' + f(y + r + 6 * s) + ' C' + f(x - 8 * s) + ',' + f(y + r - 4 * s) + ' ' + f(x - r) + ',' + f(y + 6 * s) + ' ' + f(x - r) + ',' + f(y - 4 * s) + ' A' + f(r) + ',' + f(r) + ' 0 1,1 ' + f(x + r) + ',' + f(y - 4 * s) + ' C' + f(x + r) + ',' + f(y + 6 * s) + ' ' + f(x + 8 * s) + ',' + f(y + r - 4 * s) + ' ' + f(x + 8 * s) + ',' + f(y + r + 6 * s) + ' Z';
    var base = 'M' + f(x - 7 * s) + ',' + f(y + r + 12 * s) + ' h' + f(14 * s) + ' M' + f(x - 5 * s) + ',' + f(y + r + 17 * s) + ' h' + f(10 * s);
    var rays = ''; [-150, -110, -70, -30].forEach(function (a) { var ra = a * Math.PI / 180; rays += ' M' + f(x + (r + 7 * s) * Math.cos(ra)) + ',' + f(y - 4 * s + (r + 7 * s) * Math.sin(ra)) + ' l' + f(9 * s * Math.cos(ra)) + ',' + f(9 * s * Math.sin(ra)); });
    return this.add([S(d, o), S(base, o), S(rays, Object.assign({ color: 'wip' }, o, { sw: 2.5 }))], [], o);
  };
  B.clock = function (cx, cy, r, o) { o = o || {}; return this.add([S(G.circ(cx, cy, r), o), S('M' + f(cx) + ',' + f(cy - r * 0.6) + ' L' + f(cx) + ',' + f(cy) + ' L' + f(cx + r * 0.45) + ',' + f(cy + r * 0.2), o)], [], o); };
  B.star = function (cx, cy, r, o) { o = o || {}; var pts = []; for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return this.add([S(G.poly(pts, true), o)], [], o); };
  B.coin = function (cx, cy, r, o) { o = o || {}; return this.add([S(G.circ(cx, cy, r), o)], textBlock(cx, cy, o.label || '$', { vcenter: true, size: r * 1.2 }), o); };
  B.target = function (cx, cy, r, o) { o = o || {}; return this.add([S(G.circ(cx, cy, r), o), S(G.circ(cx, cy, r * 0.62), o), S(G.circ(cx, cy, r * 0.25), Object.assign({ color: 'you' }, o))], [], o); };
  B.cart = function (x, y, s, o) {
    s = s || 1; o = o || {};
    return this.add([S('M' + f(x) + ',' + f(y) + ' h' + f(10 * s) + ' l' + f(8 * s) + ',' + f(30 * s) + ' h' + f(32 * s) + ' l' + f(6 * s) + ',' + f(-22 * s) + ' H' + f(x + 14 * s), o), S(G.circ(x + 22 * s, y + 38 * s, 4 * s) + ' ' + G.circ(x + 46 * s, y + 38 * s, 4 * s), o)], [], o);
  };
  B.person = function (cx, cy, o) { o = o || {}; return this.add([S(G.circ(cx, cy - 12, 8), o), S('M' + f(cx - 15) + ',' + f(cy + 18) + ' Q' + f(cx) + ',' + f(cy - 12) + ' ' + f(cx + 15) + ',' + f(cy + 18), o)], [], o); };
  // hachura dentro de um retângulo (preenchimento à mão)
  B.hatch = function (x, y, w, h, o) {
    o = o || {}; var gap = o.gap || 9, d = '';
    for (var k = -h; k < w; k += gap) {
      var x1 = x + Math.max(k, 0), y1 = y + h - Math.max(0, -k), x2 = x + Math.min(k + h, w), y2 = y + h - (Math.min(k + h, w) - k);
      if (x2 > x1) d += 'M' + f(x1) + ',' + f(y1) + ' L' + f(x2) + ',' + f(y2) + ' ';
    }
    return this.add([S(d, Object.assign({ sw: 1.6 }, o))], [], Object.assign({ speed: 3 }, o));
  };
  B.axes = function (x, y, w, h, o) {
    o = o || {}; var self = this;
    var it = this.add([S(G.poly([[x, y + h], [x, y]]), o), S(G.head(x, y, -Math.PI / 2, 14), o), S(G.poly([[x, y + h], [x + w, y + h]]), o), S(G.head(x + w, y + h, 0, 14), o)],
      [].concat(o.yLabel ? [Tx(x - 24, y + h / 2, o.yLabel, { size: o.size || 22, rot: -90, rotC: [x - 24, y + h / 2] })] : [], o.xLabel ? [Tx(x + w / 2, y + h + 40, o.xLabel, { size: o.size || 22 })] : []), o);
    return it;
  };
  B.bars = function (x, y, w, h, values, o) {
    o = o || {}; var self = this, n = values.length, max = o.max || Math.max.apply(null, values), bw = w / n * 0.62, gap = w / n;
    this.axes(x, y, w, h, o);
    values.forEach(function (v, i) {
      var bh = (v / max) * (h - 20), bx = x + gap * i + (gap - bw) / 2, by = y + h - bh, col = (o.colors && o.colors[i]) || o.color;
      self.together(function () {
        self.box(bx, by, bw, bh, { r: 3, color: col });
        if (o.hatch !== false) self.hatch(bx + 3, by + 3, bw - 6, bh - 6, { color: col, delay: 0.25 });
      });
      if (o.values) self.text(bx + bw / 2, by - 10, o.values[i], { size: o.vsize || 18, color: col });
      if (o.labels) self.text(bx + bw / 2, y + h + (o.lsize || 15) + 8, o.labels[i], { size: o.lsize || 15 });
    });
    return this;
  };
  B.lineChart = function (x, y, w, h, values, o) {
    o = o || {}; var max = o.max || Math.max.apply(null, values), min = o.min == null ? 0 : o.min, n = values.length, pts = [], self = this;
    this.axes(x, y, w, h, o);
    values.forEach(function (v, i) { pts.push([x + 20 + (w - 40) * i / (n - 1), y + h - 10 - (h - 30) * (v - min) / (max - min)]); });
    this.path(o.smooth === false ? G.poly(pts) : G.smooth(pts), { color: o.color, sw: o.sw || 3.5 });
    if (o.dots !== false) this.together(function () { pts.forEach(function (p) { self.circle(p[0], p[1], 4.5, { color: o.color, fill: true }); }); });
    if (o.labels) this.together(function () { o.labels.forEach(function (l, i) { self.text(pts[i][0], y + h + 22, l, { size: 15 }); }); });
    return pts;
  };
  // funil: etapas de cima para baixo, cada uma mais estreita
  B.funnel = function (x, y, w, h, stages, o) {
    o = o || {}; var n = stages.length, sh = h / n, self = this, minW = o.minW || w * 0.28;
    stages.forEach(function (st, i) {
      var w1 = lerp(w, minW, i / n), w2 = lerp(w, minW, (i + 1) / n), cx = x + w / 2, yy = y + i * sh;
      var lab = typeof st === 'string' ? st : st.label, col = st.color;
      self.add([S(G.poly([[cx - w1 / 2, yy], [cx + w1 / 2, yy], [cx + w2 / 2, yy + sh], [cx - w2 / 2, yy + sh]], true), { color: col })],
        textBlock(cx, yy + sh / 2, lab, { vcenter: true, size: o.size || 22, color: col }), {});
      if (st.note) self.text(cx + w1 / 2 + 18, yy + sh / 2 + 6, st.note, { anchor: 'start', size: o.nsize || 18, color: st.noteColor || col });
    });
    return this;
  };
  // escada: degraus subindo da esquerda para a direita
  B.stairs = function (x, y, w, h, steps, o) {
    o = o || {}; var n = steps.length, sw = w / n, sh = h / n, d = 'M' + f(x) + ',' + f(y + h), self = this;
    for (var i = 0; i < n; i++) d += ' H' + f(x + sw * (i + 0.15)) + ' V' + f(y + h - sh * (i + 1)) + ' H' + f(x + sw * (i + 1));
    this.path(d, o);
    steps.forEach(function (s, i) { self.text(x + sw * (i + 0.58), y + h - sh * (i + 1) - 14, s, { size: o.size || 20 }); });
    return this;
  };
  B.stick = function (x, y, o) {
    o = o || {};
    var cfg = { x: x, y: y, s: o.s || 1, flip: o.flip, cabelo: o.cabelo, oculos: o.oculos, chapeu: o.chapeu,
      poses: o.poses || [[0, o.pose || 'em_pe']], faces: o.faces || [[0, o.face || 'feliz']], talk: o.talk, moves: o.moves };
    var proto = stickStrokes(cfg, 0);
    var sf = clamp((o.s || 1) * 0.45, 1, 1.5);
    var strokes = proto.map(function (s, i) { return { d: s.d, len: pathLength(s.d), dyn: true, slot: i, w: (s.w || 3) * sf, fill: s.fill, color: o.color }; });
    var it = this.add(strokes, o.name ? [Tx(x, y + 24 * (o.s || 1), o.name, { size: o.nameSize || 17 })] : [], Object.assign({ speed: 0.9 }, o));
    it.stick = cfg; return it;
  };
  // ícones de tamanho fixo, para moldes
  B.icon = function (name, cx, cy, size, o) {
    var s = size / 60, o2 = o || {};
    switch (name) {
      case 'envelope': return this.envelope(cx - 30 * s, cy - 20 * s, 60 * s, 40 * s, o2);
      case 'navegador': case 'browser': return this.browser(cx - 34 * s, cy - 26 * s, 68 * s, 52 * s, Object.assign({ lines: false }, o2));
      case 'celular': case 'phone': return this.phone(cx - 18 * s, cy - 30 * s, 36 * s, 60 * s, o2);
      case 'documento': case 'doc': return this.doc(cx - 22 * s, cy - 28 * s, 44 * s, 56 * s, o2);
      case 'chave': case 'key': return this.key(cx - 22 * s, cy, s * 0.95, o2);
      case 'ideia': case 'bulb': return this.bulb(cx, cy - 4 * s, s * 1.1, o2);
      case 'relogio': case 'clock': return this.clock(cx, cy, 26 * s, o2);
      case 'estrela': case 'star': return this.star(cx, cy, 28 * s, o2);
      case 'moeda': case 'coin': return this.coin(cx, cy, 24 * s, o2);
      case 'alvo': case 'target': return this.target(cx, cy, 27 * s, o2);
      case 'carrinho': case 'cart': return this.cart(cx - 28 * s, cy - 20 * s, s, o2);
      case 'nuvem': case 'cloud': return this.cloud(cx - 32 * s, cy - 20 * s, 64 * s, 40 * s, o2);
      case 'pessoa': case 'person': return this.person(cx, cy, o2);
      case 'check': return this.check(cx - 18 * s, cy, s * 1.2, o2);
      case 'x': return this.cross(cx, cy, s * 1.2, o2);
      case 'grafico': case 'chart': return this.add([S('M' + f(cx - 28 * s) + ',' + f(cy - 26 * s) + ' V' + f(cy + 24 * s) + ' H' + f(cx + 30 * s), o2), S(G.poly([[cx - 22 * s, cy + 12 * s], [cx - 6 * s, cy - 2 * s], [cx + 6 * s, cy + 6 * s], [cx + 24 * s, cy - 18 * s]]), Object.assign({ color: 'ok' }, o2))], [], o2);
      default: return this.circle(cx, cy, 24 * s, Object.assign({ label: name, size: 14 }, o2));
    }
  };

  // ---------- montagem e seek ----------
  B.mount = function (target, opts) {
    opts = opts || {};
    var o = this.o, self = this, svg;
    if (target && target.tagName && target.tagName.toLowerCase() === 'svg') svg = target;
    else { svg = el('svg', {}); (target || document.body).appendChild(svg); }
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '0 0 ' + this.view.w + ' ' + this.view.h);
    if (!this.cams.length) svg.setAttribute('viewBox', '0 0 ' + this.w + ' ' + this.h);
    svg.setAttribute('class', (svg.getAttribute('class') || '') + ' traco');
    svg.style.fontFamily = o.font;
    var defs = el('defs', {}, svg), fid = this.id + '-wob';
    var filt = el('filter', { id: fid, filterUnits: 'userSpaceOnUse', x: -60, y: -60, width: this.w + 120, height: this.h + 120 }, defs);
    this._turb = el('feTurbulence', { type: 'fractalNoise', baseFrequency: o.wobbleFreq, numOctaves: 2, seed: o.seed, result: 'n' }, filt);
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: o.wobble, xChannelSelector: 'R', yChannelSelector: 'G' }, filt);
    if (opts.paper !== false) el('rect', { x: -2000, y: -2000, width: this.w + 4000, height: this.h + 4000, fill: o.paper }, svg);
    if (o.bg === 'grade' || o.bg === 'pauta') {
      var g = '', step = o.bg === 'grade' ? 40 : 44;
      if (o.bg === 'grade') for (var gx = 0; gx <= this.w; gx += step) g += 'M' + gx + ',0 V' + this.h + ' ';
      for (var gy = step; gy <= this.h; gy += step) g += 'M0,' + gy + ' H' + this.w + ' ';
      el('path', { d: g, stroke: o.grid, 'stroke-width': 1.2, fill: 'none' }, svg);
    }
    var gBehind = el('g', { filter: 'url(#' + fid + ')' }, svg);
    var gInk = el('g', { filter: 'url(#' + fid + ')', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    var gTx = el('g', { 'font-family': o.font }, svg);
    var n = 0;
    this.items.forEach(function (it) {
      it.els = []; it.tels = [];
      it.strokes.forEach(function (s) {
        var col = self.c(s.color || it.o.color), sw = s.w ? s.w * o.stroke / 3 : o.stroke;
        var parent = s.behind ? gBehind : gInk;
        if (s.rot) parent = el('g', { transform: 'rotate(' + s.rot.join(' ') + ')' }, parent);
        var p = el('path', { d: s.d, stroke: col, 'stroke-width': sw, fill: 'none' }, parent);
        if (s.cap) p.setAttribute('stroke-linecap', s.cap);
        if (s.op != null) p.setAttribute('stroke-opacity', s.op);
        var rec = { p: p, s: s, len: s.len, last: -1, col: col };
        if (s.dash) {
          var mid = self.id + '-m' + (n++);
          var m = el('mask', { id: mid, maskUnits: 'userSpaceOnUse', x: -60, y: -60, width: self.w + 120, height: self.h + 120 }, defs);
          rec.mp = el('path', { d: s.d, stroke: '#fff', 'stroke-width': sw + 2 * o.stroke, fill: 'none', 'stroke-linecap': 'round' }, m);
          p.setAttribute('stroke-dasharray', typeof s.dash === 'string' ? s.dash : '8 9');
          p.setAttribute('mask', 'url(#' + mid + ')');
        }
        if (s.fill) { p.setAttribute('fill', col); p.setAttribute('fill-opacity', 0); }
        it.els.push(rec);
      });
      it.texts.forEach(function (t) {
        var cid = self.id + '-c' + (n++);
        var cp = el('clipPath', { id: cid, clipPathUnits: 'objectBoundingBox' }, defs);
        var r = el('rect', { x: -0.08, y: -0.3, width: 0, height: 1.6 }, cp);
        var col = self.c(t.color || it.o.color);
        var te = el('text', { x: f(t.x), y: f(t.y), 'font-size': t.size, 'text-anchor': t.anchor, fill: col, 'clip-path': 'url(#' + cid + ')', 'letter-spacing': '0.03em' }, gTx);
        if (t.rot) te.setAttribute('transform', 'rotate(' + t.rot + ' ' + f(t.rotC ? t.rotC[0] : t.x) + ' ' + f(t.rotC ? t.rotC[1] : t.y) + ')');
        te.textContent = t.s;
        it.tels.push({ t: te, r: r, n: String(t.s).length, last: -1 });
      });
    });
    this.svg = svg;
    this.seek(opts.t == null ? 0 : opts.t);
    return svg;
  };

  B.seek = function (t) {
    if (!this.svg) return;
    var o = this.o, self = this;
    if (o.boil && this._turb) this._turb.setAttribute('seed', o.seed + (Math.floor(t * o.boil) % 4));
    // câmera
    if (this.cams.length) {
      var r = this.cams[0].r;
      for (var i = 0; i < this.cams.length; i++) {
        var c = this.cams[i];
        if (t >= c.t) {
          var p = c.d ? ease3(clamp((t - c.t) / c.d, 0, 1)) : 1, prev = i ? this.cams[i - 1].r : c.r;
          r = { x: lerp(prev.x, c.r.x, p), y: lerp(prev.y, c.r.y, p), w: lerp(prev.w, c.r.w, p), h: lerp(prev.h, c.r.h, p) };
        }
      }
      this.svg.setAttribute('viewBox', f(r.x) + ' ' + f(r.y) + ' ' + f(r.w) + ' ' + f(r.h));
    }
    this.items.forEach(function (it) {
      var lp = it.dur ? clamp((t - it.start) / it.dur, 0, 1) : (t >= it.start ? 1 : 0);
      var textFirst = it.o.textFirst, share = it.share;
      var ps = textFirst ? clamp((lp - (1 - share)) / share, 0, 1) : clamp(lp / (share || 1), 0, 1);
      var pt = textFirst ? clamp(lp / (1 - share || 1), 0, 1) : clamp((lp - share) / (1 - share || 1), 0, 1);
      if (!it.texts.length) ps = lp;
      if (!it.strokes.length) pt = lp;
      // boneco: recalcula o traço do quadro
      if (it.stick) {
        var cur = stickStrokes(it.stick, t);
        it.els.forEach(function (e, k) { if (cur[k] && cur[k].d !== e.curD) { e.p.setAttribute('d', cur[k].d); if (e.mp) e.mp.setAttribute('d', cur[k].d); e.curD = cur[k].d; } });
      }
      // traços em sequência, cada um na proporção do seu comprimento
      var acc = 0, total = it.L || 1;
      it.els.forEach(function (e) {
        var a = acc / total, b = (acc + e.len) / total; acc += e.len;
        var p = b > a ? clamp((ps - a) / (b - a), 0, 1) : (ps >= b ? 1 : 0);
        p = ease(p);
        if (p === e.last && !it.stick) return;
        e.last = p;
        var target = e.mp || e.p, L = e.len + 2;
        if (p <= 0) { e.p.style.visibility = 'hidden'; }
        else {
          e.p.style.visibility = '';
          if (p >= 1) { target.removeAttribute('stroke-dasharray'); target.removeAttribute('stroke-dashoffset'); if (e.mp) e.p.setAttribute('stroke-dasharray', typeof e.s.dash === 'string' ? e.s.dash : '8 9'); }
          else { target.setAttribute('stroke-dasharray', L + ' ' + L); target.setAttribute('stroke-dashoffset', f(L * (1 - p))); }
        }
        if (e.s.fill) e.p.setAttribute('fill-opacity', clamp((p - 0.7) / 0.3, 0, 1));
      });
      // texto escrito da esquerda para a direita, linha a linha
      var tacc = 0, ttot = it.chars || 1;
      it.tels.forEach(function (e) {
        var a = tacc / ttot, b = (tacc + e.n) / ttot; tacc += e.n;
        var p = b > a ? clamp((pt - a) / (b - a), 0, 1) : (pt >= b ? 1 : 0);
        if (p === e.last) return; e.last = p;
        e.r.setAttribute('width', p >= 1 ? 1.16 : f(p * 1.16 * 1000) / 1000);
        e.t.style.visibility = p <= 0 ? 'hidden' : '';
      });
    });
  };
  B.end = function () { return this.duration; };
  B.finish = function () { this.seek(1e6); return this; };
  // intervalos em que há traço sendo feito (para o som de lápis)
  B.drawIntervals = function () {
    var iv = this.items.filter(function (i) { return i.dur > 0.05 && !i.o.silent; }).map(function (i) { return [i.start, i.start + i.dur]; }).sort(function (a, b) { return a[0] - b[0]; });
    var out = [];
    iv.forEach(function (x) { var l = out[out.length - 1]; if (l && x[0] <= l[1] + 0.05) l[1] = Math.max(l[1], x[1]); else out.push(x.slice()); });
    return out;
  };

  // ---------- reprodução na página (tempo real; não use no render) ----------
  function play(board, opts) {
    opts = opts || {};
    var reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || opts.static) { board.seek(1e6); return; }
    var raf = null, t0 = null, rate = opts.rate || 1;
    function frame(ts) { if (t0 == null) t0 = ts; var t = (ts - t0) / 1000 * rate; board.seek(t); if (t < board.duration + 0.1) raf = requestAnimationFrame(frame); }
    function start() { if (raf) cancelAnimationFrame(raf); t0 = null; board.seek(0); raf = requestAnimationFrame(frame); }
    if (opts.onView && typeof IntersectionObserver !== 'undefined') {
      var done = false;
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !done) { done = true; start(); io.disconnect(); } }); }, { threshold: 0.25 });
      io.observe(board.svg);
    } else start();
    return { replay: start };
  }

  // ---------- legenda palavra por palavra ----------
  // cues: [{t, d, text, words?:[t...]}]; mostra uma frase por vez e acende a palavra falada
  function Captions(elm, cues, opts) {
    this.el = elm; this.cues = cues; this.o = opts || {}; this.cur = -1;
  }
  Captions.prototype.seek = function (t) {
    var idx = -1;
    for (var i = 0; i < this.cues.length; i++) if (t >= this.cues[i].t && t < this.cues[i].t + this.cues[i].d) idx = i;
    if (idx !== this.cur) {
      this.cur = idx; this.el.innerHTML = '';
      if (idx >= 0) {
        var c = this.cues[idx], ws = c.text.split(/\s+/), self = this;
        c._spans = ws.map(function (w) { var s = document.createElement('span'); s.textContent = w + ' '; self.el.appendChild(s); return s; });
        c._times = c.words || ws.map(function (_, k) { return c.t + (c.d * 0.85) * k / ws.length; });
      }
    }
    if (idx >= 0) { var cc = this.cues[idx]; cc._spans.forEach(function (s, k) { s.className = t >= cc._times[k] ? 'on' : ''; }); }
  };

  // ---------- adaptador HyperFrames / GSAP ----------
  // Usa um setter, que o GSAP chama a cada quadro mesmo quando o seek suprime callbacks.
  function gsapDrive(tl, seekables, start, dur) {
    var proxy = {}, v = 0;
    Object.defineProperty(proxy, 't', { get: function () { return v; }, set: function (x) { v = x; seekables.forEach(function (s) { s.seek(x); }); } });
    tl.fromTo(proxy, { t: 0 }, { t: dur, duration: dur, ease: 'none' }, start || 0);
    return proxy;
  }

  function ready() {
    if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
    return Promise.all([document.fonts.load('20px "Patrick Hand"'), document.fonts.ready]).then(function () { });
  }

  var api = { Board: Board, G: G, POSES: POSES, FACES: FACES, TOKENS: TOKENS, THEMES: THEMES, measure: measure, play: play, Captions: Captions, gsapDrive: gsapDrive, ready: ready, hash: hash, version: '0.1.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Traco = api;
})(typeof window !== 'undefined' ? window : this);
