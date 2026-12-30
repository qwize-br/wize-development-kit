/* quadro.js · navegação do quadro branco: arrastar, zoom, lista lateral, setas, "ver tudo".
   Mouse, trackpad (pinça com ctrl/⌘ + rolagem), teclado e toque (um dedo move, dois dedos dão zoom).
   Parâmetros da URL: ?f=N abre no quadro N; ?estatico mostra todos os desenhos prontos, sem animar. */
(function () {
  'use strict';
  var T = window.Traco, M = T.moldes, q = new URLSearchParams(location.search);
  var players = window.__players = {};
  var MIN = 0.05, MAX = 2.5, MAXFIT = 1.6;

  // ---------- desenhos ----------
  function show(id, boards) {
    var ps = boards.map(function (b) { return T.play(b, { onView: !q.has('estatico'), static: q.has('estatico') }); });
    players[id] = { replay: function () { ps.forEach(function (p) { if (p) p.replay(); }); } };
  }
  var desenhos = window.__desenhos || [];
  function montar() {
    var porQuadro = {};
    desenhos.forEach(function (d) {
      var b = new T.Board(1160, d.altura), svg = document.getElementById(d.id);
      try { d.fn(b, T, M); } catch (e) { console.error('Desenho "' + d.id + '": ' + e.message); }
      b.mount(svg);
      (porQuadro[d.quadro] = porQuadro[d.quadro] || []).push(b);
    });
    Object.keys(porQuadro).forEach(function (id) { show(id, porQuadro[id]); });
  }

  // ---------- câmera ----------
  var st = document.getElementById('stage'), w = document.getElementById('world');
  var x = 0, y = 0, k = 0.3, cur = -1;
  var fr = [].slice.call(document.querySelectorAll('.frame'));
  var links = [].slice.call(document.querySelectorAll('#nav a[data-go]'));
  var pos = document.getElementById('pos');

  function ap(anim) { w.style.transition = anim ? 'transform .45s ease' : 'none'; w.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')'; }
  function medida(e) { var l = 0, t = 0, o = e; while (o && o !== w) { l += o.offsetLeft; t += o.offsetTop; o = o.offsetParent; } return { l: l, t: t, w: e.offsetWidth, h: e.offsetHeight }; }
  function ajustar(p, anim) {
    var W = st.clientWidth, H = st.clientHeight, m = 40;
    k = Math.min((W - 2 * m) / p.w, (H - 2 * m) / p.h, MAXFIT);
    x = (W - p.w * k) / 2 - p.l * k; y = Math.max(m, (H - p.h * k) / 2) - p.t * k;
    ap(anim);
  }
  function marcar(i) {
    fr.forEach(function (f, j) { f.classList.toggle('on', j === i); });
    links.forEach(function (a, j) { a.classList.toggle('on', j === i); });
    if (pos) pos.textContent = i < 0 ? fr.length + ' ' + (pos.getAttribute('data-q') || 'quadros') : (i + 1) + ' / ' + fr.length;
  }
  function lembrar(i) {
    try { var u = new URL(location.href); if (i < 0) u.searchParams.delete('f'); else u.searchParams.set('f', i + 1); history.replaceState(null, '', u); } catch (e) { /* file:// restrito: ignora */ }
  }
  function ir(i, anim) {
    if (!fr.length) return;
    cur = (i + fr.length) % fr.length; marcar(cur); ajustar(medida(fr[cur]), anim !== false); lembrar(cur);
    links[cur].scrollIntoView({ block: 'nearest' }); document.body.classList.remove('lista-aberta');
  }
  function tudo(anim) { cur = -1; marcar(-1); ajustar({ l: 0, t: 0, w: w.offsetWidth, h: w.offsetHeight }, anim !== false); lembrar(-1); }
  function zoom(f, cx, cy, anim) {
    var r = st.getBoundingClientRect(), mx = cx == null ? st.clientWidth / 2 : cx - r.left, my = cy == null ? st.clientHeight / 2 : cy - r.top;
    var nk = Math.min(MAX, Math.max(MIN, k * f)); x = mx - (mx - x) * nk / k; y = my - (my - y) * nk / k; k = nk; ap(anim);
  }
  window.__quadro = { ir: ir, tudo: tudo, zoom: zoom, estado: function () { return { x: x, y: y, k: k, atual: cur, total: fr.length }; } };

  // ---------- lista, botões ----------
  links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); ir(i); }); });
  fr.forEach(function (f, i) { f.addEventListener('dblclick', function () { ir(i); }); });
  function on(id, fn) { var b = document.getElementById(id); if (b) b.addEventListener('click', fn); }
  on('zi', function () { zoom(1.3, null, null, true); }); on('zo', function () { zoom(1 / 1.3, null, null, true); });
  on('za', function () { tudo(true); });
  on('nx', function () { ir(cur < 0 ? 0 : cur + 1); }); on('pv', function () { ir(cur < 0 ? fr.length - 1 : cur - 1); });
  on('lista', function () { document.body.classList.toggle('lista-aberta'); });
  document.querySelectorAll('[data-replay]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); var p = players[b.getAttribute('data-replay')]; if (p) p.replay(); });
  });

  // ---------- rolagem e pinça do trackpad ----------
  st.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY, false);
    else { x -= e.deltaX; y -= e.deltaY; ap(false); }
  }, { passive: false });

  // ---------- arrastar e pinça (mouse e toque) ----------
  var ptrs = {}, arr = null, pinca = null;
  function nPtr() { return Object.keys(ptrs).length; }
  st.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button, a')) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    try { st.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    if (nPtr() === 1) { arr = { x: e.clientX - x, y: e.clientY - y }; st.classList.add('drag'); }
    else if (nPtr() === 2) {
      var p = Object.keys(ptrs).map(function (id) { return ptrs[id]; });
      pinca = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, k: k }; arr = null;
    }
  });
  st.addEventListener('pointermove', function (e) {
    if (!ptrs[e.pointerId]) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (nPtr() === 2 && pinca) {
      var p = Object.keys(ptrs).map(function (id) { return ptrs[id]; });
      var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
      zoom(Math.min(MAX, Math.max(MIN, pinca.k * d / pinca.d)) / k, (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2, false);
    } else if (arr) { x = e.clientX - arr.x; y = e.clientY - arr.y; ap(false); }
  });
  function soltar(e) {
    delete ptrs[e.pointerId];
    if (nPtr() === 0) { arr = null; pinca = null; st.classList.remove('drag'); }
    else if (nPtr() === 1) { var id = Object.keys(ptrs)[0]; arr = { x: ptrs[id].x - x, y: ptrs[id].y - y }; pinca = null; }
  }
  st.addEventListener('pointerup', soltar); st.addEventListener('pointercancel', soltar);

  // ---------- teclado ----------
  window.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.key;
    if (t === 'ArrowRight' || t === 'ArrowDown' || t === ' ' || t === 'PageDown') { e.preventDefault(); ir(cur < 0 ? 0 : cur + 1); }
    else if (t === 'ArrowLeft' || t === 'ArrowUp' || t === 'PageUp') { e.preventDefault(); ir(cur < 0 ? fr.length - 1 : cur - 1); }
    else if (t === 'Home') { ir(0); } else if (t === 'End') { ir(fr.length - 1); }
    else if (t === '0' || t === 'Escape') { tudo(true); }
    else if (t === '+' || t === '=') { zoom(1.3, null, null, true); } else if (t === '-') { zoom(1 / 1.3, null, null, true); }
  });
  window.addEventListener('resize', function () { if (cur < 0) tudo(false); else ir(cur, false); });

  // ---------- partida ----------
  T.ready().then(function () {
    montar();
    setTimeout(function () {
      var f = parseInt(q.get('f'), 10);
      if (f >= 1 && f <= fr.length) ir(f - 1, false); else tudo(false);
      document.documentElement.setAttribute('data-quadro', 'pronto');
    }, 60);
  });
})();
