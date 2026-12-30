/*
 * `openbot export --for agentes-chat` and the `bot` profile. agentes.chat reads
 * the OpenBot manifest, takes the instructions from files/INSTRUCTIONS.md and
 * only the SKILL.md of each skill.
 */
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const team = require('../tools/installer/openbot-team.js');
const { inlineCompanions } = require('../tools/installer/agentes-chat.js');
const { cmdOpenbotExport } = require('../tools/installer/commands/openbot.js');

const KIT = path.resolve(__dirname, '..');

function unzip(file) {
  const b = fs.readFileSync(file);
  const out = {};
  let at = b.readUInt32LE(b.length - 6);
  while (b.readUInt32LE(at) === 0x02014b50) {
    const [method, size, n, x, c, local] = [b.readUInt16LE(at + 10), b.readUInt32LE(at + 20), b.readUInt16LE(at + 28), b.readUInt16LE(at + 30), b.readUInt16LE(at + 32), b.readUInt32LE(at + 42)];
    const start = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const raw = b.subarray(start, start + size);
    out[b.toString('utf-8', at + 46, at + 46 + n)] = (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf-8');
    at += 46 + n + x + c;
  }
  return out;
}

function run(flags) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'wize-ac-'));
  const lines = [];
  const r = cmdOpenbotExport({ kitRoot: KIT, projectRoot: null, flags: { out, json: true, ...flags }, opts: { log: s => lines.push(s), warn: s => lines.push(s) } });
  const files = r.exitCode === 0 ? unzip(r.path) : {};
  fs.rmSync(out, { recursive: true, force: true });
  return { r, files };
}

const full = run({ for: 'agentes-chat', profiles: 'web-overlay,app-overlay,security-overlay' });
const bot = run({ for: 'agentes-chat', profiles: 'bot' });

test('full persona goes to INSTRUCTIONS.md, and nothing speaks of OpenBot', () => {
  assert.strictEqual(full.r.exitCode, 0);
  assert.match(path.basename(full.r.path), /^wize-dev-kit-agentes-chat-\d{4}-\d\d-\d\d\.zip$/);
  const m = JSON.parse(full.files['openbot-import.json']);
  assert.strictEqual(m.agents.length, 10);
  for (const a of m.agents) {
    assert.ok(full.files[`agents/${a.key}/files/INSTRUCTIONS.md`].length > 1000, a.key);
    assert.ok(!(`agents/${a.key}/files/SOUL.md` in full.files));
    const words = [a.description, ...a.memories, full.files[`agents/${a.key}/files/INSTRUCTIONS.md`]].join('\n');
    assert.doesNotMatch(words, /SOUL\.md|openbot-cli|openbot sync/, a.key);
  }
});

test('each skill folder is one SKILL.md that carries its text files', () => {
  const skills = Object.keys(full.files).filter(f => f.includes('/skills/'));
  assert.ok(skills.length > 60);
  assert.deepStrictEqual(skills.filter(f => !/\/skills\/[^/]+\/SKILL\.md$/.test(f)), []);
  const arch = full.files['agents/architect/skills/wize-create-architecture/SKILL.md'];
  for (const f of fs.readdirSync(path.join(KIT, 'src/method-skills/3-solutioning/wize-create-architecture/steps'))) {
    assert.ok(arch.includes(`<file path="steps/${f}">`), f);
  }
  assert.ok(full.r.leftOut.some(l => l.skill === 'wize-sec-recon' && l.files.some(f => f.endsWith('.js'))));
  assert.match(full.files['agents/red-teamer/skills/wize-sec-recon/SKILL.md'], /## Files not included/);
});

test('inlineCompanions refuses a skill over the size agentes.chat takes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wize-inl-'));
  fs.writeFileSync(path.join(dir, 'SKILL.md'), '# x\n');
  fs.writeFileSync(path.join(dir, 'big.md'), 'a'.repeat(200001));
  assert.throws(() => inlineCompanions(dir), /agentes\.chat takes 200000/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('bot profile: chat skills only, and only personas with one of their own', () => {
  const m = JSON.parse(bot.files['openbot-import.json']);
  assert.deepStrictEqual(m.agents.map(a => a.key), ['orchestrator', 'analyst', 'tech-writer', 'pm', 'ux-designer', 'test-architect']);
  const chat = new Set(fs.readdirSync(path.join(KIT, 'skills/bot')));
  for (const a of m.agents) {
    const extra = a.skills.map(s => path.basename(s)).filter(c => !chat.has(c));
    assert.strictEqual(extra.length, 1, `${a.key}: only its persona skill may be outside the bot group (${extra})`);
    for (const c of ['wize-grill', 'wize-advanced-elicitation', 'wize-questionnaire', 'wize-handoff']) assert.ok(a.skills.some(s => s.endsWith(`/${c}`)), `${a.key}: ${c}`);
    assert.match(a.description, /Aqui não há repositório nem terminal/);
    assert.doesNotMatch([a.description, ...a.memories].join('\n'), /repositório alvo/);
  }
  assert.ok(bot.r.skippedPersonas.some(p => p.key === 'dev' && /without a repository/.test(p.reason)));
});

test('bot profile also works for OpenBot, in English', () => {
  const { r, files } = run({ profiles: 'bot', lang: 'en' });
  assert.strictEqual(r.exitCode, 0);
  assert.match(files['agents/analyst/files/SOUL.md'], /There is no repository or terminal here/);
  assert.match(files['agents/analyst/skills/wize-grill/SKILL.md'], /No repository or terminal here\?/);
});

test('an unknown target is refused, and the default export is still OpenBot', () => {
  const bad = run({ for: 'slack' });
  assert.strictEqual(bad.r.exitCode, 1);
  assert.match(bad.r.error, /unknown target "slack"/);
  const { r, files } = run({});
  assert.strictEqual(r.target, 'openbot');
  assert.ok(files['agents/dev/files/SOUL.md']);
  assert.doesNotMatch(files['agents/dev/skills/wize-dev-story/SKILL.md'], /This skill needs the project repository/);
  assert.ok(team.TRANSVERSAL.includes('wize-advanced-elicitation'), 'wize-grill calls it');
});
