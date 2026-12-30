#!/usr/bin/env node
// construir.mjs · gera o quadro branco (e, se pedido, a página de entrada) num HTML de um arquivo só.
// CSS, fonte, motor do palito, desenhos e navegação ficam dentro do arquivo: abre sem internet.
//
// Uso:
//   node construir.mjs <quadro.json> [--saida quadro.html] [--entrada index.html] [--motor <pasta wize-palito>]
//
// Sem dependência de pacote. Node 20 ou mais novo. O formato do JSON está em references/formato.md.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join, relative, basename, extname, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..');

// ---------- argumentos ----------
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const arquivoJson = args.find((a, i) => !a.startsWith('--') && !/^--(saida|entrada|motor)$/.test(args[i - 1] || ''));
if (!arquivoJson || args.includes('--ajuda')) {
  console.error('uso: node construir.mjs <quadro.json> [--saida quadro.html] [--entrada index.html] [--motor <pasta wize-palito>]');
  process.exit(arquivoJson ? 0 : 1);
}

const erros = [], avisos = [];
const erro = (m) => erros.push(m), aviso = (m) => avisos.push(m);
const base = dirname(resolve(arquivoJson));
const rel = (p) => (isAbsolute(p) ? p : resolve(base, p));

let cfg;
try { cfg = JSON.parse(readFileSync(resolve(arquivoJson), 'utf8')); }
catch (e) { console.error(`Não consegui ler ${arquivoJson}: ${e.message}`); process.exit(1); }

// ---------- motor do palito (dono: a skill wize-palito) ----------
function achaMotor() {
  const candidatos = [opt('motor'), process.env.WIZE_PALITO, resolve(raiz, '..', 'wize-palito')].filter(Boolean);
  for (const c of candidatos) if (existsSync(join(c, 'nucleo', 'traco.js')) && existsSync(join(c, 'assets', 'PatrickHand-Regular.ttf'))) return resolve(c);
  console.error('Não achei o motor do palito (a skill wize-palito). Procurei em:\n  ' + candidatos.join('\n  ') + '\nUse --motor <pasta da wize-palito> ou a variável WIZE_PALITO.');
  process.exit(1);
}
const motor = achaMotor();
const le = (p) => readFileSync(p, 'utf8');
const b64 = (p) => readFileSync(p).toString('base64');

// ---------- utilidades ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const noScript = (s) => s.replace(/<\/(script)/gi, '<\\/$1');
const num = (n) => String(n).padStart(2, '0');
const PALETA = ['#a9b8a6', '#d9c8ff', '#bfe3ff', '#ffd9b8', '#c9efc7', '#ffc9d6'];
const TEXTOS = {
  lista: 'lista', anterior: '← anterior', proximo: 'próximo →', verTudo: 'ver tudo', redesenhar: 'redesenhar', quadros: 'quadros',
  dica: 'arraste para mover · pinça ou ⌘ + rolagem para zoom · setas ← → trocam de quadro · 0 mostra tudo',
  ok: 'pronto', wip: 'em obra', you: 'depende de você'
};
const textos = { ...TEXTOS, ...(cfg.textos || {}) };
const idioma = cfg.idioma || 'pt-BR';
// rótulo em texto no topo da lateral e da entrada; "marca": "" tira. Sem logotipo no kit.
const marca = cfg.marca ?? 'VCS® · Vibe Coding Society';

if (!cfg.titulo) erro('Falta "titulo" no topo do JSON.');
if (!Array.isArray(cfg.faixas) || !cfg.faixas.length) erro('Falta "faixas" (lista com ao menos uma faixa).');

