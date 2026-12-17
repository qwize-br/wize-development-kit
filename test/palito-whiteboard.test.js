/*
 * wize-palito + wize-whiteboard: structure, rendering of companion files, the whiteboard builder
 * (single offline HTML, validation, theme override, entry page) and licenses of bundled fonts.
 * The headless-browser navigation check (scripts/conferir.mjs) runs only with WIZE_BROWSER_TESTS=1.
 */
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const KIT = path.resolve(__dirname, '..');
const PALITO = path.join(KIT, 'src/core-skills/wize-palito');
const WB = path.join(KIT, 'src/core-skills/wize-whiteboard');
const EXEMPLO = path.join(WB, 'exemplos/meus-projetos');
const read = (p) => fs.readFileSync(p, 'utf-8');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wize-wb-'));
const construir = (json, extra = []) => spawnSync(process.execPath, [path.join(WB, 'scripts/construir.mjs'), json, ...extra], { encoding: 'utf-8' });

test('both skills have frontmatter and are listed in the core module', () => {
  const mod = read(path.join(KIT, 'src/core-skills/module.yaml'));
  for (const [dir, code] of [[PALITO, 'wize-palito'], [WB, 'wize-whiteboard']]) {
    const text = read(path.join(dir, 'skill.md'));
    assert.match(text, new RegExp(`^---\\ncode: ${code}\\n`));
    assert.match(text, /^module: core$/m);
    assert.match(text, /^description: "[^"\\]+"$/m);
    assert.match(mod, new RegExp(`- code: ${code}\\b`));
  }
});

test('skills carry the mandatory screenshot check and the didactic rules', () => {
  for (const dir of [PALITO, WB]) {
    const text = read(path.join(dir, 'skill.md'));
    assert.match(text, /Conferência obrigatória/);
    assert.match(text, /Abra a imagem|Abra as capturas/);
    assert.match(text, /Uma ideia por quadro/);
    assert.match(text, /como ler/);
  }
});

