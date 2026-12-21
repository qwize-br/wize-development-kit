#!/usr/bin/env node
// conferir.mjs · abre o quadro num Chrome sem cabeça, testa a navegação de verdade e tira as capturas.
// Testa: lista lateral (clique), setas, ver tudo, zoom (teclado, botões e pinça do trackpad), arrastar com o mouse,
// toque (um dedo move, dois dedos dão zoom) e erros de console. Falha (código 1) se algo não responder.
//
// Uso: node conferir.mjs <quadro.html> [--pasta capturas] [--quadros 1,4] [--w 1440] [--h 900] [--motor <pasta wize-palito>]
// Gera: visao-geral.png, quadro-<N>.png (um por quadro pedido; padrão: o primeiro e o último) e relatorio.json.
// Precisa de Node 22+ e Chrome/Chromium/Edge (ou CHROME=/caminho).
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const src = a.find((x, i) => !x.startsWith('--') && !/^--(pasta|quadros|w|h|motor)$/.test(a[i - 1] || ''));
if (!src) { console.error('uso: node conferir.mjs <quadro.html> [--pasta capturas] [--quadros 1,4]'); process.exit(1); }

const motor = [opt('motor'), process.env.WIZE_PALITO, resolve(aqui, '..', '..', 'wize-palito')].filter(Boolean).find((c) => existsSync(join(c, 'scripts', 'cdp.mjs')));
if (!motor) { console.error('Não achei a skill wize-palito (precisa do scripts/cdp.mjs). Use --motor <pasta> ou WIZE_PALITO.'); process.exit(1); }
const { launch, fileUrl } = await import(pathToFileURL(join(motor, 'scripts', 'cdp.mjs')).href);

const pasta = resolve(opt('pasta', 'capturas')); mkdirSync(pasta, { recursive: true });
const W = +opt('w', 1440), H = +opt('h', 900);
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const resultados = [];
const confere = (nome, ok, detalhe = '') => { resultados.push({ nome, ok: !!ok, detalhe }); console.log(`${ok ? '✔' : '✖'} ${nome}${detalhe ? ' · ' + detalhe : ''}`); };

