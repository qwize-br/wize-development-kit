// agentes.chat target for `openbot export --for agentes-chat`. Its import reads
// the OpenBot manifest, with two differences the export has to cover: the full
// instructions come from files/INSTRUCTIONS.md, and a skill brings only its
// SKILL.md. So the text files a skill ships with go inside the SKILL.md.

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const TARGET = 'agentes-chat';
const SKILL_MAX = 200000;
const TEXT = /\.(md|csv|json|txt|ya?ml)$/i;

function filesUnder(dir, rel = '') {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name;
    return e.isDirectory() ? filesUnder(dir, r) : [r];
  }).sort();
}

// Leaves one SKILL.md in the folder. -> the files that could not go inside it
// (scripts, fonts, the kit's customize.toml), relative to the folder.
function inlineCompanions(dir) {
  const md = path.join(dir, 'SKILL.md');
  const others = filesUnder(dir).filter(f => f !== 'SKILL.md');
  if (!others.length) return [];
  const isText = (f) => TEXT.test(f);
  const text = others.filter(isText);
  const left = others.filter(f => !isText(f));
  const parts = [fs.readFileSync(md, 'utf-8').trimEnd()];
  if (text.length) {
    parts.push('## Bundled files', 'The text above names these files by path. Read them here instead of opening them.');
    for (const f of text) parts.push(`<file path="${f}">\n${fs.readFileSync(path.join(dir, f), 'utf-8').trim()}\n</file>`);
  }
  const scripts = left.filter(f => !f.endsWith('.toml'));
  if (scripts.length) parts.push('## Files not included', `This copy does not carry ${scripts.map(f => `\`${f}\``).join(', ')}. A step that runs one needs the skill imported from its GitHub link; without it, say the step was not run.`);
  const out = parts.join('\n\n') + '\n';
  if (out.length > SKILL_MAX) throw new Error(`${path.basename(dir)}/SKILL.md has ${out.length} characters with its files inside; agentes.chat takes ${SKILL_MAX}`);
  fs.writeFileSync(md, out);
  for (const f of others) fs.rmSync(path.join(dir, f));
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) fs.rmSync(path.join(dir, e.name), { recursive: true });
  return left;
}

module.exports = { TARGET, SKILL_MAX, inlineCompanions };