test('Claude Code render ships the engine, fonts, licenses and both skills side by side', () => {
  const root = tmp();
  try {
    require(path.join(KIT, 'adapters/claude-code/render.js')).render(KIT, root, { profiles: ['core'] });
    const skills = path.join(root, '.claude/skills');
    for (const f of [
      'wize-palito/SKILL.md', 'wize-palito/nucleo/traco.js', 'wize-palito/nucleo/moldes.js', 'wize-palito/nucleo/tema.css',
      'wize-palito/assets/PatrickHand-Regular.ttf', 'wize-palito/assets/OFL.txt', 'wize-palito/assets/fontes/FONTES.md',
      'wize-palito/scripts/novo.mjs', 'wize-palito/scripts/cdp.mjs', 'wize-whiteboard/SKILL.md', 'wize-whiteboard/scripts/construir.mjs',
      'wize-whiteboard/nucleo/quadro.js', 'wize-whiteboard/exemplos/meus-projetos/quadro.json'
    ]) assert.ok(fs.existsSync(path.join(skills, f)), `missing in render: ${f}`);
    // the rendered whiteboard finds the rendered engine through ../wize-palito
    const out = path.join(root, 'quadro.html');
    const r = construir(path.join(skills, 'wize-whiteboard/exemplos/meus-projetos/quadro.json'), ['--saida', out]);
    assert.strictEqual(r.status, 0, r.stderr);
    assert.ok(fs.existsSync(out));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('every bundled font has its OFL text and a row in FONTES.md', () => {
  const fontes = path.join(PALITO, 'assets/fontes');
  const tabela = read(path.join(fontes, 'FONTES.md'));
  for (const f of fs.readdirSync(fontes).filter((n) => n.endsWith('.ttf'))) assert.ok(tabela.includes(f), `FONTES.md omits ${f}`);
  for (const l of ['OFL-Geist.txt', 'OFL-InstrumentSerif.txt', 'OFL-JetBrainsMono.txt']) assert.match(read(path.join(fontes, l)), /SIL OPEN FONT LICENSE Version 1\.1/i);
  assert.match(read(path.join(PALITO, 'assets/OFL.txt')), /SIL OPEN FONT LICENSE Version 1\.1/i);
  assert.ok(!fs.readdirSync(fontes).some((n) => /perandory|symphony/i.test(n)), 'logo fonts must not ship');
});

test('example builds one offline HTML with every board and the entry page', () => {
  const dir = tmp();
  try {
    const out = path.join(dir, 'quadro.html'), ent = path.join(dir, 'index.html');
    const r = construir(path.join(EXEMPLO, 'quadro.json'), ['--saida', out, '--entrada', ent]);
    assert.strictEqual(r.status, 0, r.stderr);
    assert.strictEqual(r.stderr.trim(), '', 'example must build with no warning');
    const html = read(out);
    assert.strictEqual((html.match(/<article class="frame"/g) || []).length, 7);
    assert.strictEqual((html.match(/<section class="row">/g) || []).length, 3);
    assert.match(html, /data:font\/ttf;base64,/);
    assert.doesNotMatch(html.replace(/data:[^"')]*/g, ''), /(?:src|href)=["']https?:\/\//i);
    assert.doesNotMatch(html, /<script[^>]+src=/);
    assert.match(html, /window\.__quadro/);
    const entrada = read(ent);
    assert.match(entrada, /href="quadro\.html\?f=3"/);
    assert.match(entrada, /Comece por aqui/);
    assert.doesNotMatch(entrada, /<script/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('builder refuses broken input with a clear message', () => {
  const dir = tmp();
  try {
    fs.mkdirSync(path.join(dir, 'd'));
    fs.writeFileSync(path.join(dir, 'd/ruim.js'), 'module.exports = function (b { };');
    fs.writeFileSync(path.join(dir, 'd/sem-export.js'), 'var x = 1;');
    const casos = [
      [{ faixas: [{ titulo: 'A', quadros: [{ titulo: 'Q', html: '<p>x</p>' }] }] }, /Falta "titulo"/],
      [{ titulo: 'T', faixas: [] }, /Falta "faixas"/],
      [{ titulo: 'T', faixas: [{ titulo: 'A', quadros: [{ titulo: 'Q', desenho: 'd/ruim.js' }] }] }, /erro de sintaxe/],
      [{ titulo: 'T', faixas: [{ titulo: 'A', quadros: [{ titulo: 'Q', desenho: 'd/sem-export.js' }] }] }, /module\.exports/],
      [{ titulo: 'T', faixas: [{ titulo: 'A', quadros: [{ titulo: 'Q', desenho: 'd/nao-existe.js' }] }] }, /não encontrado/],
      [{ titulo: 'T', faixas: [{ titulo: 'A', quadros: [{ titulo: 'Q' }] }] }, /sem "desenho" nem "html"/]
    ];
    casos.forEach(([cfg, re], i) => {
      const j = path.join(dir, `c${i}.json`); fs.writeFileSync(j, JSON.stringify(cfg));
      const r = construir(j, ['--saida', path.join(dir, `c${i}.html`)]);
      assert.strictEqual(r.status, 1, `caso ${i}`);
      assert.match(r.stderr, re, `caso ${i}`);
      assert.ok(!fs.existsSync(path.join(dir, `c${i}.html`)), `caso ${i} must not write output`);
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('builder warns about missing "como_ler" and about online resources in free HTML', () => {
  const dir = tmp();
  try {
    const j = path.join(dir, 'q.json');
    fs.writeFileSync(j, JSON.stringify({ titulo: 'T', faixas: [{ titulo: 'A', quadros: [{ titulo: 'Q', html: '<img src="https://exemplo.com/a.png">' }] }] }));
    const r = construir(j, ['--saida', path.join(dir, 'q.html')]);
    assert.strictEqual(r.status, 0);
    assert.match(r.stderr, /sem "como_ler"/);
    assert.match(r.stderr, /abriria offline/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('default theme is VCS; a custom theme overrides it and drops the brand fonts it replaces', () => {
  const dir = tmp();
  try {
    const padrao = path.join(dir, 'padrao.html'), outra = path.join(dir, 'outra.html');
    assert.strictEqual(construir(path.join(EXEMPLO, 'quadro.json'), ['--saida', padrao]).status, 0);
    const cfg = JSON.parse(read(path.join(EXEMPLO, 'quadro.json')));
    cfg.tema = path.join(EXEMPLO, 'tema-marca-exemplo.json'); cfg.marca = '';
    const j = path.join(dir, 'outra.json');
    fs.writeFileSync(j, JSON.stringify(cfg).replace(/"desenho":"desenhos/g, `"desenho":"${path.join(EXEMPLO, 'desenhos')}`));
    const r = construir(j, ['--saida', outra]);
    assert.strictEqual(r.status, 0, r.stderr);
    const a = read(padrao), b = read(outra);
    assert.match(a, /--marca-fundo: #f4f5f0/);
    assert.match(a, /font-family:\s*"Instrument Serif"/);
    const minimo = path.join(dir, 'min.json');
    fs.writeFileSync(minimo, JSON.stringify({ titulo: 'T', faixas: [{ titulo: 'A', quadros: [{ titulo: 'Q', como_ler: 'Leia.', html: '<p>x</p>' }] }] }));
    assert.strictEqual(construir(minimo, ['--saida', path.join(dir, 'min.html')]).status, 0);
    assert.match(read(path.join(dir, 'min.html')), /VCS® · Vibe Coding Society/, 'text label is the default brand line');
    assert.match(b, /--marca-fundo:#f6f1e7/);
    assert.doesNotMatch(b, /font-family:\s*"Instrument Serif"/);
    assert.doesNotMatch(b, /font-family:\s*"Geist"/);
    assert.match(b, /font-family:\s*"JetBrains Mono"/);
    assert.doesNotMatch(b, /VCS®/);
    assert.ok(b.length < a.length);
    for (const html of [a, b]) for (const c of ['--tr-ok', '--tr-wip', '--tr-you']) assert.ok(!new RegExp(`${c}\\s*:\\s*[^;]*var\\(--marca`).test(html), `${c} must stay out of the brand`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('novo.mjs makes a self-contained work folder that packs into one file', () => {
  const dir = tmp();
  try {
    const pasta = path.join(dir, 'p');
    let r = spawnSync(process.execPath, [path.join(PALITO, 'scripts/novo.mjs'), pasta, '--titulo', 'Meu tema'], { encoding: 'utf-8' });
    assert.strictEqual(r.status, 0, r.stderr);
    const pagina = read(path.join(pasta, 'pagina.html'));
    assert.match(pagina, /href="nucleo\/tema\.css"/);
    assert.match(pagina, /MEU TEMA/);
    assert.ok(fs.existsSync(path.join(pasta, 'assets/fontes/Geist-Variable.ttf')));
    r = spawnSync(process.execPath, [path.join(PALITO, 'scripts/novo.mjs'), pasta], { encoding: 'utf-8' });
    assert.strictEqual(r.status, 1, 'must not overwrite');
    const out = path.join(dir, 'final.html');
    r = spawnSync(process.execPath, [path.join(PALITO, 'scripts/empacotar.mjs'), path.join(pasta, 'pagina.html'), out], { encoding: 'utf-8' });
    assert.strictEqual(r.status, 0, r.stderr);
    const html = read(out);
    assert.doesNotMatch(html, /<link rel="stylesheet"|<script src=/);
    assert.match(html, /data:font\/ttf;base64,/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('moldes.cartoes draws one box and one badge per item', () => {
  const vm = require('node:vm');
  const ctx = { window: {}, document: {}, console };
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read(path.join(PALITO, 'nucleo/traco.js')), ctx, { filename: 'traco.js' });
  vm.runInContext(read(path.join(PALITO, 'nucleo/moldes.js')), ctx, { filename: 'moldes.js' });
  const calls = [];
  const b = new Proxy({}, { get: (_, k) => (...a) => { calls.push(k); } });
  const r = ctx.Traco.moldes.cartoes(b, 0, 0, 900, [{ titulo: 'A' }, { titulo: 'B', icone: 'check', texto: 'x' }, { titulo: 'C' }]);
  assert.strictEqual(calls.filter((c) => c === 'box').length, 3);
  assert.strictEqual(calls.filter((c) => c === 'circle').length, 3);
  assert.strictEqual(calls.filter((c) => c === 'arrow').length, 2);
  assert.ok(r.h > 0);
});

test('headless navigation check passes on the example (opt-in: WIZE_BROWSER_TESTS=1, Node 22+, Chrome)', { skip: process.env.WIZE_BROWSER_TESTS !== '1' }, () => {
  const dir = tmp();
  try {
    const out = path.join(dir, 'quadro.html');
    assert.strictEqual(construir(path.join(EXEMPLO, 'quadro.json'), ['--saida', out]).status, 0);
    const r = spawnSync(process.execPath, [path.join(WB, 'scripts/conferir.mjs'), out, '--pasta', path.join(dir, 'cap')], { encoding: 'utf-8', timeout: 120000 });
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    assert.ok(fs.existsSync(path.join(dir, 'cap/visao-geral.png')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