const b = await launch({ width: W, height: H });
const estado = () => b.eval('window.__quadro.estado()');
const tecla = async (key, code = key) => {
  const base = { key, code, windowsVirtualKeyCode: key.length === 1 ? key.toUpperCase().charCodeAt(0) : ({ ArrowRight: 39, ArrowLeft: 37, Escape: 27 }[key] || 0) };
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', text: key.length === 1 ? key : undefined, ...base });
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  await dorme(650);
};
try {
  await b.goto(fileUrl(src));
  await b.eval('document.fonts.ready.then(()=>true)');
  await b.eval(`new Promise((ok,no)=>{var t=Date.now();(function w(){document.documentElement.getAttribute('data-quadro')==='pronto'?ok(true):Date.now()-t>8000?no(new Error('o quadro não ficou pronto em 8 s')):setTimeout(w,50)})()})`);
  const e0 = await estado();
  const total = e0.total;
  confere('quadro abre e conta os quadros', total > 0, `${total} quadros`);
  confere('abre mostrando tudo (visão geral)', e0.atual === -1 && e0.k < 1, `zoom ${e0.k.toFixed(2)}`);

  await dorme(1500); // dá um tempo para a animação começar (erros aparecem aqui)

  // clique na lista lateral
  const alvo = Math.min(3, total);
  await b.eval(`document.querySelectorAll('#nav a[data-go]')[${alvo - 1}].click()`); await dorme(700);
  let e = await estado();
  confere(`clique na lista abre o quadro ${alvo}`, e.atual === alvo - 1 && e.k > e0.k, `zoom ${e.k.toFixed(2)}`);
  confere('o link da lista fica marcado', await b.eval(`document.querySelectorAll('#nav a.on').length === 1 && document.querySelectorAll('.frame.on').length === 1`));

  // setas
  await tecla('ArrowRight'); e = await estado();
  confere('seta → vai ao próximo quadro', e.atual === (alvo % total), `atual ${e.atual + 1}`);
  await tecla('ArrowLeft'); e = await estado();
  confere('seta ← volta ao quadro anterior', e.atual === alvo - 1, `atual ${e.atual + 1}`);

  // botões
  await b.eval(`document.getElementById('nx').click()`); await dorme(650); e = await estado();
  confere('botão "próximo" avança', e.atual === (alvo % total));
  await b.eval(`document.getElementById('pv').click()`); await dorme(650); e = await estado();
  confere('botão "anterior" volta', e.atual === alvo - 1);

  // zoom
  const k1 = (await estado()).k;
  await tecla('+'); const k2 = (await estado()).k;
  confere('tecla + aproxima', k2 > k1, `${k1.toFixed(2)} → ${k2.toFixed(2)}`);
  await tecla('-'); await tecla('-'); const k3 = (await estado()).k;
  confere('tecla − afasta', k3 < k2, `${k2.toFixed(2)} → ${k3.toFixed(2)}`);
  await b.eval(`document.getElementById('zi').click()`); await dorme(650); const k4 = (await estado()).k;
  confere('botão + aproxima', k4 > k3);
  await b.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 800, y: 450, deltaX: 0, deltaY: -120, modifiers: 2 }); await dorme(200);
  const k5 = (await estado()).k;
  confere('pinça do trackpad (ctrl + rolagem) dá zoom', k5 > k4, `${k4.toFixed(2)} → ${k5.toFixed(2)}`);
  const antes = await estado();
  await b.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 800, y: 450, deltaX: 40, deltaY: 60 }); await dorme(200);
  const dep = await estado();
  confere('rolagem do trackpad move o quadro', dep.x < antes.x && dep.y < antes.y);

  // arrastar com o mouse
  const p0 = await estado();
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 700, y: 400, button: 'left', clickCount: 1 });
  for (let i = 1; i <= 6; i++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 700 + i * 20, y: 400 + i * 10, button: 'left', buttons: 1 });
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 820, y: 460, button: 'left', clickCount: 1 });
  const p1 = await estado();
  confere('arrastar com o mouse move o quadro', Math.abs(p1.x - p0.x - 120) < 2 && Math.abs(p1.y - p0.y - 60) < 2, `Δx ${(p1.x - p0.x).toFixed(0)}, Δy ${(p1.y - p0.y).toFixed(0)}`);

  // toque
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  const t0 = await estado();
  const toque = (type, pts) => b.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  await toque('touchStart', [[700, 400]]);
  for (let i = 1; i <= 5; i++) await toque('touchMove', [[700 - i * 20, 400]]);
  await toque('touchEnd', []);
  const t1 = await estado();
  confere('toque: um dedo arrasta', t1.x < t0.x - 60, `Δx ${(t1.x - t0.x).toFixed(0)}`);
  await tecla('0');
  const t1b = await estado();
  await toque('touchStart', [[600, 400], [800, 400]]);
  for (let i = 1; i <= 5; i++) await toque('touchMove', [[600 - i * 20, 400], [800 + i * 20, 400]]);
  await toque('touchEnd', []);
  const t2 = await estado();
  confere('toque: dois dedos dão zoom', t2.k > t1b.k * 1.2, `${t1b.k.toFixed(2)} → ${t2.k.toFixed(2)}`);
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: false });

  // ver tudo
  await tecla('0'); e = await estado();
  confere('tecla 0 mostra tudo', e.atual === -1 && Math.abs(e.k - e0.k) < 0.02, `zoom ${e.k.toFixed(2)}`);
  await b.eval(`document.querySelectorAll('#nav a[data-go]')[0].click()`); await dorme(500);
  await b.eval(`document.getElementById('za').click()`); await dorme(650); e = await estado();
  confere('botão "ver tudo" mostra tudo', e.atual === -1);

  // capturas (desenhos já prontos, ?estatico): visão geral e os quadros pedidos
  await b.goto(fileUrl(src) + '?estatico'); await dorme(1200);
  writeFileSync(join(pasta, 'visao-geral.png'), await b.shot());
  const pedidos = (opt('quadros') ? opt('quadros').split(',').map(Number) : [1, total]).filter((n, i, v) => n >= 1 && n <= total && v.indexOf(n) === i);
  for (const n of pedidos) {
    await b.goto(fileUrl(src) + '?estatico&f=' + n); await dorme(1200);
    writeFileSync(join(pasta, `quadro-${n}.png`), await b.shot());
  }
  // ?f=N abre direto no quadro
  await b.goto(fileUrl(src) + '?f=' + total); await b.eval(`new Promise(r=>setTimeout(r,500))`);
  e = await estado();
  confere('?f=N abre direto no quadro', e.atual === total - 1, `atual ${e.atual + 1}`);
  // ?estatico: desenhos prontos de cara
  await b.goto(fileUrl(src) + '?estatico'); await b.eval(`new Promise(r=>setTimeout(r,500))`);
  confere('?estatico desenha tudo sem animar', await b.eval(`document.querySelectorAll('.frame svg.sk').length === 0 || document.querySelector('.frame svg.sk').children.length > 2`));

  confere('console sem erro', b.logs.length === 0, b.logs.join(' | '));
} catch (err) {
  confere('execução sem exceção', false, err.message);
} finally { await b.close(); }

writeFileSync(join(pasta, 'relatorio.json'), JSON.stringify(resultados, null, 2));
const falhas = resultados.filter((r) => !r.ok);
console.log(`\n${resultados.length - falhas.length}/${resultados.length} conferências ok · capturas em ${pasta}`);
console.log('Agora ABRA as capturas e procure texto fora da caixa ou sobreposto antes de dizer que está pronto.');
process.exit(falhas.length ? 1 : 0);
