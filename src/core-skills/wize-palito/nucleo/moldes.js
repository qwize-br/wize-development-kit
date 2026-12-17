/*!
 * moldes.js · moldes de layout para traco.js · v0.1.0
 * Trilho de etapas, matriz de estado, passo a passo, antes e depois, cartões, legenda de cores.
 * Cada molde só chama primitivas do Board; nada aqui conhece projeto ou cliente.
 */
(function (root) {
  'use strict';
  var T = root.Traco || (typeof require !== 'undefined' ? require('./traco.js') : null);
  var EST = {
    ok: { cor: 'ok', carimbo: 'PRONTO' }, pronto: { cor: 'ok', carimbo: 'PRONTO' },
    wip: { cor: 'wip', carimbo: 'EM OBRA' }, obra: { cor: 'wip', carimbo: 'EM OBRA' },
    you: { cor: 'you', carimbo: 'FALTA VOCÊ' }, voce: { cor: 'you', carimbo: 'FALTA VOCÊ' },
    off: { cor: 'muted', carimbo: 'NÃO COMEÇOU' }
  };
  function est(e) { return EST[e] || { cor: e || 'ink', carimbo: '' }; }

  // Trilho: caixas em sequência com seta, carimbo de estado embaixo e nota curta.
  // etapas: [{ titulo: 'A\nB' | ['A','B'], estado: 'ok'|'wip'|'you'|'off', carimbo?, nota? }]
  function trilho(b, x, y, w, etapas, o) {
    o = o || {};
    var n = etapas.length, gap = o.gap || 38, bw = (w - gap * (n - 1)) / n, bh = o.bh || 84, size = o.size || 18;
    etapas.forEach(function (e, i) {
      var bx = x + i * (bw + gap), s = est(e.estado), cx = bx + bw / 2;
      b.box(bx, y, bw, bh, { label: e.titulo, size: size, dash: e.estado === 'off' });
      if (i < n - 1) b.arrow(bx + bw + 5, y + bh / 2, bx + bw + gap - 5, y + bh / 2);
      if (e.estado) b.stamp(cx, y + bh + 44, e.carimbo || s.carimbo, { color: s.cor, size: size, w: Math.min(bw - 4, T.measure(e.carimbo || s.carimbo, size) + 40) });
      if (e.nota) b.text(cx, y + bh + 96, e.nota, { size: o.nsize || 14, color: o.notaCor });
    });
    return { h: bh + 110 };
  }
  // Trilho vertical (bom para 9:16): caixa à esquerda, carimbo à direita.
  function trilhoVertical(b, x, y, w, etapas, o) {
    o = o || {};
    var n = etapas.length, gap = o.gap || 46, bh = o.bh || 96, bw = o.bw || w * 0.55, size = o.size || 30;
    etapas.forEach(function (e, i) {
      var by = y + i * (bh + gap), s = est(e.estado);
      b.box(x, by, bw, bh, { label: e.titulo, size: size, dash: e.estado === 'off' });
      if (i < n - 1) b.arrow(x + bw / 2, by + bh + 5, x + bw / 2, by + bh + gap - 5);
      var cs = e.carimbo || s.carimbo;
      if (e.estado) b.stamp(x + bw + (w - bw) / 2, by + bh / 2, cs, { color: s.cor, size: size * 0.9, w: Math.min(w - bw - 24, T.measure(cs, size * 0.9) + 44) });
    });
    return { h: n * (bh + gap) - gap };
  }

  // Matriz de estado: linhas = partes, colunas = etapas.
  // celulas: 'ok' (check verde) | 'you' (VOCÊ em vermelho) | '-' (ainda não) | texto livre (laranja)
  function matriz(b, x, y, w, colunas, linhas, o) {
    o = o || {};
    var lw = o.lw || w * 0.36, nc = colunas.length, cw = (w - lw) / nc, hh = o.hh || 62, rh = o.rh || 64, x0 = x + lw;
    b.together(function () {
      colunas.forEach(function (c, i) { b.text(x0 + i * cw + cw / 2, y + hh / 2 + 6 - (Array.isArray(c) ? 9 : 0), c, { size: o.hsize || 16 }); });
    });
    b.line(x, y + hh, x + w, y + hh);
    var yb = y + hh + linhas.length * rh;
    b.together(function () { for (var i = 0; i < nc; i++) b.line(x0 + i * cw, y + 6, x0 + i * cw, yb, { sw: 2 }); });
    linhas.forEach(function (l, r) {
      var ry = y + hh + r * rh;
      b.text(x + 10, ry + rh / 2 + (l.nota ? -2 : 6), l.titulo, { size: o.size || 18, anchor: 'start' });
      if (l.nota) b.text(x + 10, ry + rh / 2 + 20, l.nota, { size: 13, anchor: 'start', color: 'muted' });
      b.together(function () {
        l.celulas.forEach(function (c, i) {
          var cx = x0 + i * cw + cw / 2, cy = ry + rh / 2;
          if (c === 'ok') b.check(cx - 18, cy, 1);
          else if (c === 'you' || c === 'voce') { b.ellipse(cx, cy, Math.min(44, cw * 0.4), 20, { color: 'you' }); b.text(cx, cy + 6, 'VOCÊ', { size: 18, color: 'you' }); }
          else if (c === '-' || c == null) b.line(cx - 8, cy, cx + 8, cy, { sw: 2.5, color: 'muted' });
          else b.text(cx, cy + 5, c, { size: 15, color: 'wip' });
        });
      });
      b.line(x, ry + rh, x + w, ry + rh, { sw: 2 });
    });
    return { h: yb - y };
  }

  // Passo a passo: número no círculo, desenho, título e legenda curta.
  // passos: [{ titulo, texto, icone?: nome de ícone, desenho?: fn(b, cx, cy, tamanho) }]
  function passoAPasso(b, x, y, w, passos, o) {
    o = o || {};
    var n = passos.length, vertical = !!o.vertical;
    if (!vertical) {
      var cw = w / n, isz = o.icone || 80;
      passos.forEach(function (p, i) {
        var cx = x + cw * i + cw / 2;
        b.circle(cx, y + 26, 24, { label: String(i + 1), size: 26 });
        if (p.desenho) p.desenho(b, cx, y + 70 + isz / 2, isz); else if (p.icone) b.icon(p.icone, cx, y + 70 + isz / 2, isz);
        b.text(cx, y + 110 + isz, p.titulo, { size: o.size || 21 });
        if (p.texto) b.text(cx, y + 136 + isz + (Array.isArray(p.titulo) ? 22 : 0), p.texto, { size: o.tsize || 15, color: o.textoCor });
        if (i < n - 1) b.arrow(cx + 34, y + 26, cx + cw - 34, y + 26, { bend: -10 });
      });
      return { h: 160 + isz };
    }
    var rh = o.rh || 250, isz2 = o.icone || 120;
    passos.forEach(function (p, i) {
      var ry = y + i * rh;
      b.circle(x + 34, ry + 34, 32, { label: String(i + 1), size: 36 });
      if (p.desenho) p.desenho(b, x + 120 + isz2 / 2, ry + isz2 / 2, isz2); else if (p.icone) b.icon(p.icone, x + 120 + isz2 / 2, ry + isz2 / 2, isz2);
      b.text(x + 150 + isz2, ry + 40, p.titulo, { size: o.size || 40, anchor: 'start' });
      if (p.texto) b.text(x + 150 + isz2, ry + 86, p.texto, { size: o.tsize || 28, anchor: 'start', color: o.textoCor });
      if (i < n - 1) b.arrow(x + 34, ry + 74, x + 34, ry + rh - 8);
    });
    return { h: n * rh };
  }

  // Antes e depois: dois quadros com título; o conteúdo vem de funções.
  // lado: { titulo, desenho: fn(b, x, y, w, h), nota? }
  function antesDepois(b, x, y, w, h, antes, depois, o) {
    o = o || {};
    var vertical = !!o.vertical, gap = o.gap || 90, pw, ph, p2x, p2y;
    if (vertical) { pw = w; ph = (h - gap) / 2; p2x = x; p2y = y + ph + gap; }
    else { pw = (w - gap) / 2; ph = h; p2x = x + pw + gap; p2y = y; }
    var ts = o.size || 26;
    function lado(L, lx, ly, cor) {
      b.box(lx, ly, pw, ph, { r: 14 });
      b.title(lx + pw / 2, ly + ts + 14, L.titulo, { size: ts, color: cor });
      L.desenho(b, lx + 16, ly + ts + 40, pw - 32, ph - ts - 56 - (L.nota ? ts : 0));
      if (L.nota) b.text(lx + pw / 2, ly + ph - 18, L.nota, { size: ts * 0.7, color: 'muted' });
    }
    lado(antes, x, y, o.corAntes || 'muted');
    if (vertical) b.arrow(x + w / 2, y + ph + 12, x + w / 2, p2y - 12, { sw: 4 });
    else b.arrow(x + pw + 14, y + ph / 2, p2x - 14, y + ph / 2, { sw: 4 });
    lado(depois, p2x, p2y, o.corDepois || 'ok');
    return { h: h };
  }

  // Legenda de cores desenhada: [{ cor: 'ok', texto: 'pronto' }]
  function legenda(b, x, y, itens, o) {
    o = o || {}; var cx = x, size = o.size || 16;
    b.together(function () {
      itens.forEach(function (it) {
        b.line(cx, y - size * 0.3, cx + 26, y - size * 0.3, { color: it.cor, sw: 5 });
        b.text(cx + 34, y, it.texto, { size: size, anchor: 'start', color: it.cor });
        cx += 34 + T.measure(it.texto, size) + 30;
      });
    });
    return { w: cx - x };
  }

  // Cartões em linha: caixa com número no canto, título, ícone e nota embaixo.
  // itens: [{ n, titulo, texto, icone, estado: 'ok'|'wip'|'you' }]; o = { bh, size, tsize, setas }
  function cartoes(b, x, y, w, itens, o) {
    o = o || {};
    var n = itens.length, cw = w / n, bh = o.bh || 150;
    itens.forEach(function (p, i) {
      var cx = x + cw * i + cw / 2, bx = cx - cw / 2 + 10, bw = cw - 20;
      var cor = p.estado === 'you' ? 'you' : (p.estado === 'wip' ? 'wip' : (p.estado === 'ok' ? 'ok' : 'ink'));
      b.box(bx, y, bw, bh, { r: 14, color: cor, sw: p.estado === 'you' ? 4 : 3 });
      b.circle(bx + 28, y + 28, 17, { label: String(p.n != null ? p.n : i + 1), size: 18, color: cor });
      b.text(cx, y + 40 + (o.titulo_y || 0), p.titulo, { size: o.size || 21, color: cor });
      if (p.icone) b.icon(p.icone, cx, y + bh - 42, 44);
      if (p.texto) b.text(cx, y + bh + 30, p.texto, { size: o.tsize || 15, color: 'muted' });
      if (o.setas !== false && i < n - 1) b.arrow(bx + bw + 2, y + bh / 2, bx + bw + 18, y + bh / 2);
    });
    return { h: bh + 60 };
  }

  T.moldes = { trilho: trilho, trilhoVertical: trilhoVertical, matriz: matriz, passoAPasso: passoAPasso, antesDepois: antesDepois, legenda: legenda, cartoes: cartoes, ESTADOS: EST };
})(typeof window !== 'undefined' ? window : this);
