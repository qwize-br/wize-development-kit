/*
 * The committed skills/ tree and the Claude Code marketplace: up to date with
 * src/, and within what a bot's GitHub import accepts.
 */
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const shared = require('../tools/installer/render-shared.js');
const { PROFILES, GROUPS, groupOf, marketplace, buildPortable } = require('../tools/installer/portable-skills.js');

const KIT = path.resolve(__dirname, '..');
const assets = shared.collectAssets(KIT, { profiles: PROFILES });

function files(dir, rel = '') {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? files(dir, path.join(rel, e.name)) : [path.join(rel, e.name)])).sort();
}

test('skills/ and marketplace.json match src/ (run `npm run build:skills`)', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'wize-portable-'));
  try {
    buildPortable(KIT, out);
    const fresh = files(path.join(out, 'skills'));
    assert.deepStrictEqual(files(path.join(KIT, 'skills')), fresh);
    for (const f of [...fresh.map(x => path.join('skills', x)), '.claude-plugin/marketplace.json']) {
      assert.ok(fs.readFileSync(path.join(KIT, f)).equals(fs.readFileSync(path.join(out, f))), `${f} is stale`);
    }
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test('every kit skill is there once, with a name and size a bot accepts', () => {
  assert.strictEqual(new Set(assets.map(a => a.code)).size, assets.length, 'duplicate code');
  for (const a of assets) {
    const text = fs.readFileSync(path.join(KIT, 'skills', groupOf(a), a.code, 'SKILL.md'), 'utf-8');
    const fm = shared.readFrontmatter(text);
    assert.strictEqual(fm.name, a.code);
    assert.match(fm.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(fm.name.length <= 64 && fm.description && fm.description.length <= 1024, a.code);
    assert.ok(text.length <= 200000, `${a.code} is too long`);
  }
});

// A link to the repository root finds every SKILL.md, whatever its case. A
// source file whose `name` is a valid skill name would arrive twice.
test('no source file is importable next to its rendered copy', () => {
  for (const a of assets.filter(x => x.kind === 'skill')) {
    const fm = shared.readFrontmatter(fs.readFileSync(path.join(a.srcDir, 'skill.md'), 'utf-8'));
    assert.doesNotMatch(fm.name, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${a.code}: use a display name in src/`);
  }
});

test('no rendered harness folder with a second copy of the skills is tracked', () => {
  let tracked;
  try { tracked = execFileSync('git', ['ls-files', '.kimi/skills', '.claude/skills', '.agents/skills'], { cwd: KIT, encoding: 'utf-8' }); } catch { return; }
  assert.strictEqual(tracked, '');
});

test('the bot group holds the chat skills, all of them finished', () => {
  const bot = assets.filter(a => groupOf(a) === 'bot');
  assert.ok(bot.length >= 20);
  for (const code of ['wize-grill', 'wize-handoff', 'wize-questionnaire', 'wize-product-brief']) assert.ok(bot.some(a => a.code === code), code);
  for (const a of bot) {
    const src = ['skill.md', 'workflow.md'].map(f => path.join(a.srcDir, f)).find(f => fs.existsSync(f));
    assert.strictEqual(shared.readFrontmatter(fs.readFileSync(src, 'utf-8')).status, 'ready', a.code);
    assert.match(fs.readFileSync(path.join(KIT, 'skills/bot', a.code, 'SKILL.md'), 'utf-8'), /No repository or terminal here\?/);
  }
});

test('the marketplace points at folders that exist', () => {
  const m = marketplace();
  assert.ok(m.plugins.length >= 5);
  for (const p of m.plugins) for (const s of p.skills) assert.ok(fs.existsSync(path.join(KIT, s)), `${p.name}: ${s}`);
  assert.deepStrictEqual(fs.readdirSync(path.join(KIT, 'skills')).filter(d => d !== 'README.md').sort(), Object.keys(GROUPS).sort());
});