// ---------- tema ----------
const CORES = ['fundo', 'cartao', 'elevado', 'tinta', 'tinta-2', 'suave', 'grade', 'linha', 'lateral', 'lateral-texto', 'lateral-suave', 'superficie', 'superficie-texto', 'superficie-suave'];
const FONTES = ['titulo', 'texto', 'mono'];
let fontesDoTema = new Set();
function carregaTema() {
  let t = cfg.tema || {}, dirTema = base;
  if (typeof t === 'string') {
    const p = rel(t);
    if (!existsSync(p)) { erro(`Tema não encontrado: ${t}`); return { css: '', fontes: '' }; }
    dirTema = dirname(p);
    if (extname(p) === '.css') return { css: le(p), fontes: '' };
    try { t = JSON.parse(le(p)); } catch (e) { erro(`Tema inválido (${t}): ${e.message}`); return { css: '', fontes: '' }; }
  }
  const relT = (p) => (isAbsolute(p) ? p : resolve(dirTema, p));
  const v = [];
  for (const [k, val] of Object.entries(t.cores || {})) {
    if (!CORES.includes(k)) aviso(`Tema: cor desconhecida "${k}" (use: ${CORES.join(', ')}).`); else v.push(`--marca-${k}:${val}`);
  }
  for (const [k, val] of Object.entries(t.fontes || {})) {
    if (!FONTES.includes(k)) aviso(`Tema: fonte desconhecida "${k}" (use: ${FONTES.join(', ')}).`); else v.push(`--marca-fonte-${k}:${val}`);
  }
  if (t.canto != null) v.push(`--marca-canto:${typeof t.canto === 'number' ? t.canto + 'px' : t.canto}`);
  if (t.grao != null) v.push(`--marca-grao:${t.grao}`);
  if (t.lateral_largura != null) v.push(`--wb-lateral-w:${typeof t.lateral_largura === 'number' ? t.lateral_largura + 'px' : t.lateral_largura}`);
  fontesDoTema = new Set(Object.keys(t.fontes || {}));
  for (const k of Object.keys(t)) if (!['cores', 'fontes', 'canto', 'grao', 'lateral_largura', 'arquivos_de_fonte', 'css'].includes(k)) aviso(`Tema: chave desconhecida "${k}".`);
  let fontes = '';
  for (const f of t.arquivos_de_fonte || []) {
    const p = relT(f.arquivo || '');
    if (!f.familia || !existsSync(p)) { erro(`Tema: fonte não encontrada (${f.arquivo}).`); continue; }
    const fmt = { '.ttf': ['truetype', 'font/ttf'], '.otf': ['opentype', 'font/otf'], '.woff': ['woff', 'font/woff'], '.woff2': ['woff2', 'font/woff2'] }[extname(p).toLowerCase()];
    if (!fmt) { erro(`Tema: formato de fonte não suportado (${f.arquivo}); use ttf, otf, woff ou woff2.`); continue; }
    fontes += `@font-face{font-family:"${f.familia}";src:url(data:${fmt[1]};base64,${b64(p)}) format("${fmt[0]}");font-weight:${f.peso || '400'};font-style:${f.estilo || 'normal'};font-display:block}\n`;
  }
  let css = v.length ? `:root{${v.join(';')}}\n` : '';
  if (t.css) { const p = relT(t.css); if (existsSync(p)) css += le(p); else erro(`Tema: CSS extra não encontrado (${t.css}).`); }
  return { css, fontes };
}
const tema = carregaTema();
const fontePalito = `@font-face{font-family:"Patrick Hand";src:url(data:font/ttf;base64,${b64(join(motor, 'assets', 'PatrickHand-Regular.ttf'))}) format("truetype");font-display:block}`;
// Tema padrão (VCS) vive no motor: nucleo/tema.css. As fontes da marca só entram no HTML se o tema do usuário não as trocou.
const FONTE_DA_MARCA = { 'Instrument Serif': 'titulo', 'Geist': 'texto', 'JetBrains Mono': 'mono' };
function temaDoMotor() {
  const dir = join(motor, 'nucleo');
  return le(join(dir, 'tema.css')).replace(/@font-face\s*\{[^}]*\}/g, (bloco) => {
    const fam = (bloco.match(/font-family:\s*"([^"]+)"/) || [])[1];
    if (FONTE_DA_MARCA[fam] && fontesDoTema.has(FONTE_DA_MARCA[fam])) return '';
    return bloco.replace(/url\("?([^")]+\.ttf)"?\)/g, (_, f) => `url(data:font/ttf;base64,${b64(resolve(dir, f))})`);
  });
}
const semFonte = (css) => css.replace(/@font-face\s*\{[^}]*\}/, '');
const cssTema = [fontePalito, semFonte(le(join(motor, 'nucleo', 'pagina.css'))), temaDoMotor(), tema.fontes, tema.css].join('\n');

// ---------- validação e leitura dos quadros ----------
const FORA_DA_REDE = /\bsrc\s*=\s*["']\s*(?:https?:)?\/\//i;
const FORA_DA_REDE_CSS = /url\(\s*["']?\s*(?:https?:)?\/\//i;
function leDesenho(arq, ctx) {
  const p = rel(arq);
  if (!existsSync(p)) { erro(`${ctx}: desenho não encontrado (${arq}).`); return null; }
  const src = le(p);
  try { new vm.Script('(function(module,exports){' + src + '\n})', { filename: arq }); }
  catch (e) { erro(`${ctx}: erro de sintaxe em ${arq}: ${e.message}`); return null; }
  if (!/module\.exports\s*=/.test(src)) { erro(`${ctx}: ${arq} precisa terminar com module.exports = function (b, T, M) { ... }.`); return null; }
  return src;
}

let n = 0;
const nav = [], mundo = [], desenhos = [], quadrosPorFaixa = [];
(cfg.faixas || []).forEach((faixa, fi) => {
  const ctxF = `Faixa ${fi + 1}`;
  if (!faixa.titulo) erro(`${ctxF}: falta "titulo".`);
  if (!Array.isArray(faixa.quadros) || !faixa.quadros.length) erro(`${ctxF} (${faixa.titulo || '?'}): falta "quadros".`);
  const cor = faixa.cor || PALETA[fi % PALETA.length];
  nav.push(`<div class="nt${faixa.cor ? ' cor' : ''}" style="--faixa:${esc(cor)}"><i></i>${esc(faixa.titulo)}${faixa.subtitulo ? `<small>${esc(faixa.subtitulo)}</small>` : ''}</div>`);
  let frames = '';
  const lista = [];
  (faixa.quadros || []).forEach((qd) => {
    n++;
    const id = 'F' + n, ctx = `Quadro ${n} (${qd.titulo || '?'})`;
    if (!qd.titulo) erro(`${ctx}: falta "titulo".`);
    if (qd.titulo && qd.titulo.length > 60) aviso(`${ctx}: título com mais de 60 caracteres; encurte.`);
    if (!qd.como_ler) aviso(`${ctx}: sem "como_ler". Toda explicação começa com a frase em negrito que diz por onde o olho começa.`);
    if (qd.como_ler && qd.como_ler.split(/\s+/).length > 30) aviso(`${ctx}: "como_ler" com mais de 30 palavras; deixe uma frase curta.`);
    lista.push({ n, titulo: qd.titulo || '' });
    nav.push(`<a href="#" data-go="${id}"><em>${n}</em>${esc(qd.titulo)}</a>`);

    // desenhos: string | {arquivo, altura} | lista dessas
    let ds = qd.desenho == null ? [] : (Array.isArray(qd.desenho) ? qd.desenho : [qd.desenho]);
    ds = ds.map((d) => (typeof d === 'string' ? { arquivo: d, altura: qd.altura } : d));
    let svgs = '';
    ds.forEach((d, di) => {
      const src = leDesenho(d.arquivo || '', ctx);
      if (!src) return;
      const sid = `${id}_d${di + 1}`, altura = +(d.altura || qd.altura || 360);
      if (!(altura >= 80 && altura <= 2400)) erro(`${ctx}: altura do desenho fora de 80 a 2400.`);
      desenhos.push(`{id:${JSON.stringify(sid)},quadro:${JSON.stringify(id)},altura:${altura},fn:(function(){var module={exports:{}},exports=module.exports;\n${noScript(src)}\n;return module.exports;})()}`);
      svgs += `<svg class="sk" id="${sid}" role="img" aria-label="${esc(d.descricao || qd.descricao || qd.titulo)}"></svg>`;
    });

    let livre = qd.html || '';
    if (qd.html_arquivo) { const p = rel(qd.html_arquivo); if (existsSync(p)) livre += le(p); else erro(`${ctx}: html_arquivo não encontrado (${qd.html_arquivo}).`); }
    if (FORA_DA_REDE.test(livre)) aviso(`${ctx}: o HTML livre carrega recurso da internet; o quadro não abriria offline.`);
    if (FORA_DA_REDE_CSS.test(livre)) aviso(`${ctx}: o HTML livre usa url() da internet; o quadro não abriria offline.`);
    if (!svgs && !livre) erro(`${ctx}: sem "desenho" nem "html".`);

    const read = qd.como_ler || qd.texto
      ? `<p class="read">${qd.como_ler ? `<b>${esc(qd.como_ler)}</b> ` : ''}${esc(qd.texto || '')}</p>` : '';
    const refaz = svgs ? `<button data-replay="${id}">${esc(textos.redesenhar)}</button>` : '';
    frames += `<article class="frame" id="${id}"><div class="ft"><em>${num(n)}</em>${esc(qd.titulo)}${refaz}</div><div class="fb">${read}${svgs}${livre ? `<div class="livre">${livre}</div>` : ''}${qd.nota ? `<p class="nota">${esc(qd.nota)}</p>` : ''}</div></article>`;
  });
  quadrosPorFaixa.push({ faixa, cor, lista });
  mundo.push(`<section class="row"><div class="rt${faixa.cor ? ' cor' : ''}" style="--faixa:${esc(cor)}"><u>${num(fi + 1)}</u><b>${esc(faixa.titulo)}</b>${faixa.subtitulo ? `<span>${esc(faixa.subtitulo)}</span>` : ''}</div><div class="frames">${frames}</div></section>`);
});

// ---------- página de entrada (menu) ----------
function paginaEntrada(saidaQuadro, saidaEntrada) {
  const e = cfg.entrada;
  const paraQuadro = (i) => `${esc(saidaQuadro)}?f=${i}`;
  const alvo = (a) => (/^quadro:\d+$/.test(a || '') ? paraQuadro(a.split(':')[1]) : esc(a || '#'));
  const d = e.destaque || {};
  const total = n;
  let passos = e.ordem;
  if (!passos) passos = quadrosPorFaixa.slice(0, 4).map((g, i) => ({ titulo: g.faixa.titulo, texto: g.faixa.subtitulo || '', alvo: `quadro:${g.lista[0]?.n || 1}` }));
  const rota = (Array.isArray(passos) ? { titulo: 'Ordem sugerida de leitura', passos } : passos);
  let secoes = e.secoes;
  if (!secoes) secoes = quadrosPorFaixa.map((g) => ({ titulo: g.faixa.titulo, texto: g.faixa.subtitulo || '', itens: g.lista.map((q) => ({ titulo: q.titulo, alvo: `quadro:${q.n}` })) }));
  const html = `<!doctype html>
<html lang="${esc(idioma)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(e.titulo || cfg.titulo)}</title>
<style>${cssTema}\n${le(join(raiz, 'nucleo', 'indice.css'))}</style></head><body><div class="wrap">
<header><div>${(e.marca ?? marca) ? `<div class="mono">${esc(e.marca ?? marca)}</div>` : ''}<h1>${esc(e.titulo || cfg.titulo)}</h1></div>${e.subtitulo ? `<p>${esc(e.subtitulo)}</p>` : ''}</header>
<a class="quadro" href="${alvo(d.alvo || (saidaQuadro))}">
<div><div class="mono">${esc(d.etiqueta || 'Comece por aqui')}</div><b>${esc(d.titulo || cfg.titulo)}</b><span class="t">${esc(d.texto || `${total} quadros organizados em ${quadrosPorFaixa.length} faixas. Clique num tópico e a tela vai até ele.`)}</span></div>
<div class="pill mono">${esc(d.botao || 'Abrir o quadro →')}</div></a>
${rota.passos?.length ? `<div class="rota"><div class="mono">${esc(rota.titulo || 'Ordem sugerida de leitura')}</div><div class="passos">${rota.passos.map((p, i) => `<a href="${alvo(p.alvo)}"><u>${num(i + 1)}</u><b>${esc(p.titulo)}</b><span>${esc(p.texto || '')}</span></a>`).join('')}</div></div>` : ''}
<div class="grade">${secoes.map((s, i) => `<section class="p"><div class="topo mono"><span>${num(i + 1)}</span>${s.pasta ? `<span>${esc(s.pasta)}</span>` : ''}</div><h2>${esc(s.titulo)}</h2>${s.texto ? `<p class="para">${esc(s.texto)}</p>` : ''}${(s.itens || []).map((it, j) => `<a class="arq${it.novo ? ' novo' : ''}" href="${alvo(it.alvo || it.arquivo)}"><u>${num(j + 1)}</u><div><b>${esc(it.titulo)}</b>${it.texto ? `<span>${esc(it.texto)}</span>` : ''}</div><s>→</s></a>`).join('')}${!(s.itens || []).length ? `<div class="falta">${esc(s.vazio || '—')}</div>` : ''}</section>`).join('')}</div>
<footer class="mono"><span>${esc(e.rodape || '')}</span><span>${esc(basename(saidaEntrada))}</span></footer>
</div></body></html>`;
  if (FORA_DA_REDE_CSS.test(html.replace(/data:[^)]*/g, ''))) aviso('A entrada tem url() da internet.');
  return html;
}

// ---------- montagem ----------
if (erros.length) { console.error('Não gerei o quadro:\n' + erros.map((m) => '  ✖ ' + m).join('\n')); process.exit(1); }

const saida = resolve(opt('saida') || join(base, cfg.saida || 'quadro.html'));
const css = `${cssTema}\n${le(join(raiz, 'nucleo', 'quadro.css'))}`;
const legendaCores = cfg.legenda_cores === false ? '' : `<div id="cores"><span><b class="k-ok">${esc(textos.ok)}</b></span><span><b class="k-wip">${esc(textos.wip)}</b></span><span><b class="k-you">${esc(textos.you)}</b></span></div>`;
const html = `<!doctype html>
<html lang="${esc(idioma)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(cfg.titulo)}</title>
<style>${css}</style></head><body>
<button id="lista" type="button">${esc(textos.lista)}</button>
<nav id="nav">${marca ? `<div class="marca">${esc(marca)}</div>` : ''}<h1>${esc(cfg.titulo)}</h1>${cfg.subtitulo ? `<p>${esc(cfg.subtitulo)}</p>` : ''}${nav.join('')}</nav>
<div id="stage"><div id="world">${mundo.join('')}</div></div>
<div id="ctl"><button id="pv" type="button">${esc(textos.anterior)}</button><span id="pos" data-q="${esc(textos.quadros)}"></span><button id="nx" type="button">${esc(textos.proximo)}</button><button id="zo" type="button" aria-label="zoom −">−</button><button id="zi" type="button" aria-label="zoom +">+</button><button id="za" type="button">${esc(textos.verTudo)}</button></div>
<div id="dica">${esc(textos.dica)}</div>${legendaCores}
<script>${noScript(le(join(motor, 'nucleo', 'traco.js')))}</script>
<script>${noScript(le(join(motor, 'nucleo', 'moldes.js')))}</script>
<script>window.__desenhos=[${desenhos.join(',')}];</script>
<script>${noScript(le(join(raiz, 'nucleo', 'quadro.js')))}</script>
</body></html>`;

mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, html);
console.log(`${saida} · ${n} quadros em ${quadrosPorFaixa.length} faixas · ${(html.length / 1024).toFixed(0)} KB`);

if (opt('entrada') || cfg.entrada) {
  if (!cfg.entrada) cfg.entrada = {};
  const se = resolve(opt('entrada') || join(dirname(saida), cfg.entrada.arquivo || 'index.html'));
  const href = relative(dirname(se), saida).split('\\').join('/');
  mkdirSync(dirname(se), { recursive: true });
  writeFileSync(se, paginaEntrada(href, se));
  console.log(`${se} · página de entrada`);
}
for (const a of avisos) console.warn('  ! ' + a);
